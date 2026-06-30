import React, { useState, useEffect, useRef } from 'react';
import { 
  Navigation, 
  Plus, 
  Minus, 
  RotateCcw, 
  CheckCircle2, 
  MapPin
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function InteractiveMap({ 
  issues, 
  onSelectIssue, 
  onVerifyIssue,
  currentUserId 
}) {
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPin, setSelectedPin] = useState(null);

  const mapContainerRef = useRef(null);
  const leafletMap = useRef(null);
  const circlesGroupRef = useRef(null);

  // Filters
  const categories = ['All', 'Road Damage', 'Street Light', 'Water Leakage', 'Garbage'];
  const statuses = ['All', 'Reported', 'Verified', 'Assigned', 'In Progress', 'Resolved'];

  const filteredIssues = issues.filter(issue => {
    const catMatch = catFilter === 'All' || issue.category === catFilter;
    const statusMatch = statusFilter === 'All' || issue.status === statusFilter;
    return catMatch && statusMatch;
  });

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Default center at Regal Square, Indore
    const defaultCenter = [22.7244, 75.8713];
    const defaultZoom = 13;

    leafletMap.current = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: defaultZoom,
      zoomControl: false, // We will use our custom zoom buttons
      attributionControl: false // Cleaner UI
    });

    // Realistic Google Maps Tile Layer
    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      attribution: '&copy; Google Maps'
    }).addTo(leafletMap.current);

    // Group for circles/markers
    circlesGroupRef.current = L.layerGroup().addTo(leafletMap.current);

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // Update circles when issues or filters change
  useEffect(() => {
    if (!leafletMap.current || !circlesGroupRef.current) return;

    // Clear existing layers in group
    circlesGroupRef.current.clearLayers();

    filteredIssues.forEach(issue => {
      // Priority circle colors: High -> red, Medium -> yellow/amber, Low -> green
      let circleColor = '#10b981'; // default Low (green)
      if (issue.severity === 'High') circleColor = '#ef4444'; // High (red)
      else if (issue.severity === 'Medium') circleColor = '#f59e0b'; // Medium (yellow)

      // Get real coordinates (defaulting to central Indore if lat/lng are missing)
      const lat = issue.lat || 22.7244;
      const lng = issue.lng || 75.8713;

      // Draw a circle marker
      const circle = L.circle([lat, lng], {
        color: circleColor,
        fillColor: circleColor,
        fillOpacity: 0.5,
        radius: 120, // radius in meters
        weight: 2
      });

      // Add click behavior
      circle.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedPin(issue);
        leafletMap.current.setView([lat, lng], 14, { animate: true });
      });

      circle.addTo(circlesGroupRef.current);
    });
  }, [filteredIssues, issues]);

  const handleZoom = (factor) => {
    if (!leafletMap.current) return;
    if (factor > 0) {
      leafletMap.current.zoomIn();
    } else {
      leafletMap.current.zoomOut();
    }
  };

  const handleReset = () => {
    if (!leafletMap.current) return;
    leafletMap.current.setView([22.7244, 75.8713], 13, { animate: true });
    setSelectedPin(null);
  };

  const handleNearMe = () => {
    if (!leafletMap.current) return;
    const pothole = issues.find(i => i.id === 'CH-2026-1250');
    if (pothole) {
      const lat = pothole.lat || 22.7244;
      const lng = pothole.lng || 75.8713;
      setSelectedPin(pothole);
      leafletMap.current.setView([lat, lng], 15, { animate: true });
    } else {
      leafletMap.current.setView([22.7244, 75.8713], 14, { animate: true });
    }
  };

  return (
    <div className="flex flex-col h-[350px] bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden relative text-left">
      
      {/* Map Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-100 bg-slate-50/50 backdrop-blur z-[400]">
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select 
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Issues' : c}</option>)}
          </select>

          {/* Status Filter */}
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {statuses.map(s => <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>)}
          </select>
        </div>

        {/* Locate button */}
        <button 
          onClick={handleNearMe}
          className="flex items-center gap-1.5 text-xs font-bold text-blue-650 bg-blue-50 px-3 py-2 rounded-xl hover:bg-blue-100 transition-colors"
        >
          <Navigation size={14} className="fill-current" />
          Near Me
        </button>
      </div>

      {/* Map Container Area */}
      <div 
        ref={mapContainerRef}
        className="flex-1 bg-slate-50 z-0 h-full w-full"
        onClick={() => setSelectedPin(null)}
      >
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200 flex flex-wrap gap-x-4 gap-y-1.5 max-w-[90%] text-[10px] font-bold text-slate-500 shadow-lg">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] border border-white shadow-sm inline-block"></span>
          <span>High Priority</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] border border-white shadow-sm inline-block"></span>
          <span>Medium Priority</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] border border-white shadow-sm inline-block"></span>
          <span>Low Priority</span>
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 z-[400] flex flex-col gap-1.5">
        <button 
          onClick={() => handleZoom(1)}
          className="w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-md hover:bg-slate-50 flex items-center justify-center text-slate-700"
          title="Zoom In"
        >
          <Plus size={16} />
        </button>
        <button 
          onClick={() => handleZoom(-1)}
          className="w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-md hover:bg-slate-50 flex items-center justify-center text-slate-700"
          title="Zoom Out"
        >
          <Minus size={16} />
        </button>
        <button 
          onClick={handleReset}
          className="w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-md hover:bg-slate-50 flex items-center justify-center text-slate-700"
          title="Reset Map"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Pin Details Card */}
      {selectedPin && (
        <div 
          className="absolute top-16 left-1/2 -translate-x-1/2 w-[90%] sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 p-4 shadow-2xl z-[400] animate-fade-in"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div>
              <span className="text-[9px] font-black text-slate-405 uppercase tracking-wider block mb-0.5">
                {selectedPin.id}
              </span>
              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                {selectedPin.title}
              </h4>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 font-medium">
                <MapPin size={12} className="text-slate-400" />
                {selectedPin.locationName}
              </p>
            </div>
            <span className={`px-2 py-0.5 shrink-0 text-[9px] font-black tracking-wider uppercase rounded border ${
              selectedPin.severity === 'High' 
                ? 'bg-red-50 text-red-700 border-red-200' 
                : selectedPin.severity === 'Medium' 
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}>
              {selectedPin.severity}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3 text-[10px] text-slate-500 font-semibold bg-slate-50 p-2 rounded-xl border border-slate-100">
            <div>
              <span>Status: </span>
              <span className={`font-bold uppercase tracking-wider ${
                selectedPin.status === 'Resolved' ? 'text-emerald-600' : 'text-blue-600'
              }`}>{selectedPin.status}</span>
            </div>
            <div>
              <span>Verifications: </span>
              <span className="font-extrabold text-slate-900">{selectedPin.verifications}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button 
              onClick={async () => {
                try {
                  await onVerifyIssue(selectedPin.id);
                  const updatedPin = issues.find(i => i.id === selectedPin.id);
                  if (updatedPin) setSelectedPin(updatedPin);
                } catch (e) {
                  alert('Error: Already verified or item error.');
                }
              }}
              disabled={selectedPin.verifiedUserIds.includes(currentUserId)}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all duration-200 ${
                selectedPin.verifiedUserIds.includes(currentUserId)
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'
              }`}
            >
              <CheckCircle2 size={13} className={selectedPin.verifiedUserIds.includes(currentUserId) ? 'text-emerald-600' : 'text-slate-400'} />
              {selectedPin.verifiedUserIds.includes(currentUserId) ? 'Verified' : 'Verify Issue'}
            </button>
            <button 
              onClick={() => onSelectIssue(selectedPin.id)}
              className="py-2 px-3.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/10 transition-all duration-200"
            >
              Details
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
