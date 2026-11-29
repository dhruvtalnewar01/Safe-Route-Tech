import React, { useState, useEffect, useRef } from 'react';
import {
  Navigation,
  MapPin,
  Clock,
  Shield,
  Sun,
  Moon,
  Store,
  AlertTriangle,
  HelpCircle,
  Footprints,
  Compass,
  ArrowRight,
  Crosshair,
  ExternalLink,
  ChevronLeft,
  Bot,
  Sparkles,
  Send,
  Volume2,
  ChevronDown,
  ChevronUp,
  Camera,
  ShieldAlert
} from 'lucide-react';
import { RouteOption, PunePlace, punePlaces } from '@saferoute/data';
import { getApiUrl } from '../config';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  suggestedActions?: string[];
  safetyTip?: string;
  nearestChowky?: string;
  timestamp: string;
}

interface RouteSearchPanelProps {
  onSearchRoutes: (params: {
    origin: [number, number];
    destination: [number, number];
    originName: string;
    destName: string;
    timeContext: 'live' | 'late_night';
    preferences: {
      wellLit: boolean;
      activeShops: boolean;
      transitAccess: boolean;
      wheelchairFootpaths: boolean;
    };
  }) => void;
  routes: RouteOption[];
  selectedRouteId: string | null;
  onSelectRoute: (id: string) => void;
  safetyAdvisory: string;
  isLoadingRoutes: boolean;
  timeContext: 'live' | 'late_night';
  setTimeContext: (t: 'live' | 'late_night') => void;
  onOpenReporter: () => void;
  onOpenStealth: () => void;
  onOpenVault: () => void;
  onOpenPhotoAudit?: () => void;
  onOpenFeltOff?: () => void;
  onBackToHero?: () => void;
  initialQuery?: string;
}

// 8 Quick Pune Places Chips
const QUICK_PUNE_PLACES = [
  { name: 'FC Road', fullName: 'FC Road (Fergusson College)', coords: [73.8415, 18.5246] as [number, number] },
  { name: 'Kothrud', fullName: 'Kothrud PMPML Bus Depot', coords: [73.8052, 18.5037] as [number, number] },
  { name: 'Hinjawadi Ph 2', fullName: 'Hinjawadi Phase 2 (Wipro Circle)', coords: [73.7179, 18.5969] as [number, number] },
  { name: 'SPPU Gate', fullName: 'SPPU Main Gate (Pune University)', coords: [73.8298, 18.5529] as [number, number] },
  { name: 'Viman Nagar', fullName: 'Phoenix Marketcity Viman Nagar', coords: [73.9168, 18.5621] as [number, number] },
  { name: 'Koregaon Park', fullName: 'Koregaon Park Lane 7', coords: [73.8998, 18.5412] as [number, number] },
  { name: 'Baner', fullName: 'Baner High Street', coords: [73.7885, 18.5592] as [number, number] },
  { name: 'Swargate', fullName: 'Swargate ST Bus Station', coords: [73.8587, 18.5018] as [number, number] }
];

// Helper to build Exact Safe-Route Google Maps URL with 5 sampled intermediate waypoints
function buildExactGoogleMapsUrl(
  origin: [number, number],
  destination: [number, number],
  coords: [number, number][],
  travelMode: string = 'walking'
): string {
  const originStr = `${origin[1].toFixed(6)},${origin[0].toFixed(6)}`;
  const destStr = `${destination[1].toFixed(6)},${destination[0].toFixed(6)}`;

  let waypointsParam = '';
  if (coords && coords.length >= 8) {
    const startIdx = Math.floor(coords.length * 0.1);
    const endIdx = Math.floor(coords.length * 0.9);
    const span = endIdx - startIdx;
    const step = Math.max(1, Math.floor(span / 6));

    const sampledPoints = [
      coords[startIdx + step],
      coords[startIdx + step * 2],
      coords[startIdx + step * 3],
      coords[startIdx + step * 4],
      coords[startIdx + step * 5]
    ].filter(Boolean);

    if (sampledPoints.length > 0) {
      waypointsParam =
        '&waypoints=' +
        sampledPoints
          .map(([lng, lat]) => `${lat.toFixed(6)},${lng.toFixed(6)}`)
          .join('|');
    }
  }

  return `https://www.google.com/maps/dir/?api=1&origin=${originStr}&destination=${destStr}${waypointsParam}&travelmode=${travelMode}`;
}

export const RouteSearchPanel: React.FC<RouteSearchPanelProps> = ({
  onSearchRoutes,
  routes,
  selectedRouteId,
  onSelectRoute,
  safetyAdvisory,
  isLoadingRoutes,
  timeContext,
  setTimeContext,
  onOpenReporter,
  onOpenStealth,
  onOpenVault,
  onOpenPhotoAudit,
  onOpenFeltOff,
  onBackToHero,
  initialQuery
}) => {
  const [expandedAuditRouteId, setExpandedAuditRouteId] = useState<string | null>(null);

  // Open search architecture: Start empty by default or with initial query
  const [originQuery, setOriginQuery] = useState('');
  const [originCoords, setOriginCoords] = useState<[number, number] | null>(null);
  const [originResults, setOriginResults] = useState<PunePlace[]>([]);
  const [isOriginFocused, setIsOriginFocused] = useState(false);

  const [destQuery, setDestQuery] = useState('');
  const [destCoords, setDestCoords] = useState<[number, number] | null>(null);
  const [destResults, setDestResults] = useState<PunePlace[]>([]);
  const [isDestFocused, setIsDestFocused] = useState(false);

  const [wellLit, setWellLit] = useState(true);
  const [activeShops, setActiveShops] = useState(true);
  const [transitAccess, setTransitAccess] = useState(true);
  const [wheelchairFootpaths, setWheelchairFootpaths] = useState(false);

  // AI Safety Companion Converse State
  const [isAiOpen, setIsAiOpen] = useState(true);
  const [aiQuery, setAiQuery] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'Hello! I am your SafeRoute AI safety companion. Ask me any query about street lighting, Damini squads, safe late-night corridors, or help chowkies in Pune.',
      suggestedActions: [
        'Is FC Road safe to walk at 11 PM?',
        'Nearest Damini Squad near Kothrud?',
        'Which corridor has open shops right now?'
      ],
      safetyTip: 'Stay along verified illuminated arterials and keep emergency contacts handy.',
      nearestChowky: 'Deccan Gymkhana Police Chowky',
      timestamp: 'Just now'
    }
  ]);

  const handleSendAiQuery = async (customQuery?: string) => {
    const q = (customQuery || aiQuery).trim();
    if (!q || isAiLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customQuery) setAiQuery('');
    setIsAiLoading(true);

    try {
      const res = await fetch(`${getApiUrl()}/api/ai/converse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          originName: originQuery || 'FC Road',
          destName: destQuery || 'Kothrud',
          timeContext,
          history: chatMessages.slice(-6).map(m => ({
            role: m.sender,
            content: m.text
          }))
        })
      });

      if (res.ok) {
        const data = await res.json();
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: data.reply,
          suggestedActions: data.suggestedActions,
          safetyTip: data.safetyTip,
          nearestChowky: data.nearestChowky,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, botMsg]);
      } else {
        throw new Error('API failed');
      }
    } catch {
      const fallbackMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: 'SafeRoute recommends taking illuminated main arterials like FC Road or Karve Road. Damini squads are actively patrolling nearby.',
        suggestedActions: ['Calculate Safe Corridors', 'View Damini Patrols', 'Activate Stealth (Shift+B)'],
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSpeakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll AI chat messages container when new messages arrive
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isAiLoading]);

  // If initialQuery provided from Hero, parse or populate and trigger calculation
  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      const q = initialQuery.trim();
      let oC: [number, number] = [73.8415, 18.5246];
      let dC: [number, number] = [73.8052, 18.5037];
      let oN = 'FC Road (Fergusson College)';
      let dN = 'Kothrud PMPML Bus Depot';

      if (q.toLowerCase().includes(' to ')) {
        const [fromPart, toPart] = q.split(/\s+to\s+/i);
        const matchFrom = punePlaces.find(p => p.name.toLowerCase().includes(fromPart.toLowerCase().trim()));
        const matchTo = punePlaces.find(p => p.name.toLowerCase().includes(toPart.toLowerCase().trim()));

        oN = matchFrom ? matchFrom.name : fromPart.trim();
        oC = matchFrom ? [matchFrom.lng, matchFrom.lat] : [73.8415, 18.5246];
        dN = matchTo ? matchTo.name : toPart.trim();
        dC = matchTo ? [matchTo.lng, matchTo.lat] : [73.8052, 18.5037];
      } else {
        const match = punePlaces.find(p => p.name.toLowerCase().includes(q.toLowerCase().trim()));
        dN = match ? match.name : q.trim();
        dC = match ? [match.lng, match.lat] : [73.8052, 18.5037];
      }

      setOriginQuery(oN);
      setOriginCoords(oC);
      setDestQuery(dN);
      setDestCoords(dC);

      onSearchRoutes({
        origin: oC,
        destination: dC,
        originName: oN,
        destName: dN,
        timeContext,
        preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
      });
    }
  }, [initialQuery]);

  // Autocomplete fetch for Origin
  useEffect(() => {
    if (!originQuery || originQuery.length < 2) {
      setOriginResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/places?q=${encodeURIComponent(originQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setOriginResults(data);
        }
      } catch {
        const local = punePlaces.filter(p => p.name.toLowerCase().includes(originQuery.toLowerCase())).slice(0, 10);
        setOriginResults(local);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [originQuery]);

  // Autocomplete fetch for Destination
  useEffect(() => {
    if (!destQuery || destQuery.length < 2) {
      setDestResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/places?q=${encodeURIComponent(destQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setDestResults(data);
        }
      } catch {
        const local = punePlaces.filter(p => p.name.toLowerCase().includes(destQuery.toLowerCase())).slice(0, 10);
        setDestResults(local);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [destQuery]);

  // Handle selecting a destination place from dropdown (triggers immediate search & map update)
  const handleSelectDestination = (p: PunePlace) => {
    const oC = originCoords || [73.8415, 18.5246];
    const oN = originQuery || 'FC Road (Fergusson College)';
    const dC: [number, number] = [p.lng, p.lat];
    const dN = p.name;

    if (!originCoords) {
      setOriginCoords(oC);
      setOriginQuery(oN);
    }
    setDestQuery(dN);
    setDestCoords(dC);
    setIsDestFocused(false);

    onSearchRoutes({
      origin: oC,
      destination: dC,
      originName: oN,
      destName: dN,
      timeContext,
      preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
    });
  };

  // Handle selecting an origin place from dropdown
  const handleSelectOrigin = (p: PunePlace) => {
    const oC: [number, number] = [p.lng, p.lat];
    const oN = p.name;
    setOriginQuery(oN);
    setOriginCoords(oC);
    setIsOriginFocused(false);

    if (destCoords) {
      onSearchRoutes({
        origin: oC,
        destination: destCoords,
        originName: oN,
        destName: destQuery,
        timeContext,
        preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
      });
    }
  };

  // Quick Chips Click Handler (triggers immediate search & map update)
  const handleQuickChip = (chip: typeof QUICK_PUNE_PLACES[0]) => {
    if (!originCoords) {
      setOriginQuery(chip.fullName);
      setOriginCoords(chip.coords);
    } else {
      setDestQuery(chip.fullName);
      setDestCoords(chip.coords);

      onSearchRoutes({
        origin: originCoords,
        destination: chip.coords,
        originName: originQuery,
        destName: chip.fullName,
        timeContext,
        preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
      });
    }
  };

  // 1-Click GPS "Use Current Location"
  const handleUseCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lng = pos.coords.longitude;
          const lat = pos.coords.latitude;
          setOriginCoords([lng, lat]);
          setOriginQuery('Current GPS Location');
          if (destCoords) {
            onSearchRoutes({
              origin: [lng, lat],
              destination: destCoords,
              originName: 'Current GPS Location',
              destName: destQuery,
              timeContext,
              preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
            });
          }
        },
        () => {
          setOriginCoords([73.8415, 18.5246]);
          setOriginQuery('Current Location (FC Road)');
          if (destCoords) {
            onSearchRoutes({
              origin: [73.8415, 18.5246],
              destination: destCoords,
              originName: 'Current Location (FC Road)',
              destName: destQuery,
              timeContext,
              preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
            });
          }
        },
        { timeout: 4000 }
      );
    } else {
      setOriginCoords([73.8415, 18.5246]);
      setOriginQuery('Current Location (FC Road)');
    }
  };

  const handleCalculateRoutes = () => {
    const oCoords = originCoords || [73.8415, 18.5246];
    const dCoords = destCoords || [73.8052, 18.5037];
    const oName = originQuery || 'FC Road (Fergusson College)';
    const dName = destQuery || 'Kothrud PMPML Bus Depot';

    if (!originCoords) {
      setOriginCoords(oCoords);
      setOriginQuery(oName);
    }
    if (!destCoords) {
      setDestCoords(dCoords);
      setDestQuery(dName);
    }

    onSearchRoutes({
      origin: oCoords,
      destination: dCoords,
      originName: oName,
      destName: dName,
      timeContext,
      preferences: { wellLit, activeShops, transitAccess, wheelchairFootpaths }
    });
  };

  return (
    <aside className="absolute top-4 left-4 bottom-4 w-[470px] max-w-[calc(100vw-32px)] z-30 flex flex-col pointer-events-none">
      <div className="liquid-glass-shell p-6 rounded-[24px] flex flex-col gap-5 max-h-[calc(100vh-32px)] overflow-y-auto pb-8 pointer-events-auto shadow-2xl">
        
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-2.5">
            {onBackToHero && (
              <button
                type="button"
                onClick={onBackToHero}
                title="Return to SafeRoute Pune Overview"
                className="p-2 rounded-xl bg-white/90 hover:bg-white border border-black/15 text-gray-800 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-xs shrink-0"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={2.4} />
              </button>
            )}
            <div className="w-10 h-10 rounded-xl bg-[#065f46] flex items-center justify-center shadow-md shrink-0">
              <Shield className="w-5 h-5 text-white" strokeWidth={2.4} />
            </div>
            <div>
              <div className="text-lg font-black tracking-tight text-[#0f172a] leading-tight">
                SafeRoute Pune
              </div>
              <div className="text-xs font-bold text-slate-500">Safe Pedestrian Corridors</div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold text-[11px] shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            LIVE
          </span>
        </div>

        {/* Quick Safety Action Strip (3 Equal-Width Non-Overlapping Buttons) */}
        <div className="grid grid-cols-3 gap-2">
          {onOpenPhotoAudit && (
            <button
              type="button"
              onClick={onOpenPhotoAudit}
              title="Contribute Street Photo & Run Photometry Audit"
              className="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 border border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 hover:border-emerald-400 cursor-pointer shadow-xs transition-all active:scale-95"
            >
              <Camera className="w-4 h-4 text-emerald-700 shrink-0" strokeWidth={2.4} />
              <span className="truncate">+ Photo Audit</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenStealth}
            title="Stealth Mode (Shift+B)"
            className="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 border border-red-300 bg-red-50 text-[#7f1d1d] hover:bg-red-100 hover:border-red-400 cursor-pointer shadow-xs transition-all active:scale-95"
          >
            <Shield className="w-4 h-4 text-[#dc2626] shrink-0" strokeWidth={2.4} />
            <span className="truncate">Stealth</span>
          </button>
          <button
            type="button"
            onClick={onOpenVault}
            title="Privacy & Evidence Vault"
            className="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 cursor-pointer shadow-xs transition-all active:scale-95"
          >
            <span className="truncate">Vault</span>
          </button>
        </div>

        {/* Quick Pune Places Chips */}
        <div>
          <div className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-700" />
            <span>Quick Pune Places</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_PUNE_PLACES.map((p) => {
              const isActive = originQuery.includes(p.name) || destQuery.includes(p.name);
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleQuickChip(p)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#065f46] text-white shadow-md'
                      : 'bg-white/90 hover:bg-white text-slate-900 border border-black/10 hover:border-[#065f46]/60 shadow-xs'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Origin & Destination Inputs (With Opaque Attached Dropdown & Zero Gap) */}
        <div className="flex flex-col gap-3 relative">
          {/* Origin Input */}
          <div className="relative">
            <div className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl bg-white border-2 border-slate-200 shadow-sm focus-within:border-[#065f46] focus-within:ring-2 focus-within:ring-[#065f46]/30">
              <Navigation className="w-5 h-5 text-[#065f46] shrink-0" strokeWidth={2.4} />
              <input
                type="text"
                value={originQuery}
                onChange={(e) => {
                  setOriginQuery(e.target.value);
                  setOriginCoords(null);
                }}
                onFocus={() => setIsOriginFocused(true)}
                onBlur={() => setTimeout(() => setIsOriginFocused(false), 220)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculateRoutes();
                }}
                placeholder="Origin landmark in Pune (or use GPS)..."
                className="w-full text-base font-bold text-slate-900 bg-transparent outline-none placeholder:text-slate-400 placeholder:font-medium"
              />
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                title="Use Current Location (GPS)"
                className="shrink-0 p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#065f46] border border-emerald-200 transition-colors cursor-pointer"
              >
                <Crosshair className="w-4.5 h-4.5" strokeWidth={2.2} />
              </button>
            </div>

            {/* Seamless Opaque Autocomplete Dropdown */}
            {isOriginFocused && originResults.length > 0 && (
              <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border-2 border-slate-200 shadow-2xl rounded-xl z-50 divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {originResults.map((p) => (
                  <div
                    key={p.id}
                    onMouseDown={() => handleSelectOrigin(p)}
                    className="px-4 py-3.5 hover:bg-emerald-50/90 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Navigation className="w-4.5 h-4.5 text-emerald-700 shrink-0" />
                      <div>
                        <span className="font-extrabold text-base block text-slate-900 leading-snug">{p.name}</span>
                        <span className="text-xs sm:text-sm font-semibold text-slate-600 block">{p.ward || p.category}</span>
                      </div>
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg border border-emerald-300">
                      Select
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Destination Input */}
          <div className="relative">
            <div className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl bg-white border-2 border-slate-200 shadow-sm focus-within:border-[#065f46] focus-within:ring-2 focus-within:ring-[#065f46]/30">
              <MapPin className="w-5 h-5 text-[#dc2626] shrink-0" strokeWidth={2.4} />
              <input
                type="text"
                value={destQuery}
                onChange={(e) => {
                  setDestQuery(e.target.value);
                  setDestCoords(null);
                }}
                onFocus={() => setIsDestFocused(true)}
                onBlur={() => setTimeout(() => setIsDestFocused(false), 220)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalculateRoutes();
                }}
                placeholder="Destination landmark in Pune..."
                className="w-full text-base font-bold text-slate-900 bg-transparent outline-none placeholder:text-slate-400 placeholder:font-medium"
              />
            </div>

            {/* Seamless Opaque Autocomplete Dropdown (Zero Gap & Full Coverage) */}
            {isDestFocused && destResults.length > 0 && (
              <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border-2 border-slate-200 shadow-2xl rounded-xl z-50 divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {destResults.map((p) => (
                  <div
                    key={p.id}
                    onMouseDown={() => handleSelectDestination(p)}
                    className="px-4 py-3.5 hover:bg-emerald-50/90 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4.5 h-4.5 text-red-600 shrink-0" />
                      <div>
                        <span className="font-extrabold text-base block text-slate-900 leading-snug">{p.name}</span>
                        <span className="text-xs sm:text-sm font-semibold text-slate-600 block">{p.ward || p.category}</span>
                      </div>
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg border border-emerald-300">
                      Select
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Time Simulator & Preferences */}
        <div className="flex flex-col gap-3">
          {/* Time of travel toggle */}
          <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setTimeContext('live')}
              className={`flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                timeContext === 'live'
                  ? 'bg-white shadow-sm text-[#065f46] border border-black/5'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sun className="w-4.5 h-4.5 text-amber-500" strokeWidth={2.4} />
              <span>Day / Evening</span>
            </button>
            <button
              onClick={() => setTimeContext('late_night')}
              className={`flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                timeContext === 'late_night'
                  ? 'bg-[#0f172a] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon className="w-4.5 h-4.5 text-indigo-300" strokeWidth={2.4} />
              <span>Late Night 23:30</span>
            </button>
          </div>

          {/* Preference chips */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setWellLit(!wellLit)}
              className={`px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border-2 font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                wellLit
                  ? 'bg-emerald-50 border-emerald-500 text-[#065f46] shadow-xs'
                  : 'bg-white/80 border-slate-200 text-slate-700 hover:text-slate-950'
              }`}
            >
              <Sun className="w-4.5 h-4.5 text-amber-500 shrink-0" strokeWidth={2.2} />
              <span className="truncate">Well-Lit Streets</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveShops(!activeShops)}
              className={`px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border-2 font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                activeShops
                  ? 'bg-emerald-50 border-emerald-500 text-[#065f46] shadow-xs'
                  : 'bg-white/80 border-slate-200 text-slate-700 hover:text-slate-950'
              }`}
            >
              <Store className="w-4.5 h-4.5 text-slate-700 shrink-0" strokeWidth={2.2} />
              <span className="truncate">Active Shops</span>
            </button>
            <button
              type="button"
              onClick={() => setTransitAccess(!transitAccess)}
              className={`px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border-2 font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                transitAccess
                  ? 'bg-emerald-50 border-emerald-500 text-[#065f46] shadow-xs'
                  : 'bg-white/80 border-slate-200 text-slate-700 hover:text-slate-950'
              }`}
            >
              <Compass className="w-4.5 h-4.5 text-blue-600 shrink-0" strokeWidth={2.2} />
              <span className="truncate">Transit Hubs</span>
            </button>
            <button
              type="button"
              onClick={() => setWheelchairFootpaths(!wheelchairFootpaths)}
              className={`px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border-2 font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                wheelchairFootpaths
                  ? 'bg-emerald-50 border-emerald-500 text-[#065f46] shadow-xs'
                  : 'bg-white/80 border-slate-200 text-slate-700 hover:text-slate-950'
              }`}
            >
              <Footprints className="w-4.5 h-4.5 text-emerald-600 shrink-0" strokeWidth={2.2} />
              <span className="truncate">Footpaths</span>
            </button>
          </div>
        </div>

        {/* Action Button: Calculate Safe Corridors */}
        <button
          onClick={handleCalculateRoutes}
          disabled={isLoadingRoutes}
          className="liquid-btn-primary w-full min-h-[54px] py-4 px-5 rounded-2xl text-base font-black flex items-center justify-center gap-2 shadow-xl transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer uppercase tracking-wider"
        >
          {isLoadingRoutes ? (
            <span className="flex items-center gap-2.5 text-base font-bold">
              <span className="w-4 h-4 rounded-full border-2 border-white/60 border-t-white animate-spin"></span>
              Computing Safe Pune Corridors...
            </span>
          ) : (
            <>
              <span>Calculate Safe Corridors</span>
              <ArrowRight className="w-5 h-5" strokeWidth={2.6} />
            </>
          )}
        </button>

        {/* Safety Advisory Narrative */}
        {safetyAdvisory && (
          <div className="p-4 rounded-2xl bg-white border-2 border-[#065f46]/30 shadow-sm text-base leading-relaxed text-slate-900">
            <div className="text-xs sm:text-sm font-black text-[#065f46] uppercase tracking-wider mb-1.5 flex items-center gap-2">
              <Shield className="w-4.5 h-4.5 text-[#065f46]" strokeWidth={2.4} />
              <span>Corridor Safety Advisory</span>
            </div>
            <p className="font-extrabold text-slate-900 leading-normal text-sm sm:text-base">{safetyAdvisory}</p>
          </div>
        )}

        {/* SafeRoute AI Safety Companion (Converse with OpenAI) */}
        <div className="shrink-0 w-full rounded-2xl bg-white border-2 border-emerald-900/25 shadow-sm overflow-hidden transition-all">
          {/* Header */}
          <div
            onClick={() => setIsAiOpen(!isAiOpen)}
            className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 flex items-center justify-between cursor-pointer border-b border-emerald-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center shadow-sm shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-slate-900 leading-tight">SafeRoute AI Companion</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black border border-emerald-300">
                    OpenAI
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-600">Converse about live Pune streets & safety</p>
              </div>
            </div>
            <button
              type="button"
              className="p-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-emerald-100/50 transition-colors"
            >
              {isAiOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>

          {/* Collapsible Chat Body */}
          {isAiOpen && (
            <div className="p-4 flex flex-col gap-3">
              {/* Message List */}
              <div ref={chatContainerRef} className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1 scroll-smooth">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[92%] p-3.5 rounded-2xl text-sm sm:text-base leading-relaxed shadow-sm ${
                        msg.sender === 'user'
                          ? 'bg-slate-900 text-white font-bold rounded-br-sm'
                          : 'bg-emerald-50/90 border border-emerald-200 text-slate-900 rounded-bl-sm'
                      }`}
                    >
                      {msg.sender === 'assistant' && (
                        <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-emerald-200/60">
                          <span className="text-xs sm:text-sm font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-700" />
                            Safety Advisor
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSpeakText(msg.text)}
                            title="Listen to AI Safety Briefing"
                            className="p-1 rounded text-emerald-700 hover:text-emerald-900 cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <p className="whitespace-pre-line font-bold text-slate-950 text-sm sm:text-base leading-relaxed">{msg.text}</p>

                      {/* Safety Tip Pill */}
                      {msg.safetyTip && (
                        <div className="mt-2.5 pt-2 border-t border-emerald-200/60 text-xs sm:text-sm text-emerald-950 font-extrabold flex items-start gap-1.5">
                          <span className="text-emerald-800 font-black shrink-0">Tip:</span>
                          <span>{msg.safetyTip}</span>
                        </div>
                      )}

                      {/* Nearest Help Chowky */}
                      {msg.nearestChowky && (
                        <div className="mt-1.5 text-xs sm:text-sm text-slate-800 font-extrabold font-mono flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          <span>Nearby: {msg.nearestChowky}</span>
                        </div>
                      )}
                    </div>

                    <span className="text-xs font-bold text-slate-400 mt-0.5 px-1">
                      {msg.timestamp}
                    </span>

                    {/* Suggested Action Chips */}
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {msg.suggestedActions.map((act, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendAiQuery(act)}
                            className="text-xs sm:text-sm font-extrabold px-3.5 py-1.5 rounded-full bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-400 hover:border-emerald-600 transition-colors shadow-2xs cursor-pointer text-left truncate max-w-full"
                          >
                            ↳ {act}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isAiLoading && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 animate-pulse">
                    <div className="w-3 h-3 rounded-full bg-emerald-600 animate-ping" />
                    <span>SafeRoute AI is analyzing Pune safety data...</span>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendAiQuery();
                  }}
                  placeholder="Ask AI about street safety, Damini squad, or routes..."
                  className="flex-1 px-4 py-3 text-sm sm:text-base font-bold bg-slate-50 border-2 border-slate-200 rounded-xl outline-none text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 transition-all"
                />
                <button
                  type="button"
                  onClick={() => handleSendAiQuery()}
                  disabled={!aiQuery.trim() || isAiLoading}
                  className="p-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 text-white transition-colors cursor-pointer shadow-sm flex items-center justify-center shrink-0"
                  title="Send Query to SafeRoute AI"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Route Cards List */}
        <div className="flex flex-col gap-3">
          <div className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider">
            Evaluated Corridor Options ({routes.length})
          </div>

          {routes.map((route, i) => {
            const isSelected = route.id === selectedRouteId || (!selectedRouteId && i === 0);
            const isSafe = route.corridorType === 'safe';
            const isCaution = route.corridorType === 'caution';

            // Google Maps URL with intermediate waypoints
            const googleMapsUrl = buildExactGoogleMapsUrl(
              originCoords || [73.8415, 18.5246],
              destCoords || [73.8052, 18.5037],
              route.geometry.coordinates,
              'walking'
            );

            return (
              <div
                key={route.id}
                onClick={() => onSelectRoute(route.id)}
                className={`p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                  isSelected
                    ? isSafe
                      ? 'bg-emerald-50/90 border-[#065f46] shadow-md ring-2 ring-[#065f46]/40'
                      : isCaution
                      ? 'bg-amber-50/90 border-amber-600 shadow-md ring-2 ring-amber-600/40'
                      : 'bg-red-50/90 border-red-700 shadow-md ring-2 ring-red-700/40'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5 gap-2">
                  <span
                    className={`text-base sm:text-lg font-black leading-snug ${
                      isSafe ? 'text-[#065f46]' : isCaution ? 'text-[#d97706]' : 'text-[#7f1d1d]'
                    }`}
                  >
                    {route.name}
                  </span>
                  <span className="shrink-0 font-mono-numbers text-sm sm:text-base font-black text-[#0f172a] whitespace-nowrap">
                    {Math.round(route.durationSeconds / 60)} min · {(route.distanceMeters / 1000).toFixed(1)} km
                  </span>
                </div>

                <div className="text-sm sm:text-base text-slate-800 font-extrabold mb-3 leading-snug">
                  {route.label}
                </div>

                {/* 30-Minute Women Commuter Footsteps Strip */}
                {route.footsteps30m && (
                  <div className="mb-3">
                    {route.footsteps30m.isAbovePrivacyFloor ? (
                      <div className="p-3 rounded-xl bg-emerald-50/90 border border-emerald-300 text-emerald-950 flex items-center justify-between shadow-2xs">
                        <div className="flex items-center gap-2">
                          <Footprints className="w-4.5 h-4.5 text-emerald-700 shrink-0" strokeWidth={2.4} />
                          <span className="text-xs sm:text-sm font-black leading-tight">
                            {route.footsteps30m.displayLabel}
                          </span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-md border border-emerald-300 shrink-0">
                          Privacy-Aggregated
                        </span>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-300 text-amber-950 flex items-center gap-2 shadow-2xs">
                        <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0" strokeWidth={2.4} />
                        <span className="text-xs sm:text-sm font-black leading-tight">
                          {route.footsteps30m.displayLabel}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Nearby Live Street Photos Badge & Expandable Inline Preview */}
                {route.nearbyVisualAudits && route.nearbyVisualAudits.length > 0 && (
                  <div className="mb-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedAuditRouteId(expandedAuditRouteId === route.id ? null : route.id);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-900 text-xs sm:text-sm font-extrabold flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 text-emerald-800 font-black">
                        <Camera className="w-4 h-4 text-emerald-700" />
                        <span>
                          {route.nearbyVisualAudits.length} Live Street Photo{route.nearbyVisualAudits.length > 1 ? 's' : ''} · Avg {Math.round(route.nearbyVisualAudits.reduce((acc, a) => acc + a.aiBrightnessScore, 0) / route.nearbyVisualAudits.length)}% Lit
                        </span>
                      </span>
                      <span className="text-xs text-slate-500 font-bold">
                        {expandedAuditRouteId === route.id ? 'Hide ▲' : 'View Photos ▼'}
                      </span>
                    </button>

                    {expandedAuditRouteId === route.id && (
                      <div className="mt-2 flex flex-col gap-2 pt-2 border-t border-slate-200">
                        {route.nearbyVisualAudits.map((audit) => (
                          <div key={audit.id} className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-2xs">
                            <img src={audit.imageDataUrl} alt="Street Audit" className="w-16 h-12 rounded-lg object-cover border border-slate-300 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between text-xs font-black">
                                <span className="text-slate-900 truncate">Photometry Verified</span>
                                <span className={audit.aiBrightnessScore >= 70 ? 'text-emerald-700 font-black' : audit.aiBrightnessScore >= 40 ? 'text-amber-700 font-black' : 'text-red-700 font-black'}>
                                  {audit.aiBrightnessScore}% Lit
                                </span>
                              </div>
                              <div className="text-[11px] font-bold text-slate-500 mt-0.5">
                                {audit.estimatedLuxBand}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Metrics bar */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200 font-mono-numbers text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5 text-[#065f46] font-black">
                    <Sun className="w-4.5 h-4.5 text-[#10b981]" strokeWidth={2.4} />
                    <span>{route.lightingScore}% Lit</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-950 font-black">
                    <Store className="w-4.5 h-4.5 text-slate-700" strokeWidth={2.4} />
                    <span>{route.openShopsCount} Shops</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-950 font-black">
                    <Shield className="w-4.5 h-4.5 text-blue-700" strokeWidth={2.4} />
                    <span>{route.helpPointsCount} Help Pts</span>
                  </div>
                </div>

                {route.hazardFlagsCount > 0 && (
                  <div className="mt-2 text-xs sm:text-sm text-[#dc2626] font-black flex items-center gap-1.5">
                    <AlertTriangle className="w-4.5 h-4.5 text-[#dc2626]" />
                    <span>{route.hazardFlagsCount} Active Hazard Flags</span>
                  </div>
                )}

                {/* Exact Safe-Route Google Maps Redirect Button */}
                <div className="mt-3.5 pt-3 border-t border-slate-200">
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Log route start / passage tick to backend
                      fetch(`${getApiUrl()}/api/routes/start`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ corridorKey: route.name })
                      }).catch(() => {});
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-300 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.01]"
                  >
                    <span>Open Exact Route in Google Maps</span>
                    <ExternalLink className="w-4.5 h-4.5 text-slate-700" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* 1-Tap "Something Felt Off Here" Collective Quorum Button */}
        {onOpenFeltOff && (
          <button
            type="button"
            onClick={onOpenFeltOff}
            className="w-full min-h-[48px] py-3.5 px-4 rounded-xl bg-rose-50/90 hover:bg-rose-100 text-rose-950 border-2 border-rose-300 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm uppercase tracking-wider"
          >
            <ShieldAlert className="w-4.5 h-4.5 text-rose-600" strokeWidth={2.4} />
            <span>Something Felt Off Here (3-Tap Quorum)</span>
          </button>
        )}

        {/* Report Hazard trigger button */}
        <button
          onClick={onOpenReporter}
          className="w-full py-4 px-5 rounded-xl bg-red-50 hover:bg-red-100 text-[#b91c1c] border-2 border-red-300 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm uppercase tracking-wider"
        >
          <AlertTriangle className="w-4.5 h-4.5 text-[#dc2626]" strokeWidth={2.4} />
          <span>Report Road Hazard or Broken Light</span>
        </button>
      </div>
    </aside>
  );
};
