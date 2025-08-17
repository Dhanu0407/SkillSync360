const User = require('./models/User');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        const existingAdmin = await User.findOne({ role: 'Admin' });

        if (existingAdmin) {
            console.log('✅ Admin already exists');
            return;
        }

        const admin = new User({
            firstName: 'Default',
            lastName: 'Admin',
            email: 'admin@example.com',
            department: 'Management',
            role: 'Admin',
            employeeId: 'ADM001',
            skills: ['Leadership', 'Management'],
            status: 'Active',
            password: 'Admin@123'
        });

        await admin.save();
        console.log('✅ Default Admin created successfully');
    } catch (err) {
        console.error('❌ Error creating admin:', err.message);
    }
};

module.exports = seedAdmin;
