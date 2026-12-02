# 🛡️ Community Hero — Indore Municipal Community Board Platform

**Community Hero** is a modern, high-fidelity civic engagement web application designed to connect citizens and municipal officials in Indore (under the Indore Municipal Community Board). The platform empowers citizens to report local civic issues (like potholes, street light failures, water leakages, and garbage pileups), verify other reports, track resolution progress in real time, and earn points redeemable for local rewards.

---

## 🚀 Key Features

### 1. 📋 Interactive Civic Reporting
* **Submit Issues**: Users can report new issues specifying a Title, Category, Description, Address, and Severity Priority (Low, Medium, High).
* **Location Pinning**: Pinpoint the exact location of the issue on an interactive map.
* **Timeline Updates**: Real-time resolution steps tracked dynamically (Reported ➡️ Verified ➡️ Assigned ➡️ In Progress ➡️ Resolved).

### 🗺️ 2. Interactive Map (Leaflet.js + Google Maps)
* **GIS Visualizer**: Uses Leaflet.js with a Google Maps tile layer centered on Indore.
* **Color-Coded Statuses**: High severity issues show in **Red**, Medium in **Amber/Yellow**, and Low in **Green**.
* **Filter Filters**: Filter reports instantly by Category and Status.

### 🌐 3. Location Intensity Heatmap
* **Real Map Integration**: Displays issue density in active wards (Vijay Nagar, Palasia, Scheme 140, etc.) using a Leaflet.js map layer.
* **Dynamic Circular Heat Overlays**: Automatically computes concern counts per locality and draws proportional colored circles.
* **Custom Locality Badges**: Places custom floating HTML labels showing locality name and issue count.

### 🤖 4. Global AI Assistant Chatbot
* **Always Available**: Floating AI Bot action button visible on all screens (Landing Page, Login forms, and Dashboard).
* **Smart Queries**: Answers questions about issue statuses, Indore Municipal Community Board metrics, your points, rewards, or how to use the app.
* **Self-Contained Header**: Includes a clear-chat history utility and close interface.

### 🏆 5. Gamification & Leaderboard
* **Your Impact Container**: Shows Citizens their XP progress, level, points balance, and resolved counts. Only visible to Citizens (hidden for Community Officials).
* **Community Leaderboard**: Displays top active citizens ranked by contribution points.

### 🎁 6. Rewards Store
* **Claim Rewards**: Redeem points for local vouchers (Indore Coffee House, IMC Public Transit passes, books, etc.).
* **Voucher Vault**: View claimed reward details and codes under the "My Claimed Rewards" section.

### 🛡️ 7. Demo / View-Only Sandbox
* **One-Click Sandbox**: Click the "Demo" button on the home page to instantly log in as a Guest with a `Demo` role.
* **Full Container Visibility**: Every single dashboard widget (both Citizen stats and Official Community status controllers) is visible at the same time.
* **Read-Only Enforcements**: Modifying data (editing issues, deleting, comments, upvoting, claiming rewards, status changes) is blocked, triggering a Toast indicating action is disabled.

### 🔔 8. Slide-up Toast Notification System
* **Global Alerts**: Animated toast alerts slide up/down on the viewport to acknowledge request submissions, account creation, logins, or view-only mode restrictions.

### 🔒 9. Social Logins & Account Verification
* **Social Authentication**: Secure simulated OAuth popups for **Google** and **Facebook** that fetch name, email, and avatar info automatically.
* **Twilio SMS Gateway**: Send OTP codes to mobile numbers for profile verification.
* **Twilio Trial Fallback**: Automated fallback to simulator mode when Twilio accounts encounter restrictions sending to unverified trial numbers.
* **Official Authorizations**: Community officials log in using specialized identifiers starting with `COM-` to unlock progress controllers.

### 📧 10. Automated Email Notifications
* **SMTP Alerts**: Auto-dispatches emails via Nodemailer when:
  * A citizen creates an account.
  * A login from a different device/browser is detected.
  * A new issue is reported.
  * An issue status gets updated.
  * A comment is added to an issue.

---

## 🛠️ Technology Stack

### Frontend (React Single Page App)
* **Core**: React 18, Vite (Fast HMR)
* **Styling**: TailwindCSS (Utility-first CSS)
* **Charts**: Recharts (Responsive Line & Pie charts)
* **Map Engine**: Leaflet.js (Interactive mapping API)
* **Icons**: Lucide React

### Backend (Express API Server)
* **Runtime**: Node.js & Express
* **Database**: Local JSON database (`db.json`) powered by browser local storage + Express memory state
* **Email Sender**: Nodemailer (SMTP transport config)
* **SMS Gateway**: Twilio REST API SDK

---

## 📁 Folder Structure

```bash
Community Hero/
├── public/                 # Static assets (logo, mock-auth pages)
│   └── mock-auth.html      # Google & Facebook popup login handler
├── server/
│   └── index.js            # Express API Server (Twilio SMS & Nodemailer SMTP)
├── src/
│   ├── backend/
│   │   ├── api.js          # Mock API requests, JWT encoding, social login logic
│   │   └── db.js           # Preloaded mock database state (Indore users & issues)
│   ├── components/
│   │   ├── AIAssistantChat.jsx   # AI Chatbot conversation component
│   │   ├── AnalyticsDashboard.jsx# Statistics charts and metrics overview
│   │   ├── ImpactCard.jsx        # Citizen XP and stats card
│   │   ├── InteractiveMap.jsx    # Leaflet Map centered on Indore
│   │   ├── IssueDetailsView.jsx  # Detailed issue progress, comments, and mini-map
│   │   ├── LandingPage.jsx       # Auth modals, OAuth, and marketing page
│   │   ├── ProfileSettings.jsx   # Mobile SMS OTP verification section
│   │   ├── RecentIssues.jsx      # Dashboard feed listing reported issues
│   │   └── RewardsStore.jsx      # Browsing and claiming points vouchers
│   ├── App.jsx             # Root layout and global states
│   └── main.jsx            # React DOM mounting
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
* **Node.js** (v16.0 or higher)
* **npm** (v7.0 or higher)

### 1. Clone & Install Dependencies
```bash
# Navigate to the project root directory
cd "Community Hero"

# Install package dependencies
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
# Server configuration
PORT=5000

# Email configurations (SMTP)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Twilio SMS API keys (Optional)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone
```

### 3. Start the Servers
Run both the Express backend and the Vite frontend dev server:
```bash
# Runs frontend on http://localhost:5173 and server on http://localhost:5000
npm run dev
```

---

## 🔄 How It Works: Step-by-Step

### Step 1: Browse or Authenticate
1. Landing page displays the mission of Community Hero.
2. The global **AI Assistant Chatbot** is active at the bottom-right corner. You can click it and ask: `"How do I report an issue?"` or `"Who are you?"` immediately.
3. Click **Login** in the top right. You can either:
   * Enter email/password.
   * Authenticate instantly using the **Google** or **Facebook** popup authorization portal.
   * Toggle **Create Account** to register a new user (which redirects you to the login screen upon completion).

### Step 2: Report an Issue
1. Once logged in, scroll to **Report an Issue** or click **Report New Issue** in the header.
2. Fill in the title, select category, enter description, write the location, and click on the interactive map grid to place your marker.
3. Click **Submit**. You will receive an automated email confirmation, and a live update gets appended to the **Activity Stream**.

### Step 3: Upvote, Verify, and Comment
1. Select an issue from the list. 
2. Review details, read the official updates on the timeline, and view the **Indore Street Mini-Map** centered on the issue coordinates.
3. Click **Verify & Back Issue** to increase the credibility weight. Each citizen verification adds points to the reporter's profile!
4. Write comments to coordinate with neighbors.

### Step 5: Resolve (Official Workflow)
1. Log out, click Login, and choose **Community Official**.
2. Type a Special ID starting with `COM-` (e.g. `COM-HERO-ADMIN`) and enter your name.
3. Go to the **Issue Details** of any reported issue. Under the **Location** tab, you will find the **Community Status Controller**.
4. Update status to *Assigned*, *In Progress*, or *Resolved*. When marked *Resolved*, the reporter is awarded XP/points, and notification emails are sent automatically.

### Step 5: Verify Mobile & Claim Rewards
1. Open **My Profile** from the sidebar. 
2. If unverified, click **Send OTP to My Mobile**.
3. Type the 6-digit OTP code received (or simulated) to verify your account.
4. Open the **Rewards** page. Browse available perks, click **Claim**, and view your voucher codes under the **My Claimed Rewards** tab.a

App link - https://communityheros.netlify.app/
