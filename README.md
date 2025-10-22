# Permission Request System

A complete **pure HTML/CSS/JavaScript** application for managing permission requests with admin approval and email notifications.

## ✨ Features

### 🧑‍💼 Admin Panel
- Add permission templates (Permission Name + Exam Type)
- View all user requests in a beautiful table
- Send approval emails with one click
- Delete templates
- No login required - open access

### 🙋‍♂️ User Form
- Submit permission requests
- Select from admin-defined templates
- Real-time form validation
- Success notifications

### 📧 Email System
- Uses your email: `no-reply@yourcompany.com` (replace with your corporate sender address)
- Opens default email client with pre-filled content
- Professional email templates
- Automatic status tracking (Pending → Sent)

## 🚀 How to Use

### **No Installation Required!**

1. **Open the application**: Double-click `index.html` or open in any web browser
2. **Add templates first**: Go to "Admin Panel" tab and add some permission types
3. **Test user form**: Switch to "User Form" tab and submit a request
4. **Send emails**: In Admin Panel, click "Send Permission" to email users

## 🎯 Key Benefits

- **No server required** - runs entirely in browser
- **No installation needed** - just open the HTML file
- **Data persists** - uses browser local storage
- **Email ready** - integrates with your email client
- **Mobile responsive** - works on all devices
- **No backend dependencies** - completely self-contained

## 📱 Technology Stack

- **Frontend**: Pure HTML5 + CSS3 + JavaScript
- **Storage**: Browser Local Storage
- **Email**: Mailto links with your email client
- **Styling**: Modern CSS with responsive design

## 🗂️ Project Structure

```
examhelp/
├── index.html          # Complete application (single file)
└── README.md           # This file
```

## 📧 Email Configuration

The application uses `no-reply@yourcompany.com` as the sender email by default in server examples. When you click "Send Permission":

1. It opens your default email client
2. Pre-fills the recipient, subject, and message
3. You can send the email directly from your email client

## 🎨 Features

- **Beautiful UI** with modern design
- **Responsive layout** for mobile and desktop
- **Real-time updates** without page refresh
- **Data persistence** using browser storage
- **Email integration** with professional templates
- **Status tracking** for all requests

## 🚀 Getting Started

1. Open `index.html` in any web browser
2. Start adding permission templates in the Admin Panel
3. Test the user form by submitting requests
4. Send approval emails to users

**That's it! No setup, no installation, no backend required!**

## 🛠️ Optional: Local email server for server-side sending

If you prefer the admin "Send via Server" button to send emails directly (instead of opening the mail client), there's a small development server included in `server/`.

- Copy `server/.env.example` to `server/.env` and fill in SMTP details.
- From `server/` run:

```powershell
npm install
npm start
```

The client will automatically fall back to `http://localhost:3000/send-request-email` when no cloud function URL is configured (for quick local testing). For production, provide a secure Cloud Function or server and set its URL in Firestore under `config/email` -> `url`.
