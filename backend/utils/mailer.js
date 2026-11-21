const nodemailer = require('nodemailer');

let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
  }
  return transporter;
}

async function sendMail({ to, subject, html, replyTo }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[mailer] EMAIL_USER/EMAIL_PASS no configurados, correo omitido ->', to);
    return { skipped: true };
  }
  if (!to) return { skipped: true };
  const opts = {
    from: '"Consultorio Dr. Martinez" <' + process.env.EMAIL_USER + '>',
    to: to,
    subject: subject,
    html: html
  };
  if (replyTo) opts.replyTo = replyTo;
  await getTransporter().sendMail(opts);
  return { sent: true };
}

module.exports = { sendMail };