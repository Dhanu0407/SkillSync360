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
    skills: { type: [String], default: [] },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    password: { type: String, required: true },


     address: {
    type: String,
    trim: true,
  },
  

  phone: {
    type: String,
    required: true,
    trim: true,
    minlength: [10, "Phone No.  must be 10 digit long"]
  },



    linkedIn: { 
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, "Please enter a valid LinkedIn profile URL"],
    },

    gitHub: { 
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?github\.com\/.*$/, "Please enter a valid GitHub profile URL"],
    },

    resume: { 
      type: String, 
      trim: true,
      match: [/^https?:\/\/.*\.(pdf|doc|docx)$/, "Resume must be a valid link ending in .pdf, .doc, or .docx"]
    }
  },
  { timestamps: true }
);



// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

module.exports = mongoose.model('User', userSchema);
