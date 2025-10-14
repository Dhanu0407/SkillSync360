const nodemailer = require('nodemailer');
const emailConfig = require('../config/emailConfig');

// Create Gmail transporter
const createTransporter = () => {
	return nodemailer.createTransport({
		service: 'gmail',
		auth: {
			user: emailConfig.user,
			pass: emailConfig.pass
		}
	});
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

// Send interview schedule email to employee
const sendInterviewScheduleEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, interviewDate, interviewTime, interviewType, location, meetingLink, notes, managerFirstName, managerLastName, managerEmail) => {
	try {
		const transporter = createTransporter();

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
							<p><strong>Interview Date:</strong> ${new Date(interviewDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
							<p><strong>Interview Time:</strong> ${interviewTime}</p>
							<p><strong>Interview Type:</strong> ${interviewType.charAt(0).toUpperCase() + interviewType.slice(1)}</p>
							${interviewType === 'in-person' && location ? `<p><strong>Location:</strong> ${location}</p>` : ''}
							${interviewType === 'video' && meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${meetingLink}" style="color: #667eea;">Join Interview</a></p>` : ''}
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

		await transporter.sendMail(mailOptions);
		
		return true;
	} catch (error) {
		console.error('❌ Error sending interview schedule email:', error.message);
		return false;
	}
};

// Send interview reschedule email to employee
const sendInterviewRescheduleEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, interviewDate, interviewTime, interviewType, location, meetingLink, notes, managerFirstName, managerLastName, managerEmail) => {
	try {
		const transporter = createTransporter();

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
							<p><strong>New Interview Date:</strong> ${new Date(interviewDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
							<p><strong>New Interview Time:</strong> ${interviewTime}</p>
							<p><strong>Interview Type:</strong> ${interviewType.charAt(0).toUpperCase() + interviewType.slice(1)}</p>
							${interviewType === 'in-person' && location ? `<p><strong>Location:</strong> ${location}</p>` : ''}
							${interviewType === 'video' && meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${meetingLink}" style="color: #ff9800;">Join Interview</a></p>` : ''}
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

		await transporter.sendMail(mailOptions);
		
		return true;
	} catch (error) {
		console.error('❌ Error sending interview reschedule email:', error.message);
		return false;
	}
};

// Send interview cancellation email to employee
const sendInterviewCancellationEmail = async (employeeEmail, employeeFirstName, employeeLastName, jobTitle, jobPosition, reason, managerFirstName, managerLastName, managerEmail) => {
	try {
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

		await transporter.sendMail(mailOptions);
		
		return true;
	} catch (error) {
		console.error('❌ Error sending interview cancellation email:', error.message);
		return false;
	}
};

module.exports = { 
	sendWelcomeEmail, 
	sendManagerNotificationEmail,
	sendInterviewScheduleEmail,
	sendInterviewRescheduleEmail,
	sendInterviewCancellationEmail
}; 