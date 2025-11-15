const User = require('../models/User');
const Employee = require('../models/Employee');
const { notifyNewEmployeeAssignment } = require('./managerNotificationController');

// Get all employees assigned to the logged-in manager
const getMyAssignedEmployees = async (req, res) => {
    try {
        // Find all employees assigned to this manager
        const employees = await User.find({
            assignedManager: req.user._id,
            role: 'Employee',
            status: 'Active'
        })
            .select('-password') // Exclude password field
            .populate('assignedManager', 'firstName lastName employeeId email')
            .sort({ firstName: 1, lastName: 1 }); // Sort by name

        // Get additional employee profile data
        const employeesWithProfiles = await Promise.all(
            employees.map(async (employee) => {
                const employeeProfile = await Employee.findOne({ userId: employee._id });

                return {
                    _id: employee._id,
                    firstName: employee.firstName,
                    lastName: employee.lastName,
                    email: employee.email,
                    employeeId: employee.employeeId,
                    department: employee.department,
                    subrole: employee.subrole,
                    status: employee.status,
                    assignedManager: employee.assignedManager,
                    skills: employee.skills || [],
                    profile: employeeProfile || null
                };
            })
        );

        res.json({
            success: true,
            message: 'Assigned employees retrieved successfully',
            count: employeesWithProfiles.length,
            employees: employeesWithProfiles
        });
    } catch (error) {
        console.error('Error fetching assigned employees:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assigned employees',
            error: error.message
        });
    }
};

// Get specific employee details assigned to the manager
const getAssignedEmployeeById = async (req, res) => {
    try {
        const { employeeId } = req.params;

        // Find employee assigned to this manager
        const employee = await User.findOne({
            _id: employeeId,
            assignedManager: req.user._id,
            role: 'Employee'
        })
            .select('-password')
            .populate('assignedManager', 'firstName lastName employeeId email');

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found or not assigned to you'
            });
        }

        // Get employee profile data
        const employeeProfile = await Employee.findOne({ userId: employee._id });

        res.json({
            success: true,
            message: 'Employee details retrieved successfully',
            employee: {
                _id: employee._id,
                firstName: employee.firstName,
                lastName: employee.lastName,
                email: employee.email,
                employeeId: employee.employeeId,
                department: employee.department,
                subrole: employee.subrole,
                status: employee.status,
                assignedManager: employee.assignedManager,
                skills: employee.skills || [],
                profile: employeeProfile || null
            }
        });
    } catch (error) {
        console.error('Error fetching employee details:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching employee details',
            error: error.message
        });
    }
};

// Assign employee to manager
const assignEmployeeToManager = async (req, res) => {
    try {
        const { employeeId, managerId } = req.body;

        // Validate employee exists
        const employee = await User.findById(employeeId);
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Validate manager exists
        const manager = await User.findById(managerId);
        if (!manager || manager.role !== 'Manager') {
            return res.status(404).json({
                success: false,
                message: 'Manager not found'
            });
        }

        // Update employee's assigned manager
        employee.assignedManager = managerId;
        await employee.save();

        // Create notification for manager
        try {
            const employeeName = `${employee.firstName} ${employee.lastName}`;
            await notifyNewEmployeeAssignment(managerId, employeeName, employeeId);
        } catch (notificationError) {
            console.error('Error creating employee assignment notification:', notificationError);
        }

        // Notify employee about assigned manager
        try {
            const { createNotificationForEvent } = require('./EmployeeNotificationController');
            const managerName = `${manager.firstName} ${manager.lastName}`;
            await createNotificationForEvent(
                employee._id,
                'manager_assigned',
                'Manager Assigned',
                `You have been assigned to ${managerName}.`,
                null,
                'medium'
            );
        } catch (empNotifError) {
            console.error('Error creating employee manager assignment notification:', empNotifError);
        }

        res.json({
            success: true,
            message: 'Employee assigned to manager successfully',
            employee: {
                _id: employee._id,
                firstName: employee.firstName,
                lastName: employee.lastName,
                email: employee.email,
                assignedManager: managerId
            }
        });
    } catch (error) {
        console.error('Error assigning employee to manager:', error);
        res.status(500).json({
            success: false,
            message: 'Error assigning employee to manager',
            error: error.message
        });
    }
};

module.exports = {
    getMyAssignedEmployees,
    getAssignedEmployeeById,
    assignEmployeeToManager
};