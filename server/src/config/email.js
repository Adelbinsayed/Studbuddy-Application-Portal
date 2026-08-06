import nodemailer from 'nodemailer';
import { logger } from '../utils/logger.js';

let transporter = null;

/**
 * Initialize Ethereal Test Account SMTP Transporter for Development & Demonstration
 */
async function getTransporter() {
  if (transporter) return transporter;

  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    logger.info(`📧 Ethereal SMTP Email service initialized (${testAccount.user})`);
    return transporter;
  } catch (error) {
    logger.error(`❌ Failed to initialize Ethereal SMTP: ${error.message}`);
    return null;
  }
}

/**
 * Send email notification (non-blocking)
 *
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject line
 * @param {string} options.html - HTML content
 */
export async function sendEmail({ to, subject, html }) {
  try {
    const mailTransporter = await getTransporter();
    if (!mailTransporter) return;

    const info = await mailTransporter.sendMail({
      from: '"StudyBuddy Gateway" <no-reply@studybuddy.com>',
      to,
      subject,
      html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    logger.info(`📨 Email sent to ${to} | Subject: "${subject}"`);
    if (previewUrl) {
      logger.info(`🔗 Ethereal Email Preview URL: ${previewUrl}`);
    }
  } catch (error) {
    logger.error(`❌ Error sending email to ${to}: ${error.message}`);
  }
}
