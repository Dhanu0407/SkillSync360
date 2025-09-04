const { authorizeRoles } = require('./roleMiddleware');

// Special middleware to guard report endpoints
exports.reportAccess = authorizeRoles('Manager', 'Admin');
