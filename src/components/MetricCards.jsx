// src/components/MetricCards.jsx
import React from 'react';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

export default function MetricCards({ analytics }) {
  const { total = 0, resolved = 0, pending = 0, avgResolutionTime = '2.4 Days' } = analytics.overview || {};

  const stats = [
    {
      title: 'Total Issues',
      value: total.toLocaleString(),
      change: '12.5%',
      isIncrease: true,
      subtext: 'this month',
      icon: FileText,
      iconColor: 'text-blue-605 bg-blue-50',
      changeColor: 'text-emerald-600'
    },
    {
      title: 'Pending Issues',
      value: pending.toLocaleString(),
      change: '8.3%',
      isIncrease: true,
      subtext: 'this month',
      icon: AlertCircle,
      iconColor: 'text-amber-600 bg-amber-50',
      changeColor: 'text-emerald-600'
    },
    {
      title: 'Resolved Issues',
      value: resolved.toLocaleString(),
      change: '18.7%',
      isIncrease: true,
      subtext: 'this month',
      icon: CheckCircle2,
      iconColor: 'text-emerald-650 bg-emerald-50',
      changeColor: 'text-emerald-600'
    },
    {
      title: 'Avg. Resolution Time',
      value: avgResolutionTime,
      change: '0.6 days',
      isIncrease: false,
      subtext: 'this month',
      icon: Clock,
      iconColor: 'text-purple-600 bg-purple-50',
      changeColor: 'text-emerald-600'
    }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm text-left h-full flex flex-col">
      <h3 className="text-xl font-semibold text-slate-900 pb-3 mb-4 border-b border-slate-100">
        Overview
      </h3>
      
      <div className="grid grid-cols-2 gap-4 flex-1">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div 
              key={idx} 
              className="flex flex-col justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl hover:scale-[1.01] transition-transform duration-200"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-normal text-slate-500 truncate">
                  {stat.title}
                </span>
                <div className={`p-1.5 rounded-lg ${stat.iconColor} shrink-0`}>
                  <Icon size={14} />
                </div>
              </div>
              
              <div className="mt-3">
                <h4 className="text-lg font-semibold text-slate-955 leading-none">
                  {stat.value}
                </h4>
                
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  <span className={`text-xs font-semibold flex items-center gap-0.5 ${stat.changeColor}`}>
                    {stat.isIncrease ? (
                      <TrendingUp size={10} strokeWidth={3} />
                    ) : (
                      <TrendingDown size={10} strokeWidth={3} />
                    )}
                    {stat.change}
                  </span>
                  <span className="text-xs text-slate-500 font-normal truncate">
                    {stat.subtext}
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
