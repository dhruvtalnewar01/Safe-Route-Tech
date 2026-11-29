import React from 'react';
import { X, Lock, Trash2, Clock, ShieldCheck, FileText } from 'lucide-react';

interface VaultEntry {
  type: 'trusted_checkin' | 'sos_distress';
  timestamp: string;
  hash: string;
  details: string;
}

interface PrivacyVaultDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  logs: VaultEntry[];
  retentionPeriod: '24h' | '7d' | '30d';
  onChangeRetention: (period: '24h' | '7d' | '30d') => void;
  onInstantWipe: () => void;
}

export const PrivacyVaultDrawer: React.FC<PrivacyVaultDrawerProps> = ({
  isOpen,
  onClose,
  logs,
  retentionPeriod,
  onChangeRetention,
  onInstantWipe
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/35 backdrop-blur-[2px]">
      <div className="bg-white/95 backdrop-blur-xl w-full max-w-[460px] h-full mr-0 sm:mr-4 my-0 sm:my-4 p-6 sm:p-7 sm:rounded-2xl flex flex-col justify-between shadow-2xl border border-slate-200 overflow-y-auto">
        
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-[#065f46] shrink-0">
                <Lock className="w-5 h-5 text-[#065f46]" strokeWidth={2.4} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 leading-tight">Privacy & Evidence Vault</h3>
                <p className="text-xs sm:text-sm font-bold text-slate-600">Client-side SHA-256 hash log</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              title="Close Vault"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Retention controls */}
          <div className="mt-4">
            <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider block mb-2.5">
              Client Data Retention Setting
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['24h', '7d', '30d'] as const).map(p => (
                <button
                  key={p}
                  onClick={() => onChangeRetention(p)}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black border-2 transition-all cursor-pointer ${
                    retentionPeriod === p
                      ? 'bg-emerald-50 border-[#065f46] text-[#065f46] shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {p === '24h' ? '24h Wipe' : p === '7d' ? '7 Days' : '30 Days'}
                </button>
              ))}
            </div>
          </div>

          {/* Evidence Logs List */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider">
                Cryptographic Evidence Entries ({logs.length})
              </label>
              {logs.length > 0 && (
                <button
                  onClick={onInstantWipe}
                  className="text-xs sm:text-sm text-red-600 font-black hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Instant Wipe
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 text-center text-sm font-bold text-slate-600">
                No emergency check-ins or distress packets logged on this device yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto">
                {logs.map((log, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-white border-2 border-slate-200 text-sm shadow-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`font-black text-sm ${log.type === 'sos_distress' ? 'text-red-600' : 'text-[#065f46]'}`}>
                        {log.type === 'sos_distress' ? 'ERSS 112 Priority Distress' : 'Trusted Check-In Dispatched'}
                      </span>
                      <span className="font-mono-numbers text-xs font-extrabold text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800 mb-2 leading-relaxed">{log.details}</div>
                    <div className="font-mono text-xs font-bold text-slate-600 bg-slate-100 p-2 rounded-lg break-all border border-slate-200">
                      SHA-256: {log.hash}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Security pledge */}
        <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs sm:text-sm font-extrabold text-emerald-950 leading-relaxed flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-700 mt-0.5" />
          <span>
            Zero-Knowledge Architecture: No device IMEI, phone numbers, or unhashed identifiers leave your browser unencrypted.
          </span>
        </div>
      </div>
    </div>
  );
};
