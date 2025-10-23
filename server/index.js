// Load .env from the server directory explicitly
require('dotenv').config({ path: __dirname + '/.env' });

const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();

// Allow all origins so local HTML files can call the API
app.use(cors({ origin: '*', methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] }));
app.use(bodyParser.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;

// Validate required env variables
function validateEnv() {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'FROM_EMAIL'];
  const missing = required.filter(k => !process.env[k]);
  if (missing.length) {
    console.warn('⚠️ Missing SMTP env vars:', missing.join(', '));
  }
}

validateEnv();

// Debug log for env presence (no sensitive data)
console.log('SMTP env presence:', {
  SMTP_HOST: !!process.env.SMTP_HOST,
  SMTP_PORT: !!process.env.SMTP_PORT,
  SMTP_USER: !!process.env.SMTP_USER,
  SMTP_PASS: !!process.env.SMTP_PASS,
  FROM_EMAIL: !!process.env.FROM_EMAIL
});

// Create SMTP transporter
function createTransporter() {
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

// Verify SMTP on startup
let transporter;
try {
  transporter = createTransporter();
  transporter.verify()
    .then(() => console.log('✅ SMTP verified: transporter ready'))
    .catch(err => console.error('❌ SMTP verify failed:', err.message));
} catch (err) {
  console.error('❌ Error creating SMTP transporter:', err.message);
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Email sending endpoint
app.post('/send-request-email', async (req, res) => {
  try {
    const { requestId, to, subject, body, html } = req.body;
    console.log('📩 Received request:', { requestId, to, subject });

    if (!to || !subject || !body) {
      return res.status(400).json({ error: 'Missing required fields: to, subject, body' });
    }

    const activeTransporter = transporter || createTransporter();

    const mailOptions = {
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to,
      subject,
      text: body,
      html: html || body
    };

    const info = await activeTransporter.sendMail(mailOptions);
    console.log('✅ Email sent to:', to, info.response);

    res.json({ ok: true, info });
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Email server running at http://localhost:${PORT}`);
});
