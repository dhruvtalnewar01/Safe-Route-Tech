import React, { useState, useEffect } from 'react';
import {
  Radio,
  Clock,
  ShieldAlert,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Volume2,
  VolumeX,
  AlertCircle,
  Activity,
  Layers,
  ChevronRight,
  ExternalLink,
  Siren,
  FileText,
  Flame,
  Shield,
  Eye,
  Check,
  Camera,
  Maximize2,
  X,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { Hotspot, VisualContribution, FeltOffCluster } from '@saferoute/data';
import { getApiUrl } from '../config';

interface OperationsRailProps {
  hotspots: Hotspot[];
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspot: Hotspot) => void;
  visualContributions?: VisualContribution[];
  feltOffClusters?: FeltOffCluster[];
  stats: {
    activeHotspots: number;
    resolvedCount: number;
    medianTimeToActionHours: number;
    commuterConfidenceIndex: number;
  };
  wsConnected: boolean;
  onFlyTo: (coords: [number, number]) => void;
  is3DBuildings: boolean;
  onToggle3D: () => void;
  showRedCorridors: boolean;
  onToggleRedCorridors: () => void;
  showHeatmap: boolean;
  onToggleHeatmap: () => void;
  showPatrols: boolean;
  onTogglePatrols: () => void;
  showHelpPoints: boolean;
  onToggleHelpPoints: () => void;
  showPhotoAudits?: boolean;
  onTogglePhotoAudits?: () => void;
  onRefresh: () => void;
  onRefreshContributions?: () => void;
}

export const OperationsRail: React.FC<OperationsRailProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  visualContributions = [],
  feltOffClusters = [],
  stats,
  wsConnected,
  onFlyTo,
  is3DBuildings,
  onToggle3D,
  showRedCorridors,
  onToggleRedCorridors,
  showHeatmap,
  onToggleHeatmap,
  showPatrols,
  onTogglePatrols,
  showHelpPoints,
  onToggleHelpPoints,
  showPhotoAudits = true,
  onTogglePhotoAudits,
  onRefresh,
  onRefreshContributions
}) => {
  const [istTime, setIstTime] = useState<string>('');
  const [audioChime, setAudioChime] = useState<boolean>(true);
  const [filterSource, setFilterSource] = useState<'all' | 'distress' | 'commuter' | 'osint' | 'audits'>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [selectedPhotoForModal, setSelectedPhotoForModal] = useState<VisualContribution | null>(null);

  // 1-second IST Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      setIstTime(new Intl.DateTimeFormat('en-GB', options).format(now));
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleInlineAction = async (
    e: React.MouseEvent,
    hotspotId: string,
    action: 'dispatch_patrol' | 'issue_pmc_ticket' | 'resolve'
  ) => {
    e.stopPropagation();
    setActionLoadingId(`${hotspotId}-${action}`);

    try {
      const res = await fetch(`${getApiUrl()}/api/authority/hotspots/${hotspotId}/action`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.warn('Action failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleContributionAction = async (
    e: React.MouseEvent,
    contribId: string,
    action: 'issue_pmc_ticket' | 'resolve'
  ) => {
    e.stopPropagation();
    setActionLoadingId(`${contribId}-${action}`);

    try {
      const res = await fetch(`${getApiUrl()}/api/contributions/${contribId}/action`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (res.ok) {
        if (onRefreshContributions) onRefreshContributions();
        onRefresh();
      }
    } catch (err) {
      console.warn('Contribution action failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleClusterAction = async (
    e: React.MouseEvent,
    cluster: FeltOffCluster,
    action: 'dispatch_patrol' | 'issue_pmc_ticket' | 'resolve'
  ) => {
    e.stopPropagation();
    const cId = cluster.clusterId || cluster.id || 'cluster';
    setActionLoadingId(`${cId}-${action}`);

    try {
      const hotspotId = cluster.linkedHotspotId || `hotspot-felt-off-${cId}`;
      const res = await fetch(`${getApiUrl()}/api/authority/hotspots/${hotspotId}/action`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.warn('Cluster action failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredHotspots = hotspots.filter(h => {
    if (filterSource === 'distress') return h.source === 'erss_distress' || h.severity === 'critical';
    if (filterSource === 'commuter') return h.source === 'commuter_verified';
    if (filterSource === 'osint') return h.source === 'osint_prior';
    return true;
  });

  const escalatedClusters = (feltOffClusters || []).filter(
    c => c.status === 'escalated_authority_3' || c.uniqueCount >= 3
  );

  return (
    <aside className="absolute top-4 right-4 bottom-4 w-[440px] max-w-[calc(100vw-32px)] z-30 flex flex-col pointer-events-none">
      <div className="liquid-glass-shell p-6 rounded-[24px] flex flex-col gap-5 max-h-[calc(100vh-32px)] overflow-y-auto pb-8 pointer-events-auto shadow-2xl">
        
        {/* Operations Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1e3a8a] flex items-center justify-center text-white shadow-md shrink-0">
              <Radio className="w-5 h-5 text-white animate-pulse" strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-[#0f172a] flex items-center gap-2">
                <span>Authority Command</span>
                <span className="text-[10px] font-mono-numbers px-2 py-0.5 rounded-full bg-blue-100 text-[#1e3a8a] font-semibold border border-blue-200">
                  DAMINI SQUAD
                </span>
              </div>
              <div className="text-[11px] text-[#64748b]">Pune Police & PMC Operations Center</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAudioChime(!audioChime)}
              className="p-2 rounded-xl bg-white/80 hover:bg-white border border-black/10 text-gray-700 transition-colors"
              title={audioChime ? 'Mute Alert Chimes' : 'Enable Alert Chimes'}
            >
              {audioChime ? <Volume2 className="w-4 h-4 text-blue-700" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Live IST Telemetry Status Bar */}
        <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/85 border border-black/10 text-xs font-mono-numbers shadow-sm">
          <div className="flex items-center gap-2 font-bold text-[#0f172a]">
            <Clock className="w-4 h-4 text-[#1e3a8a]" />
            <span>{istTime || '12:00:00'} IST</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#065f46]">
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500 animate-ping' : 'bg-red-500'}`} />
              WS TELEMETRY · 1Hz
            </span>
          </div>
        </div>

        {/* Map Layers Glass Toggle Strip */}
        <div>
          <div className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-800" />
            <span>Map Command Layers</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleRedCorridors}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                showRedCorridors
                  ? 'bg-red-50 border border-red-300 text-[#991b1b] shadow-sm'
                  : 'bg-white/60 border border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                <span>Red Corridors</span>
              </div>
              <span className="text-[10px] font-mono-numbers">16</span>
            </button>

            <button
              type="button"
              onClick={onToggleHeatmap}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                showHeatmap
                  ? 'bg-amber-50 border border-amber-300 text-amber-900 shadow-sm'
                  : 'bg-white/60 border border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                <span>Heatmap</span>
              </div>
              <span className="text-[10px] font-mono-numbers">Dense</span>
            </button>

            <button
              type="button"
              onClick={onTogglePatrols}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                showPatrols
                  ? 'bg-blue-50 border border-blue-300 text-[#1e3a8a] shadow-sm'
                  : 'bg-white/60 border border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-blue-700" />
                <span>Damini Patrols</span>
              </div>
              <span className="text-[10px] font-mono-numbers">4 Live</span>
            </button>

            <button
              type="button"
              onClick={onToggleHelpPoints}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                showHelpPoints
                  ? 'bg-emerald-50 border border-emerald-300 text-[#065f46] shadow-sm'
                  : 'bg-white/60 border border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                <span>Help Points</span>
              </div>
              <span className="text-[10px] font-mono-numbers">45</span>
            </button>

            {/* Photo Audits Layer Toggle Chip */}
            <button
              type="button"
              onClick={onTogglePhotoAudits}
              className={`col-span-2 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                showPhotoAudits
                  ? 'bg-emerald-50 border border-emerald-300 text-[#065f46] shadow-sm'
                  : 'bg-white/60 border border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <Camera className="w-3.5 h-3.5 text-emerald-700" />
                <span>Photo Audits (Camera Pins)</span>
              </div>
              <span className="text-[10px] font-mono-numbers">{visualContributions.length} Audited</span>
            </button>
          </div>
        </div>

        {/* 2x2 Impact KPI Grid with Bold 32px Numbers */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Active Hotspots */}
          <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200/90 shadow-sm flex flex-col justify-between">
            <div className="text-[11px] font-bold text-[#7f1d1d] uppercase tracking-wider">
              Active Hotspots
            </div>
            <div className="text-[32px] font-bold font-mono-numbers text-[#dc2626] leading-none my-1.5">
              {stats.activeHotspots}
            </div>
            <div className="text-[10.5px] text-[#7f1d1d]/80 font-medium">Unresolved reports</div>
          </div>

          {/* Verified Resolved */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/90 shadow-sm flex flex-col justify-between">
            <div className="text-[11px] font-bold text-[#065f46] uppercase tracking-wider">
              Verified Resolved
            </div>
            <div className="text-[32px] font-bold font-mono-numbers text-[#065f46] leading-none my-1.5">
              {stats.resolvedCount}
            </div>
            <div className="text-[10.5px] text-[#065f46]/80 font-medium">Closed-loop tickets</div>
          </div>

          {/* Median Time to Action */}
          <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200/90 shadow-sm flex flex-col justify-between">
            <div className="text-[11px] font-bold text-[#1e3a8a] uppercase tracking-wider">
              Median Response
            </div>
            <div className="text-[32px] font-bold font-mono-numbers text-[#1e3a8a] leading-none my-1.5">
              {stats.medianTimeToActionHours}h
            </div>
            <div className="text-[10.5px] text-[#1e3a8a]/80 font-medium">SLA dispatch benchmark</div>
          </div>

          {/* Commuter Confidence */}
          <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="text-[11px] font-bold text-[#334155] uppercase tracking-wider">
              Confidence Index
            </div>
            <div className="text-[32px] font-bold font-mono-numbers text-[#0f172a] leading-none my-1.5">
              {stats.commuterConfidenceIndex}%
            </div>
            <div className="text-[10.5px] text-[#64748b] font-medium">PMRDA commuter score</div>
          </div>
        </div>

        {/* Filter Pills with Photo Audits tab */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/70 border border-black/10 text-[11px] font-semibold overflow-x-auto">
          <button
            onClick={() => setFilterSource('all')}
            className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              filterSource === 'all' ? 'bg-white shadow-sm text-[#0f172a]' : 'text-[#64748b] hover:text-black'
            }`}
          >
            All ({hotspots.length})
          </button>
          <button
            onClick={() => setFilterSource('distress')}
            className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              filterSource === 'distress' ? 'bg-red-600 text-white shadow-sm' : 'text-[#64748b] hover:text-black'
            }`}
          >
            Distress
          </button>
          <button
            onClick={() => setFilterSource('commuter')}
            className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              filterSource === 'commuter' ? 'bg-white shadow-sm text-[#065f46]' : 'text-[#64748b] hover:text-black'
            }`}
          >
            Commuter
          </button>
          <button
            onClick={() => setFilterSource('osint')}
            className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              filterSource === 'osint' ? 'bg-white shadow-sm text-[#334155]' : 'text-[#64748b] hover:text-black'
            }`}
          >
            OSINT
          </button>
          <button
            onClick={() => setFilterSource('audits')}
            className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap font-bold ${
              filterSource === 'audits' ? 'bg-emerald-700 text-white shadow-sm' : 'text-[#065f46] hover:text-[#047857]'
            }`}
          >
            📷 Audits ({visualContributions.length})
          </button>
        </div>

        {/* Real-time Triage Incident Stream */}
        <div className="flex flex-col gap-2.5">
          <div className="text-[11px] font-semibold text-[#64748b] uppercase tracking-wider flex items-center justify-between">
            <span>
              {filterSource === 'audits'
                ? `Streetlight Photo Audits (${visualContributions.length})`
                : `Priority Incident Triage (${filteredHotspots.length})`}
            </span>
            <span className="text-[10px] font-mono-numbers text-[#065f46] font-bold">Closed-Loop Ready</span>
          </div>

          <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-0.5">
            {/* Pinned Collective Pattern Escalation Alert Cards (Shown when 3+ women felt unsafe) */}
            {filterSource !== 'audits' && escalatedClusters.map(cluster => {
              const cId = cluster.clusterId || cluster.id || 'cluster';
              return (
                <div
                  key={cId}
                  className="p-4 rounded-2xl border-l-4 border-l-red-600 border-t border-r border-b border-red-200 bg-red-50/95 shadow-lg flex flex-col gap-2.5 animate-pulse"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-extrabold text-xs">
                        3/3
                      </div>
                      <div>
                        <span className="text-[10.5px] font-black uppercase tracking-wider text-red-700">
                          COLLECTIVE PATTERN ALERT · 3+ WOMEN FELT UNSAFE
                        </span>
                        <div className="text-xs font-bold text-slate-900">{cluster.corridorName}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onFlyTo([cluster.lng, cluster.lat])}
                      className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 cursor-pointer"
                      title="Fly to cluster"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-[11px] text-slate-700 leading-snug">
                    3 independent women commuters independently logged safety discomfort along this corridor within 60 minutes.
                  </div>

                  {cluster.cues && cluster.cues.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {cluster.cues.map((cue, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-200 text-red-900"
                        >
                          {cue}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 pt-1.5 border-t border-red-200/80">
                    <button
                      type="button"
                      onClick={(e) => handleClusterAction(e, cluster, 'dispatch_patrol')}
                      disabled={actionLoadingId === `${cId}-dispatch_patrol`}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10.5px] font-bold flex items-center justify-center gap-1 shadow cursor-pointer transition-colors"
                    >
                      <Siren className="w-3 h-3 text-white" />
                      <span>Dispatch Patrol</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleClusterAction(e, cluster, 'issue_pmc_ticket')}
                      disabled={actionLoadingId === `${cId}-issue_pmc_ticket`}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[10.5px] font-bold flex items-center justify-center gap-1 border border-amber-300 cursor-pointer transition-colors"
                    >
                      <FileText className="w-3 h-3 text-amber-800" />
                      <span>PMC Ticket</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleClusterAction(e, cluster, 'resolve')}
                      disabled={actionLoadingId === `${cId}-resolve`}
                      className="py-1.5 px-2.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10.5px] font-bold flex items-center justify-center gap-1 border border-emerald-300 cursor-pointer transition-colors"
                    >
                      <Check className="w-3 h-3 text-emerald-700" />
                      <span>Resolve</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Photo Audits Stream (when 'audits' filter is active) */}
            {filterSource === 'audits' && (
              visualContributions.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 font-medium">
                  No visual street audits recorded yet. Use the commuter app to submit photo audits.
                </div>
              ) : (
                visualContributions.map(contrib => {
                  const isLit = contrib.aiBrightnessScore >= 70;
                  const isCaution = contrib.aiBrightnessScore >= 40 && contrib.aiBrightnessScore < 70;
                  const scoreColor = isLit ? 'text-emerald-700' : isCaution ? 'text-amber-700' : 'text-red-700';
                  const barColor = isLit ? 'bg-emerald-500' : isCaution ? 'bg-amber-500' : 'bg-red-500';
                  const isResolved = contrib.status === 'resolved';

                  return (
                    <div
                      key={contrib.id}
                      className="p-3.5 rounded-2xl border bg-white/90 border-black/10 hover:border-black/20 shadow-sm flex flex-col gap-2.5 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        {/* Thumbnail with Click to Expand */}
                        <div
                          onClick={() => setSelectedPhotoForModal(contrib)}
                          className="relative w-18 h-18 rounded-xl overflow-hidden shrink-0 border border-slate-200 cursor-pointer group bg-slate-900"
                        >
                          <img
                            src={contrib.imageDataUrl}
                            alt="Streetlight visual audit"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <Maximize2 className="w-4 h-4" />
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              📷 {contrib.corridorName}
                            </div>
                            <button
                              type="button"
                              onClick={() => onFlyTo([contrib.lng, contrib.lat])}
                              className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                              title="Fly to camera pin"
                            >
                              <MapPin className="w-3 h-3 text-[#1e3a8a]" />
                            </button>
                          </div>

                          {/* AI Streetlight Brightness Bar */}
                          <div className="mb-1.5">
                            <div className="flex items-center justify-between text-[10px] font-extrabold mb-1">
                              <span className={scoreColor}>
                                {contrib.aiBrightnessScore}% · {contrib.estimatedLuxBand}
                              </span>
                              <span className="text-slate-500 font-mono-numbers">
                                {contrib.visibilityVerdict.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${Math.min(100, Math.max(5, contrib.aiBrightnessScore))}%` }}
                              />
                            </div>
                          </div>

                          <div className="text-[10px] text-slate-600 line-clamp-2">
                            {contrib.aiSummary}
                          </div>
                        </div>
                      </div>

                      {/* Signals detected chips */}
                      {contrib.detectedSignals && contrib.detectedSignals.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {contrib.detectedSignals.map((sig, idx) => (
                            <span
                              key={idx}
                              className="text-[9.5px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                            >
                              {sig}
                            </span>
                          ))}
                          <span className="text-[9.5px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Poles: {contrib.detectedStreetlights}
                          </span>
                        </div>
                      )}

                      {/* 1-Click Action Buttons */}
                      <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
                        {!isResolved ? (
                          <>
                            <button
                              type="button"
                              onClick={(e) => handleContributionAction(e, contrib.id, 'issue_pmc_ticket')}
                              disabled={actionLoadingId === `${contrib.id}-issue_pmc_ticket`}
                              className="flex-1 py-1.5 px-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 text-[10.5px] font-bold flex items-center justify-center gap-1 border border-amber-200 cursor-pointer transition-colors"
                              title="Generate official PMC Electrical ticket"
                            >
                              <FileText className="w-3 h-3 text-amber-700" />
                              <span>PMC Ticket</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleContributionAction(e, contrib.id, 'resolve')}
                              disabled={actionLoadingId === `${contrib.id}-resolve`}
                              className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#065f46] text-[10.5px] font-bold flex items-center justify-center gap-1 border border-emerald-300 cursor-pointer transition-colors"
                              title="Mark repaired and resolved"
                            >
                              <Check className="w-3 h-3 text-emerald-700" />
                              <span>Resolve</span>
                            </button>
                          </>
                        ) : (
                          <div className="w-full py-1 text-center text-[10.5px] font-bold text-emerald-700 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verified Repaired &amp; Closed</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedPhotoForModal(contrib)}
                          className="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Maximize2 className="w-3 h-3 text-slate-600" />
                          <span>View</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )
            )}

            {/* Standard Hotspots Stream (when not on audits tab) */}
            {filterSource !== 'audits' && filteredHotspots.map(h => {
              const isSelected = h.id === selectedHotspotId;
              const isDistress = h.source === 'erss_distress' || h.severity === 'critical';
              const isResolved = h.status === 'resolved';

              return (
                <div
                  key={h.id}
                  onClick={() => onSelectHotspot(h)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isDistress && !isResolved
                      ? 'bg-red-50/95 border-red-600 ring-2 ring-red-600 shadow-md animate-pulse'
                      : isSelected
                      ? 'bg-blue-50/90 border-[#1e3a8a] shadow-md ring-2 ring-[#1e3a8a]/40'
                      : isResolved
                      ? 'bg-emerald-50/50 border-emerald-200 opacity-80'
                      : 'bg-white/85 border-black/10 hover:bg-white hover:border-black/20 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xs font-bold leading-tight ${
                        isDistress
                          ? 'text-[#dc2626]'
                          : isResolved
                          ? 'text-[#065f46]'
                          : 'text-[#0f172a]'
                      }`}
                    >
                      {h.title}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onFlyTo([h.lng, h.lat]);
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#475569] shrink-0 ml-2 cursor-pointer"
                      title="Fly to location on map"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#1e3a8a]" />
                    </button>
                  </div>

                  <div className="text-[11.5px] text-[#475569] line-clamp-2 mb-3 leading-snug">
                    {h.description}
                  </div>

                  {/* Ward & Status Tag */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-[rgba(15,23,42,0.06)] text-[10.5px] font-mono-numbers">
                    <span className="font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#334155]">
                      {h.ward || 'Pune Region'} · {h.source === 'erss_distress' ? 'ERSS 112' : h.source === 'osint_prior' ? 'OSINT' : 'Commuter'}
                    </span>

                    <span
                      className={`font-bold px-2 py-0.5 rounded ${
                        isResolved
                          ? 'bg-emerald-100 text-[#065f46]'
                          : h.status === 'triaged'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {h.status.toUpperCase()}
                    </span>
                  </div>

                  {/* High-Contrast Inline Action Buttons (Dispatch, Ticket, Resolve, AI Brief) */}
                  <div className="flex items-center gap-1.5 pt-2.5">
                    {!isResolved && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => handleInlineAction(e, h.id, 'dispatch_patrol')}
                          disabled={actionLoadingId === `${h.id}-dispatch_patrol`}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] border border-blue-200 text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                          title="Dispatch nearest Damini Patrol"
                        >
                          <Siren className="w-3 h-3 text-blue-700" />
                          <span>Dispatch</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleInlineAction(e, h.id, 'issue_pmc_ticket')}
                          disabled={actionLoadingId === `${h.id}-issue_pmc_ticket`}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                          title="Generate official PMC Civic Ticket"
                        >
                          <FileText className="w-3 h-3 text-amber-700" />
                          <span>PMC Ticket</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleInlineAction(e, h.id, 'resolve')}
                          disabled={actionLoadingId === `${h.id}-resolve`}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#065f46] border border-emerald-300 text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                          title="Mark Hazard Resolved (Syncs Live to Commuter Web)"
                        >
                          <Check className="w-3 h-3 text-emerald-700" />
                          <span>Resolve</span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectHotspot(h)}
                      className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shrink-0"
                      title="Open full incident details and AI Civic Brief"
                    >
                      <Eye className="w-3 h-3 text-slate-600" />
                      <span>AI Brief</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3D Buildings Quick Toggle */}
        <button
          onClick={onToggle3D}
          className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
            is3DBuildings ? 'bg-blue-50 text-[#1e3a8a] border-blue-300' : 'bg-white text-[#475569] border-black/10 hover:border-black/20'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{is3DBuildings ? 'Disable 3D Building Extrusions' : 'Enable 3D Building Extrusions'}</span>
        </button>
      </div>

      {/* Lightbox Modal for Photo Audit Inspection */}
      {selectedPhotoForModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm pointer-events-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-700" />
                <span className="font-bold text-sm text-slate-900">
                  📷 {selectedPhotoForModal.corridorName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhotoForModal(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex flex-col gap-4">
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 max-h-[340px] flex items-center justify-center">
                <img
                  src={selectedPhotoForModal.imageDataUrl}
                  alt={selectedPhotoForModal.corridorName}
                  className="max-h-[340px] w-auto object-contain"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/80 text-white font-mono-numbers text-xs font-bold border border-white/20">
                  {selectedPhotoForModal.estimatedLuxBand}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">Photometric Rating</span>
                  <span className="text-emerald-800 font-mono-numbers text-sm">
                    {selectedPhotoForModal.aiBrightnessScore}% AI Visibility Score
                  </span>
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  {selectedPhotoForModal.aiSummary}
                </div>
                {selectedPhotoForModal.detectedSignals && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedPhotoForModal.detectedSignals.map((sig, idx) => (
                      <span key={idx} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-800 border border-slate-200">
                        {sig}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50/50">
              <button
                type="button"
                onClick={() => setSelectedPhotoForModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close Inspector
              </button>
              {selectedPhotoForModal.status !== 'resolved' && (
                <button
                  type="button"
                  onClick={(e) => {
                    handleContributionAction(e, selectedPhotoForModal.id, 'issue_pmc_ticket');
                    setSelectedPhotoForModal(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-500 shadow cursor-pointer"
                >
                  Issue Municipal Ticket
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
