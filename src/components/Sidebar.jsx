// src/components/Sidebar.jsx
import React from 'react';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  UserSquare2, 
  Map, 
  Activity, 
  Bell, 
  Trophy, 
  Gift, 
  Sparkles,
  User,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  LogOut,
  X
} from 'lucide-react';


export default function Sidebar({ 
  currentView, 
  setCurrentView, 
  sidebarOpen, 
  setSidebarOpen,
  notificationsCount = 0,
  onLogout,
  currentUser
}) {

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'report', label: 'Report an Issue', icon: AlertTriangle },
    { id: 'my-issues', label: 'My Issues', icon: UserSquare2 },
    { id: 'nearby', label: 'Nearby Issues', icon: Map },
    { id: 'activity', label: 'Activity Feed', icon: Activity },
    { 
      id: 'notifications', 
      label: 'Notifications', 
      icon: Bell, 
      badge: notificationsCount > 0 ? notificationsCount : null 
    },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'rewards', label: 'Rewards', icon: Gift },
    { id: 'ai-assistant', label: 'AI Assistant', icon: Sparkles },
    { id: 'profile', label: 'My Profile', icon: User },
  ];


  return (
    <>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 md:w-72 lg:w-64 xl:w-72 bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 text-white bg-blue-600 rounded-xl shadow-md shadow-blue-500/20">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950">Community Hero</h1>
              <p className="text-[10px] font-bold text-slate-700 mt-1">Stronger Together</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-1 text-slate-700 rounded-lg hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setSidebarOpen(false); // Close on mobile
                }}
                className={`flex items-center justify-between w-full px-4 py-3 text-sm font-bold rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'text-blue-650 bg-blue-50 shadow-sm shadow-blue-500/5'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? 'text-blue-600' : 'text-slate-600'} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="flex items-center justify-center px-2 py-0.5 text-xs font-bold text-white bg-blue-600 rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Log Out Button */}
          <button
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 mt-4 border border-dashed border-red-200"
          >
            <LogOut size={18} className="text-red-500" />
            <span>Log Out</span>
          </button>
        </nav>

        {/* Promo card / Bottom Section */}
        <div className="p-4 m-4 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white relative overflow-hidden shadow-lg shadow-blue-500/10">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-10">
            <ShieldAlert size={120} />
          </div>
          <div className="relative z-10">
            <span className="inline-block px-2.5 py-0.5 mb-2.5 text-[10px] font-bold tracking-wider uppercase bg-white/20 rounded-full">
              Be a Hero!
            </span>
            <p className="text-xs leading-relaxed text-blue-100 font-medium">
              Report issues, help verify, earn points and make your community better.
            </p>
            <button 
              onClick={() => setCurrentView('rewards')}
              className="w-full mt-4 py-2 px-4 text-xs font-semibold text-blue-900 bg-white rounded-xl shadow-md hover:bg-blue-50 transition-colors duration-250"
            >
              View Rewards
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
