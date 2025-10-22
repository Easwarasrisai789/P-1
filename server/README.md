# EXamHelp Email Server (development)

This small Express server sends emails using SMTP and is intended for local development/testing of the admin "Send via Server" action in the EXamHelp UI.

Important: For production use you should deploy a secure server or Cloud Function and secure it with authentication (ID token verification using Firebase Admin SDK).

Setup

1. Copy `.env.example` to `.env` and fill in your SMTP provider details.
2. Install dependencies:

   npm install

3. Start the server:

   npm start

By default the server listens on port 3000 and exposes:

- GET /health — simple health check
- POST /send-request-email — body: { requestId, to, subject, body }

The client will fall back to `http://localhost:3000/send-request-email` when no cloud function URL is configured, which allows quick local testing.
