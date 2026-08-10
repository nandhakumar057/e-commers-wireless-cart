import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

let transporter = null;

if (config.smtp.host && config.smtp.user) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
  console.log('📧 SMTP configured — transactional emails will be sent.');
} else {
  console.log('📧 SMTP not configured — emails will be logged to the console instead.');
}

/**
 * Send an email. When SMTP is missing, logs the email to console (great for dev).
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const payload = { from: config.smtp.from, to, subject, html, text };

  if (!transporter) {
    console.log('\n================ EMAIL (dev mode) ================');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(text || '(html only)');
    console.log('==================================================\n');
    return { dev: true };
  }

  return transporter.sendMail(payload);
};

// Pre-built templates
export const sendOrderConfirmation = (email, orderNumber, total) =>
  sendEmail({
    to: email,
    subject: `Order ${orderNumber} confirmed 🎉`,
    text: `Thanks for your order! Order ${orderNumber} worth ₹${total} has been placed successfully. Track it from your ShopSphere account.`,
  });

export const sendOrderStatusUpdate = (email, orderNumber, status) =>
  sendEmail({
    to: email,
    subject: `Order ${orderNumber} is now ${status.replace(/_/g, ' ')}`,
    text: `Your order ${orderNumber} status has been updated to: ${status.replace(/_/g, ' ')}.`,
  });

export const sendWelcomeEmail = (email, name) =>
  sendEmail({
    to: email,
    subject: 'Welcome to ShopSphere 🛍️',
    text: `Hi ${name}, welcome to ShopSphere! Your account has been created successfully. Happy shopping!`,
  });
