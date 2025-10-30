const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    department: { type: String },
    role: { type: String, enum: ['Admin', 'Manager', 'Employee'], default: 'Employee' },
    subrole: { type: String, default: '' }, // For employees only
    employeeId: { type: String, unique: true }, // Auto-generated ID like EMP001, MGR001
   
   resetToken: { type: String },
resetTokenExpiry: { type: Date },

    assignedManager: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: function() { return this.role === 'Employee'; } // Required only for employees
    },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    password: { type: String, required: true }
});


// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

module.exports = mongoose.model('User', userSchema);