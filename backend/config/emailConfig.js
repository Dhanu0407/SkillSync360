// Email Configuration for Gmail only
// Set these environment variables or use defaults

const emailConfig = {
  // Gmail service settings
  service: 'gmail',
  user: process.env.GMAIL_USER || 'your-email@gmail.com',
  pass: process.env.GMAIL_PASS || 'your-app-password',
  
  // Email display settings
  fromName: process.env.EMAIL_FROM_NAME || 'SkillSync Team',
  fromEmail: process.env.EMAIL_FROM_EMAIL || 'noreply@skillsync.com'
};

module.exports = emailConfig; 