const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  const jwtSecret = process.env.JWT_SECRET || 'default-jwt-secret-change-in-production';
  return jwt.sign({ id, role }, jwtSecret, { expiresIn: '30d' });
};

module.exports = generateToken;
