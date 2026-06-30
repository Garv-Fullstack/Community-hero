// src/App.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MetricCards from './components/MetricCards';
import InteractiveMap from './components/InteractiveMap';
import RecentIssues from './components/RecentIssues';
import LeaderboardCard from './components/LeaderboardCard';
import ImpactCard from './components/ImpactCard';
import ReportIssueForm from './components/ReportIssueForm';
import IssueDetailsView from './components/IssueDetailsView';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import ActivityFeed from './components/ActivityFeed';
import RewardsStore from './components/RewardsStore';
import AIAssistantChat from './components/AIAssistantChat';
import LandingPage from './components/LandingPage';
import ProfileSettings from './components/ProfileSettings';
import { X, Sparkles, Radio, Bot, MessageSquare, CheckCircle2, AlertCircle, Info, Bell } from 'lucide-react';
import { api } from './backend/api';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedIssueId, setSelectedIssueId] = useState('CH-2026-1250');
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [showAIChatDrawer, setShowAIChatDrawer] = useState(false);
  const [showActivityDrawer, setShowActivityDrawer] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showFloatingAIChat, setShowFloatingAIChat] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // --- Global Toast Notification System ---
  const [toasts, setToasts] = useState([]);
  const toastTimers = useRef({});

  const showToast = useCallback((message, type = 'success', duration = 4500) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type, leaving: false }]);
    toastTimers.current[id] = setTimeout(() => {
      // Mark leaving (triggers out animation)
      setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
        delete toastTimers.current[id];
      }, 320);
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    if (toastTimers.current[id]) {
      clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
    setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 320);
  }, []);

  const [issues, setIssues] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const reportRef = useRef(null);
  const mapRef = useRef(null);
  const leaderboardRef = useRef(null);
  const detailsRef = useRef(null);
  const topRef = useRef(null);

  // NO JWT auto-restore: page refresh always shows landing page
  const syncState = async () => {
    try {
      const allIssues = await api.getIssues();
      const leaders = await api.getLeaderboard();
      const notifs = await api.getNotifications();
      const reportsAnalytics = await api.getAnalytics();
      setIssues(allIssues);
      setLeaderboard(leaders);
      setNotifications(notifs);
      setAnalytics(reportsAnalytics);
    } catch (e) {
      console.error('Error synchronizing local state:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { syncState(); }, []);

  const handleVerifyIssue = async (id) => {
    if (currentUser?.role === 'Demo') {
      if (showToast) {
        showToast('Verification is disabled in Demo (view-only) mode.', 'error');
      } else {
        alert('Verification is disabled in Demo (view-only) mode.');
      }
      return;
    }
    try { await api.verifyIssue(id); await syncState(); }
    catch (e) { alert('You already verified this issue!'); }
  };

  const handleSelectIssue = (id) => {
    setSelectedIssueId(id);
    detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSidebarViewChange = (viewId) => {
    setShowRewardsModal(false); setShowAIChatDrawer(false);
    setShowActivityDrawer(false); setShowProfileModal(false);
    if (viewId === 'dashboard') topRef.current?.scrollIntoView({ behavior: 'smooth' });
    else if (viewId === 'report') reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (viewId === 'my-issues') {
      const ui = issues.filter(i => i.reportedById === currentUser?.id);
      if (ui.length > 0) setSelectedIssueId(ui[0].id);
      detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (viewId === 'nearby') mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (viewId === 'leaderboard') leaderboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (viewId === 'rewards') setShowRewardsModal(true);
    else if (viewId === 'ai-assistant') setShowAIChatDrawer(true);
    else if (viewId === 'activity') setShowActivityDrawer(true);
    else if (viewId === 'profile') setShowProfileModal(true);
    else if (viewId === 'notifications') topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await api.logout();
      localStorage.removeItem('community_hero_jwt_token');
      setCurrentUser(null);
    } catch (e) { console.error('Logout error:', e); }
    finally { setLoading(false); }
  };

  const handleStatusChanged = async (_issue, _newStatus) => {
    await syncState();
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm font-semibold text-slate-500">Loading Community Hero...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 relative">
      {!currentUser ? (
        <LandingPage onLoginSuccess={(user) => { setCurrentUser(user); syncState(); }} showToast={showToast} />
      ) : (
        <div className="flex min-h-screen bg-[#f8fafc] transition-colors duration-300">
          <Sidebar currentView="dashboard" setCurrentView={handleSidebarViewChange} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} notificationsCount={notifications.filter(n => !n.read).length} onLogout={handleLogout} currentUser={currentUser} />
          <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
            <Header setSidebarOpen={setSidebarOpen} currentUser={currentUser} notifications={notifications} setNotifications={setNotifications} setCurrentView={handleSidebarViewChange} setSelectedIssueId={handleSelectIssue} onLogout={handleLogout} />
            <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-8 pb-24" ref={topRef}>

              {/* Hero */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Indore Municipal Community Board</h2>
                  <p className="text-base text-slate-700 mt-1">Logged in as <strong>{currentUser.name}</strong>. Improve your city, verify issues, and claim points.</p>
                </div>
                <button onClick={() => reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-colors">Report New Issue</button>
              </div>

              {/* 1. Dashboard */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-full flex flex-col"><MetricCards analytics={analytics} /></div>
                <div className="h-full flex flex-col"><RecentIssues issues={issues} onSelectIssue={handleSelectIssue} onViewAll={() => reportRef.current?.scrollIntoView({ behavior: 'smooth' })} /></div>
              </div>

              <hr className="border-slate-200" />

              {/* 2. Report an Issue */}
              <div className="space-y-4" ref={reportRef}>
                <div><span className="text-xs text-blue-600 font-bold block mb-1">New Submission</span><h3 className="text-xl font-semibold text-slate-900">Report an Issue</h3></div>
                <ReportIssueForm onIssueCreated={async (id) => { setSelectedIssueId(id); await syncState(); detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} setCurrentView={handleSidebarViewChange} currentUser={currentUser} showToast={showToast} />
              </div>

              <hr className="border-slate-200" />

              {/* 3. My Issues */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" ref={detailsRef}>
                <div className="lg:col-span-5 flex flex-col gap-6 h-full" ref={leaderboardRef}>
                  {currentUser.role !== 'Community' && <ImpactCard currentUser={currentUser} />}
                  <LeaderboardCard leaderboard={leaderboard} onViewFullLeaderboard={() => leaderboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} currentUserId={currentUser.id} />
                  
                  {currentUser.role === 'Community' && (
                    <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-left flex flex-col min-h-[260px]">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3 shrink-0">
                        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                          <Bell size={18} className="text-blue-500 shrink-0" />
                          Recent Notifications
                        </h3>
                        {notifications.some(n => !n.read) && (
                          <button 
                            onClick={async () => {
                              const updated = await api.markAllNotificationsRead();
                              setNotifications(updated);
                            }}
                            className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      
                      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 pr-1">
                        {notifications.length === 0 ? (
                          <p className="text-sm text-slate-500 text-center py-8 font-bold">No notifications yet.</p>
                        ) : (
                          notifications.map(notif => (
                            <div 
                              key={notif.id}
                              onClick={async () => {
                                if (!notif.read) {
                                  const updated = await api.markNotificationRead(notif.id);
                                  setNotifications(updated);
                                }
                              }}
                              className={`py-3 flex flex-col gap-1 cursor-pointer transition-colors hover:bg-slate-50/50 rounded-xl px-2 -mx-2 ${
                                !notif.read ? 'bg-blue-50/20' : ''
                              }`}
                            >
                              <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                                {notif.text}
                              </p>
                              <span className="text-[9px] text-slate-450 font-bold">
                                {new Date(notif.timestamp).toLocaleString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 flex flex-col">
                  <div className="mb-3"><span className="text-xs text-blue-600 font-bold block mb-1">Detailed View</span><h3 className="text-xl font-semibold text-slate-900">Issue Details</h3></div>
                  <IssueDetailsView issueId={selectedIssueId} onBack={() => topRef.current?.scrollIntoView({ behavior: 'smooth' })} issues={issues} setIssues={setIssues} currentUserId={currentUser.id} onVerifyIssue={handleVerifyIssue} currentUserRole={currentUser.role} onStatusChanged={handleStatusChanged} onIssueDeleted={async () => { setSelectedIssueId('CH-2026-1250'); await syncState(); }} showToast={showToast} />
                </div>
              </div>

              <hr className="border-slate-200" />

              {/* 4. Nearby Issues Map */}
              <div ref={mapRef}>
                <div className="mb-3"><span className="text-xs text-blue-600 font-bold block mb-1">Community Map</span><h3 className="text-xl font-semibold text-slate-900">Nearby Issues</h3></div>
                <InteractiveMap issues={issues} onSelectIssue={handleSelectIssue} onVerifyIssue={handleVerifyIssue} currentUserId={currentUser.id} />
              </div>

              <hr className="border-slate-200" />

              {/* 5. Analytics */}
              <div className="space-y-4">
                <div><span className="text-xs text-blue-600 font-bold block mb-1">Community Health Metrics</span></div>
                <AnalyticsDashboard analytics={analytics} issues={issues} />
              </div>

            </div>
          </div>
        </div>
      )}

      {showRewardsModal && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full max-h-[90vh] shadow-2xl relative flex flex-col overflow-hidden">
            <button 
              onClick={() => setShowRewardsModal(false)} 
              className="absolute top-4 right-4 z-50 p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
            >
              <X size={18} />
            </button>
            <div className="p-6 md:p-8 overflow-y-auto flex-1">
              <RewardsStore currentUser={currentUser} onPointsUpdated={syncState} showToast={showToast} />
            </div>
          </div>
        </div>
      )}

      {showProfileModal && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full max-h-[90vh] shadow-2xl relative flex flex-col overflow-hidden">
            <button 
              onClick={() => setShowProfileModal(false)} 
              className="absolute top-4 right-4 z-50 p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
            >
              <X size={18} />
            </button>
            <div className="p-6 md:p-8 overflow-y-auto flex-1">
              <ProfileSettings currentUser={currentUser} onProfileUpdated={(u) => { setCurrentUser(u); setShowProfileModal(false); }} />
            </div>
          </div>
        </div>
      )}

      {showAIChatDrawer && currentUser && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-2"><Sparkles size={16} className="text-blue-500" /><span className="text-sm font-bold text-slate-900">AI Assistant Chat</span></div>
            <button onClick={() => setShowAIChatDrawer(false)} className="p-1.5 text-slate-400 rounded-lg hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="flex-1 overflow-hidden"><AIAssistantChat /></div>
        </div>
      )}

      {showActivityDrawer && currentUser && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[450px] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-2"><Radio size={16} className="text-rose-500 animate-pulse" /><span className="text-sm font-bold text-slate-900">Live Activity Stream</span></div>
            <button onClick={() => setShowActivityDrawer(false)} className="p-1.5 text-slate-400 rounded-lg hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4"><ActivityFeed /></div>
        </div>
      )}

      {/* Floating AI Chatbot Widget (Always visible) */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3 select-none">
        
        {/* Floating Chat Box Window */}
        {showFloatingAIChat && (
          <div className="w-[340px] sm:w-[380px] h-[480px] bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-slide-up mb-2">
            <div className="flex-1 overflow-hidden">
              <AIAssistantChat onClose={() => setShowFloatingAIChat(false)} />
            </div>
          </div>
        )}

        {/* Pulsating Tooltip / Bubble */}
        {!showFloatingAIChat && (
          <div className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-lg border border-slate-700 animate-bounce flex items-center gap-1">
            <span>Ask me anything! 💬</span>
          </div>
        )}

        {/* Floating Bubble Button */}
        <button
          onClick={() => setShowFloatingAIChat(!showFloatingAIChat)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl border transition-all duration-300 ${
            showFloatingAIChat 
              ? 'bg-red-500 hover:bg-red-600 border-red-400 text-white rotate-90' 
              : 'bg-blue-600 hover:bg-blue-700 border-blue-500 text-white hover:scale-105 active:scale-95'
          }`}
          title="AI Assistant Chatbot"
        >
          {showFloatingAIChat ? <X size={24} /> : <Bot size={26} className="animate-pulse" />}
        </button>
      </div>

      {/* ===== GLOBAL TOAST NOTIFICATIONS ===== */}
      <div
        aria-live="polite"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2 pointer-events-none"
        style={{ minWidth: 0 }}
      >
        {toasts.map(toast => {
          const isSuccess = toast.type === 'success';
          const isError   = toast.type === 'error';
          const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;
          const colors = isSuccess
            ? 'bg-emerald-600 text-white border-emerald-500'
            : isError
            ? 'bg-red-600 text-white border-red-500'
            : 'bg-blue-600 text-white border-blue-500';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border ${
                colors
              } ${
                toast.leaving ? 'animate-toast-out' : 'animate-slide-up'
              } max-w-sm w-max`}
              style={{ backdropFilter: 'blur(8px)' }}
            >
              <Icon size={18} strokeWidth={2.5} className="shrink-0" />
              <span className="text-sm font-semibold leading-snug">{toast.message}</span>
              <button
                onClick={() => dismissToast(toast.id)}
                className="ml-1 p-0.5 rounded-lg opacity-70 hover:opacity-100 transition-opacity"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>
          );
        })}
      </div>
    </div>


  );
}

export default App;
