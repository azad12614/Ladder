// utils/sendEmail.js
require("dotenv").config();
const { Resend } = require("resend");
const { createEmailSender } = require("./emailSender");

const DEFAULT_FROM = "Ladder Platform <jicey11513@lesotica.com>";

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send email using Resend
 * Sender comes from EMAIL_FROM. It must be a domain verified in Resend.
 * @param {string} to - Receiver email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML content of the email
 */
module.exports = createEmailSender({
  send: (payload) => resend.emails.send(payload),
  from: process.env.EMAIL_FROM || DEFAULT_FROM,
});
