// src/components/ActivityFeed.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../backend/api';
import { Radio, Heart, Award, ShieldAlert, CheckCircle2, Gift } from 'lucide-react';

export default function ActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeed() {
      const feed = await api.getActivities();
      const userList = await api.getLeaderboard();
      setActivities(feed);
      setUsers(userList);
      setLoading(false);
    }
    loadFeed();
  }, []);

  const getActionStyle = (action) => {
    switch (action) {
      case 'reported':
        return {
          icon: ShieldAlert,
          bg: 'bg-blue-50 text-blue-605 border-blue-200',
          verb: 'reported a civic concern:'
        };
      case 'verified':
        return {
          icon: Heart,
          bg: 'bg-rose-50 text-rose-600 border-rose-200',
          verb: 'backed and verified:'
        };
      case 'resolved':
        return {
          icon: CheckCircle2,
          bg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
          verb: 'marked as successfully resolved:'
        };
      case 'claimed':
        return {
          icon: Gift,
          bg: 'bg-purple-50 text-purple-650 border-purple-200',
          verb: 'claimed community reward:'
        };
      default:
        return {
          icon: Award,
          bg: 'bg-slate-50 text-slate-600 border-slate-200',
          verb: 'interacted with'
        };
    }
  };

  const getRelativeTime = (dateString) => {
    const rDate = new Date(dateString);
    const now = new Date();
    const diffMs = now - rDate;
    const diffMins = Math.floor(diffMs / (60 * 1000));
    const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-3xl animate-pulse">
        <p className="text-slate-500">Connecting to feed stream...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-5 md:p-8 shadow-sm text-left">
      {/* Title */}
      <div className="flex items-center gap-2 pb-5 mb-5 border-b border-slate-100">
        <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
          <Radio size={20} className="animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Live Activity Feed</h2>
          <p className="text-xs font-semibold text-slate-500">Live streams of community contributions across Indore.</p>
        </div>
      </div>

      {/* Feed list */}
      <div className="space-y-6">
        {activities.map((act) => {
          const uInfo = users.find(u => u.id === act.userId || u.name === act.userName) || {};
          const style = getActionStyle(act.action);
          const ActionIcon = style.icon;

          return (
            <div key={act.id} className="flex gap-4 animate-fade-in items-start">
              {/* User Avatar */}
              <img 
                src={uInfo.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'} 
                alt={act.userName} 
                className="w-10 h-10 rounded-xl object-cover border border-slate-200"
              />

              {/* Action Details */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 leading-normal">
                  <span className="text-slate-950 font-black">{act.userName}</span>{' '}
                  <span className="text-slate-500 font-semibold">{style.verb}</span>{' '}
                  <strong className="text-slate-900">{act.target}</strong>
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border flex items-center gap-1 ${style.bg}`}>
                    <ActionIcon size={10} />
                    {act.action}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {getRelativeTime(act.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
