const JobPost = require("../models/JobPost");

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

    // 🔎 Validate required fields
    if (
      !title ||
      !position ||
      !description ||
      !experienceRequired ||
      !workType ||
      !skills ||
      !Array.isArray(skills) ||
      skills.length === 0 ||
      !location
    ) {
      return res.status(400).json({ error: "Please fill all required fields" });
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
    if (!job) return res.status(404).json({ message: "Project not found" });

    await JobPost.findByIdAndDelete(req.params.id);
    res.json({ message: "JobPost deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting JobPost", error: error.message });
  }
};

module.exports = {
  createJobPost,
  getAllJobPosts,
  getJobPostById,
  deleteJobPost,
};
