// src/components/RecentIssues.jsx
import React from 'react';

export default function RecentIssues({ issues, onSelectIssue, onViewAll }) {
  const recent = issues.slice(0, 4);

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'Medium':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Low':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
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

  const categoryImages = {
    'Road Damage': 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=100',
    'Street Light': 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=100',
    'Water Leakage': 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=100',
    'Garbage': 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=100',
    'default': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100'
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-3xl p-5 shadow-sm text-left">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h3 className="text-xl font-semibold text-slate-900">Recent Issues</h3>
        <button 
          onClick={onViewAll}
          className="text-sm font-bold text-blue-650 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
        {recent.length === 0 ? (
          <div className="py-8 text-center text-slate-500">
            No issues reported yet.
          </div>
        ) : (
          recent.map((issue) => (
            <div 
              key={issue.id}
              onClick={() => onSelectIssue(issue.id)}
              className="flex items-center gap-3 py-3.5 hover:bg-slate-50/50 rounded-xl px-2 -mx-2 cursor-pointer transition-colors duration-150"
            >
              <img 
                src={categoryImages[issue.category] || categoryImages['default']} 
                alt={issue.category} 
                className="w-12 h-12 rounded-xl object-cover border border-slate-200"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-lg font-semibold text-slate-900 truncate">{issue.title}</h4>
                <p className="text-base font-normal text-slate-700 truncate">{issue.locationName}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full border ${getPriorityStyle(issue.severity)}`}>
                  {issue.severity}
                </span>
                <span className="text-xs text-slate-500">
                  {getRelativeTime(issue.reportedAt)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
