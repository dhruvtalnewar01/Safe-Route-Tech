import React, { useState, useEffect, useCallback } from 'react';
import { RouteOption, Hotspot, PuneHelpPoint, VisualContribution, FeltOffCluster } from '../data';
import { MapEngine } from '../components/commuter/MapEngine';
import { RouteSearchPanel } from '../components/commuter/RouteSearchPanel';
import { ConditionReporterDrawer } from '../components/commuter/ConditionReporterDrawer';
import { PhantomShield } from '../components/commuter/PhantomShield';
import { PrivacyVaultDrawer } from '../components/commuter/PrivacyVaultDrawer';
import { StreetPhotoAuditDrawer } from '../components/commuter/StreetPhotoAuditDrawer';
import { SomethingFeltOffModal } from '../components/commuter/SomethingFeltOffModal';
import { HeroLanding } from '../components/commuter/HeroLanding';
import { Layers, Shield, Moon, Sun, AlertTriangle, Home, Camera, ShieldAlert } from 'lucide-react';
import { getApiUrl, getWsUrl } from '../config';

interface CommuterViewProps {
  onSwitchToAuthority?: () => void;
}

export function CommuterView({ onSwitchToAuthority }: CommuterViewProps) {
  const [currentView, setCurrentView] = useState<'hero' | 'map'>('hero');
  const [initialHeroQuery, setInitialHeroQuery] = useState<string>('');

  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [safetyAdvisory, setSafetyAdvisory] = useState<string>('');
  const [isLoadingRoutes, setIsLoadingRoutes] = useState<boolean>(false);

  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [helpPoints, setHelpPoints] = useState<PuneHelpPoint[]>([]);
  const [visualContributions, setVisualContributions] = useState<VisualContribution[]>([]);
  const [feltOffClusters, setFeltOffClusters] = useState<FeltOffCluster[]>([]);
  const [feltOffCautionBanner, setFeltOffCautionBanner] = useState<string | null>(null);

  const [timeContext, setTimeContext] = useState<'live' | 'late_night'>('live');
  const [is3DBuildings, setIs3DBuildings] = useState<boolean>(false);

  // Modal / Drawer visibility
  const [isReporterOpen, setIsReporterOpen] = useState(false);
  const [isStealthOpen, setIsStealthOpen] = useState(false);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [isPhotoAuditOpen, setIsPhotoAuditOpen] = useState(false);
  const [isFeltOffOpen, setIsFeltOffOpen] = useState(false);

  // Map pin drop for reporter
  const [pinSelectorMode, setPinSelectorMode] = useState(false);
  const [selectedPin, setSelectedPin] = useState<[number, number] | null>(null);

  // Vault logs
  const [vaultLogs, setVaultLogs] = useState<Array<{
    type: 'trusted_checkin' | 'sos_distress';
    timestamp: string;
    hash: string;
    details: string;
  }>>([]);
  const [retentionPeriod, setRetentionPeriod] = useState<'24h' | '7d' | '30d'>('24h');

  // Last route calculation parameters for automatic re-route
  const [lastRouteParams, setLastRouteParams] = useState<any>(null);

  // Global Shift+B listener for Stealth Mode anywhere
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === 'b') {
        setIsStealthOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Fetch initial hotspots, help points, visual contributions, and felt-off clusters
  const refreshData = useCallback(() => {
    const api = getApiUrl();
    fetch(`${api}/api/reports`)
      .then(res => res.json())
      .then(data => setHotspots(data))
      .catch(err => console.warn('Could not load reports:', err));

    fetch(`${api}/api/help-points`)
      .then(res => res.json())
      .then(data => setHelpPoints(data))
      .catch(err => console.warn('Could not load help points:', err));

    fetch(`${api}/api/contributions`)
      .then(res => res.json())
      .then(data => setVisualContributions(data))
      .catch(err => console.warn('Could not load visual contributions:', err));

    fetch(`${api}/api/felt-off/clusters`)
      .then(res => res.json())
      .then(data => setFeltOffClusters(data))
      .catch(err => console.warn('Could not load felt-off clusters:', err));
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Calculate routes function
  const handleSearchRoutes = useCallback(async (params: {
    origin: [number, number];
    destination: [number, number];
    originName: string;
    destName: string;
    timeContext: 'live' | 'late_night';
    preferences: any;
  }) => {
    setIsLoadingRoutes(true);
    setLastRouteParams(params);

    try {
      const res = await fetch(`${getApiUrl()}/api/routes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });

      if (res.ok) {
        const data = await res.json();
        setRoutes(data.routes || []);
        setSafetyAdvisory(data.safetyAdvisory || '');
        if (data.routes && data.routes.length > 0) {
          setSelectedRouteId(data.routes[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching routes:', err);
    } finally {
      setIsLoadingRoutes(false);
    }
  }, []);

  // WebSocket Live Subscription with graceful fallback
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: any = null;
    const pollTimer = setInterval(refreshData, 30000);

    const connect = () => {
      try {
        ws = new WebSocket(getWsUrl());

        ws.onopen = () => {
          console.log('[Commuter-Web] Connected to SafeRoute Pune Realtime WebSocket.');
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'report:created') {
              setHotspots(prev => [msg.data, ...prev]);
              if (lastRouteParams) {
                handleSearchRoutes(lastRouteParams);
              }
            }
            if (msg.type === 'hotspot:resolved') {
              setHotspots(prev => prev.map(h => (h.id === msg.data.id ? msg.data : h)));
              if (lastRouteParams) {
                handleSearchRoutes(lastRouteParams);
              }
            }
            if (msg.type === 'contribution:new') {
              setVisualContributions(prev => [msg.data, ...prev.filter(c => c.id !== msg.data.id)]);
              if (lastRouteParams) {
                handleSearchRoutes(lastRouteParams);
              }
            }
            if (msg.type === 'felt-off:caution') {
              setFeltOffClusters(prev => [msg.data, ...prev.filter(c => (c.clusterId || c.id) !== (msg.data.clusterId || msg.data.id))]);
              setFeltOffCautionBanner(msg.data.cautionBanner || `Caution: 2 commuters reported discomfort near ${msg.data.corridorName} in the last hour.`);
              setTimeout(() => setFeltOffCautionBanner(null), 8000);
            }
            if (msg.type === 'felt-off:escalated') {
              setFeltOffClusters(prev => [msg.data.cluster, ...prev.filter(c => (c.clusterId || c.id) !== (msg.data.cluster.clusterId || msg.data.cluster.id))]);
              if (msg.data.hotspot) {
                setHotspots(prev => [msg.data.hotspot, ...prev.filter(h => h.id !== msg.data.hotspot.id)]);
              }
              if (lastRouteParams) {
                handleSearchRoutes(lastRouteParams);
              }
            }
            if (msg.type === 'footsteps:updated') {
              if (lastRouteParams) {
                handleSearchRoutes(lastRouteParams);
              }
            }
            if (msg.type === 'initial:snapshot') {
              if (msg.data.hotspots) setHotspots(msg.data.hotspots);
              if (msg.data.visualContributions) setVisualContributions(msg.data.visualContributions);
              if (msg.data.feltOffClusters) setFeltOffClusters(msg.data.feltOffClusters);
            }
          } catch {
            // ignore
          }
        };

        ws.onerror = () => {
          // Graceful fallback to HTTP polling
        };

        ws.onclose = () => {
          reconnectTimer = setTimeout(connect, 5000);
        };
      } catch {
        // Fallback silently if WebSockets unsupported
      }
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      clearInterval(pollTimer);
    };

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [lastRouteParams, handleSearchRoutes]);

  // Initial demo route calculation (FC Road -> Kothrud)
  useEffect(() => {
    handleSearchRoutes({
      origin: [73.8415, 18.5246],
      destination: [73.8052, 18.5037],
      originName: 'FC Road (Fergusson College)',
      destName: 'Kothrud PMPML Bus Depot',
      timeContext: 'live',
      preferences: { wellLit: true, activeShops: true, transitAccess: true, wheelchairFootpaths: false }
    });
  }, []);

  const handleEnterMapFromHero = (query?: string) => {
    if (query) {
      setInitialHeroQuery(query);
    }
    setCurrentView('map');
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#f8fafc]">
      {/* 1. Full-Viewport Commuter Hero Section */}
      {currentView === 'hero' ? (
        <HeroLanding
          onEnterMap={handleEnterMapFromHero}
          onOpenStealth={() => setIsStealthOpen(true)}
          onSwitchToAuthority={onSwitchToAuthority}
        />
      ) : (
        <>
          {/* Edge-to-Edge Map Engine with Stacking Isolation */}
          <div className="fixed inset-0 z-0 isolate">
            <MapEngine
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={setSelectedRouteId}
              hotspots={hotspots}
              helpPoints={helpPoints}
              visualContributions={visualContributions}
              feltOffClusters={feltOffClusters}
              pinSelectorMode={pinSelectorMode}
              selectedPin={selectedPin}
              onSelectPin={(coords) => {
                setSelectedPin(coords);
                setPinSelectorMode(false);
                setIsReporterOpen(true);
              }}
              is3DBuildings={is3DBuildings}
              timeContext={timeContext}
            />
          </div>

          {/* Floating Destination Search & Route Grading Panel (HUD) at z-30 */}
          <RouteSearchPanel
            onSearchRoutes={handleSearchRoutes}
            routes={routes}
            selectedRouteId={selectedRouteId}
            onSelectRoute={setSelectedRouteId}
            safetyAdvisory={safetyAdvisory}
            isLoadingRoutes={isLoadingRoutes}
            timeContext={timeContext}
            setTimeContext={setTimeContext}
            onOpenReporter={() => setIsReporterOpen(true)}
            onOpenStealth={() => setIsStealthOpen(true)}
            onOpenVault={() => setIsVaultOpen(true)}
            onOpenPhotoAudit={() => setIsPhotoAuditOpen(true)}
            onOpenFeltOff={() => setIsFeltOffOpen(true)}
            onBackToHero={() => setCurrentView('hero')}
            initialQuery={initialHeroQuery}
          />

          {/* Heads-up banner for 2/3 Quiet Amber Cluster */}
          {feltOffCautionBanner && (
            <div className="absolute top-5 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-amber-500/95 text-slate-950 font-bold text-xs shadow-2xl flex items-center gap-3 backdrop-blur border border-amber-300 animate-bounce">
              <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
              <span>{feltOffCautionBanner}</span>
              <button
                type="button"
                onClick={() => setFeltOffCautionBanner(null)}
                className="ml-2 text-slate-900 hover:text-black font-extrabold cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Floating Guidance Banner when placing a hazard pin on the map */}
          {pinSelectorMode && (
            <div className="absolute top-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-slate-900/95 text-white text-xs font-semibold shadow-2xl flex items-center gap-3 backdrop-blur border border-slate-700 animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Click anywhere on Pune map to drop hazard pin</span>
              <button
                type="button"
                onClick={() => {
                  setPinSelectorMode(false);
                  setIsReporterOpen(true);
                }}
                className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Floating 3-Tap 'Something Felt Off Here' Capsule (Bottom Right above zoom) */}
          <button
            type="button"
            onClick={() => setIsFeltOffOpen(true)}
            className="absolute bottom-28 right-4 z-30 px-4 py-2.5 rounded-full liquid-glass border border-amber-400/50 bg-white/95 text-amber-950 font-bold text-xs shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2.5 cursor-pointer group backdrop-blur"
            title="Discreet 3-Tap Collective Safety Signal"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
            </span>
            <ShieldAlert className="w-4 h-4 text-amber-600 group-hover:rotate-12 transition-transform" />
            <span>Something Felt Off Here</span>
            <span className="text-[10px] bg-amber-100 text-amber-900 font-extrabold px-1.5 py-0.5 rounded-md border border-amber-300">
              3-Tap Quorum
            </span>
          </button>

          {/* Map Control Capsule (Top Right) at z-30 */}
          <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
            <button
              onClick={() => setIsPhotoAuditOpen(true)}
              className="liquid-glass-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all text-[#065f46] hover:text-[#047857] cursor-pointer bg-emerald-50/80 border-emerald-300"
              title="Upload / Capture Streetlight Photo Audit"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>+ Photo Audit</span>
            </button>
            <button
              onClick={() => setCurrentView('hero')}
              className="liquid-glass-btn px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-all text-[#334155] hover:text-black cursor-pointer"
              title="Return to SafeRoute Overview"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => setIs3DBuildings(!is3DBuildings)}
              className={`liquid-glass-btn px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                is3DBuildings ? 'bg-white text-[#065f46] border-[#065f46]/40' : 'text-[#475569]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3D Buildings</span>
            </button>
          </div>

          {/* Community Condition Reporter Drawer at z-50 */}
          <ConditionReporterDrawer
            isOpen={isReporterOpen}
            onClose={() => setIsReporterOpen(false)}
            selectedPin={selectedPin}
            onSetDirectPin={(coords) => setSelectedPin(coords)}
            onTogglePinSelector={(active) => {
              setPinSelectorMode(active);
              if (active) setIsReporterOpen(false);
            }}
            pinSelectorMode={pinSelectorMode}
            onReportSubmitted={() => {
              // Immediately refetch live reports from server
              refreshData();
              if (lastRouteParams) handleSearchRoutes(lastRouteParams);
            }}
          />

          {/* Open Visual Street Audit Drawer at z-50 */}
          <StreetPhotoAuditDrawer
            isOpen={isPhotoAuditOpen}
            onClose={() => setIsPhotoAuditOpen(false)}
            currentCoords={routes[0]?.geometry?.coordinates?.[0] || [73.8415, 18.5246]}
            currentCorridorName={routes[0]?.name || 'FC Road'}
            onContributionSubmitted={(newContrib) => {
              setVisualContributions(prev => [newContrib, ...prev.filter(c => c.id !== newContrib.id)]);
              if (lastRouteParams) handleSearchRoutes(lastRouteParams);
            }}
          />

          {/* 3-Tap 'Something Felt Off' Quorum Modal at z-50 */}
          <SomethingFeltOffModal
            isOpen={isFeltOffOpen}
            onClose={() => setIsFeltOffOpen(false)}
            currentCoords={routes[0]?.geometry?.coordinates?.[0] || [73.8415, 18.5246]}
            currentCorridorName={routes[0]?.name || 'FC Road'}
            onSignalLogged={(data) => {
              if (data && data.cluster) {
                setFeltOffClusters(prev => [data.cluster, ...prev.filter(c => (c.clusterId || c.id) !== (data.cluster.clusterId || data.cluster.id))]);
              }
              if (lastRouteParams) handleSearchRoutes(lastRouteParams);
            }}
          />
        </>
      )}

      {/* Hero USP: Phantom Shield (Stealth Black-Screen & Decoy Suite) - Available Globally at z-[9999] */}
      <PhantomShield
        isOpen={isStealthOpen}
        onClose={() => setIsStealthOpen(false)}
        onRecordVaultLog={(entry) => setVaultLogs(prev => [entry, ...prev])}
      />

      {/* Privacy & Evidence Vault Drawer - Available Globally at z-50 */}
      <PrivacyVaultDrawer
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        logs={vaultLogs}
        retentionPeriod={retentionPeriod}
        onChangeRetention={setRetentionPeriod}
        onInstantWipe={() => setVaultLogs([])}
      />
    </div>
  );
}
