
const mongoose = require("mongoose");
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },

    lastName: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
    },

    department: { type: String, required: true, trim: true },

    role: {
      type: String,
      required: true,
      enum: ["employee", "projectManager", "admin"],
      default: "employee",
    },

    subrole: {
  type: String,
  required: function () {
    return this.role === 'employee';   // required only for employees
  },
  default: ''   // safe default for managers/admins
},

    employeeId: {
      type: String,
      unique: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    // 🔹 Assign project manager (only if role = employee)
    assignedManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.role === "employee";
      },
    },

    // Optional profile fields
    skills: {
      type: [String],
      validate: {
        validator: function (arr) {
          return !arr || arr.length <= 50;
        },
        message: "You can specify up to 50 skills only",
      },
    },

    address: { type: String, trim: true },

    phone: {
      type: String,
      
      trim: true,
      minlength: [10, "Phone No. must be 10 digit long"],
    },

    linkedIn: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/(www\.)?linkedin\.com\/.*$/,
        "Please enter a valid LinkedIn profile URL",
      ],
    },

    gitHub: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/(www\.)?github\.com\/.*$/,
        "Please enter a valid GitHub profile URL",
      ],
    },

    resume: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/.*\.(pdf|doc|docx)$/,
        "Resume must be a valid link ending in .pdf, .doc, or .docx",
      ],
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});
module.exports =
  mongoose.models.User || mongoose.model("User", userSchema);
