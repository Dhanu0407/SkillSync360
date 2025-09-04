const JobPost = require("../models/JobPost");

const validateJobPost = (data) => {
  const errors = [];

  if (!data.title || data.title.trim().length < 3) {
    errors.push("Title is required and must be at least 3 characters");
  }

  if (!data.position || data.position.trim().length < 2) {
    errors.push("Position is required and must be at least 2 characters");
  }

  if (!data.description || data.description.trim().length < 10) {
    errors.push("Description is required and must be at least 10 characters");
  }

  if (
    data.experienceRequired === undefined ||
    isNaN(data.experienceRequired) ||
    Number(data.experienceRequired) < 0
  ) {
    errors.push("Experience required must be a valid non-negative number");
  }

  if (
    !data.workType ||
    !["Remote", "Onsite", "Hybrid"].includes(data.workType)
  ) {
    errors.push("Work type must be one of: remote, onsite, hybrid");
  }

  if (!data.skills || !Array.isArray(data.skills) || data.skills.length === 0) {
    errors.push("At least one skill is required");
  }

  if (!data.location || data.location.trim().length < 2) {
    errors.push("Location is required");
  }

  if (
    data.salaryRange &&
    (typeof data.salaryRange.min !== "number" ||
      typeof data.salaryRange.max !== "number" ||
      data.salaryRange.min < 0 ||
      data.salaryRange.max < data.salaryRange.min)
  ) {
    errors.push("Salary range must have valid min and max values");
  }

  return errors;
};

// Create new JobPost
const createJobPost = async (req, res) => {
  try {
    const {
      title,
      position,
      description,
      experienceRequired,
      workType,
      skills,
      location,
      salaryRange,
    } = req.body;

    const errors = validateJobPost(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // ✅ Construct JobPost
    const job = new JobPost({
      title,
      position,
      description,
      experienceRequired,
      workType,
      skills,
      location,
      salaryRange,
      postedBy: req.user ? req.user.id : null, // only if using auth
    });
    const newJobPost = new JobPost(job);
    await newJobPost.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all JobPost (Manager/Admin)
const getAllJobPosts = async (req, res) => {
  try {
    const job = await JobPost.find().populate(
      "postedBy",
      "firstName lastName email role"
    );
    res.json(job);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching jobPosts", error: error.message });
  }
};

// Get single JobPost overview
const getJobPostById = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate(
      "postedBy",
      "firstName lastName email role"
    );

    if (!job) return res.status(404).json({ message: "JobPost not found" });

    res.json(job);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching jobPost", error: error.message });
  }
};

// Delete JobPost
const deleteJobPost = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "JobPost not found" });

    await JobPost.findByIdAndDelete(req.params.id);
    res.json({ message: "JobPost deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting JobPost", error: error.message });
  }
};

// Update JobPost
const updateJobPost = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate request body before updating
    const errors = validateJobPost(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const updatedJob = await JobPost.findByIdAndUpdate(
      id,
      { $set: req.body }, // only update provided fields
      { new: true, runValidators: true } // return updated doc
    ).populate("postedBy", "firstName lastName email role");

    if (!updatedJob) {
      return res.status(404).json({ message: "JobPost not found" });
    }

    res.json({ message: "JobPost updated successfully", job: updatedJob });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating JobPost", error: error.message });
  }
};

module.exports = {
  createJobPost,
  getJobPostById,
  getAllJobPosts,
  deleteJobPost,
  updateJobPost,
};
