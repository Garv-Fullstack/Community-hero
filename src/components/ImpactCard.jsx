// src/components/ImpactCard.jsx
import React from 'react';
import { Award, FileText, CheckCircle2, ThumbsUp } from 'lucide-react';

export default function ImpactCard({ currentUser }) {
  const points = currentUser.points;
  const level = currentUser.level || Math.floor(points / 250) + 1;
  const nextLevelPoints = level * 250;
  const currentLevelPoints = (level - 1) * 250;
  const progressPercent = Math.min(
    100,
    Math.round(((points - currentLevelPoints) / 250) * 100)
  );

  return (
    <div className="flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-5 shadow-sm h-full text-left">
      
      {/* Title */}
      <div className="pb-3 border-b border-slate-100">
        <h3 className="text-xl font-semibold text-slate-900">Your Impact</h3>
      </div>

      {/* Main Stats Block */}
      <div className="flex items-center gap-4 py-4">
        {/* Badge Icon */}
        <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 shadow-inner">
          <Award size={32} />
          {/* Level Badge */}
          <span className="absolute -bottom-2 -right-2 flex items-center justify-center w-7 h-7 font-bold text-xs text-white bg-amber-500 rounded-full border-2 border-white shadow">
            {level}
          </span>
        </div>

        {/* Points & Level Title */}
        <div>
          <h4 className="text-lg font-semibold text-slate-955 leading-none">
            {points.toLocaleString()}
          </h4>
          <p className="text-base font-normal text-slate-600 mt-1">Total Points</p>
          <span className="text-sm font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full inline-block mt-1">
            Level {level} • Community Hero
          </span>
        </div>
      </div>

      {/* Progress to next level */}
      <div className="py-2">
        <div className="flex justify-between text-base font-normal text-slate-600 mb-1.5">
          <span>Progress to Level {level + 1}</span>
          <span className="text-sm text-slate-500">{points % 250} / 250 XP</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500" 
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Secondary Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
        <div>
          <div className="flex justify-center text-slate-400 mb-1">
            <FileText size={16} />
          </div>
          <span className="block text-lg font-semibold text-slate-900">
            {currentUser.reportsCount}
          </span>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">Reports</span>
        </div>

        <div>
          <div className="flex justify-center text-slate-400 mb-1">
            <ThumbsUp size={16} />
          </div>
          <span className="block text-lg font-semibold text-slate-900">
            {currentUser.verificationsCount}
          </span>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">Verifications</span>
        </div>

        <div>
          <div className="flex justify-center text-slate-400 mb-1">
            <CheckCircle2 size={16} />
          </div>
          <span className="block text-lg font-semibold text-slate-900">
            {currentUser.resolvedCount}
          </span>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">Resolved</span>
        </div>
      </div>

    </div>
  );
}
