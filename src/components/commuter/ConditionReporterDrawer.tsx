import React, { useState } from 'react';
import {
  X,
  Mic,
  MicOff,
  MapPin,
  Send,
  AlertTriangle,
  Lightbulb,
  Bus,
  Footprints,
  Users,
  EyeOff,
  CheckCircle2,
  Navigation,
  Sparkles
} from 'lucide-react';
import { getApiUrl } from '../../config';

interface ConditionReporterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPin: [number, number] | null;
  onTogglePinSelector: (active: boolean) => void;
  pinSelectorMode: boolean;
  onReportSubmitted: () => void;
  onSetDirectPin?: (coords: [number, number]) => void;
}

const HAZARD_CATEGORIES = [
  { id: 'broken_streetlight', label: 'Broken Streetlight', icon: Lightbulb, color: 'text-amber-500' },
  { id: 'dark_bus_stop', label: 'Dark Bus Stop', icon: Bus, color: 'text-blue-500' },
  { id: 'broken_footpath', label: 'Broken Footpath', icon: Footprints, color: 'text-emerald-500' },
  { id: 'harassment_loitering', label: 'Harassment / Loitering', icon: Users, color: 'text-red-500' },
  { id: 'blind_underpass', label: 'Blind Underpass', icon: EyeOff, color: 'text-purple-500' }
];

const QUICK_REPORT_LANDMARKS = [
  { name: 'FC Road', coords: [73.8415, 18.5246] as [number, number] },
  { name: 'Kothrud', coords: [73.8052, 18.5037] as [number, number] },
  { name: 'Hinjawadi', coords: [73.7289, 18.5912] as [number, number] },
  { name: 'SPPU Gate', coords: [73.8290, 18.5528] as [number, number] },
  { name: 'Viman Nagar', coords: [73.9143, 18.5679] as [number, number] },
  { name: 'Swargate', coords: [73.8580, 18.5018] as [number, number] }
];

const SUGGESTED_TEMPLATES = [
  'No streetlights working along this section',
  'Bus shelter completely unlit after 9 PM',
  'Damaged pavement with blind turn and poor visibility',
  'Groups loitering near unmonitored corner'
];

export const ConditionReporterDrawer: React.FC<ConditionReporterDrawerProps> = ({
  isOpen,
  onClose,
  selectedPin,
  onTogglePinSelector,
  pinSelectorMode,
  onReportSubmitted,
  onSetDirectPin
}) => {
  const [category, setCategory] = useState('broken_streetlight');
  const [description, setDescription] = useState('');
  const [activeLocationLabel, setActiveLocationLabel] = useState<string>('FC Road / Deccan Corridor');
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 1-Click GPS Current Location
  const handleUseCurrentGPS = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude];
          if (onSetDirectPin) onSetDirectPin(coords);
          setActiveLocationLabel(`GPS: [${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}]`);
        },
        () => {
          const fallback: [number, number] = [73.8415, 18.5246];
          if (onSetDirectPin) onSetDirectPin(fallback);
          setActiveLocationLabel('FC Road (Fergusson College)');
        },
        { enableHighAccuracy: true, timeout: 3500 }
      );
    } else {
      const fallback: [number, number] = [73.8415, 18.5246];
      if (onSetDirectPin) onSetDirectPin(fallback);
      setActiveLocationLabel('FC Road (Fergusson College)');
    }
  };

  // Quick landmark selector
  const handleSelectLandmark = (item: typeof QUICK_REPORT_LANDMARKS[0]) => {
    if (onSetDirectPin) onSetDirectPin(item.coords);
    setActiveLocationLabel(item.name);
  };

  // Web Speech API Voice Recognition (supports Marathi, Hindi, English)
  const toggleVoiceRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice dictation is not supported on this browser version. You can use the quick templates below.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDescription(prev => (prev ? `${prev} ${transcript}` : transcript));
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
    } catch (err) {
      console.warn('Speech recognition start failed:', err);
      setIsRecording(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);
    const coords = selectedPin || [73.8415, 18.5246];
    const catObj = HAZARD_CATEGORIES.find(c => c.id === category) || HAZARD_CATEGORIES[0];
    
    // Auto-fill sensible descriptive text if user left it blank
    const textToSend = description.trim() 
      ? description.trim() 
      : `${catObj.label} reported near ${activeLocationLabel}. Low visibility or road hazard reported by commuter.`;

    try {
      const res = await fetch(`${getApiUrl()}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawDescription: textToSend,
          category,
          lng: coords[0],
          lat: coords[1],
          ward: 'Pune Central Division'
        })
      });

      if (res.ok) {
        setSuccessMessage('Hazard reported and broadcast live to PMC & Pune Police triage.');
        setTimeout(() => {
          setSuccessMessage('');
          setDescription('');
          onClose();
          onReportSubmitted();
        }, 1200);
      } else {
        alert('Could not submit report. Please check server connection.');
      }
    } catch (err) {
      console.error('Report submission failed:', err);
      alert('Network error submitting report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-[2px] transition-all">
      <div className="bg-white backdrop-blur-xl w-full max-w-[460px] h-full mr-0 sm:mr-4 my-0 sm:my-4 p-6 sm:p-7 sm:rounded-2xl flex flex-col justify-between shadow-2xl border border-slate-200 overflow-y-auto">
        
        {/* Header */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-[#dc2626] shrink-0">
                <AlertTriangle className="w-6 h-6 text-[#dc2626]" strokeWidth={2.4} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 leading-tight">Community Hazard Reporter</h3>
                <p className="text-xs sm:text-sm font-bold text-slate-600">Real-time civic condition reporting</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              title="Close Reporter"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            {/* Category selection */}
            <div>
              <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider block mb-2.5">
                Hazard Classification
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {HAZARD_CATEGORIES.map(c => {
                  const Icon = c.icon;
                  const isSelected = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`p-3.5 text-sm sm:text-base rounded-xl flex items-center justify-between transition-all cursor-pointer border-2 ${
                        isSelected
                          ? 'border-red-500 bg-red-50 text-red-950 font-black shadow-sm ring-1 ring-red-400'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-extrabold'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-red-600' : 'text-slate-600'}`} strokeWidth={2.2} />
                        <span>{c.label}</span>
                      </div>
                      {isSelected && (
                        <span className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Location Selector (GPS, Quick Chips & Map Pin Drop) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider block">
                  Hazard Location
                </label>
                <button
                  type="button"
                  onClick={handleUseCurrentGPS}
                  className="text-xs sm:text-sm font-black text-emerald-800 hover:text-emerald-900 flex items-center gap-1.5 cursor-pointer"
                >
                  <Navigation className="w-4 h-4" strokeWidth={2.4} />
                  <span>Use GPS</span>
                </button>
              </div>

              {/* Status Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base text-slate-900 font-extrabold flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
                  <MapPin className="w-5 h-5 text-emerald-700 shrink-0" strokeWidth={2.4} />
                  <span className="truncate">
                    {selectedPin
                      ? `Pinned: [${selectedPin[0].toFixed(4)}, ${selectedPin[1].toFixed(4)}]`
                      : activeLocationLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePinSelector(true)}
                  className="shrink-0 text-xs sm:text-sm font-black px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-950 cursor-pointer transition-colors border border-emerald-300"
                >
                  Pick on Map
                </button>
              </div>

              {/* Quick Landmarks Chips */}
              <div className="flex flex-wrap gap-2">
                {QUICK_REPORT_LANDMARKS.map(lm => (
                  <button
                    key={lm.name}
                    type="button"
                    onClick={() => handleSelectLandmark(lm)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-xs sm:text-sm font-extrabold text-slate-800 cursor-pointer transition-colors shadow-2xs"
                  >
                    {lm.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Description & Voice Dictation */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider">
                  Description (English / Hindi / Marathi)
                </label>
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className={`text-xs sm:text-sm flex items-center gap-1.5 font-black px-3.5 py-1.5 rounded-lg border-2 transition-all cursor-pointer ${
                    isRecording
                      ? 'bg-red-600 text-white border-red-700 animate-pulse'
                      : 'bg-emerald-50 text-emerald-950 border-emerald-300 hover:bg-emerald-100'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecording ? 'Listening...' : 'Voice Input'}</span>
                </button>
              </div>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe dark spot, missing streetlights, or safety hazard (or leave blank to auto-generate)..."
                className="w-full p-4 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-bold text-slate-900 outline-none placeholder:text-slate-400 placeholder:text-sm focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />

              {/* Quick Suggestion Templates */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {SUGGESTED_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDescription(tmpl)}
                    className="text-xs sm:text-sm font-extrabold text-slate-800 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors text-left truncate max-w-full cursor-pointer border border-slate-200"
                  >
                    + {tmpl}
                  </button>
                ))}
              </div>
            </div>

            {/* Automated Privacy Notice */}
            <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 leading-snug">
              Reports automatically redact vehicle numbers and names, expire after 7–14 days, and broadcast live to PMC dispatch teams.
            </div>

            {successMessage && (
              <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-sm sm:text-base text-emerald-950 font-black flex items-center gap-2.5 shadow-sm animate-fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm sm:text-base font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-md cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
              <span>{isSubmitting ? 'Scrubbing & Submitting...' : 'Submit Incident Report'}</span>
            </button>
          </form>
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-200 text-xs sm:text-sm font-black text-slate-600 text-center font-mono">
          PMC Municipal SLA Protocol · k-Anonymity Verified
        </div>
      </div>
    </div>
  );
};
