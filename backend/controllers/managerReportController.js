const Project = require('../models/Project');
const ApplicationProject = require('../models/ApplicationProject');
const Application = require('../models/Application');
const JobPost = require('../models/JobPost');
const Report = require('../models/managerReport'); // optional

// GET /api/reports/project-staffing-summary
exports.projectStaffingSummary = async (req, res) => {
  try {
    const statusQuery = (req.query.status || '').trim()
    const match = { createdBy: req.user._id } // Filter by manager who created the projects
    if (statusQuery && statusQuery.toLowerCase() !== 'all') {
      match.status = statusQuery
    }

    const projects = await Project.find(match)
      .select('title startDate endDate rolesRequired assignedEmployees')
      .populate({ path: 'assignedEmployees', select: 'firstName lastName email role' })
      .lean();

    const summary = projects.map(p => {
      const requiredTotal = (p.rolesRequired || []).reduce((s, r) => s + (r.count || 0), 0);
      const filledCount = (p.assignedEmployees || []).length;
      const fillPercentage = requiredTotal === 0 ? 0 : Math.round((filledCount / requiredTotal) * 100);

      return {
        projectId: p._id,
        title: p.title,
        startDate: p.startDate,
        endDate: p.endDate,
        requiredRoles: p.rolesRequired || [],
        requiredTotal,
        filledCount,
        fillPercentage,
        assignedEmployees: (p.assignedEmployees || []).map(e => ({
          id: e._id,
          name: `${e.firstName || ''} ${e.lastName || ''}`.trim(),
          email: e.email,
          role: e.role
        }))
      };
    });

    // Optionally save to DB
    await Report.create({ type: 'ProjectStaffingSummary', filters: { status: statusQuery || 'all' }, data: summary, generatedBy: req.user._id });

    return res.json({ success: true, data: summary });
  } catch (error) {
    console.error('[projectStaffingSummary] error', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reports/role-fill-rate?role=<roleName>&status=<status|all>
exports.roleFillRate = async (req, res) => {
  try {
    const filterRole = req.query.role;
    const statusQuery = (req.query.status || '').trim()
    const matchProjectStatus = {}
    if (statusQuery && statusQuery.toLowerCase() !== 'all') {
      matchProjectStatus.status = statusQuery
    }

    const requiredAgg = await Project.aggregate([
      { $match: { createdBy: req.user._id, ...matchProjectStatus } },
      { $unwind: '$rolesRequired' },
      { $group: { _id: '$rolesRequired.role', requiredCount: { $sum: '$rolesRequired.count' } } },
      { $project: { role: '$_id', requiredCount: 1, _id: 0 } }
    ]);

    const requiredMap = {};
    requiredAgg.forEach(r => { requiredMap[r.role] = r.requiredCount; });

    const matchApp = { status: 'Selected' };
    if (filterRole) matchApp.role = filterRole;

    const filledAgg = await ApplicationProject.aggregate([
      { $match: matchApp },
      { $lookup: { from: 'projects', localField: 'projectId', foreignField: '_id', as: 'project' } },
      { $unwind: '$project' },
      { $match: {
        'project.createdBy': req.user._id,
        ...(Object.keys(matchProjectStatus).length ? { 'project.status': matchProjectStatus.status } : {})
      } },
      { $group: { _id: '$role', filledCount: { $sum: 1 } } },
      { $project: { role: '$_id', filledCount: 1, _id: 0 } }
    ]);

    const filledMap = {};
    filledAgg.forEach(f => { filledMap[f.role] = f.filledCount; });

    const roles = new Set([...Object.keys(requiredMap), ...Object.keys(filledMap)]);
    const result = Array.from(roles).map(role => {
      const requiredCount = requiredMap[role] || 0;
      const filledCount = filledMap[role] || 0;
      const fillRate = requiredCount === 0 ? (filledCount > 0 ? 100 : 0) : Math.round((filledCount / requiredCount) * 100);
      return { role, requiredCount, filledCount, fillRate };
    });

    const final = filterRole ? result.filter(r => r.role === filterRole) : result;

    // Optionally save to DB
    await Report.create({ type: 'RoleFillRate', filters: { role: filterRole, status: statusQuery || 'all' }, data: final, generatedBy: req.user._id });

    return res.json({ success: true, data: final });
  } catch (error) {
    console.error('[roleFillRate] error', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reports/applied-applications-count
exports.getAppliedApplicationsCount = async (req, res) => {
  try {
    // Count applications with status "Applied" for projects created by this manager
    const count = await ApplicationProject.countDocuments({
      status: 'Applied',
      projectId: {
        $in: await Project.find({ createdBy: req.user._id }).distinct('_id')
      }
    });

    return res.json({ success: true, count });
  } catch (error) {
    console.error('[getAppliedApplicationsCount] error', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reports/pending-applications-count
exports.getPendingApplicationsCount = async (req, res) => {
  try {
    // Count applications with status "Pending" for job posts created by this manager
    const count = await Application.countDocuments({
      status: 'Pending',
      jobPostId: {
        $in: await JobPost.find({ postedBy: req.user._id }).distinct('_id')
      }
    });

    return res.json({ success: true, count });
  } catch (error) {
    console.error('[getPendingApplicationsCount] error', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
