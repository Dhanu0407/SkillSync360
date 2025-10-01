// services/certificateService.js
const puppeteer = require('puppeteer');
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

      if (!user) throw new Error('User not found');
      if (!course) throw new Error('Course not found');
      if (!learningPath) throw new Error('Learning path not found');

      // Verify course is completed
      const courseEntry = learningPath.courses.find(
        c => c.course && c.course._id.toString() === courseId && c.status === 'completed'
      );
      if (!courseEntry) throw new Error('Course is not completed in learning path');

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

  // Generate HTML template for certificate
  static generateCertificateHTML(certificateData) {
    const { userName, courseTitle, courseCategory, issueDate, certificateId, verificationCode, duration } = certificateData;
    
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Certificate of Completion</title>
          <style>
              @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;500;600&display=swap');

              @page {
                size: A4 landscape;
                margin: 0;
              }
              
              body {
                  margin: 0;
                  padding: 0;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  font-family: 'Inter', sans-serif;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  min-height: 100vh;
                  width: 100vw;
                  overflow: hidden;
              }
              
              .certificate-container {
                  width: 297mm;
                  height: 210mm;
                  background: linear-gradient(135deg, 
                      rgba(255, 255, 255, 0.95) 0%, 
                      rgba(248, 250, 252, 0.95) 50%,
                      rgba(240, 253, 250, 0.95) 100%);
                  border: 20px solid transparent;
                  border-image: linear-gradient(45deg, #14b8a6, #0d9488, #0f766e, #115e59);
                  border-image-slice: 1;
                  position: relative;
                  overflow: hidden;
                  box-sizing: border-box;
                  box-shadow: 
                      0 20px 40px rgba(0,0,0,0.1),
                      0 0 100px rgba(20, 184, 166, 0.1);
              }
              
              .certificate-border {
                  position: absolute;
                  top: 30px;
                  left: 30px;
                  right: 30px;
                  bottom: 30px;
                  border: 2px solid rgba(20, 184, 166, 0.3);
                  z-index: 1;
                  border-radius: 8px;
              }
              
              .certificate-content {
                  padding: 30px 50px;
                  text-align: center;
                  position: relative;
                  z-index: 2;
                  height: calc(100% - 60px);
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
              }
              
              .header {
                  margin-bottom: 25px;
              }
              
              .certificate-title {
                  font-family: 'Playfair Display', serif;
                  font-size: 38px;
                  font-weight: 700;
                  color: #0f172a;
                  margin-bottom: 10px;
                  letter-spacing: 2px;
                  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
              }
              
              .certificate-subtitle {
                  font-size: 14px;
                  color: #475569;
                  text-transform: uppercase;
                  letter-spacing: 3px;
                  margin-bottom: 30px;
                  font-weight: 500;
              }
              
              .awarded-to {
                  font-size: 14px;
                  color: #64748b;
                  margin-bottom: 12px;
                  font-weight: 400;
              }
              
              .student-name {
                  font-family: 'Playfair Display', serif;
                  font-size: 32px;
                  color: #14b8a6;
                  margin-bottom: 25px;
                  padding: 15px 0;
                  border-top: 2px solid #e2e8f0;
                  border-bottom: 2px solid #e2e8f0;
                  text-shadow: 0 2px 4px rgba(0,0,0,0.05);
                  background: linear-gradient(135deg, transparent 0%, rgba(20, 184, 166, 0.05) 50%, transparent 100%);
              }
              
              .completion-text {
                  font-size: 14px;
                  color: #475569;
                  margin-bottom: 18px;
                  line-height: 1.5;
                  max-width: 80%;
                  margin-left: auto;
                  margin-right: auto;
                  font-weight: 400;
              }
              
              .course-title {
                  font-size: 22px;
                  color: #0f172a;
                  font-weight: 600;
                  margin-bottom: 10px;
                  text-shadow: 0 1px 2px rgba(0,0,0,0.05);
              }
              
              .course-category {
                  font-size: 12px;
                  color: #64748b;
                  text-transform: uppercase;
                  letter-spacing: 1.5px;
                  margin-bottom: 30px;
                  font-weight: 500;
              }
              
              .details-section {
                  display: flex;
                  justify-content: space-between;
                  margin: 25px 0 20px 0;
                  padding: 20px 0 0 0;
                  border-top: 1px solid rgba(226, 232, 240, 0.8);
              }
              
              .detail-column {
                  flex: 1;
                  text-align: center;
                  padding: 0 15px;
              }
              
              .detail-label {
                  font-size: 10px;
                  color: #64748b;
                  text-transform: uppercase;
                  letter-spacing: 1px;
                  margin-bottom: 6px;
                  font-weight: 500;
              }
              
              .detail-value {
                  font-size: 12px;
                  color: #475569;
                  font-weight: 600;
              }
              
              .signature-section {
                  margin: 20px 0 15px 0;
                  text-align: center;
              }
              
              .signature-line {
                  width: 220px;
                  height: 2px;
                  background: linear-gradient(90deg, transparent 0%, #cbd5e1 50%, transparent 100%);
                  margin: 0 auto 10px;
              }
              
              .signature-label {
                  font-size: 12px;
                  color: #64748b;
                  font-style: italic;
              }
              
              .certificate-id {
                  position: absolute;
                  bottom: 15px;
                  left: 0;
                  right: 0;
                  text-align: center;
                  font-size: 10px;
                  color: #94a3b8;
                  font-weight: 400;
              }
              
              .watermark {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%) rotate(-45deg);
                  font-size: 80px;
                  color: rgba(20, 184, 166, 0.03);
                  font-family: 'Playfair Display', serif;
                  font-weight: 700;
                  white-space: nowrap;
                  z-index: 0;
                  text-shadow: 0 4px 8px rgba(0,0,0,0.05);
              }
              
              .background-pattern {
                  position: absolute;
                  top: 0;
                  left: 0;
                  right: 0;
                  bottom: 0;
                  background-image: 
                      radial-gradient(circle at 25% 25%, rgba(20, 184, 166, 0.05) 0%, transparent 50%),
                      radial-gradient(circle at 75% 75%, rgba(13, 148, 136, 0.05) 0%, transparent 50%),
                      linear-gradient(45deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);
                  z-index: 0;
              }
              
              .corner-decoration {
                  position: absolute;
                  width: 80px;
                  height: 80px;
                  z-index: 3;
              }
              
              .corner-tl {
                  top: 20px;
                  left: 20px;
                  border-top: 3px solid #14b8a6;
                  border-left: 3px solid #14b8a6;
                  border-top-left-radius: 15px;
              }
              
              .corner-tr {
                  top: 20px;
                  right: 20px;
                  border-top: 3px solid #14b8a6;
                  border-right: 3px solid #14b8a6;
                  border-top-right-radius: 15px;
              }
              
              .corner-bl {
                  bottom: 20px;
                  left: 20px;
                  border-bottom: 3px solid #14b8a6;
                  border-left: 3px solid #14b8a6;
                  border-bottom-left-radius: 15px;
              }
              
              .corner-br {
                  bottom: 20px;
                  right: 20px;
                  border-bottom: 3px solid #14b8a6;
                  border-right: 3px solid #14b8a6;
                  border-bottom-right-radius: 15px;
              }
              
              .floating-element {
                  position: absolute;
                  background: rgba(20, 184, 166, 0.1);
                  border-radius: 50%;
                  animation: float 6s ease-in-out infinite;
                  z-index: 1;
              }
              
              .floating-1 {
                  width: 120px;
                  height: 120px;
                  top: 10%;
                  left: 5%;
                  animation-delay: 0s;
              }
              
              .floating-2 {
                  width: 80px;
                  height: 80px;
                  bottom: 15%;
                  right: 8%;
                  animation-delay: 2s;
              }
              
              .floating-3 {
                  width: 60px;
                  height: 60px;
                  top: 20%;
                  right: 15%;
                  animation-delay: 4s;
              }
              
              .floating-4 {
                  width: 100px;
                  height: 100px;
                  bottom: 25%;
                  left: 10%;
                  animation-delay: 1s;
              }
              
              @keyframes float {
                  0%, 100% {
                      transform: translateY(0px) rotate(0deg);
                  }
                  50% {
                      transform: translateY(-20px) rotate(180deg);
                  }
              }
              
              .main-content {
                  flex: 1;
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  padding: 15px 0;
                  position: relative;
                  z-index: 2;
              }
              
              .accent-line {
                  height: 4px;
                  background: linear-gradient(90deg, 
                      transparent 0%, 
                      #14b8a6 20%, 
                      #0d9488 50%, 
                      #14b8a6 80%, 
                      transparent 100%);
                  margin: 10px auto;
                  width: 60%;
                  border-radius: 2px;
                  opacity: 0.8;
              }
              
              .seal {
                  position: absolute;
                  bottom: 80px;
                  right: 60px;
                  width: 80px;
                  height: 80px;
                  border: 2px solid #14b8a6;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  background: rgba(255, 255, 255, 0.9);
                  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                  z-index: 3;
              }
              
              .seal-inner {
                  width: 60px;
                  height: 60px;
                  border: 1px solid #0d9488;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 8px;
                  color: #0f766e;
                  text-align: center;
                  font-weight: 600;
                  text-transform: uppercase;
                  letter-spacing: 0.5px;
              }
          </style>
      </head>
      <body>
          <div class="certificate-container">
              <div class="background-pattern"></div>
              
              <div class="floating-element floating-1"></div>
              <div class="floating-element floating-2"></div>
              <div class="floating-element floating-3"></div>
              <div class="floating-element floating-4"></div>
              
              <div class="corner-decoration corner-tl"></div>
              <div class="corner-decoration corner-tr"></div>
              <div class="corner-decoration corner-bl"></div>
              <div class="corner-decoration corner-br"></div>
              
              <div class="watermark">EXCELLENCE IN LEARNING</div>
              
              <div class="certificate-border"></div>
              
              <div class="certificate-content">
                  <div class="header">
                      <div class="certificate-title">Certificate of Completion</div>
                      <div class="certificate-subtitle">This Certificate is Proudly Presented To</div>
                  </div>
                  
                  <div class="accent-line"></div>
                  
                  <div class="main-content">
                      <div class="awarded-to">This certificate is awarded to</div>
                      <div class="student-name">${userName}</div>
                      
                      <div class="completion-text">
                          for successfully completing the course requirements and demonstrating exceptional proficiency in
                      </div>
                      
                      <div class="course-title">${courseTitle}</div>
                      <div class="course-category">${courseCategory}</div>
                      
                      <div class="accent-line"></div>
                      
                      <div class="details-section">
                          <div class="detail-column">
                              <div class="detail-label">Date Issued</div>
                              <div class="detail-value">${issueDate}</div>
                          </div>
                          <div class="detail-column">
                              <div class="detail-label">Duration</div>
                              <div class="detail-value">${duration}</div>
                          </div>
                          <div class="detail-column">
                              <div class="detail-label">Verification Code</div>
                              <div class="detail-value">${verificationCode}</div>
                          </div>
                      </div>
                      
                      <div class="signature-section">
                          <div class="signature-line"></div>
                          <div class="signature-label">Director of Education - Skillsync Academy</div>
                      </div>
                  </div>
                  
                  <div class="certificate-id">Certificate ID: ${certificateId} | Verify at: skillsync.academy/verify</div>
              </div>
              
              <div class="seal">
                  <div class="seal-inner">
                      SKILLSYNC ACADEMY
                  </div>
              </div>
          </div>
      </body>
      </html>
    `;
  }

  // Generate PDF using puppeteer (server-side)
  static async generatePDFCertificate(certificateData) {
    let browser;
    try {
      console.log('Starting server-side PDF generation...');
      
      const htmlContent = this.generateCertificateHTML(certificateData);
      
      // Launch puppeteer
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      });
      
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      // Generate PDF in landscape
      const pdfBuffer = await page.pdf({
        format: 'A4',
        landscape: true,
        printBackground: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
        preferCSSPageSize: true
      });
      
      await browser.close();
      console.log('Server-side PDF generation completed, buffer size:', pdfBuffer.length);
      
      return pdfBuffer;
    } catch (error) {
      console.error('Server-side PDF generation error:', error);
      if (browser) await browser.close();
      throw error;
    }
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