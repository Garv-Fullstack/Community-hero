import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  ThumbsUp, 
  MessageSquare, 
  History,
  Send,
  CheckCircle,
  Wrench,
  Pencil,
  Trash2,
  X,
  Check
} from 'lucide-react';
import { api } from '../backend/api';
import L from 'leaflet';


export default function IssueDetailsView({ 
  issueId, 
  onBack, 
  issues, 
  setIssues, 
  currentUserId,
  onVerifyIssue,
  currentUserRole,
  onStatusChanged,
  onIssueDeleted,
  showToast
}) {
  const [commentText, setCommentText] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminStatus, setAdminStatus] = useState('');
  const [adminUpdateText, setAdminUpdateText] = useState('');
  // Edit / Delete state
  const [showEditForm, setShowEditForm] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editSeverity, setEditSeverity] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const miniMapRef = useRef(null);
  const miniMapInstance = useRef(null);

  const issue = issues.find(i => i.id === issueId);

  useEffect(() => {
    if (!miniMapRef.current || !issue) return;

    const lat = issue.lat || 22.7244;
    const lng = issue.lng || 75.8713;

    // Destroy existing map instance if it exists to prevent recreation errors
    if (miniMapInstance.current) {
      miniMapInstance.current.remove();
      miniMapInstance.current = null;
    }

    // Initialize Leaflet Map centered on Indore/issue coords
    miniMapInstance.current = L.map(miniMapRef.current, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      dragging: false, // Prevents panning/zooming, keeps it static preview-like
      touchZoom: false
    });

    // Use Google Maps tile layer
    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20
    }).addTo(miniMapInstance.current);

    // Color marker depending on severity
    let circleColor = '#10b981';
    if (issue.severity === 'High') circleColor = '#ef4444';
    else if (issue.severity === 'Medium') circleColor = '#f59e0b';

    L.circle([lat, lng], {
      color: circleColor,
      fillColor: circleColor,
      fillOpacity: 0.5,
      radius: 120,
      weight: 2
    }).addTo(miniMapInstance.current);

    // Divicon for center pin marker
    const markerIcon = L.divIcon({
      className: 'custom-details-div-icon',
      html: `<div style="background-color: ${circleColor}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    });
    L.marker([lat, lng], { icon: markerIcon }).addTo(miniMapInstance.current);

    // Force map container layout updates
    setTimeout(() => {
      if (miniMapInstance.current) {
        miniMapInstance.current.invalidateSize();
      }
    }, 100);

    return () => {
      if (miniMapInstance.current) {
        miniMapInstance.current.remove();
        miniMapInstance.current = null;
      }
    };
  }, [issue?.id, issue?.lat, issue?.lng, issue?.severity]);

  if (!issue) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-3xl">
        <p className="text-slate-500">Issue not found.</p>
        <button onClick={onBack} className="mt-4 text-xs font-bold text-blue-600 hover:underline">Go Back</button>
      </div>
    );
  }

  const timelineSteps = [
    { label: 'Reported', status: 'Reported' },
    { label: 'Verified', status: 'Verified' },
    { label: 'Assigned', status: 'Assigned' },
    { label: 'In Progress', status: 'In Progress' },
    { label: 'Resolved', status: 'Resolved' }
  ];

  const getStepIndex = (status) => {
    switch (status) {
      case 'Reported': return 0;
      case 'Verified': return 1;
      case 'Assigned': return 2;
      case 'In Progress': return 3;
      case 'Resolved': return 4;
      default: return 0;
    }
  };

  const currentStepIdx = getStepIndex(issue.status);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (currentUserRole === 'Demo') {
      if (showToast) showToast('Commenting is disabled in Demo (view-only) mode.', 'error');
      else alert('Commenting is disabled in Demo (view-only) mode.');
      return;
    }
    if (!commentText.trim()) return;

    try {
      await api.addComment(issue.id, commentText);
      const updatedIssues = await api.getIssues();
      setIssues(updatedIssues);
      setCommentText('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    if (currentUserRole === 'Demo') {
      if (showToast) showToast('Status updates are disabled in Demo (view-only) mode.', 'error');
      else alert('Status updates are disabled in Demo (view-only) mode.');
      return;
    }
    if (!adminStatus) return;
    try {
      await api.updateIssueStatus(issue.id, adminStatus, adminUpdateText);
      const updatedIssues = await api.getIssues();
      setIssues(updatedIssues);
      setAdminStatus('');
      setAdminUpdateText('');
      setShowAdminPanel(false);
      if (onStatusChanged) onStatusChanged(issue, adminStatus);
    } catch (e) { console.error(e); }
  };

  const handleStartEdit = () => {
    setEditTitle(issue.title);
    setEditDescription(issue.description);
    setEditCategory(issue.category);
    setEditSeverity(issue.severity);
    setShowEditForm(true);
    setShowDeleteConfirm(false);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (currentUserRole === 'Demo') {
      if (showToast) showToast('Editing issues is disabled in Demo (view-only) mode.', 'error');
      else alert('Editing issues is disabled in Demo (view-only) mode.');
      return;
    }
    setActionLoading(true);
    try {
      await api.editIssue(issue.id, { title: editTitle, description: editDescription, category: editCategory, severity: editSeverity });
      const updatedIssues = await api.getIssues();
      setIssues(updatedIssues);
      setShowEditForm(false);
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async () => {
    if (currentUserRole === 'Demo') {
      if (showToast) showToast('Deleting issues is disabled in Demo (view-only) mode.', 'error');
      else alert('Deleting issues is disabled in Demo (view-only) mode.');
      return;
    }
    setActionLoading(true);
    try {
      await api.deleteIssue(issue.id);
      if (onIssueDeleted) onIssueDeleted();
    } catch (err) { alert(err.message); }
    finally { setActionLoading(false); }
  };




  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in text-left">
      {/* Back button */}
      

      {/* Main card */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        
        {/* Banner/Header */}
        <div className="p-6 md:p-8 border-b border-slate-100">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{issue.id}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-black tracking-wider uppercase border ${
                  issue.severity === 'High' 
                    ? 'bg-red-50 border-red-200 text-red-700' 
                    : issue.severity === 'Medium' 
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : 'bg-blue-50 border-blue-200 text-blue-700'
                }`}>
                  {issue.severity} Priority
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-slate-955 leading-tight">
                {issue.title}
              </h2>
              <p className="text-sm text-slate-700 flex items-center gap-1.5 mt-2 font-semibold">
                <MapPin size={14} className="text-slate-500" />
                {issue.locationName}
              </p>
            </div>

            {/* Verification + Owner Actions */}
            <div className="flex flex-col items-end gap-2">
              <span className="text-sm font-semibold text-slate-700">
                Reporter: <strong className="text-slate-900">{issue.reportedBy}</strong>
              </span>
              <button
                onClick={() => onVerifyIssue(issue.id)}
                disabled={issue.verifiedUserIds.includes(currentUserId)}
                className={`px-5 py-2.5 text-sm font-semibold rounded-xl border flex items-center gap-1.5 transition-all shadow-sm ${
                  issue.verifiedUserIds.includes(currentUserId)
                    ? 'bg-emerald-50 border-emerald-150 text-emerald-700 cursor-default'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <ThumbsUp size={14} className={issue.verifiedUserIds.includes(currentUserId) ? 'text-emerald-600' : 'text-slate-400'} />
                {issue.verifiedUserIds.includes(currentUserId) ? 'Verified' : 'Verify & Back Issue'}
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-xs font-black text-slate-750">{issue.verifications}</span>
              </button>

              {/* Edit / Delete — visible to owner, or Demo user */}
              {(issue.reportedById === currentUserId || currentUserRole === 'Demo') && (
                <div className="flex gap-2 mt-1">
                  <button
                    onClick={handleStartEdit}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    onClick={() => { setShowDeleteConfirm(true); setShowEditForm(false); }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

          {/* Inline Edit Form */}
          {showEditForm && (
            <div className="mx-6 md:mx-8 mt-4 p-4 bg-blue-50/40 border border-blue-200 rounded-2xl animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-black text-blue-700">Edit Your Issue</h4>
                <button onClick={() => setShowEditForm(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-white">
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-3">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1">Title</label>
                  <input value={editTitle} onChange={e => setEditTitle(e.target.value)} required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold" />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1">Description</label>
                  <textarea rows={2} value={editDescription} onChange={e => setEditDescription(e.target.value)} required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">Category</label>
                    <select value={editCategory} onChange={e => setEditCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none font-semibold">
                      <option value="Road Damage">Road Damage</option>
                      <option value="Street Light">Street Light</option>
                      <option value="Water Leakage">Water Leakage</option>
                      <option value="Garbage">Garbage</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1">Severity</label>
                    <select value={editSeverity} onChange={e => setEditSeverity(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none font-semibold">
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="submit" disabled={actionLoading}
                    className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-60">
                    <Check size={14} /> {actionLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => setShowEditForm(false)}
                    className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Delete Confirm */}
          {showDeleteConfirm && (
            <div className="mx-6 md:mx-8 mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl animate-fade-in">
              <h4 className="text-sm font-black text-red-700 mb-1">Delete this issue?</h4>
              <p className="text-xs text-red-600 font-semibold mb-3">This action cannot be undone. The issue will be permanently removed.</p>
              <div className="flex gap-2">
                <button onClick={handleDelete} disabled={actionLoading}
                  className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-60">
                  <Trash2 size={14} /> {actionLoading ? 'Deleting...' : 'Yes, Delete'}
                </button>
                <button onClick={() => setShowDeleteConfirm(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          )}

        {/* Progress Stepper Timeline */}
        <div className="px-6 md:px-8 py-6 bg-slate-50/50 border-b border-slate-105">
          <h3 className="text-sm font-black uppercase text-slate-500 tracking-wider mb-5">Resolution Timeline</h3>

          
          <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-2">
            {/* Linear background bar */}
            <div className="absolute top-3 left-3 right-3 h-[2px] bg-slate-200 hidden md:block z-0">
              <div 
                className="h-full bg-blue-600 transition-all duration-500"
                style={{ width: `${(currentStepIdx / 4) * 100}%` }}
              ></div>
            </div>

            {timelineSteps.map((step, idx) => {
              const isCompleted = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <div 
                  key={step.status}
                  className="flex md:flex-col items-center gap-3 md:gap-2 relative z-10 w-full md:w-auto"
                >
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${
                    isCompleted 
                      ? 'bg-blue-600 border-blue-600 text-white shadow shadow-blue-500/20' 
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}>
                    {isCompleted ? <CheckCircle size={14} className="fill-current stroke-blue-600 text-white" /> : idx + 1}
                  </span>
                  
                  <div className="text-left md:text-center">
                    <span className={`block text-sm font-bold ${
                      isCurrent ? 'text-blue-600 font-black' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                      {step.label}
                    </span>
                    {isCurrent && (
                      <span className="inline-block text-xs font-black tracking-wider uppercase bg-blue-50 text-blue-650 px-1.5 py-0.5 rounded mt-0.5 animate-pulse">
                        Active
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {/* Left panel: Details & Updates */}
          <div className="lg:col-span-2 p-6 md:p-8 space-y-6">
            <div>
              <h3 className="text-sm font-black uppercase text-slate-500 tracking-wider mb-2">Description</h3>
              <p className="text-base text-slate-800 leading-relaxed font-semibold">
                {issue.description}
              </p>
            </div>

            {/* Updates list */}
            <div>
              <h3 className="text-sm font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5 mb-4">
                <History size={14} />
                Official Timeline Updates ({issue.updates.length})
              </h3>
              <div className="space-y-4 relative border-l border-slate-100 pl-4 ml-2.5">
                {issue.updates.map((update, idx) => (
                  <div key={update.id || idx} className="relative">
                    <span className="absolute -left-[23px] top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white border border-white"></span>
                    <h5 className="text-sm font-bold text-slate-800">{update.text}</h5>
                    <div className="flex gap-2 items-center mt-1">
                      <span className="text-xs font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded tracking-wider uppercase">
                        {update.status}
                      </span>
                      <span className="text-xs text-slate-500 font-bold">
                        {new Date(update.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel: Location & Status Actions */}
          <div className="p-6 md:p-8 space-y-6 flex flex-col justify-start">
            {/* Location Card */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-slate-50">
              <div className="p-3 border-b border-slate-200 bg-white">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                  <MapPin size={13} className="text-slate-400" /> Locality Map Pin
                </h3>
              </div>
              <div className="relative w-full h-[160px] z-0">
                <div ref={miniMapRef} className="w-full h-full" style={{ minHeight: '160px' }}></div>
              </div>
            </div>

            {/* Status & Action Card */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-slate-50 text-left">
              <div className="p-3 border-b border-slate-200 bg-white flex items-center justify-between">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                  <CheckCircle size={13} className="text-slate-400" /> Request Status
                </h3>
                <span className="font-extrabold text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-lg border border-blue-200 uppercase tracking-wider">
                  {issue.status}
                </span>
              </div>
              
              <div className="p-4 space-y-4">
                {(currentUserRole !== 'Community' || currentUserRole === 'Demo') && (
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                    Only authorized Community officials can update or resolve requests. Track real-time progress in the timeline.
                  </p>
                )}

                {(currentUserRole === 'Community' || currentUserRole === 'Demo') && (
                  <div className="pt-3 border-t border-slate-205">
                    <button 
                      type="button"
                      onClick={() => setShowAdminPanel(!showAdminPanel)}
                      className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-blue-600 transition-colors py-1"
                    >
                      <span className="flex items-center gap-1.5">
                        <Wrench size={13} className="text-slate-400" />
                        Community Controller
                      </span>
                      <span className="text-[10px] text-blue-500 underline">
                        {showAdminPanel ? 'Hide Controls' : 'Open Controls'}
                      </span>
                    </button>

                    {showAdminPanel && (
                      <form onSubmit={handleAdminUpdate} className="mt-3 pt-3 border-t border-slate-200 space-y-3">
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Set New Status</label>
                          <select
                            value={adminStatus}
                            onChange={(e) => setAdminStatus(e.target.value)}
                            className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            required
                          >
                            <option value="">Choose Status...</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Status Description</label>
                          <input
                            type="text"
                            placeholder="e.g. Repairs completed by road wing"
                            value={adminUpdateText}
                            onChange={(e) => setAdminUpdateText(e.target.value)}
                            className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <button 
                          type="submit"
                          className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all"
                        >
                          Commit Status Change
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Comments section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
        <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-base pb-3 border-b border-slate-100">
          <MessageSquare size={18} className="text-slate-500" />
          Citizen Comments ({issue.comments.length})
        </h3>

        {/* Comment list */}
        <div className="space-y-4 divide-y divide-slate-50 max-h-80 overflow-y-auto pr-2">
          {issue.comments.length === 0 ? (
            <p className="text-sm text-slate-505 text-center py-6 font-bold">No comments yet. Start the conversation!</p>
          ) : (
            issue.comments.map((comment, idx) => (
              <div key={comment.id || idx} className={`flex gap-3 ${idx > 0 ? 'pt-4' : ''}`}>
                <img src={comment.avatar} alt={comment.userName} className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">{comment.userName}</span>
                    <span className="text-xs text-slate-500 font-bold">
                      {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-700 mt-1 leading-normal">
                    {comment.text}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add comment form */}
        <form onSubmit={handleAddComment} className="flex gap-2.5 pt-3 border-t border-slate-105">
          <input 
            type="text" 
            placeholder="Add comments on this civic issue..." 
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
          />
          <button 
            type="submit"
            className="p-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow shadow-blue-500/10 flex items-center justify-center transition-colors"
          >
            <Send size={15} />
          </button>
        </form>
      </div>

    </div>
  );
}
