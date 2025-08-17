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
const sendWelcomeEmail = async (userEmail, firstName, lastName, role, password, subrole = '') => {
	try {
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
						</div>
						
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

module.exports = { sendWelcomeEmail }; 