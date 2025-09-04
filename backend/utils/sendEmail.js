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
		console.log('✅ Welcome email sent successfully to:', userEmail);
		console.log('📧 Email sent via: Gmail Service');
		return true;
	} catch (error) {
		console.error('❌ Error sending welcome email:', error.message);
		return false;
	}
};

// Send manager notification email when employee is assigned
const sendManagerNotificationEmail = async (managerEmail, managerFirstName, managerLastName, employeeFirstName, employeeLastName, employeeEmail, employeeSubrole) => {
	try {
		console.log('📧 Sending manager notification email to:', managerEmail);
		console.log('📧 Employee details:', { employeeFirstName, employeeLastName, employeeEmail, employeeSubrole });
		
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
		console.log('✅ Manager notification email sent successfully to:', managerEmail);
		return true;
	} catch (error) {
		console.error('❌ Error sending manager notification email:', error.message);
		return false;
	}
};

module.exports = { sendWelcomeEmail, sendManagerNotificationEmail }; 