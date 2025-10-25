require('dotenv').config({ path: __dirname + '/.env' });

const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5500;

// ------------------------------------------
// ✅ Serve frontend files from 'public' folder
// ------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// ------------------------------------------
// ✅ CORS CONFIGURATION
// ------------------------------------------
app.use(cors({
  origin: [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost",
    "http://127.0.0.1"
  ],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  credentials: true
}));
app.options('*', cors());

// ------------------------------------------
// ✅ Body Parser
// ------------------------------------------
app.use(bodyParser.json({ limit: "2mb" }));
app.use(express.json());

// ------------------------------------------
// ✅ ENV VARIABLES VALIDATION
// ------------------------------------------
function checkEnv() {
  const required = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "FROM_EMAIL"];
  const missing = required.filter(k => !process.env[k]);

  if (missing.length) {
    console.warn("❌ Missing ENV variables:", missing.join(", "));
  } else {
    console.log("✅ All ENV variables loaded");
  }
}

checkEnv();

// ------------------------------------------
// ✅ SMTP TRANSPORTER
// ------------------------------------------
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: parseInt(process.env.SMTP_PORT) === 465, // true for 465, false for others
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

transporter.verify()
  .then(() => console.log("✅ SMTP verified & ready"))
  .catch(err => console.error("❌ SMTP verify failed:", err.message));

// ------------------------------------------
// ✅ HEALTH CHECK
// ------------------------------------------
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Server running" });
});

// ------------------------------------------
// ✅ TEST GET ROUTE
// ------------------------------------------
app.get("/send-request-email", (req, res) => {
  res.status(200).send("📨 Email server working ✅");
});

// ------------------------------------------
// ✅ POST SEND EMAIL
// ------------------------------------------
app.post("/send-request-email", async (req, res) => {
  const { to, subject, body, html } = req.body;
  console.log("📩 Email request received:", { to, subject });

  if (!to || !subject || !body) {
    return res.status(400).json({ error: "Missing required fields: to, subject, body" });
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to,
      subject,
      text: body,
      html: html || body
    });

    console.log("✅ Email sent:", info.response);
    res.status(200).json({ success: true, response: info.response });
  } catch (err) {
    console.error("❌ Email send failed:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ------------------------------------------
// ✅ Serve frontend index.html for any route
// ------------------------------------------
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ------------------------------------------
// ✅ START SERVER
// ------------------------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running at http://127.0.0.1:${PORT}`);
});

module.exports = app;
