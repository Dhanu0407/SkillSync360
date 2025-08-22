
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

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
        return this.role === "employee"; // required only for employees
      },
      default: "",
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

    assignedManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.role === "employee";
      },
    },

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

    photo: { type: String, trim: true },

    workExperience: 
      {
        /*company: { type: String, trim: true },
        position: { type: String, trim: true },
        startDate: { type: Date },
        endDate: { type: Date }, // null if still working
        description: { type: String, trim: true },*/


         type: Number,
      //default: 0,
      min: [0, "Work Experiance  cannot be negative"],
      },
    

    certifications: [
      {
        name: { type: String, trim: true },
       
      },
    ],

    currentProject: { type: String, trim: true },

     completedProjects: {
      type: Number,
      //default: 0,
      min: [0, "Completed projects cannot be negative"],
    },

    location: { type: String, trim: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);
/*
// 🔹 Virtual field to calculate work experience in years, months, days
userSchema.virtual("experienceDetails").get(function () {
  if (!this.workExperience || this.workExperience.length === 0) return [];

  return this.workExperience.map((exp) => {
    if (!exp.startDate) return null;

    const start = new Date(exp.startDate);
    const end = exp.endDate ? new Date(exp.endDate) : new Date(); // if no endDate, take today

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return {
      company: exp.company,
      position: exp.position,
      duration: `${years} years, ${months} months, ${days} days`,
    };
  });
});*/



userSchema.virtual("experienceDetails").get(function () {
  if (!this.workExperience || this.workExperience <= 0) {
    return { years: 0, months: 0, description: "No experience" };
  }

  const years = Math.floor(this.workExperience);
  const months = Math.round((this.workExperience - years) * 12);

  return {
    years,
    months,
    description: `${years} years, ${months} months`
  };
});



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
