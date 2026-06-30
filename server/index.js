// server/index.js
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Setup nodemailer transporter
let transporter;

async function getTransporter() {
  if (transporter) return transporter;

  // Check if .env configuration exists
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    console.log('Using custom SMTP configuration from .env');
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Dynamically create Ethereal Email test account for instant out-of-the-box working mails
    try {
      console.log('No SMTP config found in .env. Creating Ethereal Email test account...');
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log('----------------------------------------------------');
      console.log('Ethereal Email test account created successfully:');
      console.log(`Username: ${testAccount.user}`);
      console.log(`Password: ${testAccount.pass}`);
      console.log('All sent emails will output a preview URL to this console.');
      console.log('----------------------------------------------------');
    } catch (err) {
      console.error('Failed to create Ethereal Email test account. Falling back to dummy console logger.', err);
      // Dummy transporter that logs to console
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('\n--- DUMMY SMTP SEND ---');
          console.log(`To: ${mailOptions.to}`);
          console.log(`Subject: ${mailOptions.subject}`);
          console.log(`Body (Text): ${mailOptions.text || '(HTML Only)'}`);
          console.log('-----------------------\n');
          return { messageId: 'dummy-id', isDummy: true };
        }
      };
    }
  }
  return transporter;
}

// Setup Twilio client
let twilioClient = null;
const isTwilioConfigured = !!(
  process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.trim() &&
  process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_AUTH_TOKEN.trim() &&
  process.env.TWILIO_PHONE_NUMBER && process.env.TWILIO_PHONE_NUMBER.trim()
);

if (isTwilioConfigured) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log('Twilio client initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize Twilio client:', err);
  }
} else {
  console.log('Twilio credentials not found in .env. OTP SMS will log to terminal.');
}

// HTML Email Templates Builder
const getEmailHTML = (type, data) => {
  const brandPrimary = '#2563eb';
  const brandDark = '#0f172a';
  const brandLight = '#f8fafc';
  const accentGreen = '#10b981';
  const accentAmber = '#f59e0b';
  const accentRed = '#ef4444';

  const header = `
    <div style="background-color: ${brandDark}; color: white; padding: 24px; text-align: center; border-top-left-radius: 16px; border-top-right-radius: 16px;">
      <div style="display: inline-block; background-color: ${brandPrimary}; padding: 8px; border-radius: 8px; margin-bottom: 8px;">
        <span style="font-size: 20px; font-weight: bold; color: white; line-height: 1;">CH</span>
      </div>
      <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">Community Hero</h1>
      <p style="margin: 4px 0 0 0; font-size: 11px; opacity: 0.7; font-weight: 600;">Stronger Together • Indore Municipal Community Board</p>
    </div>
  `;

  const footer = `
    <div style="background-color: ${brandLight}; border-top: 1px solid #e2e8f0; padding: 20px; text-align: center; border-bottom-left-radius: 16px; border-bottom-right-radius: 16px; font-size: 11px; color: #64748b;">
      <p style="margin: 0; font-weight: 700;">Community Hero Initiative</p>
      <p style="margin: 4px 0 0 0;">This email is sent automatically from the Community Board portal. Do not reply to this email.</p>
    </div>
  `;

  let content = '';

  switch (type) {
    case 'register':
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${brandDark};">Welcome aboard, ${data.userName}! 🎉</h2>
          <p>Your Community Hero account has been successfully created. You are now part of a growing citizen community committed to making Indore a clean, safe, and beautiful place to live.</p>
          
          <div style="background-color: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #64748b; text-transform: uppercase;">Account Registration details</p>
            <p style="margin: 0; font-size: 14px; font-weight: bold;">Registered Email: <span style="font-weight: normal; color: #0f172a;">${data.email}</span></p>
          </div>

          <p style="font-weight: bold; color: ${brandDark};">With your account, you can now:</p>
          <ul style="padding-left: 20px; margin: 0 0 20px 0;">
            <li style="margin-bottom: 6px;">Report civic issues like road damage, water leaks, or street light issues in real-time.</li>
            <li style="margin-bottom: 6px;">Verify reports from other citizens to earn <strong>XP points</strong>.</li>
            <li style="margin-bottom: 6px;">Track resolution progress and receive notifications from ward inspectors.</li>
            <li style="margin-bottom: 6px;">Redeem your accumulated points for rewards from local merchants!</li>
          </ul>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173" style="display: inline-block; padding: 12px 24px; background-color: ${brandPrimary}; color: white; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(37,99,235,0.2);">Go to Dashboard</a>
          </div>
        </div>
      `;
      break;

    case 'login':
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${brandDark};">Login Security Alert 🔒</h2>
          <p>Hello ${data.userName}, we detected a new sign-in to your Community Hero account.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
            <tr style="background-color: #f8fafc;">
              <td style="padding: 12px; font-size: 12px; font-weight: bold; color: #64748b; border-bottom: 1px solid #e2e8f0; width: 120px;">SECURITY EVENT</td>
              <td style="padding: 12px; font-size: 14px; font-weight: bold; color: #ef4444; border-bottom: 1px solid #e2e8f0;">Citizen Dashboard Sign-in</td>
            </tr>
            <tr>
              <td style="padding: 12px; font-size: 12px; font-weight: bold; color: #64748b;">TIMESTAMP</td>
              <td style="padding: 12px; font-size: 13px; font-weight: 500;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td>
            </tr>
          </table>

          <p>If this was you, no action is needed. If you did not log in, we recommend updating your password in the Profile Settings tab immediately to secure your citizen profile.</p>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173" style="display: inline-block; padding: 12px 24px; background-color: ${brandDark}; color: white; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">Review Activity</a>
          </div>
        </div>
      `;
      break;

    case 'status_change':
      const statusColor = data.status === 'Resolved' ? accentGreen : data.status === 'In Progress' ? brandPrimary : accentAmber;
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${brandDark};">Civic Issue Status Update 🛠️</h2>
          <p>Dear ${data.userName}, the status of a civic issue you reported or verified has been updated by Indore municipal authorities.</p>
          
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin: 20px 0;">
            <div style="background-color: #f8fafc; padding: 14px; border-bottom: 1px solid #e2e8f0;">
              <span style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase;">Ticket Reference</span>
              <h3 style="margin: 4px 0 0 0; font-size: 16px; color: ${brandDark}; font-weight: bold;">${data.issueId}</h3>
            </div>
            <div style="padding: 16px;">
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Issue Title:</strong> ${data.issueName}</p>
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Location:</strong> ${data.location}</p>
              <p style="margin: 0; font-size: 14px;">
                <strong>Updated Status:</strong> 
                <span style="display: inline-block; background-color: ${statusColor}15; color: ${statusColor}; border: 1px solid ${statusColor}30; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 800; text-transform: uppercase; margin-left: 6px;">
                  ${data.status}
                </span>
              </p>
            </div>
          </div>

          <p>Logged-in community inspectors are actively working on resolving remaining issues. Click below to view official comments and timelines in detail.</p>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173" style="display: inline-block; padding: 12px 24px; background-color: ${brandPrimary}; color: white; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">View Full Timeline</a>
          </div>
        </div>
      `;
      break;

    case 'issue_created':
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${accentGreen};">Report Submitted Successfully! 📝</h2>
          <p>Hello ${data.userName}, we have received your civic issue report. Thank you for acting as a community hero!</p>
          
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin: 20px 0;">
            <div style="background-color: #f8fafc; padding: 14px; border-bottom: 1px solid #e2e8f0;">
              <span style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase;">Ticket ID</span>
              <h3 style="margin: 4px 0 0 0; font-size: 16px; color: ${brandDark}; font-weight: bold;">${data.issueId}</h3>
            </div>
            <div style="padding: 16px;">
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Title:</strong> ${data.issueTitle}</p>
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Location:</strong> ${data.location}</p>
              <p style="margin: 0; font-size: 14px;"><strong>Severity:</strong> <span style="font-weight: bold; color: ${data.severity === 'High' ? accentRed : accentAmber};">${data.severity} Priority</span></p>
            </div>
          </div>

          <p>Other users in your area will be notified to verify your report. Once verified by citizens, it will be prioritized and assigned to a ward officer.</p>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173" style="display: inline-block; padding: 12px 24px; background-color: ${brandPrimary}; color: white; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">Track My Issue</a>
          </div>
        </div>
      `;
      break;

    case 'issue_edited':
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${brandPrimary};">Issue Details Modified ✏️</h2>
          <p>Hello ${data.userName}, you have successfully edited the details of your reported issue.</p>
          
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin: 20px 0;">
            <div style="background-color: #f8fafc; padding: 14px; border-bottom: 1px solid #e2e8f0;">
              <span style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase;">Ticket ID</span>
              <h3 style="margin: 4px 0 0 0; font-size: 16px; color: ${brandDark}; font-weight: bold;">${data.issueId}</h3>
            </div>
            <div style="padding: 16px;">
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Updated Title:</strong> ${data.issueTitle}</p>
              <p style="margin: 0; font-size: 14px;"><strong>Location:</strong> ${data.location}</p>
            </div>
          </div>

          <p>These modifications are now live and visible to the municipal inspector and other community members.</p>
        </div>
      `;
      break;

    case 'issue_verified':
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${accentGreen};">Community Verification Milestone! ⭐</h2>
          <p>Hello ${data.userName}, we have great news! Another citizen has verified your reported civic issue.</p>
          
          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Issue:</strong> "${data.issueTitle}" (ID: ${data.issueId})</p>
            <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Verified By:</strong> ${data.verifierName}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Total Verifications:</strong> <strong style="color: ${accentGreen}; font-size: 16px;">${data.verificationsCount}</strong></p>
          </div>

          <p>You have been awarded bonus XP points because your report was verified by other citizens! Verifications help ward inspectors identify high-priority issues quickly.</p>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173" style="display: inline-block; padding: 12px 24px; background-color: ${brandPrimary}; color: white; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">Check Leaderboard</a>
          </div>
        </div>
      `;
      break;

    case 'comment_added':
      content = `
        <div style="padding: 30px; line-height: 1.6; color: #334155; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <h2 style="margin-top: 0; font-size: 20px; font-weight: bold; color: ${brandDark};">New Comment on Your Issue 💬</h2>
          <p>Hello ${data.userName}, <strong>${data.commenterName}</strong> has added a comment on your reported issue.</p>
          
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin: 20px 0;">
            <div style="background-color: #f8fafc; padding: 14px; border-bottom: 1px solid #e2e8f0;">
              <span style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase;">Issue Reference</span>
              <h3 style="margin: 4px 0 0 0; font-size: 16px; color: ${brandDark}; font-weight: bold;">${data.issueId} — ${data.issueTitle}</h3>
            </div>
            <div style="padding: 16px; background-color: #fffbeb; border-left: 4px solid ${accentAmber};">
              <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: bold; color: #64748b; text-transform: uppercase;">Comment by ${data.commenterName}</p>
              <p style="margin: 0; font-size: 14px; color: #1e293b; font-style: italic;">"${data.commentText}"</p>
            </div>
          </div>

          <p>Log in to reply to this comment or view the full conversation thread.</p>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173" style="display: inline-block; padding: 12px 24px; background-color: ${brandPrimary}; color: white; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">View Issue & Reply</a>
          </div>
        </div>
      `;
      break;

    default:
      content = `<div style="padding: 30px;"><p>${JSON.stringify(data)}</p></div>`;
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Community Hero Notification</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 20px auto; background-color: white; border-radius: 16px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
          <tr>
            <td style="padding: 0;">
              ${header}
              ${content}
              ${footer}
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};

// Endpoints
app.post('/api/send-email', async (req, res) => {
  const { type, toEmail, data } = req.body;

  if (!toEmail || !type) {
    return res.status(400).json({ success: false, error: 'Email destination (toEmail) and notification type are required.' });
  }

  try {
    const activeTransporter = await getTransporter();
    const htmlBody = getEmailHTML(type, data);

    let subject = 'Community Hero Update';
    if (type === 'register') subject = `Welcome to Community Hero, ${data.userName || 'Citizen'}!`;
    else if (type === 'login') subject = `Security Login Alert - ${data.userName || 'Citizen'}`;
    else if (type === 'status_change') subject = `Issue Status Update [${data.issueId}]`;
    else if (type === 'issue_created') subject = `Issue Reported Successfully [${data.issueId}]`;
    else if (type === 'issue_edited') subject = `Issue Edited Successfully [${data.issueId}]`;
    else if (type === 'issue_verified') subject = `Milestone: Issue Verified [${data.issueId}]`;
    else if (type === 'comment_added') subject = `New Comment on Your Issue [${data.issueId}]`;

    const info = await activeTransporter.sendMail({
      from: `"Community Hero Indore" <noreply@communityhero.in>`,
      to: toEmail,
      subject: subject,
      html: htmlBody
    });

    console.log(`\n[EMAIL SENDER] Sent "${type}" notification to: ${toEmail}`);
    console.log(`Message ID: ${info.messageId}`);

    let previewUrl = null;
    if (typeof nodemailer.getTestMessageUrl === 'function') {
      previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log(`Preview Inbox URL: ${previewUrl}`);
      }
    }
    console.log('----------------------------------------------------\n');

    res.json({ success: true, messageId: info.messageId, previewUrl });
  } catch (err) {
    console.error('Failed to send email:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/send-otp', async (req, res) => {
  const { mobile, otp } = req.body;

  if (!mobile || !otp) {
    return res.status(400).json({ success: false, error: 'Mobile number and OTP code are required.' });
  }

  const formattedMobile = mobile.startsWith('+') ? mobile : `+91${mobile}`;
  const messageText = `Your OTP for Community Hero citizen profile creation is: ${otp}. Valid for 5 minutes.`;

  try {
    if (twilioClient && isTwilioConfigured) {
      const message = await twilioClient.messages.create({
        body: messageText,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedMobile
      });

      console.log(`\n[TWILIO SMS] Sent real OTP to ${formattedMobile}`);
      console.log(`Message SID: ${message.sid}\n`);
      return res.json({ success: true, gateway: 'twilio', messageSid: message.sid });
    } else {
      // No Twilio config — use simulator
      console.log('\n=========================================');
      console.log('[SMS SIMULATOR GATEWAY] (Twilio Not Set)');
      console.log(`To Mobile: ${formattedMobile}`);
      console.log(`SMS Message: "${messageText}"`);
      console.log('=========================================\n');
      return res.json({ success: true, gateway: 'simulator', otp, message: 'OTP logged to server console.' });
    }
  } catch (err) {
    console.error('Failed to send SMS OTP via Twilio:', err.message);

    // Check if this is a Twilio trial account unverified number error (error code 21608)
    const isTwilioTrialError = err.code === 21608 || 
      (err.message && err.message.toLowerCase().includes('unverified'));

    if (isTwilioTrialError) {
      // Fall back to simulator — still allow OTP flow to work for demo
      console.log('\n[FALLBACK] Twilio trial restriction detected. Falling back to simulator mode.');
      console.log(`OTP for ${formattedMobile}: ${otp}`);
      console.log('=========================================\n');
      return res.json({
        success: true,
        gateway: 'simulator_fallback',
        otp,
        twilioError: err.message,
        message: 'Twilio trial restriction — using simulator fallback.'
      });
    }

    // Other Twilio error
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Community Hero Backend Express Server is running on port ${PORT}`);
});
