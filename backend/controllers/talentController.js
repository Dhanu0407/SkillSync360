// controllers/talentController.js
const User = require('../models/User');
const Project = require('../models/Project');
const ExcelJS = require('exceljs');

// -----------------------------
// Internal function to get matching talents
// -----------------------------
const findMatchingTalentsInternal = async (projectId, filters = {}) => {
  const project = await Project.findById(projectId).populate('rolesRequired');
  if (!project) throw new Error('Project not found');

  let matchQuery = { role: 'Employee', status: 'Active' };
  if (filters.location) matchQuery.location = filters.location;
  if (filters.availability) matchQuery.availability = filters.availability;

  const talents = await User.find(matchQuery);

  const matchedTalents = talents.map(talent => {
    let matchScore = 0;
    project.rolesRequired.forEach(role => {
      const commonSkills = talent.skills.filter(skill =>
        role.skills.includes(skill)
      );
      matchScore += commonSkills.length / role.skills.length;
    });

    return {
      ...talent.toObject(),
      matchScore: (matchScore / project.rolesRequired.length) * 100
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

    res.json(matches);
  } catch (error) {
    console.error('Error finding matches:', error);
    res.status(500).json({ message: 'Error finding matches', error: error.message });
  }
};

// -----------------------------
// Export matching talents to Excel
// -----------------------------
const exportToExcel = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Fetch project with assigned employees
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Reuse matching logic (direct query here to avoid req/res confusion)
    const talents = await User.find({ role: 'Employee', status: 'Active' });

    const matchedTalents = talents.map(talent => {
      let matchScore = 0;
      project.rolesRequired.forEach(role => {
        const commonSkills = talent.skills.filter(skill =>
          role.skills.includes(skill)
        );
        matchScore += commonSkills.length / role.skills.length;
      });

      return {
        ...talent.toObject(),
        matchScore: (matchScore / project.rolesRequired.length) * 100,
        assigned: project.assignedEmployees.includes(talent._id) ? 'Yes' : 'No'
      };
    });

    // Create workbook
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
      { header: 'Assigned to Project', key: 'assigned', width: 20 } // ✅ NEW COLUMN
    ];

    // Add data
    matchedTalents.forEach(match => {
      worksheet.addRow({
        employeeId: match.employeeId,
        name: `${match.firstName} ${match.lastName}`,
        email: match.email,
        skills: match.skills.join(', '),
        matchScore: `${match.matchScore.toFixed(1)}%`,
        location: match.location || 'N/A',
        availability: match.availability || 'N/A',
        assigned: match.assigned
      });
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=talent-matches-${projectId}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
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
