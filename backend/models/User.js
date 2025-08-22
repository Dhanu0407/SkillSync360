const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    department: { type: String, required: true },

    role: { type: String, enum: ['Admin', 'Manager', 'Employee'], default: 'Employee' },
    subrole: { type: String, default: '' }, // employee fills later
    employeeId: { type: String, unique: true }, // auto-generated (EMP001, MGR001)

    skills: { type: [String], default: [] }, // employee fills later
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },

    password: { type: String, required: true },

    aboutMe: { type: String, default: '' },
    education: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
    projects: { type: [String], default: [] },
    experience: { type: String, default: '' },
    profilePicture: { type: String, default: '' }
  },
  { timestamps: true }
);

// 🔹 Pre-save hook for password hashing
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔹 Auto-generate Employee ID
userSchema.pre('save', async function (next) {
  if (this.employeeId) return next();

  let prefix = 'EMP';
  if (this.role === 'Manager') prefix = 'MGR';
  if (this.role === 'Admin') prefix = 'ADM';

  const count = await mongoose.model('User').countDocuments({ role: this.role });
  this.employeeId = `${prefix}${String(count + 1).padStart(3, '0')}`;
  next();
});

module.exports = mongoose.model('User', userSchema);
