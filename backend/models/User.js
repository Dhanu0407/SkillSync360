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

    // New Fields
    companyName: { type: String, trim: true, required: true }, // Added company name
    adminId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: function() { return this.role !== 'Admin'; } // Admins won't have an adminId
    },

    // ✅ Photo (Cloudinary support)
    photo: {
        public_id: { type: String },
        url: { type: String }
    },

    resetToken: { type: String },
    resetTokenExpiry: { type: Date },

    assignedManager: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: function() { return this.role === 'Employee'; } // Required only for employees
    },

    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    password: { type: String, required: true },

    // Optional profile fields
    address: { type: String, trim: true },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    linkedIn: { 
        type: String, 
        trim: true, 
        match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, 'Please enter a valid LinkedIn profile URL'] 
    },
    gitHub: { 
        type: String, 
        trim: true, 
        match: [/^https?:\/\/(www\.)?github\.com\/.*$/, 'Please enter a valid GitHub profile URL'] 
    },
    birthDate: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other', null], default: null },

    maritalStatus: { type: String, enum: ['Single', 'Married', 'Divorced', 'Widowed', 'Other', ''], default: '' },
    nationality: { type: String, trim: true },
    bloodGroup: { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-','Other',''], default: '' },
    nationalId: { type: String, trim: true },
    joiningDate: { type: Date },
    currentProject: { type: String, trim: true },
    completedProjects: { type: Number, min: 0, default: 0 },
    workExperience: {
        years: { type: Number, default: 0, min: 0 },
        months: { type: Number, default: 0, min: 0, max: 11 },
        days: { type: Number, default: 0, min: 0, max: 31 }
    },
    skills: { type: [String], default: [] }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

module.exports = mongoose.model('User', userSchema);
