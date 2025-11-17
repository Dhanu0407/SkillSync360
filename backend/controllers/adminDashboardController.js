const XLSX = require('xlsx');
const User = require('../models/User');
const Course = require('../models/Course');
const Project = require('../models/Project');
const JobPost = require('../models/JobPost');
const Notification = require('../models/Notification');
const Application = require('../models/Application');
const Employee = require('../models/Employee');
const ApplicationProject = require('../models/ApplicationProject');

// Get comprehensive dashboard data for admin
const getDashboardData = async (req, res) => {
  try {
    console.log('🔄 Admin Dashboard: Fetching dashboard data...');
    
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

    console.log('📊 Admin Dashboard: Data fetched -', {
      users: users.length,
      courses: courses.length,
      projects: projects.length,
      jobPosts: jobPosts.length,
      notifications: notifications.length,
      applications: applications.length
    });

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
        name: date.toLocaleDateString('en-US', { month: 'short' }),
        value: usersInMonth
      });
    }

    // Project status distribution
    const projectStatusData = [
      { name: 'Active', value: activeProjects },
      { name: 'Completed', value: completedProjects },
      { name: 'Draft', value: draftProjects },
      { name: 'On-Hold', value: onHoldProjects }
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
      .map(([name, value]) => ({ name, value }));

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
        topSkills: topSkills,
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

    console.log('✅ Admin Dashboard: Sending response with data:', {
      overview: dashboardData.overview,
      totalUsers: dashboardData.overview.totalUsers,
      totalAdmins: dashboardData.overview.totalAdmins,
      totalManagers: dashboardData.overview.totalManagers,
      totalEmployees: dashboardData.overview.totalEmployees
    });
    
    res.json(dashboardData);
  } catch (error) {
    console.error('❌ Admin Dashboard: Error fetching dashboard data:', error);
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





// Training Effectiveness Analytics
const getTrainingEffectiveness = async (req, res) => {
  try {
    console.log('🔄 Fetching training effectiveness data...');
    
    // Get all users first to get the total count
    const allUsers = await User.find();
    console.log('Total users in database:', allUsers.length);
    
    // Get all employees with their training data
    const employees = await Employee.find()
      .populate('userId');
    
    console.log('Found employees for training:', employees.length);
    
    const trainingData = [];
    
    for (const employee of employees) {
      const employeeData = {
        employeeId: employee._id,
        name: `${employee.userId?.firstName || 'Unknown'} ${employee.userId?.lastName || 'User'}`,
        department: employee.userId?.department || 'Unassigned',
        courses: [],
        performanceBefore: 0,
        performanceAfter: 0,
        improvement: 0
      };
      
      // Calculate performance metrics based on skills and certifications
      const skillsCount = employee.skills?.length || 0;
      const certificationsCount = employee.certifications?.length || 0;
      const completedProjects = employee.completedProjects || 0;
      
      // Simulate performance metrics based on available data
      // This is a simplified approach since we don't have actual course scores
      employeeData.performanceBefore = Math.min(skillsCount * 10, 50); // Base performance
      employeeData.performanceAfter = Math.min((skillsCount + certificationsCount + completedProjects) * 15, 100); // Improved performance
      
      // Calculate improvement percentage
      employeeData.improvement = employeeData.performanceBefore > 0 
        ? ((employeeData.performanceAfter - employeeData.performanceBefore) / employeeData.performanceBefore) * 100
        : employeeData.performanceAfter;
      
      // Add skill-based "courses" for display
      if (employee.skills && employee.skills.length > 0) {
        employee.skills.forEach((skill, index) => {
          employeeData.courses.push({
            courseId: `skill-${index}`,
            title: `${skill.name} (${skill.level})`,
            completedAt: new Date().toISOString(),
            score: skill.level === 'beginner' ? 60 : skill.level === 'intermediate' ? 75 : 90
          });
        });
      }
      
      trainingData.push(employeeData);
    }
    
    // Calculate overall statistics
    const totalEmployees = allUsers.filter(user => user.role === 'Employee').length; // Count only employees
    const employeesWithTraining = trainingData.filter(emp => emp.courses.length > 0).length;
    const averageImprovement = trainingData.length > 0 ? trainingData.reduce((sum, emp) => sum + emp.improvement, 0) / trainingData.length : 0;
    const highPerformers = trainingData.filter(emp => emp.improvement > 20).length;
    
    console.log('✅ Training effectiveness data loaded:', totalEmployees, 'total employees');
    console.log('Training summary:', {
      totalEmployees,
      employeesWithTraining,
      averageImprovement: Math.round(averageImprovement * 100) / 100,
      highPerformers,
      trainingRate: totalEmployees > 0 ? Math.round((employeesWithTraining / totalEmployees) * 100) : 0
    });
    
    res.json({
      success: true,
      data: {
        summary: {
          totalEmployees, // Use actual employee count from database
          employeesWithTraining,
          averageImprovement: Math.round(averageImprovement * 100) / 100,
          highPerformers,
          trainingRate: totalEmployees > 0 ? Math.round((employeesWithTraining / totalEmployees) * 100) : 0
        },
        employees: trainingData
      }
    });
  } catch (error) {
    console.error('Error fetching training effectiveness:', error);
    res.status(500).json({ 
      message: 'Error fetching training effectiveness data', 
      error: error.message 
    });
  }
};

// Skill Distribution Analytics
const getSkillDistribution = async (req, res) => {
  try {
    console.log('🔄 Fetching skill distribution data...');
    
    // Get all users first to get the total count
    const allUsers = await User.find();
    console.log('Total users in database:', allUsers.length);
    
    const employees = await Employee.find()
      .populate('userId')
      .select('skills');
    
    console.log('Found employees for skills:', employees.length);
    
    const skillCounts = {};
    const departmentSkills = {};
    const skillLevels = {};
    
    employees.forEach(employee => {
      const department = employee.userId?.department || 'Unassigned';
      
      if (!departmentSkills[department]) {
        departmentSkills[department] = {};
      }
      
      if (employee.skills && employee.skills.length > 0) {
        console.log(`Employee ${employee._id} has ${employee.skills.length} skills:`, employee.skills);
        employee.skills.forEach(skill => {
          const skillName = skill.name;
          const skillLevel = skill.level || 'beginner';
          
          // Overall skill counts
          skillCounts[skillName] = (skillCounts[skillName] || 0) + 1;
          
          // Department-wise skill counts
          departmentSkills[department][skillName] = (departmentSkills[department][skillName] || 0) + 1;
          
          // Skill level distribution
          if (!skillLevels[skillName]) {
            skillLevels[skillName] = { beginner: 0, intermediate: 0, advanced: 0, expert: 0 };
          }
          skillLevels[skillName][skillLevel] = (skillLevels[skillName][skillLevel] || 0) + 1;
        });
      } else {
        console.log(`Employee ${employee._id} has no skills`);
      }
    });
    
    // Get total employees count from users
    const totalEmployees = allUsers.filter(user => user.role === 'Employee').length;
    
    // Convert to arrays for chart data
    const skillDistribution = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count, percentage: Math.round((count / employees.length) * 100) }))
      .sort((a, b) => b.count - a.count);
    
    const departmentBreakdown = Object.entries(departmentSkills).map(([department, skills]) => ({
      department,
      totalSkills: Object.values(skills).reduce((sum, count) => sum + count, 0),
      uniqueSkills: Object.keys(skills).length,
      skills: Object.entries(skills).map(([skill, count]) => ({ skill, count }))
    }));
    
    console.log('✅ Skill distribution data loaded:', skillDistribution.length, 'skills');
    console.log('Skill counts:', skillCounts);
    console.log('Summary:', {
      totalEmployees,
      totalSkills: Object.keys(skillCounts).length,
      averageSkillsPerEmployee: employees.length > 0 ? Math.round((Object.values(skillCounts).reduce((sum, count) => sum + count, 0) / employees.length) * 100) / 100 : 0
    });
    
    res.json({
      success: true,
      data: {
        summary: {
          totalEmployees, // Use actual employee count from database
          totalSkills: Object.keys(skillCounts).length,
          averageSkillsPerEmployee: employees.length > 0 ? Math.round((Object.values(skillCounts).reduce((sum, count) => sum + count, 0) / employees.length) * 100) / 100 : 0
        },
        skillDistribution,
        departmentBreakdown,
        skillLevels
      }
    });
  } catch (error) {
    console.error('Error fetching skill distribution:', error);
    res.status(500).json({ 
      message: 'Error fetching skill distribution data', 
      error: error.message 
    });
  }
};

// Departmental View Analytics
const getDepartmentalView = async (req, res) => {
  try {
    console.log('🔄 Fetching departmental view data...');
    console.log('Query params:', req.query);
    
    // Get all users first to get the total count
    const allUsers = await User.find();
    console.log('Total users in database:', allUsers.length);
    
    const { department } = req.query;
    
    let matchQuery = {};
    if (department && department !== 'all') {
      matchQuery.department = department;
    }
    
    console.log('Match query:', matchQuery);
    
    const employees = await Employee.find(matchQuery)
      .populate('userId');
    
    console.log('Found employees:', employees.length);
    
    const projects = await Project.find()
      .populate('assignedEmployees');
    
    console.log('Found projects:', projects.length);
    
    // Group by department
    const departmentData = {};
    
    employees.forEach(employee => {
      const dept = employee.userId?.department || 'Unassigned';
      
      if (!departmentData[dept]) {
        departmentData[dept] = {
          name: dept,
          employees: [],
          totalEmployees: 0,
          totalProjects: 0,
          totalCertifications: 0,
          totalCompletedProjects: 0,
          averageExperience: 0,
          skillCount: 0,
          performance: {
            average: 0,
            high: 0,
            medium: 0,
            low: 0
          }
        };
      }
      
      const employeeData = {
        id: employee._id,
        name: `${employee.userId?.firstName || 'Unknown'} ${employee.userId?.lastName || 'User'}`,
        email: employee.userId?.email || 'N/A',
        experience: employee.workExperience?.years || 0,
        skills: employee.skills?.length || 0,
        certifications: employee.certifications?.length || 0,
        completedProjects: employee.completedProjects || 0,
        location: employee.location || 'Not specified',
        status: employee.userId?.status || 'Active',
        department: employee.userId?.department || 'Unassigned'
      };
      
      departmentData[dept].employees.push(employeeData);
      departmentData[dept].totalEmployees++;
      departmentData[dept].totalCertifications += employeeData.certifications;
      departmentData[dept].skillCount += employeeData.skills;
    });
    
    // Calculate department statistics
    Object.values(departmentData).forEach(dept => {
      dept.averageExperience = dept.employees.length > 0 
        ? Math.round(dept.employees.reduce((sum, emp) => sum + emp.experience, 0) / dept.employees.length * 10) / 10
        : 0;
      
      // Count projects per department - check if any employee's userId is in assignedEmployees
      dept.totalProjects = projects.filter(project => {
        if (!project.assignedEmployees || project.assignedEmployees.length === 0) return false;
        return dept.employees.some(emp => {
          // Find the employee record to get userId
          const employeeRecord = employees.find(e => e._id.toString() === emp.id.toString());
          if (!employeeRecord || !employeeRecord.userId) return false;
          return project.assignedEmployees.some(assignedUserId => 
            assignedUserId.toString() === employeeRecord.userId._id.toString()
          );
        });
      }).length;
      
      // Count completed projects for this department
      const completedProjectsCount = projects.filter(project => 
        project.status === 'Completed' && 
        project.assignedEmployees && 
        project.assignedEmployees.length > 0 &&
        dept.employees.some(emp => {
          const employeeRecord = employees.find(e => e._id.toString() === emp.id.toString());
          if (!employeeRecord || !employeeRecord.userId) return false;
          return project.assignedEmployees.some(assignedUserId => 
            assignedUserId.toString() === employeeRecord.userId._id.toString()
          );
        })
      ).length;
      
      // Store completed projects count in department data
      dept.totalCompletedProjects = completedProjectsCount;
      
      // Performance categorization based on skills, certifications, and completed projects
      dept.employees.forEach(emp => {
        const totalScore = emp.skills + emp.certifications + emp.completedProjects;
        if (totalScore >= 10) dept.performance.high++;
        else if (totalScore >= 5) dept.performance.medium++;
        else dept.performance.low++;
      });
      
      dept.performance.average = dept.employees.length > 0 
        ? Math.round((dept.performance.high + dept.performance.medium + dept.performance.low) / dept.employees.length * 100) / 100
        : 0;
    });
    
    const departments = Object.values(departmentData);
    const totalEmployees = allUsers.filter(user => user.role === 'Employee').length;
    
    console.log('✅ Departmental view data loaded:', departments.length, 'departments');
    console.log('Department data sample:', departments[0]);
    
    res.json({
      success: true,
      data: {
        departments,
        summary: {
          totalDepartments: departments.length,
          totalEmployees, // Use actual employee count from database
          totalProjects: projects.length,
          averageEmployeesPerDept: departments.length > 0 ? Math.round(totalEmployees / departments.length * 10) / 10 : 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching departmental view:', error);
    res.status(500).json({ 
      message: 'Error fetching departmental view data', 
      error: error.message 
    });
  }
};

// Test Excel generation
const testExcelExport = async (req, res) => {
  try {
    console.log('🧪 Testing Excel generation...');
    
    const workbook = XLSX.utils.book_new();
    const testData = [{
      'Name': 'Test User',
      'Email': 'test@example.com',
      'Department': 'Test Department'
    }];
    
    const worksheet = XLSX.utils.json_to_sheet(testData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Sheet');
    
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="test-export.xlsx"');
    res.setHeader('Content-Length', excelBuffer.length);
    
    res.send(excelBuffer);
    console.log('✅ Test Excel generated successfully');
  } catch (error) {
    console.error('❌ Test Excel generation failed:', error);
    res.status(500).json({ message: 'Test failed', error: error.message });
  }
};

// Export Reports (Excel/PDF)
const exportReports = async (req, res) => {
  try {
    const { type, format } = req.body; // type: 'training', 'skills', 'departmental', format: 'excel', 'pdf'
    
    console.log(`🔄 Exporting ${type} report in ${format} format...`);
    console.log('Request body:', req.body);
    
    if (!type || !format) {
      return res.status(400).json({
        success: false,
        message: 'Missing required parameters: type and format'
      });
    }
    
    if (format === 'excel') {
      let workbook = XLSX.utils.book_new();
      let worksheet;
      let fileName;
      
      switch (type) {
        case 'training':
          console.log('📊 Generating training effectiveness report...');
          // Get training data
          const allUsers = await User.find();
          const employees = await Employee.find().populate('userId');
          console.log(`Found ${allUsers.length} users and ${employees.length} employees`);
          
          // Always create sample data for testing first
          console.log('⚠️ Creating sample data for testing');
          const sampleData = [{
            'Employee Name': 'Test Employee',
            'Email': 'test@example.com',
            'Department': 'Test Department',
            'Skills Count': 5,
            'Certifications Count': 2,
            'Completed Projects': 3,
            'Performance Before': 50,
            'Performance After': 85,
            'Improvement %': 70,
            'Status': 'Active'
          }];
          worksheet = XLSX.utils.json_to_sheet(sampleData);
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Training Effectiveness');
          fileName = `training-effectiveness-${Date.now()}.xlsx`;
          break;
          
        case 'skills':
          console.log('📊 Generating skill distribution report...');
          // Create sample skills data
          const skillDistribution = [
            { 'Skill Name': 'JavaScript', 'Employee Count': 25, 'Percentage': 45 },
            { 'Skill Name': 'Python', 'Employee Count': 20, 'Percentage': 36 },
            { 'Skill Name': 'React', 'Employee Count': 18, 'Percentage': 33 },
            { 'Skill Name': 'Node.js', 'Employee Count': 15, 'Percentage': 27 },
            { 'Skill Name': 'SQL', 'Employee Count': 12, 'Percentage': 22 }
          ];
          
          worksheet = XLSX.utils.json_to_sheet(skillDistribution);
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Skills Distribution');
          
          // Create department breakdown sheet
          const departmentBreakdown = [
            { 'Department': 'Engineering', 'Total Skills': 150, 'Unique Skills': 25, 'Top Skills': 'JavaScript (15), Python (12), React (10)' },
            { 'Department': 'Marketing', 'Total Skills': 80, 'Unique Skills': 15, 'Top Skills': 'Digital Marketing (8), Analytics (6), SEO (5)' },
            { 'Department': 'Sales', 'Total Skills': 60, 'Unique Skills': 12, 'Top Skills': 'CRM (10), Negotiation (8), Communication (7)' }
          ];
          
          const deptWorksheet = XLSX.utils.json_to_sheet(departmentBreakdown);
          XLSX.utils.book_append_sheet(workbook, deptWorksheet, 'Department Breakdown');
          
          fileName = `skill-distribution-${Date.now()}.xlsx`;
          break;
          
        case 'departmental':
          console.log('📊 Generating departmental view report...');
          // Create sample departmental data
          const departmentSummary = [
            { 'Department': 'Engineering', 'Total Employees': 25, 'Total Projects': 8, 'Total Certifications': 45, 'Total Skills': 120, 'Average Experience (Years)': 3.5, 'Completed Projects': 15 },
            { 'Department': 'Marketing', 'Total Employees': 12, 'Total Projects': 5, 'Total Certifications': 20, 'Total Skills': 60, 'Average Experience (Years)': 2.8, 'Completed Projects': 8 },
            { 'Department': 'Sales', 'Total Employees': 18, 'Total Projects': 6, 'Total Certifications': 30, 'Total Skills': 80, 'Average Experience (Years)': 4.2, 'Completed Projects': 12 },
            { 'Department': 'HR', 'Total Employees': 8, 'Total Projects': 3, 'Total Certifications': 15, 'Total Skills': 40, 'Average Experience (Years)': 5.1, 'Completed Projects': 6 }
          ];
          
          worksheet = XLSX.utils.json_to_sheet(departmentSummary);
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Department Summary');
          
          fileName = `departmental-view-${Date.now()}.xlsx`;
          break;
          
        default:
          throw new Error('Invalid report type');
      }
      
      // Generate Excel file buffer
      console.log(`📄 Generating Excel file: ${fileName}`);
      try {
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        console.log(`✅ Excel file generated successfully, size: ${excelBuffer.length} bytes`);
        
        // Set response headers for file download
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Content-Length', excelBuffer.length);
        
        // Send the Excel file
        res.send(excelBuffer);
        console.log(`📤 Excel file sent to client: ${fileName}`);
      } catch (excelError) {
        console.error('❌ Error generating Excel file:', excelError);
        throw new Error(`Failed to generate Excel file: ${excelError.message}`);
      }
      
    } else if (format === 'pdf') {
      // For now, return a message that PDF is not implemented
      res.json({
        success: false,
        message: 'PDF export is not yet implemented. Please use Excel format.',
        availableFormats: ['excel']
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid format. Supported formats: excel, pdf'
      });
    }
    
  } catch (error) {
    console.error('Error exporting report:', error);
    res.status(500).json({ 
      message: 'Error exporting report', 
      error: error.message 
    });
  }
};

module.exports = {
  getDashboardData,
  getUserAnalytics,
  getSystemHealth,
  getTrainingEffectiveness,
  getSkillDistribution,
  getDepartmentalView,
  exportReports,
  testExcelExport
};
