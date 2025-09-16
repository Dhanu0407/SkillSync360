const mongoose = require('mongoose'); // Add this line at the top of your file
const Course = require('../models/Course');
const User = require('../models/User');
const Project = require('../models/Project');
const Application = require('../models/ApplicationProject');
const ExcelJS = require('exceljs');

// -----------------------------
// Config & Helpers
// -----------------------------
const MATCH_WEIGHTS = { skills: 0.5, role: 0.2, location: 0.15, availability: 0.15 };
const normalize = str => (str ? str.trim().toLowerCase() : null);

// -----------------------------
// Helper: calculate match score
// -----------------------------
const calculateMatchScore = (talent, project) => {
  let skillsScore = 0, roleScore = 0;

  for (const role of project.rolesRequired ?? []) {
    const roleSkills = new Set(role.skills ?? []);
    const commonSkills = (talent.skills ?? []).filter(skill => roleSkills.has(skill));
    const skillMatchRatio = roleSkills.size ? commonSkills.length / roleSkills.size : 0;
    skillsScore += skillMatchRatio;

    if (normalize(talent.subrole) === normalize(role.title)) {
      roleScore += 1;
    }
  }

  const divisor = Math.max(project.rolesRequired?.length ?? 1, 1);
  skillsScore /= divisor;
  roleScore /= divisor;

  const locationScore = normalize(talent.location) === normalize(project.location) ? 1 : 0;
  const availabilityScore = normalize(talent.availability) === normalize(project.availability) ? 1 : 0;

  return (
    skillsScore * MATCH_WEIGHTS.skills +
    roleScore * MATCH_WEIGHTS.role +
    locationScore * MATCH_WEIGHTS.location +
    availabilityScore * MATCH_WEIGHTS.availability
  ) * 100;
};

// -----------------------------
// Internal: get applied talents only
// -----------------------------
const findMatchingTalentsInternal = async (projectId, filters = {}, pagination = {}) => {
  const project = await Project.findById(projectId).populate('rolesRequired').lean();
  if (!project) throw new Error('Project not found');

  // 1️⃣ Get applications with populated employee
  const applications = await Application.find({ projectId })
    .populate('employeeId', 'firstName lastName email skills location availability role status subrole')
    .lean();

  // 2️⃣ Filter valid employees
  let validApps = applications.filter(app =>
    app.employeeId && app.employeeId.role === 'Employee' && app.employeeId.status === 'Active'
  );

  // 3️⃣ Apply filters
  if (filters.location) {
    validApps = validApps.filter(app =>
      (app.location || app.employeeId.location) === filters.location
    );
  }
  if (filters.availability) {
    validApps = validApps.filter(app =>
      (app.availability || app.employeeId.availability) === filters.availability
    );
  }

  // 4️⃣ Pagination
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;
  const paginated = validApps.slice(skip, skip + limit);

  // 5️⃣ Calculate match scores
  const matchedTalents = paginated.map(app => {
    const talent = app.employeeId;
    const matchScore = calculateMatchScore(talent, project);

    return {
      _id: talent._id,
      firstName: talent.firstName,
      lastName: talent.lastName,
      email: talent.email,
      skills: talent.skills || [],
      subrole: talent.subrole || '',
      location: app.location || talent.location || 'N/A',
      availability: app.availability || talent.availability || 'N/A',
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
    const { location, availability, page, limit } = req.query;

    const matches = await findMatchingTalentsInternal(
      projectId,
      { location, availability },
      { page: parseInt(page) || 1, limit: parseInt(limit) || 50 }
    );

    if (!matches || matches.length === 0) {
      return res.status(404).json({ message: 'No matching talents found' });
    }

    res.json(matches); // ✅ already safe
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

    const project = await Project.findById(projectId).populate('rolesRequired').lean();
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // 1️⃣ Get applications with populated employee
    const applications = await Application.find({ projectId })
      .populate('employeeId', 'firstName lastName email skills location availability role status subrole')
      .lean();

    // 2️⃣ Filter valid employees
    const validApps = applications.filter(app =>
      app.employeeId && app.employeeId.role === 'Employee' && app.employeeId.status === 'Active'
    );

    // 3️⃣ Calculate scores
    const matchedTalents = validApps.map(app => {
      const talent = app.employeeId;
      const matchScore = calculateMatchScore(talent, project);

      return {
        employeeId: talent._id.toString(),
        name: `${talent.firstName || ''} ${talent.lastName || ''}`.trim(),
        email: talent.email || '',
        skills: (talent.skills || []).join(', '),
        location: app.location || talent.location || 'N/A',
        availability: app.availability || talent.availability || 'N/A',
        matchScore: `${matchScore.toFixed(1)}%`,
        assigned: (project.assignedEmployees ?? [])
          .map(String)
          .includes(String(talent._id))
          ? 'Yes'
          : 'No'
      };
    }).sort((a, b) => parseFloat(b.matchScore) - parseFloat(a.matchScore));

    // 4️⃣ Create workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Matching Talents');

    worksheet.columns = [
      { header: 'Employee ID', key: 'employeeId', width: 20 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Skills', key: 'skills', width: 40 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Availability', key: 'availability', width: 20 },
      { header: 'Match Score', key: 'matchScore', width: 15 },
      { header: 'Assigned to Project', key: 'assigned', width: 20 }
    ];

    worksheet.getRow(1).font = { bold: true };

    matchedTalents.forEach(match => worksheet.addRow(match));

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=talent-matches-${projectId}.xlsx`
    );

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

    const Employee = require('../models/Employee');
    const employee = await Employee.findOne({ userId });

    // Check if employee already has a current project assigned
    if (employee && employee.currentProject) {
      const currentProjectName = project.name || project.title || project._id.toString();
      if (employee.currentProject === currentProjectName) {
        return res.status(400).json({
          message: 'This employee is already assigned to this project.'
        });
      } else {
        return res.status(400).json({
          message: `Employee is currently working on another project: ${employee.currentProject}`
        });
      }
    }

    // Check if user is already assigned to this project
    if (project.assignedEmployees.includes(userId)) {
      return res.status(400).json({ message: 'Employee already assigned to this project.' });
    }

    project.assignedEmployees.push(userId);
    project.lastAssignedAt = new Date();
    await project.save();

    if (employee) {
      employee.currentProject = project.name || project.title || project._id.toString();
      await employee.save();
    }const mongoose = require('mongoose');
const Course = require('../models/Course');
const User = require('../models/User');
const Project = require('../models/Project');
const Application = require('../models/ApplicationProject');
const ExcelJS = require('exceljs');

// -----------------------------
// Config & Helpers
// -----------------------------
const MATCH_WEIGHTS = { skills: 0.5, role: 0.2, location: 0.15, availability: 0.15 };
const normalize = str => (str ? str.trim().toLowerCase() : null);

// -----------------------------
// Helper: calculate match score
// -----------------------------
const calculateMatchScore = (talent, project) => {
  let skillsScore = 0, roleScore = 0;

  for (const role of project.rolesRequired ?? []) {
    const roleSkills = new Set(role.skills ?? []);
    const commonSkills = (talent.skills ?? []).filter(skill => roleSkills.has(skill));
    const skillMatchRatio = roleSkills.size ? commonSkills.length / roleSkills.size : 0;
    skillsScore += skillMatchRatio;

    if (normalize(talent.subrole) === normalize(role.title)) {
      roleScore += 1;
    }
  }

  const divisor = Math.max(project.rolesRequired?.length ?? 1, 1);
  skillsScore /= divisor;
  roleScore /= divisor;

  const locationScore = normalize(talent.location) === normalize(project.location) ? 1 : 0;
  const availabilityScore = normalize(talent.availability) === normalize(project.availability) ? 1 : 0;

  return (
    skillsScore * MATCH_WEIGHTS.skills +
    roleScore * MATCH_WEIGHTS.role +
    locationScore * MATCH_WEIGHTS.location +
    availabilityScore * MATCH_WEIGHTS.availability
  ) * 100;
};

// -----------------------------
// Internal: get applied talents only
// -----------------------------
const findMatchingTalentsInternal = async (projectId, filters = {}, pagination = {}) => {
  const project = await Project.findById(projectId).populate("rolesRequired").lean();
  if (!project) throw new Error("Project not found");

  const applications = await Application.find({ projectId })
    .populate("employeeId", "firstName lastName email skills location availability role status subrole")
    .lean();

  let validApps = applications.filter(
    (app) =>
      app.employeeId &&
      app.employeeId.role === "Employee" &&
      app.employeeId.status === "Active"
  );

  // Apply filters
  if (filters.location) validApps = validApps.filter(app => (app.location || app.employeeId.location) === filters.location);
  if (filters.availability) validApps = validApps.filter(app => (app.availability || app.employeeId.availability) === filters.availability);

  const total = validApps.length; // ✅ total for pagination

  // Pagination
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;
  const paginated = validApps.slice(skip, skip + limit);

  const matchedTalents = paginated.map((app) => {
    const talent = app.employeeId;
    const matchScore = calculateMatchScore(talent, project);

    return {
      ...app,
      matchScore: matchScore.toFixed(1),
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  return { matchedTalents, total };
};

// -----------------------------
// Get matching talents (JSON API)
// -----------------------------
const getMatchingTalents = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { location, availability, page, limit } = req.query;

    // Fetch project with assigned employees
    const project = await Project.findById(projectId)
      .populate({
        path: 'assignedEmployees',
        select: 'firstName lastName email skills location availability role subrole status'
      })
      .populate('rolesRequired')
      .lean();

    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Fetch all applications
    const applications = await Application.find({ projectId })
      .populate('employeeId', 'firstName lastName email skills location availability role status subrole currentProject')
      .lean();

    let validApps = applications.filter(
      app => app.employeeId && app.employeeId.role === 'Employee' && app.employeeId.status === 'Active'
    );

    // Apply filters
    if (location) validApps = validApps.filter(app => (app.location || app.employeeId.location) === location);
    if (availability) validApps = validApps.filter(app => (app.availability || app.employeeId.availability) === availability);

    const total = validApps.length;

    // Pagination
    const p = parseInt(page) || 1;
    const l = parseInt(limit) || 50;
    const skip = (p - 1) * l;
    const paginated = validApps.slice(skip, skip + l);

    const matchedTalents = paginated.map(app => {
      const talent = app.employeeId;
      const matchScore = calculateMatchScore(talent, project);

      return {
        ...app,
        matchScore: matchScore.toFixed(1),
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    // ✅ Include assigned employees for frontend
    res.json({
      talents: matchedTalents,
      total,
      assignedEmployees: project.assignedEmployees || []
    });

  } catch (error) {
    console.error("Error finding matches:", error);
    res.status(500).json({ message: "Error finding matches", error: error.message });
  }
};

// -----------------------------
// Export applied matching talents to Excel
// -----------------------------
const exportToExcel = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId).populate('rolesRequired').lean();
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const applications = await Application.find({ projectId })
      .populate('employeeId', 'firstName lastName email skills location availability role status subrole')
      .lean();

    const validApps = applications.filter(app => app.employeeId && app.employeeId.role === 'Employee' && app.employeeId.status === 'Active');

    const matchedTalents = validApps.map(app => {
      const talent = app.employeeId;
      const matchScore = calculateMatchScore(talent, project);

      return {
        employeeId: talent._id.toString(),
        name: `${talent.firstName || ''} ${talent.lastName || ''}`.trim(),
        email: talent.email || '',
        skills: (talent.skills || []).join(', '),
        location: app.location || talent.location || 'N/A',
        availability: app.availability || talent.availability || 'N/A',
        matchScore: `${matchScore.toFixed(1)}%`,
        assigned: (project.assignedEmployees ?? []).map(String).includes(String(talent._id)) ? 'Yes' : 'No'
      };
    }).sort((a, b) => parseFloat(b.matchScore) - parseFloat(a.matchScore));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Matching Talents');

    worksheet.columns = [
      { header: 'Employee ID', key: 'employeeId', width: 20 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Skills', key: 'skills', width: 40 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Availability', key: 'availability', width: 20 },
      { header: 'Match Score', key: 'matchScore', width: 15 },
      { header: 'Assigned to Project', key: 'assigned', width: 20 }
    ];

    worksheet.getRow(1).font = { bold: true };
    matchedTalents.forEach(match => worksheet.addRow(match));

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
    const Employee = require('../models/Employee');
    const employee = await Employee.findOne({ userId });

    if (!project || !employee) 
      return res.status(404).json({ message: 'Project or employee not found' });

    // ✅ Check by projectId
    if (employee.currentProject?.toString() === projectId) {
      return res.status(400).json({ message: 'This employee is already assigned to this project.' });
    }

    project.assignedEmployees = project.assignedEmployees || [];
    if (!project.assignedEmployees.includes(userId)) {
      project.assignedEmployees.push(userId);
    }

    employee.currentProject = project._id;
    await employee.save();
    await project.save();

    res.json({ message: 'User assigned to project successfully' });
  } catch (error) {
    console.error('Assign error:', error);
    res.status(500).json({ message: 'Error assigning to project', error: error.message });
  }
};

// -----------------------------
// Assign course to employee
// -----------------------------
const assignCourseToEmployee = async (req, res) => {
  try {
    const managerId = req.user._id;
    const { employeeId, courseId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(employeeId) || !mongoose.Types.ObjectId.isValid(managerId)) {
      return res.status(400).json({ message: 'Invalid ID format.' });
    }

    const employeeUser = await User.findById(employeeId);
    if (!employeeUser || employeeUser.role !== 'Employee') return res.status(404).json({ message: 'Employee not found.' });
    if (!employeeUser.assignedManager?.equals(managerId)) return res.status(403).json({ message: 'You can only assign courses to your own employees.' });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    const LearningPath = require('../models/LearningPath');
    let learningPath = await LearningPath.findOne({ user: employeeId });

    if (!learningPath) {
      learningPath = new LearningPath({
        user: employeeId,
        courses: [{ course: courseId, status: 'not started', progress: 0 }]
      });
    } else if (!learningPath.courses.some(c => c.course.toString() === courseId)) {
      learningPath.courses.push({ course: courseId, status: 'not started', progress: 0 });
    }

    await learningPath.save();
    res.json({ message: 'Course assigned to employee learning path successfully.', employeeId, courseId });
  } catch (error) {
    console.error('Error assigning course to learning path:', error);
    res.status(500).json({ message: 'Error assigning course', error: error.message });
  }
};

module.exports = { getMatchingTalents, exportToExcel, assignToProject, assignCourseToEmployee };


    res.json({ message: 'User assigned to project successfully' });
  } catch (error) {
    console.error('Assign error:', error);
    res.status(500).json({ message: 'Error assigning to project', error: error.message });
  }
};


const assignCourseToEmployee = async (req, res) => {
  try {
    const managerId = req.user._id;
    const { employeeId, courseId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(employeeId) || !mongoose.Types.ObjectId.isValid(managerId)) {
      return res.status(400).json({ message: 'Invalid ID format.' });
    }

    const employeeUser = await User.findById(employeeId);
    if (!employeeUser || employeeUser.role !== 'Employee') {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (!employeeUser.assignedManager || !employeeUser.assignedManager.equals(managerId)) {
      return res.status(403).json({ message: 'You can only assign courses to your own employees.' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    const LearningPath = require('../models/LearningPath');

    let learningPath = await LearningPath.findOne({ user: employeeId });

    if (!learningPath) {
      learningPath = new LearningPath({
        user: employeeId,
        courses: [{ course: courseId, status: 'not started', progress: 0 }]
      });
    } else if (!learningPath.courses.some(c => c.course.toString() === courseId)) {
      learningPath.courses.push({ course: courseId, status: 'not started', progress: 0 });
    }

    await learningPath.save();

    res.json({
      message: 'Course assigned to employee learning path successfully.',
      employeeId,
      courseId
    });
  } catch (error) {
    console.error('Error assigning course to learning path:', error);
    res.status(500).json({ message: 'Error assigning course', error: error.message });
  }
};



module.exports = { getMatchingTalents, exportToExcel, assignToProject, assignCourseToEmployee };
