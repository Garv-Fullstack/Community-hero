// src/backend/db.js

const DB_KEY = 'community_hero_db';

const initialData = {
  currentUser: null,
  users: [
    {
      id: 'u1',
      name: 'Aarav Patel',
      role: 'Citizen',
      avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150',
      points: 2350,
      reportsCount: 32,
      verificationsCount: 88,
      resolvedCount: 22,
      email: 'aarav@example.com',
      mobile: '9876543210',
      address: 'MG Road, Indore',
      age: 29,
      password: 'password123'
    },
    {
      id: 'u2',
      name: 'Priya Singh',
      role: 'Citizen',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      points: 1870,
      reportsCount: 25,
      verificationsCount: 64,
      resolvedCount: 18,
      email: 'priya@example.com',
      mobile: '9876543211',
      address: 'Vijay Nagar, Indore',
      age: 25,
      password: 'password123'
    },
    {
      id: 'u3',
      name: 'Rahul Sharma',
      role: 'Citizen',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      points: 1250,
      level: 5,
      reportsCount: 18,
      verificationsCount: 45,
      resolvedCount: 12,
      email: 'rahul@example.com',
      mobile: '9999999999',
      address: 'Palasia, Indore',
      age: 28,
      password: 'password123'
    },
    {
      id: 'u4',
      name: 'Neha Jain',
      role: 'Citizen',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      points: 980,
      reportsCount: 10,
      verificationsCount: 30,
      resolvedCount: 7,
      email: 'neha@example.com',
      mobile: '9876543212',
      address: 'Scheme 140, Indore',
      age: 24,
      password: 'password123'
    },
    {
      id: 'u5',
      name: 'Vikram Rawat',
      role: 'Citizen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      points: 750,
      reportsCount: 8,
      verificationsCount: 24,
      resolvedCount: 5,
      email: 'vikram@example.com',
      mobile: '9876543213',
      address: 'Manik Bagh, Indore',
      age: 31,
      password: 'password123'
    }
  ],
  issues: [
    {
      id: 'CH-2026-1250',
      title: 'Large pothole on Main St',
      category: 'Road Damage',
      description: 'Large pothole detected on the road. It may cause damage to vehicles and lead to accidents.',
      locationName: 'MG Road, Indore',
      // Map coordinates mapped to 0-100 grid for custom SVG map
      x: 53,
      y: 35,
      lat: 22.7244,
      lng: 75.8713,
      severity: 'High',
      status: 'In Progress',
      reportedBy: 'Rahul Sharma',
      reportedById: 'u3',
      reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
      verifications: 12,
      verifiedUserIds: ['u1', 'u2', 'u4'],
      comments: [
        { id: 'c1', userName: 'Aarav Patel', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150', text: 'This is really bad, damaged my bike tyre yesterday.', timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString() },
        { id: 'c2', userName: 'Priya Singh', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', text: 'I verified this. Needs immediate attention from Indore Municipal Corporation.', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() }
      ],
      updates: [
        { id: 'up1', text: 'Issue reported to IMC Indore', status: 'Reported', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
        { id: 'up2', text: 'Verified by 10+ citizens', status: 'Verified', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
        { id: 'up3', text: 'Assigned to Ward Inspector Sharma', status: 'Assigned', timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
        { id: 'up4', text: 'Repairs have started on site', status: 'In Progress', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 'CH-2026-1251',
      title: 'Broken street light',
      category: 'Street Light',
      description: 'Street light near park entrance has been flickering and is now completely out. Makes the area unsafe at night.',
      locationName: 'Vijay Nagar, Indore',
      x: 42,
      y: 20,
      lat: 22.7533,
      lng: 75.8937,
      severity: 'Medium',
      status: 'Reported',
      reportedBy: 'Priya Singh',
      reportedById: 'u2',
      reportedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5h ago
      verifications: 5,
      verifiedUserIds: ['u1', 'u3'],
      comments: [
        { id: 'c1', userName: 'Rahul Sharma', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', text: 'It gets very dark near the kids playground. Upvoted.', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() }
      ],
      updates: [
        { id: 'up1', text: 'Issue submitted with photo references', status: 'Reported', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 'CH-2026-1252',
      title: 'Water leakage from main supply pipeline',
      category: 'Water Leakage',
      description: 'Clean drinking water is leaking from the main pipeline joint. Wasting thousands of liters since morning.',
      locationName: 'Scheme 140, Indore',
      x: 60,
      y: 65,
      lat: 22.7088,
      lng: 75.9080,
      severity: 'Medium',
      status: 'Assigned',
      reportedBy: 'Vikram Rawat',
      reportedById: 'u5',
      reportedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1d ago
      verifications: 8,
      verifiedUserIds: ['u2', 'u3'],
      comments: [],
      updates: [
        { id: 'up1', text: 'Water pipeline burst reported', status: 'Reported', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
        { id: 'up2', text: 'Plumbing contractor notified', status: 'Assigned', timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 'CH-2026-1253',
      title: 'Garbage not collected for 3 days',
      category: 'Garbage',
      description: 'The municipal garbage truck has not visited our street for the last three days. Trash piles are creating a foul odor.',
      locationName: 'Annapurna Road, Indore',
      x: 30,
      y: 70,
      lat: 22.6980,
      lng: 75.8360,
      severity: 'Low',
      status: 'Resolved',
      reportedBy: 'Aarav Patel',
      reportedById: 'u1',
      reportedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2d ago
      verifications: 3,
      verifiedUserIds: ['u4'],
      comments: [],
      updates: [
        { id: 'up1', text: 'Garbage collection delay reported', status: 'Reported', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'up2', text: 'Garbage truck dispatched to ward', status: 'In Progress', timestamp: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'up3', text: 'Garbage cleared and street cleaned', status: 'Resolved', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 'CH-2026-1254',
      title: 'Dangling electrical wire over sidewalk',
      category: 'Street Light',
      description: 'A live electric wire has snapped from the pole and is hanging over the pedestrian sidewalk. Extremely dangerous.',
      locationName: 'Palasia, Indore',
      x: 75,
      y: 25,
      lat: 22.7230,
      lng: 75.8850,
      severity: 'High',
      status: 'In Progress',
      reportedBy: 'Neha Jain',
      reportedById: 'u4',
      reportedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
      verifications: 15,
      verifiedUserIds: ['u1', 'u2', 'u3', 'u5'],
      comments: [
        { id: 'c1', userName: 'Vikram Rawat', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', text: 'Please stay away! I have alerted the power board as well.', timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString() }
      ],
      updates: [
        { id: 'up1', text: 'Emergency high hazard report submitted', status: 'Reported', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
        { id: 'up2', text: 'Power grid sub-station notified', status: 'Assigned', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
        { id: 'up3', text: 'Emergency repair van dispatched', status: 'In Progress', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
      ]
    }
  ],
  activities: [
    { id: 'act1', userId: 'u1', userName: 'Aarav Patel', action: 'verified', target: 'Large pothole on Main St', timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString() },
    { id: 'act2', userId: 'u2', userName: 'Priya Singh', action: 'reported', target: 'Broken street light', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
    { id: 'act3', userId: 'u5', userName: 'Vikram Rawat', action: 'reported', target: 'Water leakage', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
    { id: 'act4', userId: 'u3', userName: 'Rahul Sharma', action: 'claimed', target: 'Free Coffee at Local Shop', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'act5', userId: 'u1', userName: 'Aarav Patel', action: 'resolved', target: 'Garbage not collected for 3 days', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
  ],
  notifications: [
    { id: 'n1', text: 'Your reported issue "Large pothole on Main St" status updated to In Progress.', read: false, timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
    { id: 'n2', text: 'Priya Singh commented on your report: "I verified this. Needs immediate..."', read: false, timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
    { id: 'n3', text: 'Aarav Patel verified your reported issue "Large pothole on Main St".', read: false, timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString() },
    { id: 'n4', text: 'New issue reported near you: "Dangling electrical wire over sidewalk" in Palasia.', read: false, timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
    { id: 'n5', text: 'You earned 15 points for verifying the "Dangling electrical wire" issue.', read: false, timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
  ],
  rewards: [
    { id: 'r1', title: 'Free Coffee at Local Cafe', provider: 'Star Coffee Indore', pointsCost: 150, image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300', category: 'Food & Beverage' },
    { id: 'r2', title: '10% Discount on Monthly Bus Pass', provider: 'Indore City Transport', pointsCost: 250, image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=300', category: 'Transit' },
    { id: 'r3', title: 'Community Tree Planting Contribution', provider: 'EcoIndore NGO', pointsCost: 100, image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300', category: 'Environment' },
    { id: 'r4', title: 'Indore Eco-Warrior Badge & Certificate', provider: 'Municipal Corporation', pointsCost: 500, image: 'https://images.unsplash.com/photo-1423731499148-58de00086afe?w=300', category: 'Recognition' },
    { id: 'r5', title: 'Free Parking Pass (1 Week)', provider: 'Smart Parking Indore', pointsCost: 350, image: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=300', category: 'Transit' }
  ],
  claimedRewards: []
};

export const getDB = () => {
  const db = localStorage.getItem(DB_KEY);
  if (!db) {
    localStorage.setItem(DB_KEY, JSON.stringify(initialData));
    return initialData;
  }
  try {
    return JSON.parse(db);
  } catch (e) {
    localStorage.setItem(DB_KEY, JSON.stringify(initialData));
    return initialData;
  }
};

export const saveDB = (data) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const resetDB = () => {
  localStorage.setItem(DB_KEY, JSON.stringify(initialData));
  return initialData;
};
