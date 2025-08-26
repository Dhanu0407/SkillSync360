
const mongoose = require("mongoose");
const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String, // Cloudinary URL
    path: String // optional (legacy)
  },
  { _id: false }
);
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


     resume: fileSchema,
    certifications: [fileSchema],
    photo: fileSchema,
  

   photo: fileSchema,

   /* workExperience: 
      {
        

         type: Number,
      //default: 0,
      min: [0, "Work Experiance  cannot be negative"],
      },*/

      workExperience: {
  years: { type: Number, default: 0 },
  months: { type: Number, default: 0 },
  days: { type: Number, default: 0 }
},
    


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



userSchema.virtual("experienceDetails").get(function () {
  const { years, months, days } = this.workExperience || {};
  return {
    years: years || 0,
    months: months || 0,
    days: days || 0,
    description: `${years || 0} years, ${months || 0} months, ${days || 0} days`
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
