// src/components/AnalyticsDashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';
import { FileText, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const LOCALITY_COORDS = {
  "Vijay Nagar, Indore": [22.7533, 75.8937],
  "Palasia, Indore": [22.7230, 75.8850],
  "Scheme 140, Indore": [22.7088, 75.9080],
  "Annapurna Road, Indore": [22.6980, 75.8360],
  "Manik Bagh, Indore": [22.7050, 75.8550],
  "Regal Square, Indore": [22.7240, 75.8720]
};

export default function AnalyticsDashboard({ analytics, issues = [] }) {
  const [timePeriod, setTimePeriod] = useState('This Month');
  const heatmapMap = useRef(null);
  const layersGroup = useRef(null);

  // Group and count issues per locality
  const localityCounts = {};
  Object.keys(LOCALITY_COORDS).forEach(loc => {
    localityCounts[loc] = 0;
  });
  issues.forEach(issue => {
    const match = Object.keys(LOCALITY_COORDS).find(loc => 
      issue.locationName?.toLowerCase().includes(loc.split(',')[0].toLowerCase())
    );
    if (match) {
      localityCounts[match] += 1;
    }
  });

  // Initialize Map
  useEffect(() => {
    const container = document.getElementById('heatmap-dashboard-map');
    if (!container || heatmapMap.current) return;

    heatmapMap.current = L.map(container, {
      center: [22.7230, 75.8750],
      zoom: 12,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20
    }).addTo(heatmapMap.current);

    layersGroup.current = L.layerGroup().addTo(heatmapMap.current);
    
    L.control.zoom({ position: 'topright' }).addTo(heatmapMap.current);

    return () => {
      if (heatmapMap.current) {
        heatmapMap.current.remove();
        heatmapMap.current = null;
      }
    };
  }, []);

  // Update Map layers when issues change
  useEffect(() => {
    if (!heatmapMap.current || !layersGroup.current) return;

    layersGroup.current.clearLayers();

    Object.entries(LOCALITY_COORDS).forEach(([loc, coords]) => {
      const count = localityCounts[loc] || 0;
      let color = '#10b981'; // Low (Green)
      let dotColor = 'bg-emerald-500';
      
      if (count >= 3) {
        color = '#ef4444'; // High (Red)
        dotColor = 'bg-red-500 animate-pulse';
      } else if (count > 0) {
        color = '#f59e0b'; // Medium (Orange/Amber)
        dotColor = 'bg-amber-500';
      }

      // Draw heat circular overlay
      L.circle(coords, {
        color: color,
        fillColor: color,
        fillOpacity: count === 0 ? 0.05 : 0.2 + Math.min(count * 0.12, 0.45),
        radius: 350 + count * 150,
        weight: 1.5
      }).addTo(layersGroup.current);

      // Draw custom HTML label inside divs
      const locName = loc.split(',')[0];
      const customIcon = L.divIcon({
        className: 'custom-heatmap-label',
        html: `
          <div style="transform: translate(-50%, -50%);" class="bg-white/95 backdrop-blur-sm border border-slate-200 px-2.5 py-1.5 rounded-xl shadow-md flex flex-col items-center justify-center font-bold text-[9px] text-slate-800 whitespace-nowrap">
            <span class="text-slate-900 font-extrabold text-[10px]">${locName}</span>
            <span class="flex items-center gap-1 mt-0.5 text-slate-600 font-semibold">
              <span class="w-1.5 h-1.5 rounded-full inline-block ${dotColor}"></span>
              ${count} ${count === 1 ? 'concern' : 'concerns'}
            </span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });

      L.marker(coords, { icon: customIcon }).addTo(layersGroup.current);
    });
  }, [issues]);

  if (!analytics) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-3xl animate-pulse">
        <p className="text-slate-550">Generating analytics metrics...</p>
      </div>
    );
  }

  const { total, resolved, pending, avgResolutionTime } = analytics.overview;

  // Colors for Category Pie chart matching the green/navy theme
  const COLORS = ['#ef4444', '#16a34a', '#f59e0b', '#3b82f6', '#8b5cf6', '#64748b'];

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header and Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Analytics Dashboard</h2>
          <p className="text-xs font-semibold text-slate-500">Real-time civic resolution metrics, categories, and hot spots.</p>
        </div>
        <select 
          value={timePeriod}
          onChange={(e) => setTimePeriod(e.target.value)}
          className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 w-full sm:w-auto"
        >
          <option>This Week</option>
          <option>This Month</option>
          <option>All Time</option>
        </select>
      </div>

      {/* Mini metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 bg-green-50 text-green-600 rounded-xl">
            <FileText size={18} />
          </div>
          <div>
            <span className="block text-xs font-black uppercase tracking-wider text-slate-700">Total Issues</span>
            <span className="text-base font-bold text-slate-900">{total}</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-605 rounded-xl" style={{ color: '#16a34a', backgroundColor: '#f0fdf4' }}>
            <CheckCircle2 size={18} />
          </div>
          <div>
            <span className="block text-xs font-black uppercase tracking-wider text-slate-700">Resolved</span>
            <span className="text-base font-bold text-slate-900">{resolved}</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <AlertCircle size={18} />
          </div>
          <div>
            <span className="block text-xs font-black uppercase tracking-wider text-slate-700">Pending</span>
            <span className="text-base font-bold text-slate-900">{pending}</span>
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
            <Clock size={18} />
          </div>
          <div>
            <span className="block text-xs font-black uppercase tracking-wider text-slate-700">Resolution Time</span>
            <span className="text-base font-bold text-slate-900">{avgResolutionTime}</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Trend Line Chart */}
        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex flex-col h-80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Issues Trend</h3>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analytics.trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="Reported" stroke="#ef4444" strokeWidth={2.5} activeDot={{ r: 6 }} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Resolved" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>

          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex flex-col h-auto lg:h-80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Issues by Category</h3>
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="w-full sm:w-1/2 h-[180px] sm:h-[200px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.categories}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {analytics.categories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Custom Legend */}
            <div className="w-full sm:w-1/2 space-y-2 sm:max-h-52 overflow-y-auto sm:pl-4">
              {analytics.categories.map((cat, idx) => (
                <div key={cat.name} className="flex items-center justify-between font-bold text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="truncate">{cat.name}</span>
                  </div>
                  <span className="text-slate-950 font-black ml-2">{cat.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Locations Bar Chart */}
        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex flex-col h-[380px] shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Top Active Wards</h3>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height={265}>
              <BarChart data={analytics.locations}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heatmap simulator */}
        <div className="p-5 bg-white border border-slate-200 rounded-3xl flex flex-col h-[380px] shadow-sm overflow-hidden">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Location Intensity Heatmap</h3>
          <p className="text-xs text-slate-655 font-bold mb-3">Geographic density and hotspots of active ward concerns.</p>
          <div className="flex-1 relative rounded-2xl overflow-hidden border border-slate-200 z-0">
            <div id="heatmap-dashboard-map" className="w-full h-full" style={{ height: '100%', minHeight: '260px' }}></div>
          </div>
        </div>

      </div>

    </div>
  );
}
