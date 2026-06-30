// src/components/Header.jsx
import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  MessageSquare, 
  Menu,
  CheckCircle2,
  Trash2,
  LogOut
} from 'lucide-react';
import { api } from '../backend/api';

export default function Header({ 
  setSidebarOpen, 
  currentUser, 
  notifications, 
  setNotifications,
  setCurrentView,
  setSelectedIssueId,
  onLogout
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    const updated = await api.markAllNotificationsRead();
    setNotifications(updated);
  };

  const handleNotificationClick = async (notif) => {
    await api.markNotificationRead(notif.id);
    const updated = await api.getNotifications();
    setNotifications(updated);
    setShowNotifications(false);

    // If notification mentions an issue title, navigate to issues
    if (notif.text.includes('"')) {
      const matches = notif.text.match(/"([^"]+)"/);
      if (matches && matches[1]) {
        const issues = await api.getIssues();
        const found = issues.find(i => i.title.toLowerCase().includes(matches[1].toLowerCase()));
        if (found) {
          setSelectedIssueId(found.id);
          setCurrentView('my-issues');
          return;
        }
      }
    }
    setCurrentView('notifications');
  };

  return (
    <header className="sticky top-0 z-35 flex items-center justify-between h-16 px-4 md:px-6 bg-white/80 backdrop-blur-md border-b border-slate-200">
      
      {/* Left side: Hamburger (mobile/tablet) & Search */}
      <div className="flex items-center flex-1 gap-4">
        <button 
          onClick={() => setSidebarOpen(true)}
          className="p-2 text-slate-500 rounded-xl hover:bg-slate-100 lg:hidden focus:outline-none"
        >
          <Menu size={20} />
        </button>

        <div className="relative max-w-md w-full hidden md:block">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search size={18} />
          </div>
          <input 
            type="text" 
            placeholder="Search issues, locations..." 
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 placeholder-slate-400 transition-all duration-200"
          />
        </div>
      </div>

      {/* Right side: Actions & User Info */}
      <div className="flex items-center gap-2 sm:gap-4">
        
        {/* Messaging Shortcut */}
        <button 
          onClick={() => setCurrentView('ai-assistant')}
          className="p-2.5 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-all duration-200 relative"
          title="AI Assistant Chat"
        >
          <MessageSquare size={18} />
        </button>

        {/* Notifications Icon & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-all duration-200 relative"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white animate-ping"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl z-50 overflow-hidden animate-fade-in border border-slate-200">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                <span className="font-semibold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-slate-500">
                    No new notifications.
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      onClick={() => handleNotificationClick(notif)}
                      className={`flex flex-col gap-1 p-3.5 hover:bg-slate-50/50 cursor-pointer transition-colors duration-150 ${
                        !notif.read ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <p className="text-xs text-slate-705 leading-normal">
                        {notif.text}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div className="border-t border-slate-200">
                <button 
                  onClick={() => {
                    setCurrentView('notifications');
                    setShowNotifications(false);
                  }}
                  className="w-full py-2.5 text-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors duration-150"
                >
                  View All Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Vertical divider */}
        <div className="w-[1px] h-6 bg-slate-200 hidden sm:block"></div>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-1 relative group">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name} 
            className="w-9 h-9 rounded-xl border border-slate-200 object-cover shadow-sm"
          />
          <div className="text-left hidden lg:block">
            <h4 className="text-sm font-semibold text-slate-900 leading-none">{currentUser.name}</h4>
            <span className="text-[10px] font-bold text-slate-700">{currentUser.role}</span>
          </div>

          {/* Quick logout hover option on header profile */}
          <button
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 sm:block hidden ml-1"
            title="Log Out"
          >
            <LogOut size={15} />
          </button>
        </div>

      </div>
    </header>
  );
}
