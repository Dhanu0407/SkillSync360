const EmpApplicationReview = require("../models/EmpApplicationReview");
const Application = require("../models/Application");

// Create new application review
const createEmpAppReview = async (req, res) => {
  try {
    const { status, feedback, decisionNote } = req.body;
    const { empAppId } = req.params;

    // Validate required fields
    if (!status || !['pending', 'approved', 'rejected'].includes(status.toLowerCase())) {
      return res.status(400).json({ message: "Valid status is required (pending, approved, rejected)" });
    }

    // Check if application exists
    const application = await Application.findById(empAppId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if review already exists
    const existingReview = await EmpApplicationReview.findOne({ empApplicationId: empAppId });
    if (existingReview) {
      return res.status(400).json({ message: "Review already exists for this application" });
    }

    // Create review data
    const applicationData = {
      status: status.toLowerCase(),
      feedback: feedback || "",
      decisionNote: decisionNote || "",
      empApplicationId: empAppId,
      reviewedBy: req.user.id,
    };

    const newEmpApplicationReview = new EmpApplicationReview(applicationData);
    const savedNewEmpApplicationReview = await newEmpApplicationReview.save();

    // Update application status and link to review
    const updatedApplication = await Application.findByIdAndUpdate(
      empAppId,
      { 
        $set: { 
          status: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase(),
          managerFeedback: savedNewEmpApplicationReview._id 
        }
      },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email')
     .populate('employeeId', 'department position skills experience rating location');

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Notify employee about application status change
    try {
      const { notifyJobApplicationStatus } = require('./EmployeeNotificationController');
      const jobTitle = updatedApplication?.desiredRole || 'Job Application';
      const oldStatus = application.status || 'Pending';
      const newStatus = updatedApplication?.status || status;
      await notifyJobApplicationStatus(updatedApplication.userId, jobTitle, oldStatus, newStatus, updatedApplication._id);
    } catch (e) {
      console.error('Error notifying job application status:', e.message);
    }

    res.status(201).json({
      message: "Application review created successfully",
      review: savedNewEmpApplicationReview,
      application: updatedApplication
    });
  } catch (err) {
    console.error('Error creating application review:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get single application review
const getEmpAppReviewById = async (req, res) => {
  try {
    const review = await EmpApplicationReview.findOne({
      empApplicationId: req.params.empAppId,
    })
      .populate("empApplicationId")
      .populate("reviewedBy", "firstName lastName email");
    
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    
    res.json(review);
  } catch (err) {
    console.error('Error fetching application review:', err);
    res.status(500).json({ message: err.message });
  }
};

// Update application review
const updateEmpAppReview = async (req, res) => {
  try {
    const { empAppId } = req.params;
    const { status, feedback, decisionNote } = req.body;

    // Validate status if provided
    if (status && !['pending', 'approved', 'rejected'].includes(status.toLowerCase())) {
      return res.status(400).json({ message: "Valid status is required (pending, approved, rejected)" });
    }

    // Find and update the review
    const updatedReview = await EmpApplicationReview.findOneAndUpdate(
      { empApplicationId: empAppId },
      {
        $set: {
          ...(status && { status: status.toLowerCase() }),
          ...(feedback !== undefined && { feedback }),
          ...(decisionNote !== undefined && { decisionNote }),
        }
      },
      { new: true, runValidators: true }
    ).populate("empApplicationId")
     .populate("reviewedBy", "firstName lastName email");

    if (!updatedReview) {
      return res.status(404).json({ message: "Review not found" });
    }

    // Update application status if status was changed
    if (status) {
      await Application.findByIdAndUpdate(
        empAppId,
        { 
          $set: { 
            status: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
          }
        },
        { new: true, runValidators: true }
      );
    }

    res.json({
      message: "Review updated successfully",
      review: updatedReview
    });
  } catch (err) {
    console.error('Error updating application review:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get all reviews for a manager
const getManagerReviews = async (req, res) => {
  try {
    const reviews = await EmpApplicationReview.find({ reviewedBy: req.user.id })
      .populate("empApplicationId")
      .populate("reviewedBy", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    console.error('Error fetching manager reviews:', err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createEmpAppReview,
  getEmpAppReviewById,
  updateEmpAppReview,
  getManagerReviews,
};
