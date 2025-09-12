const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
      console.log('🔍 Role check - User role:', req.user?.role, 'Allowed roles:', allowedRoles);
      if (!allowedRoles.includes(req.user.role)) {
        console.log('❌ Access denied - User role not in allowed roles');
        return res.status(403).json({ message: 'Access denied' });
      }
      console.log('✅ Access granted');
      next();
    };
  };
  
  module.exports = { authorizeRoles };
  