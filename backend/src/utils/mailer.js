const nodemailer = require('nodemailer');

let transporter;
let fromAddress = process.env.EMAIL_FROM;

async function createTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpPort && smtpUser && smtpPass) {
    fromAddress = fromAddress || smtpUser;
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(smtpPort),
      secure: Number(smtpPort) === 465,
      auth: { user: smtpUser, pass: smtpPass }
    });
    console.log('📧 Using SMTP transporter from environment variables');
    return transporter;
  }

  // Fallback: create an Ethereal test account (free, for development)
  console.warn('⚠️ SMTP not configured — falling back to Ethereal (test-only) email account. Emails will not reach real inboxes.');
  const testAccount = await nodemailer.createTestAccount();
  fromAddress = fromAddress || testAccount.user;
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass }
  });
  console.log('📧 Ethereal account created. Preview messages at the URL printed after send.');
  return transporter;
}

async function sendMail({ to, subject, text, html }) {
  if (!transporter) {
    await createTransporter();
  }

  const info = await transporter.sendMail({
    from: fromAddress,
    to,
    subject,
    text,
    html,
  });

  // If using Ethereal, nodemailer provides a preview URL
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log('📨 Message preview URL:', previewUrl);
  }

  return { info, previewUrl };
}

module.exports = { sendMail, createTransporter };
