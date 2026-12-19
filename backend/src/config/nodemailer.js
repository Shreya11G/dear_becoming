import nodemailer from 'nodemailer';

const isConfigured = () => {
  const { SMTP_USER, SMTP_PASS, SENDER_EMAIL } = process.env;
  return Boolean(
    SMTP_USER &&
      SMTP_PASS &&
      SENDER_EMAIL &&
      !SMTP_USER.startsWith('YOUR_') &&
      !SMTP_PASS.startsWith('YOUR_') &&
      !SENDER_EMAIL.startsWith('YOUR_')
  );
};

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

export async function sendOtpEmail({ to, subject, html, text, otp }) {
  if (!isConfigured()) {
    console.log(`[SMTP Dev Fallback] To: ${to} | Subject: ${subject} | OTP: ${otp}`);
    return { simulated: true };
  }

  const info = await getTransporter().sendMail({
    from: process.env.SENDER_EMAIL,
    to,
    subject,
    text,
    html,
  });

  return info;
}
