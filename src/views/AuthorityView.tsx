import React, { useState, useEffect, useCallback } from 'react';
import { Hotspot, PatrolUnit, PuneHelpPoint, VisualContribution, FeltOffCluster } from '../data';
import { CommandMap } from '../components/authority/CommandMap';
import { OperationsRail } from '../components/authority/OperationsRail';
import { CivicTriageModal } from '../components/authority/CivicTriageModal';
import { Shield, Radio, AlertOctagon, CheckCircle2, ShieldAlert } from 'lucide-react';
import { getApiUrl, getWsUrl } from '../config';

function playEscalationChime() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (err) {
    console.warn('Audio chime error:', err);
  }
}

interface AuthorityViewProps {
  onSwitchToCommuter?: () => void;
}

export function AuthorityView({ onSwitchToCommuter }: AuthorityViewProps) {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [patrols, setPatrols] = useState<PatrolUnit[]>([]);
  const [helpPoints, setHelpPoints] = useState<PuneHelpPoint[]>([]);
  const [visualContributions, setVisualContributions] = useState<VisualContribution[]>([]);
  const [feltOffClusters, setFeltOffClusters] = useState<FeltOffCluster[]>([]);
  const [stats, setStats] = useState({
    activeHotspots: 0,
    resolvedCount: 0,
    medianTimeToActionHours: 1.4,
    commuterConfidenceIndex: 94.8
  });

  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [flyToCoords, setFlyToCoords] = useState<[number, number] | null>(null);
  const [is3DBuildings, setIs3DBuildings] = useState<boolean>(false);
  const [wsConnected, setWsConnected] = useState<boolean>(false);

  // Map Command Layer Toggles
  const [showRedCorridors, setShowRedCorridors] = useState<boolean>(true);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [showPatrols, setShowPatrols] = useState<boolean>(true);
  const [showHelpPoints, setShowHelpPoints] = useState<boolean>(true);
  const [showPhotoAudits, setShowPhotoAudits] = useState<boolean>(true);

  // Incoming flashing banners
  const [incomingEmergency, setIncomingEmergency] = useState<any | null>(null);
  const [incomingFeltOffEscalation, setIncomingFeltOffEscalation] = useState<FeltOffCluster | null>(null);

  // Fetch initial hotspots, help points, visual audits, and felt-off clusters
  const refreshHotspots = useCallback(() => {
    const api = getApiUrl();
    fetch(`${api}/api/reports`)
      .then(res => res.json())
      .then(data => setHotspots(data))
      .catch(err => console.warn('Could not load reports:', err));

    fetch(`${api}/api/help-points`)
      .then(res => res.json())
      .then(data => setHelpPoints(data))
      .catch(err => console.warn('Could not load help points:', err));

    fetch(`${api}/health`)
      .then(res => res.json())
      .then(data => {
        if (data.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const refreshContributions = useCallback(() => {
    const api = getApiUrl();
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
    refreshHotspots();
    refreshContributions();
  }, [refreshHotspots, refreshContributions]);

  // WebSocket Live Subscription (1Hz Telemetry + Realtime Dispatch Alerts)
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: any = null;
    const pollTimer = setInterval(() => {
      refreshHotspots();
      refreshContributions();
    }, 20000);

    const connect = () => {
      try {
        ws = new WebSocket(getWsUrl());

        ws.onopen = () => {
          setWsConnected(true);
          console.log('[Authority-Web] Connected to SafeRoute Pune Realtime WebSocket.');
        };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          // 1Hz Telemetry Tick
          if (msg.type === 'telemetry:tick') {
            if (msg.data.patrols) {
              setPatrols(msg.data.patrols);
            }
            if (msg.data.stats) {
              setStats(msg.data.stats);
            }
          }

          // Initial snapshot
          if (msg.type === 'initial:snapshot') {
            if (msg.data.patrols) setPatrols(msg.data.patrols);
            if (msg.data.hotspots) setHotspots(msg.data.hotspots);
            if (msg.data.stats) setStats(msg.data.stats);
            if (msg.data.visualContributions) setVisualContributions(msg.data.visualContributions);
            if (msg.data.feltOffClusters) setFeltOffClusters(msg.data.feltOffClusters);
          }

          // New Report Created
          if (msg.type === 'report:created') {
            setHotspots(prev => [msg.data, ...prev.filter(h => h.id !== msg.data.id)]);
          }

          // Visual Photo Audit Uploaded or Updated
          if (msg.type === 'contribution:new') {
            setVisualContributions(prev => [msg.data, ...prev.filter(c => c.id !== msg.data.id)]);
          }

          // Felt-Off Caution (2/3)
          if (msg.type === 'felt-off:caution') {
            setFeltOffClusters(prev => [msg.data, ...prev.filter(c => (c.clusterId || c.id) !== (msg.data.clusterId || msg.data.id))]);
          }

          // Felt-Off Auto-Escalated (3/3 Quorum!)
          if (msg.type === 'felt-off:escalated') {
            playEscalationChime();
            const escalatedCluster: FeltOffCluster = msg.data.cluster;
            setFeltOffClusters(prev => [escalatedCluster, ...prev.filter(c => (c.clusterId || c.id) !== (escalatedCluster.clusterId || escalatedCluster.id))]);
            if (msg.data.hotspot) {
              setHotspots(prev => [msg.data.hotspot, ...prev.filter(h => h.id !== msg.data.hotspot.id)]);
            }
            setIncomingFeltOffEscalation(escalatedCluster);
            setFlyToCoords([escalatedCluster.lng, escalatedCluster.lat]);
            setTimeout(() => setIncomingFeltOffEscalation(null), 14000);
          }

          // ERSS 112 Priority SOS Distress Alert from Commuter Web (:3000)
          if (msg.type === 'sos:alert') {
            const alertHotspot = msg.data.hotspot;
            setHotspots(prev => [alertHotspot, ...prev]);
            setIncomingEmergency(alertHotspot);
            setFlyToCoords([alertHotspot.lng, alertHotspot.lat]);

            // Auto-hide emergency banner after 12s
            setTimeout(() => {
              setIncomingEmergency(null);
            }, 12000);
          }

          // Patrol Dispatched
          if (msg.type === 'patrol:dispatched') {
            if (msg.data.hotspot) {
              setHotspots(prev => prev.map(h => (h.id === msg.data.hotspot.id ? msg.data.hotspot : h)));
            }
          }

          // Hotspot Resolved
          if (msg.type === 'hotspot:resolved') {
            setHotspots(prev => prev.map(h => (h.id === msg.data.id ? msg.data : h)));
          }
        } catch {
          // ignore
        }
      };

      ws.onerror = () => {
        setWsConnected(false);
      };

      ws.onclose = () => {
        setWsConnected(false);
        reconnectTimer = setTimeout(connect, 3000);
      };
    } catch {
      setWsConnected(false);
    }
  };

  connect();

  return () => {
    if (ws) ws.close();
    if (reconnectTimer) clearTimeout(reconnectTimer);
    clearInterval(pollTimer);
  };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#f8fafc]">
      
      {/* Return to Commuter App Navigation */}
      {onSwitchToCommuter && (
        <div className="absolute top-4 left-4 z-30">
          <button
            onClick={onSwitchToCommuter}
            className="px-4 py-2.5 text-xs font-black rounded-xl flex items-center gap-2 transition-all text-slate-800 hover:text-black cursor-pointer bg-white/95 border-2 border-slate-300 shadow-xl hover:scale-105 active:scale-95"
            title="Switch back to SafeRoute Commuter Portal"
          >
            <span>← Commuter Portal</span>
          </button>
        </div>
      )}

      {/* Edge-to-Edge Map Engine with Stacking Isolation */}
      <div className="fixed inset-0 z-0 isolate">
        <CommandMap
          hotspots={hotspots}
          selectedHotspotId={selectedHotspot?.id || null}
          onSelectHotspot={setSelectedHotspot}
          patrols={patrols}
          helpPoints={helpPoints}
          visualContributions={visualContributions}
          feltOffClusters={feltOffClusters}
          is3DBuildings={is3DBuildings}
          flyToCoords={flyToCoords}
          showRedCorridors={showRedCorridors}
          showHeatmap={showHeatmap}
          showPatrols={showPatrols}
          showHelpPoints={showHelpPoints}
          showPhotoAudits={showPhotoAudits}
        />
      </div>

      {/* Floating Operations Rail (Right HUD) at z-30 */}
      <OperationsRail
        hotspots={hotspots}
        selectedHotspotId={selectedHotspot?.id || null}
        onSelectHotspot={setSelectedHotspot}
        visualContributions={visualContributions}
        feltOffClusters={feltOffClusters}
        stats={stats}
        wsConnected={wsConnected}
        onFlyTo={(coords) => setFlyToCoords(coords)}
        is3DBuildings={is3DBuildings}
        onToggle3D={() => setIs3DBuildings(!is3DBuildings)}
        showRedCorridors={showRedCorridors}
        onToggleRedCorridors={() => setShowRedCorridors(!showRedCorridors)}
        showHeatmap={showHeatmap}
        onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
        showPatrols={showPatrols}
        onTogglePatrols={() => setShowPatrols(!showPatrols)}
        showHelpPoints={showHelpPoints}
        onToggleHelpPoints={() => setShowHelpPoints(!showHelpPoints)}
        showPhotoAudits={showPhotoAudits}
        onTogglePhotoAudits={() => setShowPhotoAudits(!showPhotoAudits)}
        onRefresh={refreshHotspots}
        onRefreshContributions={refreshContributions}
      />

      {/* Flashing Top Priority Distress Banner (when SOS received from Commuter Web) at z-50 */}
      {incomingEmergency && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 liquid-glass p-3.5 border-2 border-red-600 bg-red-50/95 shadow-2xl flex items-center gap-3 animate-bounce rounded-2xl">
          <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
            <AlertOctagon className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-xs font-bold text-red-700 flex items-center gap-2">
              <span>PRIORITY ERSS 112 DISTRESS ALERT RECEIVED</span>
              <span className="font-mono-numbers px-2 py-0.5 rounded-full bg-red-200 text-red-900 text-[10px] font-bold">
                LIVE WS SYNC
              </span>
            </div>
            <div className="text-[11.5px] text-[#0f172a] font-medium">
              {incomingEmergency.title} · Coordinates: [{incomingEmergency.lng.toFixed(4)}, {incomingEmergency.lat.toFixed(4)}]
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedHotspot(incomingEmergency);
              setFlyToCoords([incomingEmergency.lng, incomingEmergency.lat]);
            }}
            className="liquid-btn-danger px-3.5 py-2 rounded-xl text-xs font-semibold ml-2 shrink-0 cursor-pointer shadow-md"
          >
            Triage Incident
          </button>
        </div>
      )}

      {/* Flashing Collective Pattern Alert Banner (when 3+ women felt unsafe) at z-50 */}
      {incomingFeltOffEscalation && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 liquid-glass p-3.5 border-2 border-red-600 bg-red-50/95 shadow-2xl flex items-center gap-3 animate-bounce rounded-2xl">
          <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center font-extrabold text-xs shrink-0">
            3/3
          </div>
          <div>
            <div className="text-xs font-bold text-red-700 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              <span>COLLECTIVE PATTERN ALERT · 3+ WOMEN FELT UNSAFE</span>
              <span className="font-mono-numbers px-2 py-0.5 rounded-full bg-red-200 text-red-900 text-[10px] font-bold">
                QUORUM TRIGGERED
              </span>
            </div>
            <div className="text-[11.5px] text-[#0f172a] font-medium">
              Corridor: {incomingFeltOffEscalation.corridorName} · Coordinates: [{incomingFeltOffEscalation.lng.toFixed(4)}, {incomingFeltOffEscalation.lat.toFixed(4)}]
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setFlyToCoords([incomingFeltOffEscalation.lng, incomingFeltOffEscalation.lat]);
            }}
            className="liquid-btn-danger px-3.5 py-2 rounded-xl text-xs font-semibold ml-2 shrink-0 cursor-pointer shadow-md"
          >
            Fly to Stretch
          </button>
        </div>
      )}

      {/* Civic Action & Resolution Triage Modal */}
      <CivicTriageModal
        hotspot={selectedHotspot}
        onClose={() => setSelectedHotspot(null)}
        onActionComplete={() => {
          refreshHotspots();
          refreshContributions();
          setSelectedHotspot(null);
        }}
      />
    </div>
  );
}
