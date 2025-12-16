require('dotenv').config({ path: __dirname + '/.env' });

const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 5500;

// ------------------------------------------
// 🧭 Get your local IP address automatically
// ------------------------------------------
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (let iface of Object.values(interfaces)) {
    for (let details of iface) {
      if (details.family === 'IPv4' && !details.internal) {
        return details.address;
      }
    }
  }
  return '127.0.0.1';
}
const LOCAL_IP = getLocalIP();

// ------------------------------------------
// ✅ Serve frontend files from 'public' folder
// ------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// ------------------------------------------
// ✅ CORS CONFIGURATION (Allow LAN Access)
// ------------------------------------------
const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost",
  "http://127.0.0.1",
  `http://${LOCAL_IP}:5500`,
  `http://${LOCAL_IP}:3000`,
  "https://*.ngrok-free.app",
  "https://*.ngrok.io",
  "https://*.ngrok-free.dev"
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // allow local tools like Postman
      if (allowedOrigins.some(pattern => new RegExp(pattern.replace("*", ".*")).test(origin))) {
        callback(null, true);
      } else {
        console.warn(`❌ Blocked by CORS: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    credentials: true
  })
);

// Handle preflight OPTIONS requests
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
  console.log("--------------------------------------------------");
  console.log(`🚀 Server running locally:     http://127.0.0.1:${PORT}`);
  console.log(`🌐 Access from your network:   http://${LOCAL_IP}:${PORT}`);
  console.log("--------------------------------------------------");
});

module.exports = app;
