const express = require('express');
const router = express.Router();
const { login, requestPasswordReset, resetPassword } = require('../controllers/authController');

router.post('/login', login);
//router.post('/password-reset-request', requestPasswordReset);
router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
