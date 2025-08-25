const EmpApplicationReview = require("../models/EmpApplicationReview");
const Application = require("../models/Application");

// Create new JobPost
const createEmpAppReview = async (req, res) => {
  try {
    // Build course payload
    const applicationData = {
      status: req.body.status || "",
      feedback: req.body.feedback || "",
      decisionNote: req.body.decisionNote || "",
      empApplicationId: req.params.empAppId, // Use the employee ID from the route parameter
      reviewedBy: req.user.id, // Use the authenticated user's ID
    };

    const newEmpApplicationReview = new EmpApplicationReview(applicationData);
    const savedNewEmpApplicationReview = await newEmpApplicationReview.save();

    //Updating managerFeedback in application
    const application = await Application.findByIdAndUpdate(
      req.params.empAppId,
      { $set: { managerFeedback: savedNewEmpApplicationReview._id } },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: "Document not found" });
    }

    res.json(application);
    //res.status(201).json(savedNewEmpApplicationReview);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single JobPost overview
const getEmpAppReviewById = async (req, res) => {
  try {
    const Application = await EmpApplicationReview.findOne({
      empApplicationId: req.params.empAppId,
    })
      .populate("empApplicationId")
      .populate("reviewedBy", "name email");
    if (!Application)
      return res.status(404).json({ message: "Employee Not Found" });
    res.json(Application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createEmpAppReview,
  getEmpAppReviewById,
};
