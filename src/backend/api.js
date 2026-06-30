// src/backend/api.js
import { getDB, saveDB } from './db';

// Simulate API delay
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

// Simple JWT Simulation Helpers
const base64UrlEncode = (obj) => {
  const str = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

const base64UrlDecode = (str) => {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return JSON.parse(decodeURIComponent(escape(atob(base64))));
};

const generateJWT = (user) => {
  const header = base64UrlEncode({ alg: "HS256", typ: "JWT" });
  const payload = base64UrlEncode({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 1 day expiration
  });
  const signature = btoa("signature-secret-community-hero").replace(/=/g, '');
  return `${header}.${payload}.${signature}`;
};

const decodeJWT = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = base64UrlDecode(parts[1]);
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch (e) {
    return null;
  }
};

export const api = {
  // --- ISSUES ---
  async getIssues() {
    await delay();
    const db = getDB();
    // Sort issues by reportedAt desc by default
    return [...db.issues].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt));
  },

  async getIssueById(id) {
    await delay();
    const db = getDB();
    return db.issues.find(issue => issue.id === id) || null;
  },

  async createIssue(issueData) {
    await delay(300);
    const db = getDB();
    
    // Auto-generate ID like CH-2026-XXXX
    const randomId = Math.floor(1000 + Math.random() * 9000);
    const id = `CH-2026-${randomId}`;

    const newIssue = {
      id,
      title: issueData.title,
      category: issueData.category,
      description: issueData.description,
      locationName: issueData.locationName,
      x: issueData.x || Math.floor(15 + Math.random() * 70), // Random x on map if not provided
      y: issueData.y || Math.floor(15 + Math.random() * 70), // Random y on map if not provided
      lat: issueData.lat || 22.7196,
      lng: issueData.lng || 75.8577,
      severity: issueData.severity || 'Medium',
      status: 'Reported',
      reportedBy: db.currentUser.name,
      reportedById: db.currentUser.id,
      reportedAt: new Date().toISOString(),
      verifications: 0,
      verifiedUserIds: [],
      comments: [],
      updates: [
        {
          id: `up-${Date.now()}`,
          text: 'Issue submitted successfully via Community Hero.',
          status: 'Reported',
          timestamp: new Date().toISOString()
        }
      ]
    };

    // Add to DB
    db.issues.push(newIssue);
    
    // Increment user reports count
    db.currentUser.reportsCount += 1;
    const userIndex = db.users.findIndex(u => u.id === db.currentUser.id);
    if (userIndex !== -1) {
      db.users[userIndex].reportsCount += 1;
    }

    // Add activity
    db.activities.unshift({
      id: `act-${Date.now()}`,
      userId: db.currentUser.id,
      userName: db.currentUser.name,
      action: 'reported',
      target: newIssue.title,
      timestamp: new Date().toISOString()
    });

    // Create system notification for other users (simulation)
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      text: `New issue reported: "${newIssue.title}" in ${newIssue.locationName}.`,
      read: false,
      timestamp: new Date().toISOString()
    });

    saveDB(db);

    api.sendEmailNotification('issue_created', db.currentUser.email, {
      userName: db.currentUser.name,
      issueId: id,
      issueTitle: newIssue.title,
      location: newIssue.locationName,
      severity: newIssue.severity
    }).catch(err => console.error(err));

    return newIssue;
  },

  async verifyIssue(issueId) {
    await delay(200);
    const db = getDB();
    const issue = db.issues.find(i => i.id === issueId);
    
    if (!issue) throw new Error('Issue not found');
    
    // Check if current user already verified
    const userId = db.currentUser.id;
    if (issue.verifiedUserIds.includes(userId)) {
      return issue; // Already verified
    }

    // Add verification
    issue.verifications += 1;
    issue.verifiedUserIds.push(userId);

    // Give points to the verifying user
    db.currentUser.points += 15;
    db.currentUser.verificationsCount += 1;
    
    const userIdx = db.users.findIndex(u => u.id === userId);
    if (userIdx !== -1) {
      db.users[userIdx].points += 15;
      db.users[userIdx].verificationsCount += 1;
    }

    // Give points to the reporter (if not the same person)
    if (issue.reportedById !== userId) {
      const reporterIdx = db.users.findIndex(u => u.id === issue.reportedById);
      if (reporterIdx !== -1) {
        db.users[reporterIdx].points += 10;
        // If the reporter is the current user, sync current user state too
        if (issue.reportedById === db.currentUser.id) {
          db.currentUser.points += 10;
        }
      }
    }

    // Update level if points cross threshold (each level is 250 points)
    db.currentUser.level = Math.floor(db.currentUser.points / 250) + 1;
    db.users.forEach(u => {
      u.level = Math.floor(u.points / 250) + 1;
    });

    // Add to activity
    db.activities.unshift({
      id: `act-${Date.now()}`,
      userId: db.currentUser.id,
      userName: db.currentUser.name,
      action: 'verified',
      target: issue.title,
      timestamp: new Date().toISOString()
    });

    // Notify the reporter if it is a different user
    if (issue.reportedById !== userId) {
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        text: `${db.currentUser.name} verified your reported issue: "${issue.title}".`,
        read: false,
        timestamp: new Date().toISOString()
      });

      const reporterUser = db.users.find(u => u.id === issue.reportedById);
      if (reporterUser && reporterUser.email) {
        api.sendEmailNotification('issue_verified', reporterUser.email, {
          userName: reporterUser.name,
          verifierName: db.currentUser.name,
          issueTitle: issue.title,
          issueId: issue.id,
          verificationsCount: issue.verifications
        }).catch(err => console.error(err));
      }
    }

    // Add automatic verification milestone in updates if verifications reach certain numbers
    if (issue.verifications === 1 || issue.verifications === 5 || issue.verifications === 10) {
      issue.updates.push({
        id: `up-v-${Date.now()}`,
        text: `Community Milestone: Issue verified by ${issue.verifications} citizens.`,
        status: issue.status === 'Reported' ? 'Verified' : issue.status,
        timestamp: new Date().toISOString()
      });
      
      if (issue.status === 'Reported') {
        issue.status = 'Verified';
      }
    }

    saveDB(db);
    return issue;
  },

  async addComment(issueId, text) {
    await delay(150);
    const db = getDB();
    const issue = db.issues.find(i => i.id === issueId);
    
    if (!issue) throw new Error('Issue not found');

    const newComment = {
      id: `c-${Date.now()}`,
      userName: db.currentUser.name,
      avatar: db.currentUser.avatar,
      text,
      timestamp: new Date().toISOString()
    };

    issue.comments.push(newComment);

    // Notify reporter if comment from someone else
    if (issue.reportedById !== db.currentUser.id) {
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        text: `${db.currentUser.name} commented on your report: "${text.substring(0, 25)}..."`,
        read: false,
        timestamp: new Date().toISOString()
      });

      // Send email notification to the reporter about the new comment
      const reporterUser = db.users.find(u => u.id === issue.reportedById);
      if (reporterUser && reporterUser.email) {
        api.sendEmailNotification('comment_added', reporterUser.email, {
          userName: reporterUser.name,
          commenterName: db.currentUser.name,
          commentText: text.length > 120 ? text.substring(0, 120) + '...' : text,
          issueId: issue.id,
          issueTitle: issue.title,
        }).catch(err => console.error(err));
      }
    }

    saveDB(db);
    return newComment;
  },

  async updateIssueStatus(issueId, status, updateText) {
    await delay(250);
    const db = getDB();
    const issue = db.issues.find(i => i.id === issueId);
    
    if (!issue) throw new Error('Issue not found');

    issue.status = status;
    issue.updates.push({
      id: `up-${Date.now()}`,
      text: updateText || `Issue status changed to ${status}`,
      status,
      timestamp: new Date().toISOString()
    });

    if (status === 'Resolved') {
      // Award points to reporter for resolution
      const reporterIdx = db.users.findIndex(u => u.id === issue.reportedById);
      if (reporterIdx !== -1) {
        db.users[reporterIdx].points += 50;
        db.users[reporterIdx].resolvedCount += 1;
        if (issue.reportedById === db.currentUser.id) {
          db.currentUser.points += 50;
          db.currentUser.resolvedCount += 1;
        }
      }
      
      // Update levels
      db.currentUser.level = Math.floor(db.currentUser.points / 250) + 1;
      db.users.forEach(u => {
        u.level = Math.floor(u.points / 250) + 1;
      });
    }

    // Notify reporter
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      text: `Your reported issue "${issue.title}" has been updated to: ${status}.`,
      read: false,
      timestamp: new Date().toISOString()
    });

    saveDB(db);

    const reporterUser = db.users.find(u => u.id === issue.reportedById);
    const reporterEmail = reporterUser ? reporterUser.email : 'citizen@example.com';
    api.sendEmailNotification('status_change', reporterEmail, {
      issueName: issue.title,
      issueId: issue.id,
      status: status,
      location: issue.locationName,
      userName: issue.reportedBy
    }).catch(err => console.error(err));

    return issue;
  },

  // --- REWARDS ---
  async getRewards() {
    await delay();
    const db = getDB();
    return db.rewards;
  },

  async claimReward(rewardId) {
    await delay(300);
    const db = getDB();
    const reward = db.rewards.find(r => r.id === rewardId);
    
    if (!reward) throw new Error('Reward not found');
    if (db.currentUser.points < reward.pointsCost) {
      throw new Error('Insufficient points');
    }

    // Deduct points
    db.currentUser.points -= reward.pointsCost;
    const userIndex = db.users.findIndex(u => u.id === db.currentUser.id);
    if (userIndex !== -1) {
      db.users[userIndex].points -= reward.pointsCost;
    }

    // Recalculate level
    db.currentUser.level = Math.floor(db.currentUser.points / 250) + 1;
    db.users.forEach(u => {
      u.level = Math.floor(u.points / 250) + 1;
    });

    const claimed = {
      id: `cl-${Date.now()}`,
      rewardId,
      title: reward.title,
      pointsCost: reward.pointsCost,
      claimedAt: new Date().toISOString(),
      code: `HERO-${Math.floor(100000 + Math.random() * 900000)}`
    };

    db.claimedRewards.push(claimed);

    // Add activity
    db.activities.unshift({
      id: `act-${Date.now()}`,
      userId: db.currentUser.id,
      userName: db.currentUser.name,
      action: 'claimed',
      target: reward.title,
      timestamp: new Date().toISOString()
    });

    saveDB(db);
    return claimed;
  },

  async getClaimedRewards() {
    await delay();
    const db = getDB();
    return db.claimedRewards;
  },

  // --- USERS & LEADERBOARD ---
  async getLeaderboard() {
    await delay();
    const db = getDB();
    return [...db.users].sort((a, b) => b.points - a.points);
  },

  async getCurrentUser() {
    await delay();
    const db = getDB();
    return db.currentUser;
  },

  async register(data) {
    await delay(400);
    const db = getDB();

    // Check if user already exists
    const exists = db.users.some(u => u.email === data.email || u.mobile === data.mobile);
    if (exists) throw new Error('User with this email or mobile number already exists');

    const newId = `u${db.users.length + 1}`;
    const newUser = {
      id: newId,
      name: data.name,
      age: parseInt(data.age) || 25,
      address: data.address,
      mobile: data.mobile,
      email: data.email,
      pincode: data.pincode,
      password: data.password || 'password123',
      role: 'Citizen',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
      points: 100, // reward initial signup points
      level: 1,
      reportsCount: 0,
      verificationsCount: 0,
      resolvedCount: 0
    };

    db.users.push(newUser);
    db.currentUser = newUser;
    const token = generateJWT(newUser);
    saveDB(db);

    api.sendEmailNotification('register', newUser.email, {
      userName: newUser.name,
      email: newUser.email
    }).catch(err => console.error(err));

    return { token, user: newUser };
  },

  async login(emailOrMobile, password) {
    await delay(300);
    const db = getDB();

    const user = db.users.find(u => 
      (u.email === emailOrMobile || u.mobile === emailOrMobile) && 
      u.password === password
    );

    if (!user) {
      throw new Error('Invalid email/mobile or password');
    }

    db.currentUser = user;
    const token = generateJWT(user);
    saveDB(db);

    // Only send login security email when a different device/browser is detected
    const deviceFingerprintKey = `ch_device_fp_${user.id}`;
    const storedFingerprint = localStorage.getItem(deviceFingerprintKey);
    const currentFingerprint = [
      navigator.userAgent,
      screen.width,
      screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone
    ].join('|');

    if (!storedFingerprint || storedFingerprint !== currentFingerprint) {
      // New device or browser detected — send security alert email
      localStorage.setItem(deviceFingerprintKey, currentFingerprint);
      api.sendEmailNotification('login', user.email, {
        userName: user.name
      }).catch(err => console.error(err));
    }

    return { token, user };
  },

  async loginSocial(provider, userData = null) {
    await delay(300);
    const db = getDB();
    const email = userData?.email || (provider === 'google' ? 'social.google@gmail.com' : 'social.facebook@facebook.com');
    const name = userData?.name || (provider === 'google' ? 'Google User' : 'Facebook User');
    const avatar = userData?.avatar || (provider === 'google' 
      ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' 
      : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150');

    let user = db.users.find(u => u.email === email);
    if (!user) {
      const newId = `u${db.users.length + 1}`;
      user = {
        id: newId,
        name,
        age: 26,
        address: 'Indore City',
        mobile: provider === 'google' ? '9000000001' : '9000000002',
        email,
        pincode: '452001',
        role: 'Citizen',
        avatar,
        points: 100,
        level: 1,
        reportsCount: 0,
        verificationsCount: 0,
        resolvedCount: 0
      };
      db.users.push(user);
    }

    db.currentUser = user;
    const token = generateJWT(user);
    saveDB(db);

    return { token, user };
  },



  async loginCommunity(specialId, name, email = '') {
    await delay(300);
    const db = getDB();

    const isSpecialId = specialId.startsWith('COM-') || specialId === 'COMMUNITY';
    if (!isSpecialId) {
      throw new Error('Access Denied. Special ID must start with "COM-".');
    }

    let user = db.users.find(u => u.id === specialId);
    if (!user) {
      user = {
        id: specialId,
        name: name || 'Community Inspector',
        role: 'Community',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        points: 0,
        level: 1,
        reportsCount: 0,
        verificationsCount: 0,
        resolvedCount: 0,
        email: email || 'official@imc.gov.in',
        mobile: '7312540005',
        address: 'Regal Square, Indore'
      };
      db.users.push(user);
    } else {
      if (name) user.name = name;
    }

    db.currentUser = user;
    const token = generateJWT(user);
    saveDB(db);

    // Send security alert email for community inspector login (always, since these are official accounts)
    if (user.email && user.email !== 'official@imc.gov.in') {
      api.sendEmailNotification('login', user.email, {
        userName: user.name
      }).catch(err => console.error(err));
    }

    return { token, user };
  },

  async loginWithToken(token) {
    await delay(200);
    const decoded = decodeJWT(token);
    if (!decoded) throw new Error('Invalid or expired JWT token');

    const db = getDB();
    const user = db.users.find(u => u.id === decoded.id);
    if (!user) throw new Error('User not found in data store');

    db.currentUser = user;
    saveDB(db);
    return user;
  },

  async logout() {
    await delay(200);
    const db = getDB();
    db.currentUser = null;
    saveDB(db);
    return null;
  },

  // --- NOTIFICATIONS ---
  async getNotifications() {
    await delay();
    const db = getDB();
    return db.notifications;
  },

  async markNotificationRead(id) {
    await delay();
    const db = getDB();
    const notification = db.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      saveDB(db);
    }
    return db.notifications;
  },

  async markAllNotificationsRead() {
    await delay();
    const db = getDB();
    db.notifications.forEach(n => { n.read = true; });
    saveDB(db);
    return db.notifications;
  },

  // --- ACTIVITIES ---
  async getActivities() {
    await delay();
    const db = getDB();
    return db.activities;
  },

  async deleteIssue(issueId) {
    await delay(200);
    const db = getDB();
    const idx = db.issues.findIndex(i => i.id === issueId);
    if (idx === -1) throw new Error('Issue not found');
    const issue = db.issues[idx];
    if (issue.reportedById !== db.currentUser.id) throw new Error('Not authorized to delete this issue');
    db.issues.splice(idx, 1);
    // Decrement user report count
    db.currentUser.reportsCount = Math.max(0, db.currentUser.reportsCount - 1);
    const userIdx = db.users.findIndex(u => u.id === db.currentUser.id);
    if (userIdx !== -1) db.users[userIdx].reportsCount = Math.max(0, db.users[userIdx].reportsCount - 1);
    saveDB(db);
    return { success: true };
  },

  async editIssue(issueId, data) {
    await delay(200);
    const db = getDB();
    const issue = db.issues.find(i => i.id === issueId);
    if (!issue) throw new Error('Issue not found');
    if (issue.reportedById !== db.currentUser.id) throw new Error('Not authorized to edit this issue');
    if (data.title !== undefined) issue.title = data.title;
    if (data.description !== undefined) issue.description = data.description;
    if (data.category !== undefined) issue.category = data.category;
    if (data.severity !== undefined) issue.severity = data.severity;
    issue.updates.push({
      id: `up-edit-${Date.now()}`,
      text: 'Issue details edited by reporter.',
      status: issue.status,
      timestamp: new Date().toISOString()
    });
    saveDB(db);

    api.sendEmailNotification('issue_edited', db.currentUser.email, {
      userName: db.currentUser.name,
      issueId: issue.id,
      issueTitle: issue.title,
      location: issue.locationName
    }).catch(err => console.error(err));

    return issue;
  },

  async updateProfile(data) {
    await delay(200);
    const db = getDB();
    if (!db.currentUser) throw new Error('No user logged in');
    if (data.age !== undefined && data.age !== '') db.currentUser.age = parseInt(data.age) || db.currentUser.age;
    if (data.address !== undefined && data.address.trim()) db.currentUser.address = data.address.trim();
    if (data.password) db.currentUser.password = data.password;
    const userIdx = db.users.findIndex(u => u.id === db.currentUser.id);
    if (userIdx !== -1) {
      db.users[userIdx] = { ...db.users[userIdx], ...db.currentUser };
    }
    saveDB(db);
    return db.currentUser;
  },


  // --- ANALYTICS ---
  async getAnalytics() {
    await delay();
    const db = getDB();
    const total = db.issues.length;
    const resolved = db.issues.filter(i => i.status === 'Resolved').length;
    const pending = total - resolved;

    // Categories aggregation
    const categoriesMap = {};
    db.issues.forEach(i => {
      categoriesMap[i.category] = (categoriesMap[i.category] || 0) + 1;
    });
    const categoriesData = Object.keys(categoriesMap).map(name => ({
      name,
      value: categoriesMap[name],
      percentage: Math.round((categoriesMap[name] / total) * 100)
    }));

    // Locations aggregation
    const locationsMap = {};
    db.issues.forEach(i => {
      locationsMap[i.locationName.split(',')[0].trim()] = (locationsMap[i.locationName.split(',')[0].trim()] || 0) + 1;
    });
    const locationsData = Object.keys(locationsMap)
      .map(name => ({ name, count: locationsMap[name] }))
      .sort((a, b) => b.count - a.count);

    // Trend simulation (past 5 dates)
    const trendData = [
      { date: '1 May', Reported: 3, Resolved: 1 },
      { date: '8 May', Reported: 5, Resolved: 3 },
      { date: '15 May', Reported: 8, Resolved: 6 },
      { date: '22 May', Reported: 12, Resolved: 8 },
      { date: '29 May', Reported: total, Resolved: resolved }
    ];

    return {
      overview: {
        total,
        resolved,
        pending,
        avgResolutionTime: '2.4 Days'
      },
      categories: categoriesData,
      locations: locationsData,
      trend: trendData
    };
  },

  // --- AI ASSISTANT CHAT ---
  async askAIAssistant(userMessage) {
    await delay(600);
    const db = getDB();
    const message = userMessage.toLowerCase();

    // Context analysis
    const issues = db.issues;
    const resolvedCount = issues.filter(i => i.status === 'Resolved').length;
    const activeCount = issues.length - resolvedCount;
    const currentPoints = db.currentUser?.points || 0;

    // Helper functions for matching
    const contains = (words) => words.some(word => message.includes(word));

    if (contains(['hello', 'hi', 'hey', 'greetings'])) {
      const name = db.currentUser ? db.currentUser.name : 'Guest';
      return `Hello ${name}! I'm your Community Hero AI Assistant. How can I help you support your neighborhood today? You can ask me about reported issues, your points, or how to get rewards.`;
    }

    if (contains(['status', 'pothole', 'main st', 'ch-2026-1250'])) {
      const pothole = issues.find(i => i.id === 'CH-2026-1250' || i.title.toLowerCase().includes('pothole'));
      if (pothole) {
        return `The issue **"${pothole.title}"** at ${pothole.locationName} is currently **${pothole.status}**. It has been verified by ${pothole.verifications} citizens. Current progress: ${pothole.updates[pothole.updates.length - 1].text}.`;
      }
    }

    if (contains(['report', 'how to report', 'submit'])) {
      return "To report a new issue, click on the **'Report an Issue'** tab in the sidebar. Our AI will automatically suggest the category and severity based on your description! You can also select the location on the map and attach photo evidence.";
    }

    if (contains(['points', 'score', 'my points', 'level'])) {
      if (db.currentUser) {
        return `You currently have **${currentPoints} points** and are at **Level ${db.currentUser.level}**. You can earn +15 points by verifying issues reported by others, and +50 points when issues you report are successfully resolved!`;
      } else {
        return "Sign in to earn points! Citizens earn +15 points by verifying issues reported by others, and +50 points when issues they report are resolved by IMC officials.";
      }
    }

    if (contains(['reward', 'rewards', 'redeem', 'claim'])) {
      return "You can redeem your points for exciting rewards in the **'Rewards'** tab! Available items include coupons for local coffee shops, bus pass discounts, and municipal appreciation certificates. You currently have enough points to claim several rewards!";
    }

    if (contains(['leaderboard', 'rank', 'top'])) {
      const sorted = [...db.users].sort((a, b) => b.points - a.points);
      if (db.currentUser) {
        const ranking = sorted.findIndex(u => u.id === db.currentUser.id) + 1;
        return `You are currently ranked **#${ranking}** on the Leaderboard with ${currentPoints} points. The top user is **${sorted[0].name}** with ${sorted[0].points} points. Keep reporting and verifying to climb the ranks!`;
      } else {
        return `The top user on the Leaderboard is **${sorted[0].name}** with ${sorted[0].points} points. Sign in to view your rank and climb the leaderboard!`;
      }
    }

    if (contains(['analytics', 'charts', 'data', 'statistics'])) {
      return `In our community, we have a total of **${issues.length} reported issues** so far, out of which **${resolvedCount} have been successfully resolved** (resolution rate: ${Math.round((resolvedCount/issues.length)*100)}%). Road Damage and Street Lights remain the most reported categories.`;
    }

    if (contains(['indore', 'vijay nagar', 'palasia', 'scheme 140'])) {
      return "Yes, Indore is currently active in our database. Most reports are focused in central areas like Vijay Nagar, Palasia, and Scheme 140. Let me know if you would like a breakdown of issues in a specific locality!";
    }

    return "I'm here to assist you with the Community Hero platform. You can ask me things like:\n- 'What is the status of the pothole on Main St?'\n- 'How do I earn points?'\n- 'How do I report an issue?'\n- 'What rewards can I redeem?'";
  },


  async sendEmailNotification(type, toEmail, data) {
    try {
      const response = await fetch('http://localhost:5000/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type, toEmail, data }),
      });
      return await response.json();
    } catch (e) {
      console.error('Failed to send email notification:', e);
      return { success: false, error: e.message };
    }
  },

  async sendSMSOTP(mobile, otp) {
    try {
      const response = await fetch('http://localhost:5000/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile, otp }),
      });
      return await response.json();
    } catch (e) {
      console.error('Failed to send SMS OTP:', e);
      return { success: false, error: e.message };
    }
  }
};
