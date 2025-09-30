// services/certificateService.js
const PDFDocument = require('pdfkit');
const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const User = require('../models/User');
const LearningPath = require('../models/LearningPath');

class CertificateService {
  static async generateCertificate(userId, courseId, learningPathId) {
    try {
      console.log('Starting certificate generation for:', { userId, courseId, learningPathId });

      // Check if certificate already exists
      const existingCertificate = await Certificate.findOne({
        user: userId,
        course: courseId
      });

      if (existingCertificate) {
        console.log('Certificate already exists, returning existing one:', existingCertificate.certificateId);
        return existingCertificate;
      }

      // Get user and course details
      const [user, course, learningPath] = await Promise.all([
        User.findById(userId),
        Course.findById(courseId),
        LearningPath.findById(learningPathId).populate('courses.course')
      ]);

      if (!user) {
        throw new Error('User not found');
      }

      if (!course) {
        throw new Error('Course not found');
      }

      if (!learningPath) {
        throw new Error('Learning path not found');
      }

      // Verify course is completed
      const courseEntry = learningPath.courses.find(
        c => c.course && c.course._id.toString() === courseId && c.status === 'completed'
      );

      if (!courseEntry) {
        throw new Error('Course is not completed in learning path');
      }

      // Generate unique certificate ID and verification code
      const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const verificationCode = `VC-${Math.random().toString(36).substr(2, 12).toUpperCase()}`;

      console.log('Generated certificate ID:', certificateId);

      // Create certificate data
      const certificateData = {
        user: userId,
        course: courseId,
        learningPath: learningPathId,
        certificateId,
        verificationCode,
        certificateUrl: `/api/certificates/${certificateId}/download`,
        metadata: {
          completionDate: new Date(),
          duration: course.durationHours ? `${course.durationHours} hours` : 'Self-paced',
          skills: course.skillsCovered || [],
          grade: 'Pass',
          instructor: 'Skillsync Academy'
        }
      };

      // Create and save certificate
      const certificate = new Certificate(certificateData);
      await certificate.save();

      console.log('Certificate saved successfully:', certificate._id);

      // Populate the certificate before returning
      await certificate.populate('user', 'firstName lastName');
      await certificate.populate('course', 'title category description durationHours');

      return certificate;
    } catch (error) {
      console.error('Certificate generation error in service:', error);
      throw new Error(`Certificate service error: ${error.message}`);
    }
  }

  static generatePDFCertificate(certificateData) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          layout: 'landscape',
          size: 'A4'
        });

        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Certificate design
        this.drawCertificateDesign(doc, certificateData);
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  static drawCertificateDesign(doc, data) {
    const { width, height } = doc.page;
    
    // Background
    doc.rect(0, 0, width, height).fill('#f8fafc');
    
    // Border
    doc.strokeColor('#14b8a6')
       .lineWidth(15)
       .rect(30, 30, width - 60, height - 60)
       .stroke();
    
    // Decorative elements
    doc.fillColor('#ccfbf1')
       .circle(100, 100, 50).fill()
       .circle(width - 100, 100, 50).fill()
       .circle(100, height - 100, 50).fill()
       .circle(width - 100, height - 100, 50).fill();

    // Title
    doc.fontSize(32)
       .fillColor('#0f172a')
       .text('Certificate of Completion', width / 2, 120, {
         align: 'center',
         width: width - 200
       });

    // Subtitle
    doc.fontSize(18)
       .fillColor('#475569')
       .text('This certifies that', width / 2, 180, {
         align: 'center'
       });

    // Student name
    doc.fontSize(28)
       .fillColor('#14b8a6')
       .text(data.userName, width / 2, 220, {
         align: 'center',
         width: width - 200
       });

    // Course completion text
    doc.fontSize(16)
       .fillColor('#475569')
       .text('has successfully completed the course', width / 2, 280, {
         align: 'center'
       });

    // Course title
    doc.fontSize(22)
       .fillColor('#0f172a')
       .text(data.courseTitle, width / 2, 320, {
         align: 'center',
         width: width - 200
       });

    // Course category
    doc.fontSize(14)
       .fillColor('#64748b')
       .text(data.courseCategory, width / 2, 360, {
         align: 'center'
       });

    // Details
    doc.fontSize(12)
       .fillColor('#475569')
       .text(`Issued on: ${data.issueDate}`, 100, 420)
       .text(`Duration: ${data.duration}`, 100, 440)
       .text(`Certificate ID: ${data.certificateId}`, width - 300, 420, { align: 'right' })
       .text(`Verification Code: ${data.verificationCode}`, width - 300, 440, { align: 'right' });

    // Signature area
    doc.moveTo(width / 2 - 150, 500)
       .lineTo(width / 2 + 150, 500)
       .strokeColor('#64748b')
       .stroke();

    doc.fontSize(12)
       .fillColor('#475569')
       .text('Authorized Signature', width / 2, 520, {
         align: 'center'
       });
  }

  static async getUserCertificates(userId) {
    try {
      return await Certificate.find({ user: userId })
        .populate('course', 'title category description durationHours')
        .sort({ issueDate: -1 });
    } catch (error) {
      console.error('Error in getUserCertificates service:', error);
      throw error;
    }
  }

  static async verifyCertificate(certificateId, verificationCode) {
    try {
      return await Certificate.findOne({
        certificateId,
        verificationCode
      }).populate('user course');
    } catch (error) {
      console.error('Error in verifyCertificate service:', error);
      throw error;
    }
  }
}

module.exports = CertificateService;