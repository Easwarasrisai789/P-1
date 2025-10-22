// Load .env from the server directory explicitly so the file is found even
// when npm is executed from a different working directory.
require('dotenv').config({ path: __dirname + '/.env' });
const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;

// Validate required env variables
function validateEnv() {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'FROM_EMAIL'];
  const missing = required.filter(k => !process.env[k]);
  if (missing.length) {
    console.warn('Missing SMTP env vars:', missing.join(', '));
  }
}

validateEnv();

// Debug: print which env values are present (mask sensitive values)
const envPresence = {
  SMTP_HOST: !!process.env.SMTP_HOST,
  SMTP_PORT: !!process.env.SMTP_PORT,
  SMTP_USER: !!process.env.SMTP_USER,
  SMTP_PASS: !!process.env.SMTP_PASS,
  FROM_EMAIL: !!process.env.FROM_EMAIL
};
console.log('SMTP env presence:', envPresence);

// Create transporter using SMTP config from env
function createTransporter() {
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = port === 465; // true for 465, false for other ports

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: port,
    secure: secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// POST /send-request-email
// body: { requestId, to, subject, body }
app.post('/send-request-email', async (req, res) => {
  try {
    const { requestId, to, subject, body } = req.body;
    if (!to || !subject || !body) {
      return res.status(400).json({ error: 'Missing required fields: to, subject, body' });
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: to,
      subject: subject,
      text: body,
      // allow optional HTML body
      html: req.body.html || body
    };

    const info = await transporter.sendMail(mailOptions);

    // Optionally, you could mark request as sent in Firestore using Admin SDK
    res.json({ ok: true, info });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`Email server listening on port ${PORT}`);
});
