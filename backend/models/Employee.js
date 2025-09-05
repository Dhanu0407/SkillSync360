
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

const employeeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // links employee profile to user login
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
      //minlength: [10, "Phone No. must be 10 digit long"],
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

    // ✅ Birth Date (store as Date instead of years/months/days)
    birthDate: {
      type: Date,
      required: false,
    },

    // ✅ Gender (restrict to values)
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: false,
    },
    currentProject: { type: String, trim: true },

    completedProjects: {
      type: Number,
      min: [0, "Completed projects cannot be negative"],
    },

    location: { type: String, trim: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

employeeSchema.set("toJSON", {
  transform: function (doc, ret) {
    if (ret.birthDate) {
      ret.birthDate = ret.birthDate.toISOString().split("T")[0]; // "1998-07-21"
    }
    return ret;
  }
});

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
