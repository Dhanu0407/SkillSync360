const User = require('../models/User');
const Project = require('../models/Project');
const Application = require('../models/ApplicationProject');
const ExcelJS = require('exceljs');

// -----------------------------
// Helper: calculate match score
// -----------------------------
const calculateMatchScore = (talent, project) => {
  let skillsScore = 0;
  let roleScore = 0;

  project.rolesRequired.forEach(role => {
    // Skills match
    const commonSkills = talent.skills.filter(skill => role.skills.includes(skill));
    const skillMatchRatio = role.skills.length > 0 ? (commonSkills.length / role.skills.length) : 0;
    skillsScore += skillMatchRatio;

    // Role match (compare with subrole)
    if (talent.subrole && role.title && talent.subrole.toLowerCase() === role.title.toLowerCase()) {
      roleScore += 1;
    }
  });

  // Average across roles
  skillsScore = skillsScore / project.rolesRequired.length;
  roleScore = roleScore / project.rolesRequired.length;

  // Location match
  let locationScore = 0;
  if (project.location && talent.location) {
    locationScore = project.location.toLowerCase() === talent.location.toLowerCase() ? 1 : 0;
  }

  // Availability match
  let availabilityScore = 0;
  if (project.availability && talent.availability) {
    availabilityScore = project.availability.toLowerCase() === talent.availability.toLowerCase() ? 1 : 0;
  }

  // Weighted final score
  return (skillsScore * 0.5 + roleScore * 0.2 + locationScore * 0.15 + availabilityScore * 0.15) * 100;
};

// -----------------------------
// Internal: get applied talents only
// -----------------------------
const findMatchingTalentsInternal = async (projectId, filters = {}) => {
  const project = await Project.findById(projectId).populate('rolesRequired');
  if (!project) throw new Error('Project not found');

  // 1️⃣ Get employeeIds from applications
  const applications = await Application.find({ projectId }).select('employeeId');
  const appliedEmployeeIds = applications.map(a => a.employeeId);

  // 2️⃣ Fetch only applied employees
  let matchQuery = { _id: { $in: appliedEmployeeIds }, role: 'Employee', status: 'Active' };
  if (filters.location) matchQuery.location = filters.location;
  if (filters.availability) matchQuery.availability = filters.availability;

  const talents = await User.find(matchQuery);

  // 3️⃣ Calculate match scores
  const matchedTalents = talents.map(talent => {
    const matchScore = calculateMatchScore(talent, project);
    return {
      ...talent.toObject(),
      matchScore: matchScore.toFixed(1)
    };
  });

  return matchedTalents.sort((a, b) => b.matchScore - a.matchScore);
};

// -----------------------------
// Get matching talents (JSON API)
// -----------------------------
const getMatchingTalents = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { location, availability } = req.query;

    const matches = await findMatchingTalentsInternal(projectId, { location, availability });

    if (!matches || matches.length === 0) {
      return res.status(404).json({ message: 'No matching talents found' });
    }

    // Ensure no password leaks
    const safeMatches = matches.map(m => {
      const { password, __v, ...rest } = m;
      return rest;
    });

    res.json(safeMatches);
  } catch (error) {
    console.error('Error finding matches:', error);
    res.status(500).json({ message: 'Error finding matches', error: error.message });
  }
};

// -----------------------------
// Export applied matching talents to Excel
// -----------------------------
const exportToExcel = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId).populate('rolesRequired');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // 1️⃣ Get applied employeeIds
    const applications = await Application.find({ projectId }).select('employeeId');
    const appliedEmployeeIds = applications.map(a => a.employeeId);

    // 2️⃣ Fetch only applied employees
    const talents = await User.find({ _id: { $in: appliedEmployeeIds }, role: 'Employee', status: 'Active' });

    // 3️⃣ Calculate scores
    const matchedTalents = talents.map(talent => {
      const matchScore = calculateMatchScore(talent, project);
      return {
        ...talent.toObject(),
        matchScore: matchScore.toFixed(1),
        assigned: project.assignedEmployees.includes(talent._id) ? 'Yes' : 'No'
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    // 4️⃣ Create workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Matching Talents');

    // Add headers
    worksheet.columns = [
      { header: 'Employee ID', key: 'employeeId', width: 15 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Skills', key: 'skills', width: 40 },
      { header: 'Match Score', key: 'matchScore', width: 15 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Availability', key: 'availability', width: 15 },
      { header: 'Assigned to Project', key: 'assigned', width: 20 }
    ];

    // Add rows
    matchedTalents.forEach(match => {
      worksheet.addRow({
        employeeId: match.employeeId,
        name: `${match.firstName || ''} ${match.lastName || ''}`.trim(),
        email: match.email,
        skills: match.skills.join(', '),
        matchScore: `${match.matchScore}%`,
        location: match.location || 'N/A',
        availability: match.availability || 'N/A',
        assigned: match.assigned
      });
    });

    // Response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=talent-matches-${projectId}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Excel export error:', error);
    res.status(500).json({ message: 'Error exporting to Excel', error: error.message });
  }
};

// -----------------------------
// Assign talent to project
// -----------------------------
const assignToProject = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    const project = await Project.findById(projectId);
    const user = await User.findById(userId);

    if (!project || !user) {
      return res.status(404).json({ message: 'Project or user not found' });
    }

    if (!project.assignedEmployees.includes(userId)) {
      project.assignedEmployees.push(userId);
      await project.save();
    }

    res.json({ message: 'User assigned to project successfully' });
  } catch (error) {
    console.error('Assign error:', error);
    res.status(500).json({ message: 'Error assigning to project', error: error.message });
  }
};

module.exports = { getMatchingTalents, exportToExcel, assignToProject };
