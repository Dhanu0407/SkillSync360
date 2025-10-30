const nodemailer = require('nodemailer');
const emailConfig = require('../config/emailConfig');

// Create Gmail transporter with better configuration
const createTransporter = () => {
  console.log('📧 Creating email transporter...');
  console.log('📧 Email user:', emailConfig.user);
  
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailConfig.user,
      pass: emailConfig.pass
    },
    // Add better timeout and error handling
    pool: true,
    maxConnections: 1,
    maxMessages: 5,
    rateDelta: 1000,
    rateLimit: 5
  });
};

// Test email configuration
const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email configuration is correct');
    return true;
  } catch (error) {
    console.error('❌ Email configuration error:', error.message);
    return false;
  }
};

// Send welcome email with credentials
const sendWelcomeEmail = async (userEmail, firstName, lastName, role, password, subrole = '', assignedManager = null) => {
  try {
    console.log('📧 Email function called with manager details:', assignedManager);
    console.log('📧 Manager firstName:', assignedManager?.firstName);
    console.log('📧 Manager lastName:', assignedManager?.lastName);
    console.log('📧 Manager email:', assignedManager?.email);
    console.log('📧 Manager employeeId:', assignedManager?.employeeId);
    
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: userEmail,
      subject: `Welcome to SkillSync - Your Account Credentials`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">🎉 Welcome to SkillSync!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Your account has been created successfully</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${firstName} ${lastName}!</h2>
            
            <p style="color: #555; line-height: 1.6;">
              Welcome to SkillSync! Your account has been created by an administrator. 
              Below are your login credentials:
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin-top: 0;">🔐 Your Login Credentials</h3>
              <p><strong>Email:</strong> ${userEmail}</p>
              <p><strong>Password:</strong> ${password}</p>
              <p><strong>Role:</strong> ${role}</p>
              ${subrole ? `<p><strong>Subrole:</strong> ${subrole}</p>` : ''}
              ${assignedManager && assignedManager.firstName && assignedManager.lastName ? `<p><strong>Assigned Manager:</strong> ${assignedManager.firstName} ${assignedManager.lastName} (${assignedManager.email})</p>` : ''}
            </div>
            
            ${assignedManager && assignedManager.firstName && assignedManager.lastName ? `
            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">👥 Your Manager Information</h3>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Manager Name:</strong> ${assignedManager.firstName} ${assignedManager.lastName}</p>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Manager Email:</strong> ${assignedManager.email}</p>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Manager ID:</strong> ${assignedManager.employeeId}</p>
              <p style="color: #555; margin: 10px 0 0 0; font-size: 14px;">
                You can reach out to your manager for any questions or guidance regarding your role and responsibilities.
              </p>
            </div>
            ` : ''}
            
            <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; border-left: 4px solid #28a745;">
              <p style="margin: 0; color: #155724;">
                <strong>⚠️ Important:</strong> Please change your password after your first login for security purposes.
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 20px;">
              You can now log in to your SkillSync account and start managing your skills and projects.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/login" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                🚀 Login to SkillSync
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact your administrator.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    return false;
  }
};

// Send manager notification email when employee is assigned
const sendManagerNotificationEmail = async (managerEmail, managerFirstName, managerLastName, employeeFirstName, employeeLastName, employeeEmail, employeeSubrole) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: managerEmail,
      subject: `New Employee Assigned to You - ${employeeFirstName} ${employeeLastName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">👥 New Team Member Assigned</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">A new employee has been assigned to your team</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${managerFirstName} ${managerLastName}!</h2>
            
            <p style="color: #555; line-height: 1.6;">
              A new employee has been assigned to your team. Please review their details below:
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4CAF50;">
              <h3 style="color: #333; margin-top: 0;">👤 New Employee Details</h3>
              <p><strong>Name:</strong> ${employeeFirstName} ${employeeLastName}</p>
              <p><strong>Email:</strong> ${employeeEmail}</p>
              <p><strong>Role:</strong> ${employeeSubrole}</p>
              <p><strong>Status:</strong> Active</p>
            </div>
            
            <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4CAF50;">
              <h3 style="color: #2e7d32; margin-top: 0;">📋 Your Responsibilities</h3>
              <ul style="color: #555; margin: 10px 0; padding-left: 20px;">
                <li>Welcome the new team member</li>
                <li>Provide guidance and support</li>
                <li>Set up initial meetings and onboarding</li>
                <li>Assign initial tasks and projects</li>
                <li>Monitor their progress and development</li>
              </ul>
            </div>
            
            <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; border-left: 4px solid #2196f3;">
              <p style="margin: 0; color: #1976d2;">
                <strong>💡 Tip:</strong> Consider scheduling a welcome meeting to introduce them to the team and discuss their role expectations.
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 20px;">
              You can access the SkillSync platform to view more details about your team members and manage their assignments.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/login" style="background: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                🚀 Access SkillSync Dashboard
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact your administrator.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending manager notification email:', error.message);
    return false;
  }
};

// Send interview schedule email to employee - ENHANCED VERSION
const sendInterviewScheduleEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, interviewDate, interviewTime, interviewType, location, meetingLink, notes, managerFirstName, managerLastName, managerEmail) => {
  try {
    console.log('📧 Starting interview schedule email process...');
    
    // Validate required parameters
    if (!employeeEmail) {
      throw new Error('Employee email is required');
    }

    if (!employeeFirstName || !employeeLastName) {
      console.warn('⚠️ Employee name is incomplete');
    }

    const transporter = createTransporter();

    // Format the interview date properly
    let formattedDate = 'Date not specified';
    try {
      if (interviewDate) {
        const date = new Date(interviewDate);
        if (!isNaN(date.getTime())) {
          formattedDate = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          });
        }
      }
    } catch (dateError) {
      console.error('Error formatting interview date:', dateError);
    }

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: employeeEmail,
      subject: `Interview Scheduled - ${jobTitle} - ${jobPosition}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">🎯 Interview Scheduled!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Your interview has been scheduled by SkillSync Team</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${employeeFirstName} ${employeeLastName}!</h2>
            
            <p style="color: #555; line-height: 1.6;">
              Great news! Your application for <strong>${jobTitle} - ${jobPosition}</strong> has been reviewed and we would like to schedule an interview with you.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin-top: 0;">📅 Interview Details</h3>
              <p><strong>Job Position:</strong> ${jobTitle} - ${jobPosition}</p>
              <p><strong>Interview Date:</strong> ${formattedDate}</p>
              <p><strong>Interview Time:</strong> ${interviewTime || 'Time not specified'}</p>
              <p><strong>Interview Type:</strong> ${interviewType ? interviewType.charAt(0).toUpperCase() + interviewType.slice(1) : 'Not specified'}</p>
              ${interviewType === 'in-person' && location ? `<p><strong>Location:</strong> ${location}</p>` : ''}
              ${interviewType === 'video' && meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${meetingLink}" style="color: #667eea; text-decoration: none;">${meetingLink}</a></p>` : ''}
              ${notes ? `<p><strong>Additional Notes:</strong> ${notes}</p>` : ''}
            </div>
            
            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">👥 Interview Contact</h3>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Manager:</strong> ${managerFirstName} ${managerLastName}</p>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Email:</strong> ${managerEmail}</p>
              <p style="color: #555; margin: 10px 0 0 0; font-size: 14px;">
                If you have any questions about the interview or need to reschedule, please contact your manager directly.
              </p>
            </div>
            
            <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; border-left: 4px solid #28a745;">
              <p style="margin: 0; color: #155724;">
                <strong>💡 Preparation Tips:</strong> Please review the job requirements and prepare examples of your relevant experience. Be ready to discuss your skills and how they align with the position.
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 20px;">
              We look forward to meeting with you and discussing your potential role in our team!
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/login" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                🚀 Access SkillSync Dashboard
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact your manager or the SkillSync team.</p>
          </div>
        </div>
      `
    };

    console.log('📧 Sending interview schedule email to:', employeeEmail);
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Interview schedule email sent successfully to:', employeeEmail);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending interview schedule email:', error.message);
    console.error('❌ Email details:', {
      to: employeeEmail,
      subject: `Interview Scheduled - ${jobTitle} - ${jobPosition}`,
      error: error.message
    });
    return false;
  }
};

// Send interview reschedule email to employee - ENHANCED VERSION
const sendInterviewRescheduleEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, interviewDate, interviewTime, interviewType, location, meetingLink, notes, managerFirstName, managerLastName, managerEmail) => {
  try {
    console.log('📧 Starting interview reschedule email process...');
    
    // Validate required parameters
    if (!employeeEmail) {
      throw new Error('Employee email is required');
    }

    const transporter = createTransporter();

    // Format the interview date properly
    let formattedDate = 'Date not specified';
    try {
      if (interviewDate) {
        const date = new Date(interviewDate);
        if (!isNaN(date.getTime())) {
          formattedDate = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          });
        }
      }
    } catch (dateError) {
      console.error('Error formatting interview date:', dateError);
    }

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: employeeEmail,
      subject: `Interview Rescheduled - ${jobTitle} - ${jobPosition}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">🔄 Interview Rescheduled</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Your interview has been rescheduled by SkillSync Team</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${employeeFirstName} ${employeeLastName}!</h2>
            
            <p style="color: #555; line-height: 1.6;">
              Your interview for <strong>${jobTitle} - ${jobPosition}</strong> has been rescheduled. Please find the updated details below.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
              <h3 style="color: #333; margin-top: 0;">📅 Updated Interview Details</h3>
              <p><strong>Job Position:</strong> ${jobTitle} - ${jobPosition}</p>
              <p><strong>New Interview Date:</strong> ${formattedDate}</p>
              <p><strong>New Interview Time:</strong> ${interviewTime || 'Time not specified'}</p>
              <p><strong>Interview Type:</strong> ${interviewType ? interviewType.charAt(0).toUpperCase() + interviewType.slice(1) : 'Not specified'}</p>
              ${interviewType === 'in-person' && location ? `<p><strong>Location:</strong> ${location}</p>` : ''}
              ${interviewType === 'video' && meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${meetingLink}" style="color: #ff9800; text-decoration: none;">${meetingLink}</a></p>` : ''}
              ${notes ? `<p><strong>Additional Notes:</strong> ${notes}</p>` : ''}
            </div>
            
            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">👥 Interview Contact</h3>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Manager:</strong> ${managerFirstName} ${managerLastName}</p>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Email:</strong> ${managerEmail}</p>
              <p style="color: #555; margin: 10px 0 0 0; font-size: 14px;">
                If you have any questions about the rescheduled interview, please contact your manager directly.
              </p>
            </div>
            
            <div style="background: #fff3e0; padding: 15px; border-radius: 8px; border-left: 4px solid #ff9800;">
              <p style="margin: 0; color: #e65100;">
                <strong>⚠️ Important:</strong> Please note the updated interview time and make sure to update your calendar accordingly.
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 20px;">
              We apologize for any inconvenience and look forward to meeting with you at the new scheduled time!
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/login" style="background: #ff9800; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                🚀 Access SkillSync Dashboard
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact your manager or the SkillSync team.</p>
          </div>
        </div>
      `
    };

    console.log('📧 Sending interview reschedule email to:', employeeEmail);
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Interview reschedule email sent successfully to:', employeeEmail);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending interview reschedule email:', error.message);
    console.error('❌ Email details:', {
      to: employeeEmail,
      subject: `Interview Rescheduled - ${jobTitle} - ${jobPosition}`,
      error: error.message
    });
    return false;
  }
};

// Send interview cancellation email to employee - ENHANCED VERSION
const sendInterviewCancellationEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, reason, managerFirstName, managerLastName, managerEmail) => {
  try {
    console.log('📧 Starting interview cancellation email process...');
    
    // Validate required parameters
    if (!employeeEmail) {
      throw new Error('Employee email is required');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: employeeEmail,
      subject: `Interview Cancelled - ${jobTitle} - ${jobPosition}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">❌ Interview Cancelled</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Your interview has been cancelled by SkillSync Team</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${employeeFirstName} ${employeeLastName}!</h2>
            
            <p style="color: #555; line-height: 1.6;">
              We regret to inform you that your interview for <strong>${jobTitle} - ${jobPosition}</strong> has been cancelled.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f44336;">
              <h3 style="color: #333; margin-top: 0;">📋 Interview Details</h3>
              <p><strong>Job Position:</strong> ${jobTitle} - ${jobPosition}</p>
              <p><strong>Status:</strong> <span style="color: #f44336; font-weight: bold;">Cancelled</span></p>
              ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
            </div>
            
            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">👥 Contact Information</h3>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Manager:</strong> ${managerFirstName} ${managerLastName}</p>
              <p style="color: #1976d2; margin: 5px 0;"><strong>Email:</strong> ${managerEmail}</p>
              <p style="color: #555; margin: 10px 0 0 0; font-size: 14px;">
                If you have any questions about this cancellation or would like to discuss future opportunities, please contact your manager directly.
              </p>
            </div>
            
            <div style="background: #ffebee; padding: 15px; border-radius: 8px; border-left: 4px solid #f44336;">
              <p style="margin: 0; color: #c62828;">
                <strong>💡 Next Steps:</strong> We will keep your application on file and may contact you for future opportunities that match your skills and experience.
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 20px;">
              Thank you for your interest in this position. We appreciate your time and effort in the application process.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/login" style="background: #f44336; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                🚀 Access SkillSync Dashboard
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact your manager or the SkillSync team.</p>
          </div>
        </div>
      `
    };

    console.log('📧 Sending interview cancellation email to:', employeeEmail);
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Interview cancellation email sent successfully to:', employeeEmail);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending interview cancellation email:', error.message);
    console.error('❌ Email details:', {
      to: employeeEmail,
      subject: `Interview Cancelled - ${jobTitle} - ${jobPosition}`,
      error: error.message
    });
    return false;
  }
};

// Send application approval email to employee - ENHANCED VERSION
const sendApplicationApprovalEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, managerFirstName, managerLastName, managerEmail, feedback = '') => {
  try {
    console.log('📧 Starting application approval email process...');
    
    // Validate required parameters
    if (!employeeEmail) {
      throw new Error('Employee email is required');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: employeeEmail,
      subject: `🎉 Congratulations! Your Application Has Been Approved - ${jobTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">✅ Application Approved!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Congratulations on your selection</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Dear ${employeeFirstName} ${employeeLastName},</h2>
            
            <p style="color: #555; line-height: 1.6; font-size: 16px;">
              We are thrilled to inform you that your application for the position of 
              <strong> ${jobTitle} - ${jobPosition}</strong> has been <strong style="color: #4CAF50;">APPROVED</strong>!
            </p>
            
            <div style="background: white; padding: 25px; border-radius: 10px; margin: 25px 0; border: 2px solid #4CAF50; text-align: center;">
              <h3 style="color: #333; margin-top: 0; font-size: 22px;">🎊 Congratulations! 🎊</h3>
              <p style="color: #555; font-size: 16px; margin: 15px 0;">
                Your skills and experience have impressed our team, and we believe you will be a valuable addition to our organization.
              </p>
            </div>
            
            <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4CAF50;">
              <h3 style="color: #2e7d32; margin-top: 0;">📋 Application Details</h3>
              <p><strong>Position:</strong> ${jobTitle} - ${jobPosition}</p>
              <p><strong>Status:</strong> <span style="color: #4CAF50; font-weight: bold; font-size: 16px;">APPROVED</span></p>
              <p><strong>Approved By:</strong> ${managerFirstName} ${managerLastName}</p>
              ${feedback ? `<p><strong>Feedback:</strong> "${feedback}"</p>` : ''}
            </div>

            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">👥 Next Steps & Contact Information</h3>
              <p style="color: #1976d2; margin: 8px 0;"><strong>Reporting Manager:</strong> ${managerFirstName} ${managerLastName}</p>
              <p style="color: #1976d2; margin: 8px 0;"><strong>Manager Email:</strong> ${managerEmail}</p>
              <p style="color: #555; margin: 15px 0 0 0; font-size: 14px;">
                Your manager will contact you shortly to discuss the onboarding process, start date, and other formalities.
              </p>
            </div>
            
            <div style="background: #fff8e1; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffa000;">
              <h3 style="color: #ff6f00; margin-top: 0;">📅 What Happens Next?</h3>
              <ul style="color: #555; margin: 10px 0; padding-left: 20px;">
                <li>You will receive a formal offer letter within 2-3 business days</li>
                <li>Your manager will schedule an onboarding session</li>
                <li>You'll be introduced to your team and work environment</li>
                <li>Access to necessary tools and resources will be provided</li>
              </ul>
            </div>
            
            <div style="background: #f3e5f5; padding: 15px; border-radius: 8px; border-left: 4px solid #9c27b0; margin-top: 20px;">
              <p style="margin: 0; color: #7b1fa2; text-align: center;">
                <strong>✨ Welcome to the Team! ✨</strong><br>
                We are excited to have you onboard and look forward to achieving great things together.
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 25px; text-align: center;">
              Once again, congratulations on this achievement! We can't wait to see the incredible contributions you'll make to our team.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/login" style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 14px 35px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);">
                🚀 Access Your SkillSync Dashboard
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #e0e0e0;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact your manager at ${managerEmail}.</p>
          </div>
        </div>
      `
    };

    console.log('📧 Sending application approval email to:', employeeEmail);
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Application approval email sent successfully to:', employeeEmail);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending application approval email:', error.message);
    console.error('❌ Email details:', {
      to: employeeEmail,
      subject: `Application Approved - ${jobTitle}`,
      error: error.message
    });
    return false;
  }
};

// Send application rejection email to employee - ENHANCED VERSION
const sendApplicationRejectionEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, managerFirstName, managerLastName, managerEmail, feedback = '') => {
  try {
    console.log('📧 Starting application rejection email process...');
    
    // Validate required parameters
    if (!employeeEmail) {
      throw new Error('Employee email is required');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: employeeEmail,
      subject: `Update on Your Application - ${jobTitle} - ${jobPosition}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #757575 0%, #424242 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">📝 Application Update</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Regarding your application status</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-bottom: 20px;">Dear ${employeeFirstName} ${employeeLastName},</h2>
            
            <p style="color: #555; line-height: 1.6; font-size: 16px;">
              Thank you for the time and effort you invested in your application for the 
              <strong>${jobTitle} - ${jobPosition}</strong> position.
            </p>
            
            <div style="background: white; padding: 25px; border-radius: 10px; margin: 25px 0; border: 2px solid #757575; text-align: center;">
              <h3 style="color: #333; margin-top: 0; font-size: 22px;">Application Status Update</h3>
              <p style="color: #f44336; font-size: 18px; margin: 15px 0; font-weight: bold;">
                Not Selected for This Position
              </p>
            </div>
            
            <div style="background: #ffebee; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f44336;">
              <h3 style="color: #c62828; margin-top: 0;">📋 Application Review Details</h3>
              <p><strong>Position Applied:</strong> ${jobTitle} - ${jobPosition}</p>
              <p><strong>Status:</strong> <span style="color: #f44336; font-weight: bold;">Not Selected</span></p>
              <p><strong>Reviewed By:</strong> ${managerFirstName} ${managerLastName}</p>
              ${feedback ? `<p><strong>Feedback:</strong> "${feedback}"</p>` : ''}
            </div>

            ${!feedback ? `
            <div style="background: #fff3e0; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
              <h3 style="color: #e65100; margin-top: 0;">💡 General Feedback</h3>
              <p style="color: #555; margin: 10px 0;">
                While your qualifications are appreciated, we have decided to move forward with candidates whose 
                experience and skills more closely align with the specific requirements of this position.
              </p>
            </div>
            ` : ''}

            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">🔮 Keep in Touch</h3>
              <p style="color: #555; margin: 10px 0;">
                We were impressed with your background and would like to:
              </p>
              <ul style="color: #555; margin: 10px 0; padding-left: 20px;">
                <li>Keep your application in our active database for 12 months</li>
                <li>Consider you for future opportunities that match your profile</li>
                <li>Encourage you to apply for other open positions</li>
              </ul>
            </div>
            
            <div style="background: #f1f8e9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7cb342;">
              <h3 style="color: #558b2f; margin-top: 0;">🌟 Words of Encouragement</h3>
              <p style="color: #555; margin: 10px 0; font-style: italic;">
                "Every 'no' brings you closer to the right 'yes'. This decision is not a reflection of your worth or potential, 
                but rather a matter of finding the perfect fit for both the candidate and the organization."
              </p>
            </div>

            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0;">👥 Contact Information</h3>
              <p style="color: #1976d2; margin: 8px 0;"><strong>Manager:</strong> ${managerFirstName} ${managerLastName}</p>
              <p style="color: #1976d2; margin: 8px 0;"><strong>Email:</strong> ${managerEmail}</p>
            </div>
            
            <p style="color: #555; line-height: 1.6; margin-top: 25px; text-align: center;">
              We appreciate your interest in joining our team and wish you the very best in your job search and future career endeavors.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/careers" style="background: linear-gradient(135deg, #757575 0%, #424242 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold; font-size: 14px;">
                👀 View Other Open Positions
              </a>
            </div>

            <div style="text-align: center; margin-top: 15px;">
              <a href="http://localhost:3000/login" style="background: transparent; color: #667eea; padding: 10px 25px; text-decoration: none; border: 2px solid #667eea; border-radius: 25px; display: inline-block; font-weight: bold; font-size: 14px;">
                📊 Access SkillSync Dashboard
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #e0e0e0;">
            <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
            <p>If you have any questions, please contact the SkillSync team.</p>
          </div>
        </div>
      `
    };

    console.log('📧 Sending application rejection email to:', employeeEmail);
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Application rejection email sent successfully to:', employeeEmail);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending application rejection email:', error.message);
    console.error('❌ Email details:', {
      to: employeeEmail,
      subject: `Application Update - ${jobTitle}`,
      error: error.message
    });
    return false;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, firstName, resetLink) => {
  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.user}>`,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family:'Inter',Arial,sans-serif; background:#f8fafc; padding:0; margin:0; border-radius:14px; box-shadow: 0 4px 32px rgba(20,184,166,0.09); max-width:520px; margin:auto; overflow:hidden;">
          <!-- Gradient Header with Logo -->
          <div style="background:linear-gradient(90deg, #14b8a6 0%, #0d9488 100%);padding:24px 30px 18px 30px; text-align:center;">
            <img src="https://ui-avatars.com/api/?name=SkillSync&color=fff&background=14b8a6" style="width:52px;height:52px;vertical-align:middle;border-radius:50%;box-shadow:0 2px 10px rgba(13,148,136,0.22);background:#fff;margin-bottom:8px;" alt="SkillSync Logo"/>
            <h1 style="margin:8px 0 0 0;font-size:1.4rem;letter-spacing:0.01em;font-weight:bold;color:#fff;">Password Reset Steps</h1>
          </div>

          <!-- Main Content Box -->
          <div style="padding:32px 30px 10px 30px; background:#fff;">
            <p style="font-size:17px;color:#222;margin-bottom:22px;margin-top:0;line-height:1.7;font-weight:500;">Hi ${firstName || ''},<br><span style="color:#0d9488">We received a request to reset your SkillSync password.</span></p>

            <!-- Steps Box -->
            <div style="background:#f0fdfa;border-radius:12px;padding:20px 22px;margin-bottom:28px;border-left:6px solid #14b8a6;box-shadow:0 2px 8px rgba(20,184,166,0.07);">
              <div style="font-weight: 600; color:#0d9488; font-size:1.1em;margin-bottom:8px;">How to reset your password:</div>
              <ol style="margin:0;padding-left:1.2em;color:#14532d;font-size:15.5px;">
                <li style="margin-bottom:2px;">Click the reset button below.</li>
                <li style="margin-bottom:2px;">Enter your new password on the page that opens.</li>
                <li style="margin-bottom:2px;">Submit the form to update your password.</li>
                <li>Login with your new password!</li>
              </ol>
            </div>

            <!-- CTA Button -->
            <div style="text-align:center;margin-bottom:24px;">
              <a href="${resetLink}" style="background:linear-gradient(90deg,#14b8a6, #0d9488);color:white;padding:16px 45px 16px 45px;font-size:18px;letter-spacing:.01em;border-radius:40px;text-decoration:none;display:inline-block;font-weight:600;box-shadow:0 4px 16px rgba(20,184,166,0.11);transition:background .2s;">Reset Password</a>
            </div>
            <div style="border-top:1px solid #eee; margin:26px 0 16px 0;"></div>

            <div style="color:#64748b; font-size:14px; margin-bottom:7px;">This link is valid for <strong>10 minutes</strong> for security. If you didn’t request this, you can safely ignore this email.</div>

            <div style="border-top:1.5px dashed #e0e7ef; margin:24px 0 16px 0;"></div>
            <div style="font-size:13px; color:#9ca3af;text-align:center;">Sent by SkillSync &bull; Secure HR Management | <a href="https://your-company-website.com" style="color:#0d9488;text-decoration:none;">Visit our website</a></div>
          </div>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log(`📧 Password reset email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending password reset email:', error.message);
    return false;
  }
};


module.exports = { 
  testEmailConfig,
  sendWelcomeEmail, 
  sendManagerNotificationEmail,
  sendInterviewScheduleEmail,
  sendInterviewRescheduleEmail,
  sendInterviewCancellationEmail,
  sendApplicationApprovalEmail,
  sendApplicationRejectionEmail,
   sendPasswordResetEmail, // ✅ new export
};