const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String, // Cloudinary URL
    path: String, // optional (legacy)
     publicId: String // ✅ store Cloudinary public_id
  },
  { _id: false }
);

const employeeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // links employee profile to user login
    },

    skills: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
      }
    }],
     interests: {
      type: [String],
      default: [],
    },

    address: { type: String, trim: true },

    phone: {
      type: String,
      trim: true,
      // minlength: [10, "Phone No. must be 10 digit long"],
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

    workExperience: {
      years: { type: Number, default: 0 },
      months: { type: Number, default: 0 },
      days: { type: Number, default: 0 }
    },

    // ✅ Birth Date
    birthDate: {
      type: Date,
      required: false,
    },

    // ✅ Gender
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", null], 
      required: false,
        default: null,
    },

    currentProject: { 
  type: mongoose.Schema.Types.ObjectId, 
  ref: "Project", 
  default: null 
},

    completedProjects: {
      type: Number,
      min: [0, "Completed projects cannot be negative"],
    },

    location: { type: String, trim: true },

    // ✅ New fields
    nationalId: {
      type: String,
      trim: true,
      unique: true, // optional, assuming each employee has a unique ID
      sparse: true,
    },

    maritalStatus: {
      type: String,
      enum: ["Single", "Married", "Divorced", "Widowed", "Other"],
      default: "Single",
    },

    nationality: { type: String, trim: true },

    bloodGroup: {
      type: String,
      enum: [
        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-",
        "Other",
        null
      ],
        default: null,
    },

    joiningDate: {
      type: Date,
      required: false,
    },

  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ✅ Custom birthDate formatting
employeeSchema.set("toJSON", {
  transform: function (doc, ret) {
    if (ret.birthDate) {
      ret.birthDate = ret.birthDate.toISOString().split("T")[0]; // "1998-07-21"
    }
    if (ret.joiningDate) {
      ret.joiningDate = ret.joiningDate.toISOString().split("T")[0]; // "2023-04-15"
    }
    return ret;
  }
});

// ✅ Virtual for experience details
employeeSchema.virtual("experienceDetails").get(function () {
  const { years, months, days } = this.workExperience || {};
  return {
    years: years || 0,
    months: months || 0,
    days: days || 0,
    description: `${years || 0} years, ${months || 0} months, ${days || 0} days`
  };
});

module.exports = mongoose.model("Employee", employeeSchema);