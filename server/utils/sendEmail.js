const nodemailer = require('nodemailer');

// Render's free web services block SMTP ports, so a deployed API needs an HTTPS
// email service. Set BREVO_API_KEY there; local development can keep using Gmail.
const sendViaBrevo = async ({ email, subject, message }) => {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Gamified DSA', email: process.env.EMAIL_USER }, // must be a verified sender
      to: [{ email }],
      subject,
      textContent: message,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Brevo responded ${res.status}`);
};

const sendViaGmail = async ({ email, subject, message }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail', // use a Gmail "App Password" for EMAIL_PASS
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({
    from: `"Gamified DSA" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,
    text: message,
  });
};

const sendEmail = (options) => (process.env.BREVO_API_KEY ? sendViaBrevo(options) : sendViaGmail(options));

module.exports = sendEmail;
