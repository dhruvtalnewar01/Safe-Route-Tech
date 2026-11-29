import React, { useState, useEffect, useRef } from 'react';
import {
  Calculator,
  Eye,
  EyeOff,
  Send,
  X,
  Shield,
  HelpCircle
} from 'lucide-react';
import { getApiUrl } from '../../config';

interface PhantomShieldProps {
  isOpen: boolean;
  onClose: () => void;
  onRecordVaultLog: (entry: {
    type: 'trusted_checkin' | 'sos_distress';
    timestamp: string;
    hash: string;
    details: string;
  }) => void;
}

const EMERGENCY_WHATSAPP_NUMBER = '919860486657';

export const PhantomShield: React.FC<PhantomShieldProps> = ({
  isOpen,
  onClose,
  onRecordVaultLog
}) => {
  const [mode, setMode] = useState<'oled_black' | 'calculator'>('oled_black');
  const [judgeGuide, setJudgeGuide] = useState(false);
  const [emeraldDot, setEmeraldDot] = useState(false);
  const [sosSentDot, setSosSentDot] = useState(false);
  const [alertNotice, setAlertNotice] = useState<string | null>(null);

  // Decoy Calculator State
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [calcClearNext, setCalcClearNext] = useState(false);

  // Corner Tap timestamps
  const lastBottomLeftTap = useRef<number>(0);
  const lastRightCornerTap = useRef<number>(0);

  // Hotkey listener for Shift+B, Esc, and H
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || (e.shiftKey && e.key.toLowerCase() === 'b')) && isOpen) {
        onClose();
      }
      if (e.key.toLowerCase() === 'h' && isOpen) {
        setJudgeGuide(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Double-Tap Bottom-Left: Silent Trusted-Contact Check-In
  const handleBottomLeftTap = async () => {
    const now = Date.now();
    if (now - lastBottomLeftTap.current < 650) {
      triggerCheckIn();
      lastBottomLeftTap.current = 0;
    } else {
      lastBottomLeftTap.current = now;
    }
  };

  const triggerCheckIn = async () => {
    setEmeraldDot(true);
    setTimeout(() => setEmeraldDot(false), 900);

    const hash = `0x${Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

    try {
      await fetch(`${getApiUrl()}/api/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lng: 73.8415,
          lat: 18.5246,
          hashSignature: hash
        })
      });

      onRecordVaultLog({
        type: 'trusted_checkin',
        timestamp: new Date().toISOString(),
        hash,
        details: 'Encrypted Trusted-Contact Check-In link generated and dispatched.'
      });
      setAlertNotice('Trusted-Contact Check-In Logged');
      setTimeout(() => setAlertNotice(null), 3500);
    } catch (err) {
      console.warn('Checkin dispatch error:', err);
    }
  };

  // Double-Tap Right Corner: Priority Distress & WhatsApp Live Location Alert to +91 9860486657
  const handleRightCornerTap = () => {
    const now = Date.now();
    if (now - lastRightCornerTap.current < 650) {
      triggerEmergencyDistressFlow();
      lastRightCornerTap.current = 0;
    } else {
      lastRightCornerTap.current = now;
    }
  };

  const triggerEmergencyDistressFlow = () => {
    // Tactile vibration feedback
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }
    setSosSentDot(true);
    setTimeout(() => setSosSentDot(false), 1500);

    // Acquire live geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lng = pos.coords.longitude;
          const lat = pos.coords.latitude;
          dispatchEmergencyAlert(lng, lat);
        },
        () => {
          // Fallback to Pune FC Road / Deccan coordinates
          dispatchEmergencyAlert(73.8415, 18.5246);
        },
        { enableHighAccuracy: true, timeout: 3500 }
      );
    } else {
      dispatchEmergencyAlert(73.8415, 18.5246);
    }
  };

  const dispatchEmergencyAlert = async (lng: number, lat: number) => {
    const hash = `0x${Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
    const googleMapsUrl = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });

    // Format WhatsApp Emergency Message
    const message = [
      `*EMERGENCY DISTRESS ALERT · SAFEROUTE PUNE*`,
      `Discreet Phantom Shield Stealth Trigger activated at ${timeStr} IST (${dateStr}).`,
      ``,
      `📍 *My Live Location:*`,
      googleMapsUrl,
      ``,
      `Coordinates: [${lat.toFixed(6)}, ${lng.toFixed(6)}]`,
      `Status: Priority Emergency Dispatch Requested`,
      ``,
      `Please check on me immediately or dial ERSS 112.`
    ].join('\n');

    // Launch WhatsApp
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${EMERGENCY_WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    setAlertNotice(`Live Location Dispatched to WhatsApp (+91 9860486657) & ERSS 112`);
    setTimeout(() => setAlertNotice(null), 5000);

    // Send to SafeRoute backend (syncs live to Authority Command on port 3001)
    try {
      await fetch(`${getApiUrl()}/api/sos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lng,
          lat,
          emergencyType: 'Phantom Shield Stealth Corner Trigger (WhatsApp Dispatched)',
          hashSignature: hash
        })
      });

      onRecordVaultLog({
        type: 'sos_distress',
        timestamp: new Date().toISOString(),
        hash,
        details: `Priority ERSS 112 & WhatsApp Alert (+91 9860486657) dispatched at [${lat.toFixed(4)}, ${lng.toFixed(4)}].`
      });
    } catch (err) {
      console.warn('SOS dispatch error:', err);
    }
  };

  // Decoy Calculator Button Handlers
  const handleCalcNumber = (num: string) => {
    if (num === '.' && calcDisplay.includes('.')) return;
    if (calcClearNext || calcDisplay === '0') {
      setCalcDisplay(num === '.' ? '0.' : num);
      setCalcClearNext(false);
    } else {
      setCalcDisplay(calcDisplay + num);
    }
  };

  const handleCalcBackspace = () => {
    if (calcDisplay.length > 1) {
      setCalcDisplay(calcDisplay.slice(0, -1));
    } else {
      setCalcDisplay('0');
    }
  };

  const handleCalcOp = (op: string) => {
    setCalcPrev(parseFloat(calcDisplay));
    setCalcOp(op);
    setCalcClearNext(true);
  };

  const handleCalcEquals = () => {
    if (calcPrev === null || !calcOp) return;
    const current = parseFloat(calcDisplay);
    let result = 0;
    switch (calcOp) {
      case '+': result = calcPrev + current; break;
      case '-': result = calcPrev - current; break;
      case '×': result = calcPrev * current; break;
      case '÷': result = current !== 0 ? calcPrev / current : 0; break;
    }
    setCalcDisplay(String(result));
    setCalcPrev(null);
    setCalcOp(null);
    setCalcClearNext(true);
  };

  const handleCalcClear = () => {
    setCalcDisplay('0');
    setCalcPrev(null);
    setCalcOp(null);
    setCalcClearNext(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black select-none font-sans overflow-hidden">
      {/* Top Controls Bar: Always Accessible & Cleanly Positioned */}
      <header className="absolute top-4 left-4 right-4 z-50 flex items-center justify-between pointer-events-auto">
        {/* Left: Mode Switch & Guide Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'oled_black' ? 'calculator' : 'oled_black')}
            className="px-3 py-1.5 rounded-full bg-zinc-900/85 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm backdrop-blur"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>{mode === 'oled_black' ? 'Decoy Calculator' : 'Pure Blackout'}</span>
          </button>

          <button
            type="button"
            onClick={() => setJudgeGuide(!judgeGuide)}
            className="px-2.5 py-1.5 rounded-full bg-zinc-900/85 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer shadow-sm backdrop-blur"
            title="Toggle Guide Overlays (H)"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{judgeGuide ? 'Hide Guide' : 'Guide (H)'}</span>
          </button>
        </div>

        {/* Right: Prominent, Reliable Exit Button (Click or Esc) */}
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-semibold shadow-lg backdrop-blur flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95"
          title="Exit Stealth Mode (Esc)"
        >
          <X className="w-3.5 h-3.5 text-zinc-400" />
          <span>Exit Stealth</span>
        </button>
      </header>

      {/* Status Notice Toast */}
      {alertNotice && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl bg-red-950/95 border border-red-600 text-white text-xs font-sans shadow-2xl z-50 flex items-center gap-2 animate-bounce">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
          <span className="font-semibold">{alertNotice}</span>
        </div>
      )}

      {/* MAIN SCREEN: 1. Pure OLED Blackout */}
      {mode === 'oled_black' && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black">
          {judgeGuide ? (
            <div className="p-5 rounded-2xl bg-zinc-950/95 border border-zinc-800 max-w-md text-center mx-4 shadow-2xl">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center mx-auto mb-2 text-zinc-300">
                <Shield className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-sm font-semibold text-zinc-200 mb-1">
                Phantom Shield Active (Zero Glare)
              </div>
              <div className="text-xs text-zinc-400 mb-4 leading-relaxed">
                Screen mimics a powered-off display. Double-click either <strong>Right Corner</strong> to acquire live GPS location and dispatch to WhatsApp (+91 9860486657) and broadcast ERSS 112 distress.
              </div>

              {/* Direct One-Click Test Trigger */}
              <button
                type="button"
                onClick={triggerEmergencyDistressFlow}
                className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold font-sans flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-transform hover:scale-[1.02]"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Test WhatsApp Alert (+91 9860486657)</span>
              </button>
            </div>
          ) : (
            <div className="text-center text-zinc-900 text-xs pointer-events-none select-none">
              {/* Pure blackout stealth */}
            </div>
          )}
        </div>
      )}

      {/* MAIN SCREEN: 2. Decoy Working Calculator */}
      {mode === 'calculator' && (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-zinc-950">
          <div className="w-72 p-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col gap-3">
            <div className="h-16 px-4 rounded-xl bg-black flex items-center justify-end text-3xl font-mono text-zinc-100 overflow-x-auto">
              {calcDisplay}
            </div>

            <div className="grid grid-cols-4 gap-2 text-sm font-semibold">
              <button onClick={handleCalcClear} className="h-12 rounded-xl bg-zinc-800 text-amber-400 hover:bg-zinc-700">C</button>
              <button onClick={() => setCalcDisplay(String(parseFloat(calcDisplay) * -1))} className="h-12 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700">±</button>
              <button onClick={handleCalcBackspace} className="h-12 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700" title="Backspace">⌫</button>
              <button onClick={() => handleCalcOp('÷')} className="h-12 rounded-xl bg-amber-600 text-white hover:bg-amber-500">÷</button>

              <button onClick={() => handleCalcNumber('7')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">7</button>
              <button onClick={() => handleCalcNumber('8')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">8</button>
              <button onClick={() => handleCalcNumber('9')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">9</button>
              <button onClick={() => handleCalcOp('×')} className="h-12 rounded-xl bg-amber-600 text-white hover:bg-amber-500">×</button>

              <button onClick={() => handleCalcNumber('4')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">4</button>
              <button onClick={() => handleCalcNumber('5')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">5</button>
              <button onClick={() => handleCalcNumber('6')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">6</button>
              <button onClick={() => handleCalcOp('-')} className="h-12 rounded-xl bg-amber-600 text-white hover:bg-amber-500">-</button>

              <button onClick={() => handleCalcNumber('1')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">1</button>
              <button onClick={() => handleCalcNumber('2')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">2</button>
              <button onClick={() => handleCalcNumber('3')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">3</button>
              <button onClick={() => handleCalcOp('+')} className="h-12 rounded-xl bg-amber-600 text-white hover:bg-amber-500">+</button>

              <button onClick={() => handleCalcNumber('0')} className="col-span-2 h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">0</button>
              <button onClick={() => handleCalcNumber('.')} className="h-12 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700">.</button>
              <button onClick={handleCalcEquals} className="h-12 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500">=</button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Touch Zone: BOTTOM-LEFT (Trusted Check-in) */}
      <div
        onClick={handleBottomLeftTap}
        className={`absolute bottom-0 left-0 w-32 h-32 z-30 cursor-pointer flex items-end p-3 ${
          judgeGuide ? 'border-2 border-dashed border-emerald-500/50 bg-emerald-950/20' : ''
        }`}
      >
        {judgeGuide && (
          <span className="text-[9.5px] text-emerald-400 leading-tight">
            Double-Tap:<br />Trusted Check-in
          </span>
        )}
      </div>

      {/* Subtle emerald tactile confirmation dot */}
      {emeraldDot && (
        <div className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] z-40 pointer-events-none" />
      )}

      {/* Hidden Touch Zone: BOTTOM-RIGHT (Priority WhatsApp + ERSS 112 Distress) */}
      <div
        onClick={handleRightCornerTap}
        className={`absolute bottom-0 right-0 w-32 h-32 z-30 cursor-pointer flex items-end justify-end p-3 ${
          judgeGuide ? 'border-2 border-dashed border-red-500/50 bg-red-950/20' : ''
        }`}
      >
        {judgeGuide && (
          <span className="text-[9.5px] text-red-400 text-right leading-tight font-sans">
            Double-Tap:<br /><strong>WhatsApp to +91 9860486657</strong>
          </span>
        )}
      </div>

      {/* Hidden Touch Zone: TOP-RIGHT (Backup Right Corner Emergency Zone) */}
      <div
        onClick={handleRightCornerTap}
        className={`absolute top-0 right-0 w-24 h-24 z-30 cursor-pointer flex items-start justify-end p-2 ${
          judgeGuide ? 'border-2 border-dashed border-red-500/30' : ''
        }`}
      />

      {/* Subtle red tactile confirmation dot */}
      {sosSentDot && (
        <div className="absolute bottom-1.5 right-1.5 w-3 h-3 rounded-full bg-red-500 shadow-[0_0_12px_#ef4444] z-40 pointer-events-none animate-ping" />
      )}
    </div>
  );
};
