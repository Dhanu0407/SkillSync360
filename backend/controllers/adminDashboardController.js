const User = require('../models/User');
const Course = require('../models/Course');
const Project = require('../models/Project');
const JobPost = require('../models/JobPost');
const Notification = require('../models/Notification');
const Application = require('../models/Application');

// Get comprehensive dashboard data for admin
const getDashboardData = async (req, res) => {
  try {
    // Fetch all data in parallel for better performance
    const [
      users,
      courses,
      projects,
      jobPosts,
      notifications,
      applications
    ] = await Promise.all([
      User.find().select('-password'),
      Course.find(),
      Project.find().populate('createdBy', 'firstName lastName email'),
      JobPost.find().populate('postedBy', 'firstName lastName email'),
      Notification.find(),
      Application.find()
    ]);

    // Calculate user statistics
    const totalUsers = users.length;
    const totalAdmins = users.filter(user => user.role === 'Admin').length;
    const totalManagers = users.filter(user => user.role === 'Manager').length;
    const totalEmployees = users.filter(user => user.role === 'Employee').length;
    const activeUsers = users.filter(user => user.status === 'Active').length;
    const inactiveUsers = users.filter(user => user.status === 'Inactive').length;

    // Calculate course statistics
    const totalCourses = courses.length;
    const coursesByLevel = {
      beginner: courses.filter(course => course.level === 'beginner').length,
      intermediate: courses.filter(course => course.level === 'intermediate').length,
      advanced: courses.filter(course => course.level === 'advanced').length
    };
    const coursesByCategory = courses.reduce((acc, course) => {
      const category = course.category || 'General';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    // Calculate project statistics
    const totalProjects = projects.length;
    const activeProjects = projects.filter(project => project.status === 'Active').length;
    const completedProjects = projects.filter(project => project.status === 'Completed').length;
    const draftProjects = projects.filter(project => project.status === 'Draft').length;
    const onHoldProjects = projects.filter(project => project.status === 'On-Hold').length;

    // Calculate job post statistics
    const totalJobPosts = jobPosts.length;
    const jobPostsByWorkType = {
      Remote: jobPosts.filter(job => job.workType === 'Remote').length,
      Onsite: jobPosts.filter(job => job.workType === 'Onsite').length,
      Hybrid: jobPosts.filter(job => job.workType === 'Hybrid').length
    };

    // Calculate notification statistics
    const totalNotifications = notifications.length;
    const unreadNotifications = notifications.filter(notif => !notif.isRead).length;
    const readNotifications = notifications.filter(notif => notif.isRead).length;

    // Calculate application statistics
    const totalApplications = applications.length;
    const pendingApplications = applications.filter(app => app.status === 'pending').length;
    const approvedApplications = applications.filter(app => app.status === 'approved').length;
    const rejectedApplications = applications.filter(app => app.status === 'rejected').length;

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentUsers = users
      .filter(user => new Date(user.createdAt) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(user => ({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
        department: user.department,
        employeeId: user.employeeId,
        createdAt: user.createdAt
      }));

    const recentProjects = projects
      .filter(project => new Date(project.createdAt) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const recentCourses = courses
      .filter(course => new Date(course.createdAt) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    // User growth over time (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const userGrowthData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const usersInMonth = users.filter(user => {
        const userDate = new Date(user.createdAt);
        return userDate >= startOfMonth && userDate <= endOfMonth;
      }).length;

      userGrowthData.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        count: usersInMonth
      });
    }

    // Project status distribution
    const projectStatusData = [
      { status: 'Active', count: activeProjects, percentage: totalProjects > 0 ? ((activeProjects / totalProjects) * 100).toFixed(1) : 0 },
      { status: 'Completed', count: completedProjects, percentage: totalProjects > 0 ? ((completedProjects / totalProjects) * 100).toFixed(1) : 0 },
      { status: 'Draft', count: draftProjects, percentage: totalProjects > 0 ? ((draftProjects / totalProjects) * 100).toFixed(1) : 0 },
      { status: 'On-Hold', count: onHoldProjects, percentage: totalProjects > 0 ? ((onHoldProjects / totalProjects) * 100).toFixed(1) : 0 }
    ];

    // Department distribution
    const departmentData = users.reduce((acc, user) => {
      const dept = user.department || 'Unassigned';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});

    // Skills distribution from courses
    const allSkills = courses.flatMap(course => course.skillsCovered || []);
    const skillsData = allSkills.reduce((acc, skill) => {
      acc[skill] = (acc[skill] || 0) + 1;
      return acc;
    }, {});

    // Top skills (most covered in courses)
    const topSkills = Object.entries(skillsData)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, count }));

    // Response data
    const dashboardData = {
      // Overview statistics
      overview: {
        totalUsers,
        totalAdmins,
        totalManagers,
        totalEmployees,
        activeUsers,
        inactiveUsers,
        totalCourses,
        totalProjects,
        totalJobPosts,
        totalNotifications,
        totalApplications,
        activeProjects,
        completedProjects,
        unreadNotifications,
        pendingApplications
      },

      // Detailed statistics
      statistics: {
        users: {
          total: totalUsers,
          byRole: {
            admins: totalAdmins,
            managers: totalManagers,
            employees: totalEmployees
          },
          byStatus: {
            active: activeUsers,
            inactive: inactiveUsers
          }
        },
        courses: {
          total: totalCourses,
          byLevel: coursesByLevel,
          byCategory: coursesByCategory
        },
        projects: {
          total: totalProjects,
          byStatus: {
            active: activeProjects,
            completed: completedProjects,
            draft: draftProjects,
            onHold: onHoldProjects
          },
          statusDistribution: projectStatusData
        },
        jobPosts: {
          total: totalJobPosts,
          byWorkType: jobPostsByWorkType
        },
        notifications: {
          total: totalNotifications,
          unread: unreadNotifications,
          read: readNotifications
        },
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          approved: approvedApplications,
          rejected: rejectedApplications
        }
      },

      // Recent activity
      recentActivity: {
        users: recentUsers,
        projects: recentProjects,
        courses: recentCourses
      },

      // Analytics data
      analytics: {
        userGrowth: userGrowthData,
        departmentDistribution: departmentData,
        topSkills,
        projectStatusDistribution: projectStatusData
      },

      // Raw data for detailed views
      rawData: {
        users: users.slice(0, 50), // Limit for performance
        courses: courses.slice(0, 50),
        projects: projects.slice(0, 50),
        jobPosts: jobPosts.slice(0, 50),
        notifications: notifications.slice(0, 50),
        applications: applications.slice(0, 50)
      }
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ 
      message: 'Error fetching dashboard data', 
      error: error.message 
    });
  }
};

// Get user analytics
const getUserAnalytics = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    // User growth over time
    const userGrowthData = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const usersInMonth = users.filter(user => {
        const userDate = new Date(user.createdAt);
        return userDate >= startOfMonth && userDate <= endOfMonth;
      });

      userGrowthData.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        total: usersInMonth.length,
        admins: usersInMonth.filter(u => u.role === 'Admin').length,
        managers: usersInMonth.filter(u => u.role === 'Manager').length,
        employees: usersInMonth.filter(u => u.role === 'Employee').length
      });
    }

    // Department distribution
    const departmentData = users.reduce((acc, user) => {
      const dept = user.department || 'Unassigned';
      if (!acc[dept]) {
        acc[dept] = { total: 0, admins: 0, managers: 0, employees: 0 };
      }
      acc[dept].total++;
      acc[dept][user.role.toLowerCase() + 's']++;
      return acc;
    }, {});

    res.json({
      userGrowth: userGrowthData,
      departmentDistribution: departmentData
    });
  } catch (error) {
    console.error('Error fetching user analytics:', error);
    res.status(500).json({ 
      message: 'Error fetching user analytics', 
      error: error.message 
    });
  }
};

// Get system health metrics
const getSystemHealth = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProjects,
      totalCourses,
      totalJobPosts,
      totalNotifications,
      totalApplications
    ] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments(),
      Course.countDocuments(),
      JobPost.countDocuments(),
      Notification.countDocuments(),
      Application.countDocuments()
    ]);

    // Calculate system health score (0-100)
    let healthScore = 100;
    
    // Deduct points for inactive users
    const inactiveUsers = await User.countDocuments({ status: 'Inactive' });
    if (inactiveUsers > 0) {
      healthScore -= Math.min((inactiveUsers / totalUsers) * 20, 20);
    }

    // Deduct points for on-hold projects
    const onHoldProjects = await Project.countDocuments({ status: 'On-Hold' });
    if (onHoldProjects > 0) {
      healthScore -= Math.min((onHoldProjects / totalProjects) * 15, 15);
    }

    // Deduct points for unread notifications
    const unreadNotifications = await Notification.countDocuments({ isRead: false });
    if (unreadNotifications > 0) {
      healthScore -= Math.min((unreadNotifications / totalNotifications) * 10, 10);
    }

    healthScore = Math.max(0, Math.round(healthScore));

    res.json({
      healthScore,
      metrics: {
        totalUsers,
        totalProjects,
        totalCourses,
        totalJobPosts,
        totalNotifications,
        totalApplications,
        inactiveUsers,
        onHoldProjects,
        unreadNotifications
      }
    });
  } catch (error) {
    console.error('Error fetching system health:', error);
    res.status(500).json({ 
      message: 'Error fetching system health', 
      error: error.message 
    });
  }
};

module.exports = {
  getDashboardData,
  getUserAnalytics,
  getSystemHealth
};
