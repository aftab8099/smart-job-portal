/**
 * Email notifications.
 * If SMTP env vars are set, a real email is attempted via nodemailer.
 * If SMTP is NOT configured, the email is logged to console AND stored
 * as an in-app Notification document — so the feature is demonstrable
 * without a real SMTP server. We never claim a real email was sent
 * when SMTP is absent (see README).
 */
const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');

async function sendEmail(to, subject, text) {
  if (!process.env.SMTP_HOST) {
    console.log(`[EMAIL-LOG] To: ${to} | Subject: ${subject} | Body: ${text}`);
    return false;
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transporter.sendMail({ from: process.env.FROM_EMAIL || 'noreply@smartjobportal.local', to, subject, text });
    console.log(`[EMAIL-SENT] To: ${to} | Subject: ${subject}`);
    return true;
  } catch (e) {
    console.log(`[EMAIL-FAILED] To: ${to} | Error: ${e.message}`);
    return false;
  }
}

async function notifyUser(userId, email, title, message) {
  await Notification.create({ user: userId, title, message });
  return sendEmail(email, title, message);
}

module.exports = { sendEmail, notifyUser };
