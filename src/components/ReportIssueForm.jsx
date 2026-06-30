import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Upload, 
  Check, 
  ChevronRight, 
  ChevronLeft,
  AlertCircle
} from 'lucide-react';
import { api } from '../backend/api';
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

export default function ReportIssueForm({ onIssueCreated, setCurrentView, currentUser, showToast }) {

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [locationName, setLocationName] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [lat, setLat] = useState(22.7244);
  const [lng, setLng] = useState(75.8577);
  const fileInputRef = useRef(null);

  const reportMap = useRef(null);
  const reportMarker = useRef(null);

  // Initialize and calibrate Leaflet Map for Step 2
  useEffect(() => {
    if (step !== 2) {
      if (reportMap.current) {
        reportMap.current.remove();
        reportMap.current = null;
        reportMarker.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      const container = document.getElementById('report-map');
      if (!container || reportMap.current) return;

      const initialCenter = LOCALITY_COORDS[locationName] || [22.7244, 75.8577];

      reportMap.current = L.map(container, {
        center: initialCenter,
        zoom: locationName ? 14 : 12,
        zoomControl: false,
        attributionControl: false
      });

      L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
        maxZoom: 20
      }).addTo(reportMap.current);

      reportMarker.current = L.marker(initialCenter, {
        icon: L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })
      }).addTo(reportMap.current);

      reportMap.current.on('click', (e) => {
        const { lat, lng } = e.latlng;
        setLat(lat);
        setLng(lng);
        if (reportMarker.current) {
          reportMarker.current.setLatLng([lat, lng]);
        }
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (reportMap.current) {
        reportMap.current.remove();
        reportMap.current = null;
        reportMarker.current = null;
      }
    };
  }, [step]);

  const handleLocalityChange = (val) => {
    setLocationName(val);
    if (val && LOCALITY_COORDS[val]) {
      const coords = LOCALITY_COORDS[val];
      setLat(coords[0]);
      setLng(coords[1]);
      if (reportMap.current) {
        reportMap.current.setView(coords, 14);
        if (reportMarker.current) {
          reportMarker.current.setLatLng(coords);
        }
      }
    }
  };

  
  // AI Suggestions State
  const [aiRunning, setAiRunning] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Auto AI Suggestion based on description
  useEffect(() => {
    if (description.length > 15) {
      setAiRunning(true);
      const timer = setTimeout(() => {
        setAiRunning(false);
        const desc = description.toLowerCase();
        let suggestedCat = 'Other';
        let predictedSeverity = 'Medium';
        let severityReason = 'Standard priority community report.';

        if (desc.includes('pothole') || desc.includes('road') || desc.includes('crack') || desc.includes('tar')) {
          suggestedCat = 'Road Damage';
          predictedSeverity = 'High';
          severityReason = 'Large size on major commuter road, posing immediate vehicle hazard.';
        } else if (desc.includes('light') || desc.includes('dark') || desc.includes('lamp') || desc.includes('bulb')) {
          suggestedCat = 'Street Light';
          predictedSeverity = 'Medium';
          severityReason = 'Impacts night visibility and local security near park zones.';
        } else if (desc.includes('water') || desc.includes('pipe') || desc.includes('leak') || desc.includes('drain')) {
          suggestedCat = 'Water Leakage';
          predictedSeverity = 'Medium';
          severityReason = 'Fresh water pipeline leak; causes resource waste but no road collapse threat.';
        } else if (desc.includes('garbage') || desc.includes('trash') || desc.includes('waste') || desc.includes('smell')) {
          suggestedCat = 'Garbage';
          predictedSeverity = 'Low';
          severityReason = 'Stagnant trash pile causing sanitary complaints but low physical hazard.';
        }

        setAiResult({
          category: suggestedCat,
          severity: predictedSeverity,
          reason: severityReason
        });

        setCategory(suggestedCat);
        setSeverity(predictedSeverity);
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setAiResult(null);
    }
  }, [description]);

  const steps = [
    { num: 1, label: 'Issue Details' },
    { num: 2, label: 'Location' },
    { num: 3, label: 'Add Media' },
    { num: 4, label: 'Review & Submit' }
  ];

  const mockImages = [
    { id: 'img1', url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=300', label: 'Pothole' },
    { id: 'img2', url: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=300', label: 'Broken Light' },
    { id: 'img3', url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300', label: 'Pipe Leak' },
    { id: 'img4', url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=300', label: 'Garbage' }
  ];

  const handleNext = () => {
    if (step === 1 && (!title || !description || !category)) {
      alert('Please fill in Title, Description and Category.');
      return;
    }
    if (step === 2 && !locationName) {
      alert('Please select or write a location.');
      return;
    }
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const resetForm = () => {
    setStep(1);
    setTitle('');
    setDescription('');
    setCategory('');
    setSeverity('Medium');
    setLocationName('');
    setSelectedImage(null);
    setImagePreview(null);
    setAiResult(null);
    setLat(22.7244);
    setLng(75.8577);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);

    let x = 50;
    let y = 50;
    if (locationName.includes('Vijay Nagar')) { x = 42; y = 20; }
    else if (locationName.includes('Palasia')) { x = 75; y = 25; }
    else if (locationName.includes('Scheme 140')) { x = 60; y = 65; }
    else if (locationName.includes('Annapurna')) { x = 30; y = 70; }
    else if (locationName.includes('Manik Bagh')) { x = 20; y = 55; }
    else if (locationName.includes('Regal Square')) { x = 60; y = 48; }

    const newIssue = {
      title,
      description,
      category,
      severity,
      locationName,
      x,
      y,
      lat,
      lng
    };

    try {
      const created = await api.createIssue(newIssue);

      // Show success toast in viewport
      if (showToast) {
        showToast(
          `✅ Request submitted successfully! Ticket: ${created.id}. A confirmation email has been sent.`,
          'success',
          6000
        );
      }

      onIssueCreated(created.id);
      resetForm();
    } catch (err) {
      if (showToast) {
        showToast('Failed to submit issue. Please try again.', 'error');
      } else {
        alert('Failed to submit issue. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col justify-between h-[520px]">
      
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-5 min-h-0">
        
        {/* Left Stepper */}
        <div className="md:col-span-3 border-r border-slate-100 pr-4 flex flex-row md:flex-col gap-3 md:gap-6 overflow-x-auto md:overflow-x-visible pb-3 md:pb-0 h-full">
          <div className="hidden md:block mb-1.5 text-left">
            <h4 className="text-xs font-black uppercase text-slate-500">Steps</h4>
          </div>
          {steps.map((s) => (
            <div key={s.num} className="flex items-center gap-2.5 shrink-0">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border transition-all ${
                step === s.num 
                  ? 'bg-blue-600 border-blue-600 text-white shadow shadow-blue-500/20' 
                  : step > s.num 
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}>
                {step > s.num ? <Check size={14} strokeWidth={3} /> : s.num}
              </span>
              <span className={`text-base font-bold hidden sm:inline md:block truncate ${
                step === s.num ? 'text-slate-950 font-extrabold' : 'text-slate-500'
              }`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Right Active Form Content */}
        <div className="md:col-span-9 flex flex-col justify-between h-full min-h-0 overflow-y-auto pl-1">
          <div className="flex-1 min-h-0">
            {step === 1 && (
              <div className="space-y-4 animate-fade-in pr-1 text-left">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Issue Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Broken water pipe leaking on road" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Detailed Description</label>
                  <textarea 
                    rows={3}
                    placeholder="Type details (at least 15 chars) to activate AI suggestion assists..." 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
                  />
                </div>

                {aiRunning && (
                  <div className="flex items-center gap-1.5 p-2 bg-blue-50/50 rounded-xl text-xs text-blue-600 font-semibold animate-pulse border border-blue-100">
                    <Sparkles size={13} />
                    <span>AI analyzing description...</span>
                  </div>
                )}

                {aiResult && (
                  <div className="p-3 bg-emerald-50/30 border border-emerald-100 rounded-xl animate-fade-in space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-600 font-black text-xs">
                      <Sparkles size={13} />
                      <span>AI SUGGESTED DETAILS</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-left">
                      <div className="bg-white border border-slate-100 p-2 rounded-lg">
                        <span className="block text-[10px] uppercase font-black tracking-wider text-slate-500">Suggested Category</span>
                        <span className="text-xs font-bold text-slate-900">{aiResult.category}</span>
                      </div>
                      <div className="bg-white border border-slate-100 p-2 rounded-lg">
                        <span className="block text-[10px] uppercase font-black tracking-wider text-slate-500">Predicted Severity</span>
                        <span className={`text-xs font-black uppercase ${
                          aiResult.severity === 'High' ? 'text-red-600' : aiResult.severity === 'Medium' ? 'text-amber-600' : 'text-blue-600'
                        }`}>{aiResult.severity}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Category</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
                    >
                      <option value="">Select Category</option>
                      <option value="Road Damage">Road Damage</option>
                      <option value="Street Light">Street Light</option>
                      <option value="Water Leakage">Water Leakage</option>
                      <option value="Garbage">Garbage</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">Severity</label>
                    <select 
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3 animate-fade-in pr-1 text-left flex flex-col h-full">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 mb-1">Locality</label>
                  <select 
                    value={locationName}
                    onChange={(e) => handleLocalityChange(e.target.value)}
                    className="w-full px-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
                  >
                    <option value="">Select Locality...</option>
                    <option value="Vijay Nagar, Indore">Vijay Nagar, Indore</option>
                    <option value="Palasia, Indore">Palasia, Indore</option>
                    <option value="Scheme 140, Indore">Scheme 140, Indore</option>
                    <option value="Annapurna Road, Indore">Annapurna Road, Indore</option>
                    <option value="Manik Bagh, Indore">Manik Bagh, Indore</option>
                    <option value="Regal Square, Indore">Regal Square, Indore</option>
                  </select>
                </div>

                <div className="relative border border-slate-200 rounded-xl overflow-hidden flex-1 min-h-[160px] h-[180px] z-0">
                  <div id="report-map" className="w-full h-full" style={{ height: '180px' }}></div>
                  <div className="absolute bottom-2 left-2 z-[400] bg-slate-900/80 backdrop-blur-sm text-[9px] font-bold text-white px-2 py-0.5 rounded-lg">
                    Click map to refine pin location
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 font-bold bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center gap-1.5 shrink-0">
                  <MapPin size={12} className="text-blue-500" />
                  <span>Pin: {lat.toFixed(4)}, {lng.toFixed(4)} {locationName ? `(${locationName.split(',')[0]})` : ''}</span>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 animate-fade-in pr-1 text-left">

                {/* Real File Upload Zone */}
                <div
                  className={`border-2 border-dashed rounded-2xl p-5 text-center transition-colors cursor-pointer relative ${
                    imagePreview
                      ? 'border-blue-300 bg-blue-50/30'
                      : 'border-slate-200 hover:bg-slate-50 hover:border-blue-300'
                  }`}
                  onClick={() => !imagePreview && fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files[0];
                    if (file && file.type.startsWith('image/')) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        setImagePreview(ev.target.result);
                        setSelectedImage(ev.target.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setImagePreview(ev.target.result);
                          setSelectedImage(ev.target.result);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />

                  {imagePreview ? (
                    /* Image Preview */
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Uploaded preview"
                        className="w-full max-h-36 object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImagePreview(null);
                          setSelectedImage(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow transition-colors"
                      >
                        Remove
                      </button>
                      <p className="text-xs font-bold text-green-600 mt-2 flex items-center justify-center gap-1">
                        <Check size={12} strokeWidth={3} />
                        Image uploaded successfully
                      </p>
                    </div>
                  ) : (
                    /* Upload Prompt */
                    <>
                      <Upload size={26} className="text-slate-400 mx-auto mb-2" />
                      <p className="text-sm font-bold text-slate-700">Click to upload a photo</p>
                      <p className="text-xs text-slate-500 mt-0.5 font-semibold">
                        or drag & drop · JPG, PNG, WEBP supported
                      </p>
                    </>
                  )}
                </div>

                {/* Divider with fallback */}
                {!imagePreview && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-px bg-slate-100"></div>
                      <span className="text-xs text-slate-400 font-semibold">or pick a mock image</span>
                      <div className="flex-1 h-px bg-slate-100"></div>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {mockImages.map(img => (
                        <div
                          key={img.id}
                          onClick={() => {
                            setSelectedImage(img.url);
                            setImagePreview(img.url);
                          }}
                          className={`relative rounded-xl overflow-hidden aspect-video border cursor-pointer transition-all hover:opacity-90 ${
                            selectedImage === img.url ? 'ring-2 ring-blue-500 border-transparent' : 'border-slate-200'
                          }`}
                        >
                          <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                          {selectedImage === img.url && (
                            <div className="absolute top-1 right-1 bg-blue-600 text-white rounded-full p-0.5">
                              <Check size={8} strokeWidth={4} />
                            </div>
                          )}
                          <span className="absolute bottom-0 left-0 right-0 text-[9px] font-bold text-white bg-black/40 text-center py-0.5">
                            {img.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <p className="text-xs text-slate-400 font-semibold text-center">
                  Photo evidence helps authorities prioritize and resolve issues faster.
                </p>
              </div>
            )}


            {step === 4 && (
              <div className="space-y-3 animate-fade-in pr-1 text-left">
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2 text-sm">
                  <div className="flex justify-between items-start border-b border-slate-200 pb-2">
                    <div>
                      <span className="block text-[10px] font-black text-slate-500 uppercase">Title</span>
                      <strong className="text-slate-955 leading-tight font-bold text-base">{title}</strong>
                    </div>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-black uppercase">{severity}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="block text-[10px] font-black text-slate-500">Category</span>
                      <span className="font-bold text-slate-800 text-sm">{category}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black text-slate-500">Locality</span>
                      <span className="font-bold text-slate-800 text-sm">{locationName}</span>
                    </div>
                  </div>
                  {imagePreview && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="block text-[10px] font-black text-slate-500 mb-1.5">Attached Photo</span>
                      <img
                        src={imagePreview}
                        alt="Attached issue photo"
                        className="w-full max-h-24 object-cover rounded-lg border border-slate-200"
                      />
                    </div>
                  )}
                </div>
                <div className="p-3 bg-blue-50/20 border border-blue-100 rounded-xl text-center text-xs font-bold text-blue-600 leading-normal">
                  Earning +20 XP on report submit, +50 XP on municipal resolution.
                </div>
              </div>
            )}

          </div>

          {/* Navigation Buttons */}
          <div className="pt-3 border-t border-slate-100 flex justify-between items-center shrink-0">
            <button
              onClick={step === 1 ? () => setCurrentView('dashboard') : handleBack}
              className="flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all"
            >
              <ChevronLeft size={12} />
              {step === 1 ? 'Reset' : 'Back'}
            </button>
            
            <button
              onClick={step === 4 ? handleSubmit : handleNext}
              disabled={submitting}
              className={`flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md transition-all ${
                submitting
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {step === 4 ? (submitting ? 'Submitting...' : 'Submit Issue') : 'Continue'}
              {step !== 4 && !submitting && <ChevronRight size={12} />}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
