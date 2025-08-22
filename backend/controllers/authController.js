// controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');

const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // 1. Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 2. Check if employee is active
        if (user.status === 'Inactive') {
            return res.status(403).json({ message: 'Account is inactive. Contact Admin.' });
        }

        // 3. Check role for Admin
        if (user.role === "Admin") {
            if (!role) {
                return res.status(400).json({ message: "Role is required for Admin login" });
            }
            if (role !== "Admin") {
                return res.status(401).json({ message: "Role mismatch. Please login with correct role." });
            }
        }

        // 4. Compare password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: 'Invalid password' });
        }

        // 5. Return user + token
        res.json({
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            employeeId: user.employeeId,
            token: generateToken(user._id, user.role),
        });
    } catch (err) {
        console.error('❌ Login error:', err.message);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

module.exports = { login };
