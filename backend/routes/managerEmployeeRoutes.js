const express = require('express');
const router = express.Router();
const managerEmployeeController = require('../controllers/managerEmployeeController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Get all employees assigned to the logged-in manager
router.get('/my-employees', protect, authorizeRoles('Manager'), managerEmployeeController.getMyAssignedEmployees);

// Get specific employee details assigned to the manager
router.get('/my-employees/:employeeId', protect, authorizeRoles('Manager'), managerEmployeeController.getAssignedEmployeeById);

// Assign employee to manager (Admin only)
router.post('/assign-employee', protect, authorizeRoles('Admin'), managerEmployeeController.assignEmployeeToManager);

module.exports = router;