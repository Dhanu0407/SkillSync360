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
    !["remote", "onsite", "hybrid"].includes(data.workType)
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

module.exports = {
  createJobPost,
};
