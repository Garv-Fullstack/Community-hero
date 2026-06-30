// src/components/LeaderboardCard.jsx
import React, { useState } from 'react';
import { Trophy, ArrowUpRight } from 'lucide-react';

export default function LeaderboardCard({ leaderboard, onViewFullLeaderboard, currentUserId }) {
  const [period, setPeriod] = useState('This Month');
  const topFive = leaderboard.slice(0, 5);

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-left">
      {/* Title & Filter */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
          <Trophy size={18} className="text-amber-500" />
          Leaderboard
        </h3>
        <select 
          value={period} 
          onChange={(e) => setPeriod(e.target.value)}
          className="text-sm font-semibold text-slate-650 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option>This Week</option>
          <option>This Month</option>
          <option>All Time</option>
        </select>
      </div>

      {/* Ranks list */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {topFive.map((user, idx) => {
          const rank = idx + 1;
          const isCurrentUser = user.id === currentUserId;
          return (
            <div 
              key={user.id}
              className={`flex items-center gap-3 py-3 px-2 -mx-2 rounded-xl transition-colors duration-150 ${
                isCurrentUser 
                  ? 'bg-blue-50/50 border border-blue-100' 
                  : 'hover:bg-slate-50/30'
              }`}
            >
              <div className="w-6 text-center font-bold text-sm text-slate-500">
                {getRankBadge(rank) || rank}
              </div>

              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-9 h-9 rounded-xl object-cover border border-slate-100"
              />

              <div className="flex-1 min-w-0">
                <span className={`text-base font-normal block truncate ${
                  isCurrentUser ? 'text-blue-600 font-bold' : 'text-slate-900'
                }`}>
                  {user.name}
                  {isCurrentUser && <span className="text-xs ml-1.5 font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-705">You</span>}
                </span>
              </div>

              <div className="text-right shrink-0">
                <span className="text-lg font-semibold text-slate-950">
                  {user.points.toLocaleString()}
                </span>
                <span className="text-xs block text-slate-500">pts</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer link */}
      <div className="pt-3 border-t border-slate-100">
        <button 
          onClick={onViewFullLeaderboard}
          className="w-full flex items-center justify-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          View Full Leaderboard
          <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  );
}
