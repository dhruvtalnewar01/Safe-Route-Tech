import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Siren,
  FileCheck2,
  CheckCircle,
  AlertOctagon,
  Clock,
  Building,
  UserCheck
} from 'lucide-react';
import { Hotspot } from '@saferoute/data';
import { getApiUrl } from '../config';

interface CivicTriageModalProps {
  hotspot: Hotspot | null;
  onClose: () => void;
  onActionComplete: () => void;
}

export const CivicTriageModal: React.FC<CivicTriageModalProps> = ({
  hotspot,
  onClose,
  onActionComplete
}) => {
  const [brief, setBrief] = useState<{
    rootCause: string;
    communityImpact: string;
    recommendedAction: string;
    responsibleDepartment: string;
  } | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Fetch OpenAI Civic Action Dispatch Brief
  useEffect(() => {
    if (!hotspot) {
      setBrief(null);
      return;
    }

    setLoadingBrief(true);
    fetch(`${getApiUrl()}/api/authority/brief`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hotspotId: hotspot.id })
    })
      .then(res => res.json())
      .then(data => setBrief(data))
      .catch(err => console.warn('Civic brief fetch failed:', err))
      .finally(() => setLoadingBrief(false));
  }, [hotspot]);

  if (!hotspot) return null;

  const handleExecuteAction = async (action: 'dispatch_patrol' | 'issue_pmc_ticket' | 'resolve') => {
    setActionInProgress(action);
    setActionSuccess(null);

    try {
      const res = await fetch(`${getApiUrl()}/api/authority/hotspots/${hotspot.id}/action`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (res.ok) {
        const result = await res.json();
        if (action === 'dispatch_patrol') {
          setActionSuccess(`Nearest Damini Patrol unit dispatched to coordinates [${hotspot.lng}, ${hotspot.lat}].`);
        } else if (action === 'issue_pmc_ticket') {
          setActionSuccess(`SLA Work Order Ticket issued: ${result.ticketId || hotspot.pmcTicketId}.`);
        } else if (action === 'resolve') {
          setActionSuccess('Hazard marked resolved. Commuter routes live-recalculated to high-visibility green.');
        }

        setTimeout(() => {
          onActionComplete();
        }, 1200);
      } else {
        alert('Action execution failed. Please retry.');
      }
    } catch (err) {
      console.error('Error executing civic action:', err);
      alert('Network error executing action.');
    } finally {
      setActionInProgress(null);
    }
  };

  const isResolved = hotspot.status === 'resolved';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="liquid-glass w-[520px] max-w-full p-6 shadow-2xl flex flex-col gap-4 border-white/95 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1e3a8a]/10 flex items-center justify-center">
              <Siren className="w-4 h-4 text-[#1e3a8a]" strokeWidth={2} />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0f172a]">{hotspot.title}</div>
              <div className="text-[11px] text-[#64748b] font-mono-numbers">
                {hotspot.pmcTicketId || 'PMC-2026-PENDING'} · Ward: {hotspot.ward}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="liquid-glass-btn w-7 h-7 flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f172a]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Severity & SLA Info */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono-numbers">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-[#64748b] font-medium">Severity Level</div>
            <div className="font-bold text-[#dc2626] uppercase mt-0.5">{hotspot.severity}</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-[#64748b] font-medium">Corroboration</div>
            <div className="font-bold text-[#0f172a] mt-0.5">{hotspot.corroborationCount} Commuters</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-[#64748b] font-medium">Status</div>
            <div className={`font-bold mt-0.5 ${isResolved ? 'text-[#065f46]' : 'text-amber-600'}`}>
              {hotspot.status.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Raw Incident Description */}
        <div className="p-3 rounded-xl bg-white/80 border border-slate-200 text-xs text-[#334155] leading-relaxed">
          <div className="text-[10px] font-semibold text-[#64748b] uppercase tracking-wider mb-1">
            Report Description
          </div>
          {hotspot.description}
        </div>

        {/* OpenAI Civic Dispatch Brief */}
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/90 text-xs flex flex-col gap-2.5">
          <div className="text-[10.5px] font-bold text-[#1e3a8a] uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#1e3a8a]" />
              Civic Dispatch & Resolution Brief
            </span>
            {loadingBrief && <span className="text-[10px] font-normal animate-pulse">Generating...</span>}
          </div>

          {brief ? (
            <>
              <div>
                <span className="font-bold text-[#0f172a]">Root Cause: </span>
                <span className="text-[#334155]">{brief.rootCause}</span>
              </div>
              <div>
                <span className="font-bold text-[#0f172a]">Community Impact: </span>
                <span className="text-[#334155]">{brief.communityImpact}</span>
              </div>
              <div>
                <span className="font-bold text-[#0f172a]">Actionable Recommendation: </span>
                <span className="text-[#334155]">{brief.recommendedAction}</span>
              </div>
              <div className="pt-1 border-t border-blue-200/60 font-mono-numbers text-[10.5px] text-[#1e3a8a] font-semibold flex items-center gap-1">
                <Building className="w-3 h-3" />
                <span>Department: {brief.responsibleDepartment}</span>
              </div>
            </>
          ) : (
            <div className="text-[11px] text-[#64748b]">
              Loading municipal impact assessment and patrol directives...
            </div>
          )}
        </div>

        {/* Success message */}
        {actionSuccess && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-[#065f46] font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#10b981]" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* 3 Live Closed-Loop Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[rgba(15,23,42,0.06)]">
          {/* Action 1: Dispatch Damini Patrol */}
          <button
            onClick={() => handleExecuteAction('dispatch_patrol')}
            disabled={actionInProgress !== null}
            className="liquid-glass-btn liquid-btn-primary py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1 text-center"
          >
            <Siren className="w-4 h-4" />
            <span className="leading-tight">Dispatch Damini</span>
          </button>

          {/* Action 2: Create PMC Ticket */}
          <button
            onClick={() => handleExecuteAction('issue_pmc_ticket')}
            disabled={actionInProgress !== null}
            className="liquid-glass-btn py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1 text-center text-[#1e3a8a] border-blue-200"
          >
            <FileCheck2 className="w-4 h-4" />
            <span className="leading-tight">Issue PMC Ticket</span>
          </button>

          {/* Action 3: Resolve Hazard */}
          <button
            onClick={() => handleExecuteAction('resolve')}
            disabled={actionInProgress !== null || isResolved}
            className="liquid-glass-btn liquid-btn-success py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1 text-center"
          >
            <CheckCircle className="w-4 h-4" />
            <span className="leading-tight">{isResolved ? 'Resolved' : 'Resolve Hazard'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
