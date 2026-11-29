import React, { useState } from 'react';
import {
  ShieldAlert,
  X,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Sparkles,
  Shield,
  Send,
  Users
} from 'lucide-react';
import { getApiUrl } from '../../config';

interface SomethingFeltOffModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCoords?: [number, number];
  currentCorridorName?: string;
  onSignalLogged?: (data: any) => void;
}

const CUE_OPTIONS = [
  'Staring / Loitering',
  'Unlit Corner',
  'Following / Bike Slowdown',
  'Isolated Stretch',
  'Gut Feeling'
] as const;

export const SomethingFeltOffModal: React.FC<SomethingFeltOffModalProps> = ({
  isOpen,
  onClose,
  currentCoords = [73.8415, 18.5246],
  currentCorridorName = 'FC Road',
  onSignalLogged
}) => {
  const [selectedCue, setSelectedCue] = useState<typeof CUE_OPTIONS[number]>('Gut Feeling');
  const [simulateDistinct, setSimulateDistinct] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  // Quorum state
  const [lastQuorumResponse, setLastQuorumResponse] = useState<{
    uniqueCount: number;
    clusterStatus: string;
    message: string;
    isEscalated: boolean;
    isCaution: boolean;
  } | null>(null);

  const handleLogSignal = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/felt-off`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: currentCoords[1],
          lng: currentCoords[0],
          corridorName: currentCorridorName,
          optionalCue: selectedCue,
          sessionHash: `commuter_${window.navigator.userAgent.length}`,
          demoSimulateDistinctUser: simulateDistinct
        })
      });

      if (res.ok) {
        const data = await res.json();
        setLastQuorumResponse(data);
        if (onSignalLogged) {
          onSignalLogged(data);
        }
      } else {
        alert('Could not record signal. Please check server connectivity.');
      }
    } catch (err) {
      console.error('[FeltOff] Error posting signal:', err);
      alert('Network error logging felt-off signal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[3px] transition-all">
      <div className="bg-white/95 backdrop-blur-xl w-full max-w-[440px] rounded-3xl p-6 sm:p-7 shadow-2xl border-2 border-rose-200/80 flex flex-col gap-5 animate-scale-up">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-rose-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-700 shrink-0 shadow-sm">
              <ShieldAlert className="w-6 h-6 text-rose-600" strokeWidth={2.4} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">Something Felt Off Here</h3>
              <p className="text-xs font-bold text-slate-500">Silent 3-Tap Collective Quorum · Zero PII</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            title="Close Sheet"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic 3-Step Quorum Progress Bar */}
        <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200">
          <div className="flex items-center justify-between text-xs sm:text-sm font-black mb-2 text-rose-950">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <Users className="w-4 h-4 text-rose-600" />
              Collective Corroboration
            </span>
            <span className="font-mono text-sm font-black text-rose-700">
              {lastQuorumResponse ? `${lastQuorumResponse.uniqueCount} / 3` : '0 / 3 Reports'}
            </span>
          </div>

          {/* 3 Step Pill Segments */}
          <div className="grid grid-cols-3 gap-2">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                lastQuorumResponse && lastQuorumResponse.uniqueCount >= 1
                  ? 'bg-rose-500 shadow-xs'
                  : 'bg-rose-200'
              }`}
            />
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                lastQuorumResponse && lastQuorumResponse.uniqueCount >= 2
                  ? 'bg-amber-500 shadow-xs'
                  : 'bg-rose-200'
              }`}
            />
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                lastQuorumResponse && lastQuorumResponse.uniqueCount >= 3
                  ? 'bg-red-700 shadow-xs animate-pulse'
                  : 'bg-rose-200'
              }`}
            />
          </div>

          {/* Calming Feedback Message */}
          <div className="mt-3 text-xs sm:text-sm font-bold text-slate-800 leading-snug">
            {lastQuorumResponse ? (
              <span className={lastQuorumResponse.isEscalated ? 'text-red-700 font-black' : 'text-slate-800'}>
                {lastQuorumResponse.message}
              </span>
            ) : (
              <span>
                You’re never overreacting. If 3 independent women commuters log discomfort within 60 minutes, SafeRoute automatically escalates proactive Damini patrols to this stretch.
              </span>
            )}
          </div>
        </div>

        {/* Optional Cue Chips */}
        <div>
          <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider block mb-2">
            What Caught Your Attention? (Optional)
          </label>
          <div className="flex flex-wrap gap-2">
            {CUE_OPTIONS.map((cue) => {
              const isSelected = selectedCue === cue;
              return (
                <button
                  key={cue}
                  type="button"
                  onClick={() => setSelectedCue(cue)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                  }`}
                >
                  {cue}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1-Tap Log Button */}
        <button
          type="button"
          onClick={handleLogSignal}
          disabled={isSubmitting}
          className="w-full py-4 px-5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-sm sm:text-base font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-rose-600/20 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          <ShieldAlert className="w-5 h-5" />
          <span>{isSubmitting ? 'Logging Quietly...' : 'Log Anonymously (1-Tap)'}</span>
        </button>

        {/* Demo Mode Toggle for Quick Testing (1/3 -> 2/3 -> 3/3) */}
        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-600">
            <input
              type="checkbox"
              checked={simulateDistinct}
              onChange={(e) => setSimulateDistinct(e.target.checked)}
              className="w-4 h-4 rounded text-rose-600 border-slate-300 focus:ring-rose-500"
            />
            <span>Demo Mode: Simulate Independent Commuter</span>
          </label>
          <span className="text-[11px] font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
            3-Tap Demo
          </span>
        </div>
      </div>
    </div>
  );
};
