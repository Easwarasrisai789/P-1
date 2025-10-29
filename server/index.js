require('dotenv').config({ path: __dirname + '/.env' });

const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8080;

// ------------------------------------------
// ✅ CORS CONFIGURATION
// ------------------------------------------
const allowedOrigins = [
  "https://permission-frontend.onrender.com", // ✅ your deployed frontend
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:8080",

];

app.use(cors({
  origin: allowedOrigins,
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
// ✅ HEALTH CHECK ROUTE
// ------------------------------------------
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Server running" });
});

// ------------------------------------------
// ✅ TEST ROUTE
// ------------------------------------------
app.get("/send-request-email", (req, res) => {
  res.status(200).send("📨 Email server working ✅");
});

// ------------------------------------------
// ✅ POST ROUTE: SEND EMAIL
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
// 🚫 FRONTEND REMOVED — BACKEND ONLY
// ------------------------------------------
// No need to serve index.html or public folder
// because frontend is deployed separately.

// ------------------------------------------
// ✅ START SERVER
// ------------------------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Backend running on port ${PORT}`);
});

module.exports = app;
