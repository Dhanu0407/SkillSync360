// controllers/certificateController.js
const CertificateService = require('../Services/certificateService');
const Certificate = require('../models/Certificate');
const LearningPath = require('../models/LearningPath');
const User = require('../models/User');
const Course = require('../models/Course');
const mongoose = require('mongoose');

exports.generateCertificate = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    
    console.log('Generating certificate for:', { userId, courseId });

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid user ID or course ID format' });
    }

    // Verify the course is completed in learning path
    const learningPath = await LearningPath.findOne({ user: userId })
      .populate('courses.course');

    if (!learningPath) {
      return res.status(404).json({ message: 'Learning path not found' });
    }
    
    const courseEntry = learningPath.courses.find(
      c => c.course && c.course._id.toString() === courseId && c.status === 'completed'
    );

    if (!courseEntry) {
      return res.status(400).json({ 
        message: 'Course not found or not completed. Please complete the course first.',
        courseStatus: courseEntry?.status || 'not found'
      });
    }

    // Check if certificate already exists
    const existingCertificate = await Certificate.findOne({
      user: userId,
      course: courseId
    });

    if (existingCertificate) {
      console.log('Certificate already exists:', existingCertificate.certificateId);
      return res.status(200).json({
        message: 'Certificate already exists',
        certificate: existingCertificate
      });
    }

    const certificate = await CertificateService.generateCertificate(
      userId, 
      courseId, 
      learningPath._id
    );

    console.log('Certificate generated successfully:', certificate.certificateId);
    
    res.status(201).json({
      message: 'Certificate generated successfully',
      certificate
    });
  } catch (error) {
    console.error('Certificate generation error:', error);
    res.status(500).json({ 
      message: 'Error generating certificate', 
      error: error.message,
      details: 'Please ensure the course is marked as completed and try again.'
    });
  }
};

exports.getUserCertificates = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log('Fetching certificates for user:', userId);
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    
    const certificates = await Certificate.find({ user: userId })
      .populate('course', 'title category description durationHours')
      .sort({ issueDate: -1 });
    
    console.log(`Found ${certificates.length} certificates for user ${userId}`);
    
    res.json({ certificates });
  } catch (error) {
    console.error('Error fetching user certificates:', error);
    res.status(500).json({ 
      message: 'Error fetching certificates', 
      error: error.message 
    });
  }
};

exports.downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    console.log('Downloading certificate:', certificateId);
    
    const certificate = await Certificate.findOne({ certificateId })
      .populate('user', 'firstName lastName')
      .populate('course', 'title category');
      
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    const certificateData = {
      userName: `${certificate.user.firstName} ${certificate.user.lastName}`,
      courseTitle: certificate.course.title,
      courseCategory: certificate.course.category,
      issueDate: certificate.issueDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      certificateId: certificate.certificateId,
      verificationCode: certificate.verificationCode,
      duration: certificate.metadata?.duration || 'Self-paced'
    };

    // Generate PDF on server using puppeteer
    const pdfBuffer = await CertificateService.generatePDFCertificate(certificateData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificateId}.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Certificate download error:', error);
    res.status(500).json({ 
      message: 'Error downloading certificate', 
      error: error.message 
    });
  }
};

exports.viewCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    console.log('Viewing certificate:', certificateId);
    
    const certificate = await Certificate.findOne({ certificateId })
      .populate('user', 'firstName lastName')
      .populate('course', 'title category');
      
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    const certificateData = {
      userName: `${certificate.user.firstName} ${certificate.user.lastName}`,
      courseTitle: certificate.course.title,
      courseCategory: certificate.course.category,
      issueDate: certificate.issueDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      certificateId: certificate.certificateId,
      verificationCode: certificate.verificationCode,
      duration: certificate.metadata?.duration || 'Self-paced'
    };

    // Generate PDF on server using puppeteer
    const pdfBuffer = await CertificateService.generatePDFCertificate(certificateData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=certificate-${certificateId}.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Certificate view error:', error);
    res.status(500).json({ 
      message: 'Error viewing certificate', 
      error: error.message 
    });
  }
};

exports.verifyCertificate = async (req, res) => {
  try {
    const { certificateId, verificationCode } = req.body;
    
    if (!certificateId || !verificationCode) {
      return res.status(400).json({ 
        valid: false,
        message: 'Certificate ID and verification code are required'
      });
    }
    
    const certificate = await Certificate.findOne({
      certificateId,
      verificationCode
    })
    .populate('user', 'firstName lastName')
    .populate('course', 'title');

    if (!certificate) {
      return res.status(404).json({ 
        valid: false,
        message: 'Certificate not found or verification code invalid'
      });
    }

    res.json({
      valid: true,
      certificate: {
        userName: `${certificate.user.firstName} ${certificate.user.lastName}`,
        courseTitle: certificate.course.title,
        issueDate: certificate.issueDate,
        verificationCode: certificate.verificationCode,
        certificateId: certificate.certificateId
      }
    });
  } catch (error) {
    console.error('Certificate verification error:', error);
    res.status(500).json({ 
      message: 'Error verifying certificate', 
      error: error.message 
    });
  }
};

exports.forceGenerateCertificate = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    
    console.log('Force generating certificate for:', { userId, courseId });

    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid user ID or course ID format' });
    }

    const learningPath = await LearningPath.findOne({ user: userId })
      .populate('courses.course');

    if (!learningPath) {
      return res.status(404).json({ message: 'Learning path not found' });
    }

    // Delete existing certificate if any
    await Certificate.deleteOne({ user: userId, course: courseId });

    const certificate = await CertificateService.generateCertificate(
      userId, 
      courseId, 
      learningPath._id
    );

    console.log('Certificate force-generated successfully:', certificate.certificateId);
    
    res.status(201).json({
      message: 'Certificate generated successfully',
      certificate
    });
  } catch (error) {
    console.error('Force certificate generation error:', error);
    res.status(500).json({ 
      message: 'Error generating certificate', 
      error: error.message 
    });
  }
};