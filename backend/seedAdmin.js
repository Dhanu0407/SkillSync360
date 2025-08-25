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






/*
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        const existingAdmin = await User.findOne({ role: 'admin' });

        if (existingAdmin) {
            console.log('✅ Admin already exists');
            return;
        }

        // Hash the default password
        const hashedPassword = await bcrypt.hash('Admin@123', 10);

        const admin = new User({
            firstName: 'Default',
            lastName: 'Admin',
            email: 'ad@example.com',
            department: 'Management',
            role: 'admin',   // 👈 make sure this matches your model's enum
            employeeId: 'ADM001',
            skills: ['Leadership', 'Management'],
            status: 'Active',
           subrole: "superadmin",
            password: hashedPassword

        });

        await admin.save();
        console.log('✅ Default Admin created successfully');
    } catch (err) {
        console.error('❌ Error creating admin:', err.message);
    }
};

module.exports = seedAdmin;
*/