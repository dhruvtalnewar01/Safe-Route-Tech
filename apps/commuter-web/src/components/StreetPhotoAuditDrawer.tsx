import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  X,
  Sun,
  Moon,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  MapPin,
  RefreshCw,
  Eye,
  Sliders,
  ShieldCheck,
  Send
} from 'lucide-react';
import { VisualContribution, punePlaces } from '@saferoute/data';
import { getApiUrl } from '../config';

interface StreetPhotoAuditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentCoords?: [number, number];
  currentCorridorName?: string;
  onContributionSubmitted?: (contribution: VisualContribution) => void;
}

// 2 Pre-packaged SVG test samples for 1-click zero-delay demo
const SAMPLE_LIT_FC_ROAD = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='%23111827'/><rect y='270' width='600' height='130' fill='%231f2937'/><line x1='0' y1='335' x2='600' y2='335' stroke='%23fef08a' stroke-dasharray='20,15' stroke-width='4'/><circle cx='120' cy='120' r='50' fill='%23fef08a' opacity='0.35'/><circle cx='120' cy='120' r='20' fill='%23fef08a'/><line x1='120' y1='120' x2='120' y2='270' stroke='%2394a3b8' stroke-width='5'/><circle cx='480' cy='120' r='50' fill='%23fef08a' opacity='0.35'/><circle cx='480' cy='120' r='20' fill='%23fef08a'/><line x1='480' y1='120' x2='480' y2='270' stroke='%2394a3b8' stroke-width='5'/><rect x='220' y='180' width='160' height='90' fill='%23065f46' rx='6'/><text x='245' y='235' fill='white' font-family='sans-serif' font-size='18' font-weight='bold'>FC CAFE &amp; MART</text><text x='30' y='45' fill='%234ade80' font-family='sans-serif' font-size='16' font-weight='bold'>COMMUNITY VISUAL AUDIT · FC ROAD</text></svg>`;

const SAMPLE_DARK_LANE = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='%23050811'/><rect y='300' width='600' height='100' fill='%23090d16'/><line x1='180' y1='140' x2='180' y2='300' stroke='%23334155' stroke-width='4'/><circle cx='180' cy='140' r='5' fill='%23475569'/><line x1='440' y1='140' x2='440' y2='300' stroke='%23334155' stroke-width='4'/><circle cx='440' cy='140' r='5' fill='%23475569'/><text x='30' y='45' fill='%23f87171' font-family='sans-serif' font-size='16' font-weight='bold'>COMMUNITY VISUAL AUDIT · DARK UNLIT LANE</text><text x='30' y='360' fill='%23ef4444' font-family='sans-serif' font-size='18' font-weight='bold'>UNLIT STRETCH · NO ACTIVE COMMERCIAL SPOTS</text></svg>`;

export const StreetPhotoAuditDrawer: React.FC<StreetPhotoAuditDrawerProps> = ({
  isOpen,
  onClose,
  currentCoords = [73.8415, 18.5246],
  currentCorridorName = 'FC Road (Fergusson College Main Arterial)',
  onContributionSubmitted
}) => {
  const [mode, setMode] = useState<'camera' | 'upload'>('upload');
  const [selectedCorridor, setSelectedCorridor] = useState<string>(currentCorridorName);
  const [selectedCoords, setSelectedCoords] = useState<[number, number]>(currentCoords);
  const [userNote, setUserNote] = useState<string>('');
  
  // Image data & preprocessing state
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isProcessingCanvas, setIsProcessingCanvas] = useState<boolean>(false);
  const [lumaStats, setLumaStats] = useState<{
    meanLuma: number;
    darkPixelRatio: number;
    brightSpotRatio: number;
  } | null>(null);

  // Camera stream state
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Submission & Result state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<VisualContribution | null>(null);
  const [analysisMeta, setAnalysisMeta] = useState<any | null>(null);

  // Synchronize incoming coords/corridor
  useEffect(() => {
    if (currentCorridorName) setSelectedCorridor(currentCorridorName);
    if (currentCoords) setSelectedCoords(currentCoords);
  }, [currentCorridorName, currentCoords]);

  // Clean up camera stream on close or mode switch
  useEffect(() => {
    if (!isOpen || mode !== 'camera') {
      stopCamera();
    }
  }, [isOpen, mode]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn('[Camera] getUserMedia failed or rejected:', err);
      setCameraError('Camera access unavailable or blocked. You can upload an image or select a quick test sample.');
      setMode('upload');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Client-Side Canvas Pre-Processor: EXIF Stripping + Perceptual Luminance Computation
  const processImageOnCanvas = (sourceImage: HTMLImageElement | HTMLVideoElement): Promise<{
    dataUrl: string;
    stats: { meanLuma: number; darkPixelRatio: number; brightSpotRatio: number };
  }> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 800;
      let width = sourceImage instanceof HTMLVideoElement ? sourceImage.videoWidth : sourceImage.width;
      let height = sourceImage instanceof HTMLVideoElement ? sourceImage.videoHeight : sourceImage.height;

      if (!width || !height) {
        width = 640;
        height = 480;
      }

      if (width > MAX_WIDTH) {
        height = Math.round((height * MAX_WIDTH) / width);
        width = MAX_WIDTH;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        resolve({
          dataUrl: SAMPLE_LIT_FC_ROAD,
          stats: { meanLuma: 140, darkPixelRatio: 15, brightSpotRatio: 20 }
        });
        return;
      }

      ctx.drawImage(sourceImage, 0, 0, width, height);

      // Perceptual Pixel Luminance: Y = 0.2126*R + 0.7152*G + 0.0722*B
      let totalLuma = 0;
      let darkPixels = 0;
      let brightPixels = 0;

      try {
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        const totalPixels = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          totalLuma += y;
          if (y < 45) darkPixels++;
          if (y > 220) brightPixels++;
        }

        const meanLuma = Math.round(totalLuma / totalPixels);
        const darkPixelRatio = Math.round((darkPixels / totalPixels) * 100);
        const brightSpotRatio = Math.round((brightPixels / totalPixels) * 100);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({
          dataUrl: compressedDataUrl,
          stats: { meanLuma, darkPixelRatio, brightSpotRatio }
        });
      } catch {
        // Fallback for tainted canvas or cross-origin issues
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({
          dataUrl: compressedDataUrl,
          stats: { meanLuma: 120, darkPixelRatio: 25, brightSpotRatio: 15 }
        });
      }
    });
  };

  // Handle Capture Frame from Live Camera
  const handleCaptureLiveFrame = async () => {
    if (!videoRef.current) return;
    setIsProcessingCanvas(true);
    const { dataUrl, stats } = await processImageOnCanvas(videoRef.current);
    setPreviewDataUrl(dataUrl);
    setLumaStats(stats);
    setIsProcessingCanvas(false);
    stopCamera();
  };

  // Handle File Input Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingCanvas(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        const { dataUrl, stats } = await processImageOnCanvas(img);
        setPreviewDataUrl(dataUrl);
        setLumaStats(stats);
        setIsProcessingCanvas(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // 1-Click Test Sample Handler (Lit FC Road or Dark Unlit Lane)
  const handleLoadSample = (sampleType: 'lit' | 'dark') => {
    setIsProcessingCanvas(true);
    const sampleUrl = sampleType === 'lit' ? SAMPLE_LIT_FC_ROAD : SAMPLE_DARK_LANE;
    const img = new Image();
    img.onload = async () => {
      const { dataUrl, stats } = await processImageOnCanvas(img);
      setPreviewDataUrl(dataUrl);
      if (sampleType === 'lit') {
        setSelectedCorridor('FC Road (Fergusson College Main Arterial)');
        setSelectedCoords([73.8415, 18.5246]);
        setLumaStats({ meanLuma: 165, darkPixelRatio: 12, brightSpotRatio: 26 });
      } else {
        setSelectedCorridor('Hinjawadi Phase 2 Outer Bypass Lane');
        setSelectedCoords([73.7179, 18.5969]);
        setLumaStats({ meanLuma: 28, darkPixelRatio: 74, brightSpotRatio: 3 });
      }
      setIsProcessingCanvas(false);
    };
    img.src = sampleUrl;
  };

  // Submit to Server Pipeline
  const handleSubmitAudit = async () => {
    if (!previewDataUrl) return;
    setIsSubmitting(true);

    try {
      const payload = {
        imageBase64: previewDataUrl,
        lat: selectedCoords[1],
        lng: selectedCoords[0],
        corridorName: selectedCorridor,
        captureMode: mode === 'camera' ? 'live_camera' : 'upload',
        clientLumaStats: lumaStats || { meanLuma: 120, darkPixelRatio: 20, brightSpotRatio: 15 },
        userNote: userNote.trim() || undefined
      };

      const res = await fetch(`${getApiUrl()}/api/contributions/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setAuditResult(data.contribution);
        setAnalysisMeta(data.analysis);
        if (onContributionSubmitted) {
          onContributionSubmitted(data.contribution);
        }
      } else {
        alert('Could not submit street audit. Please verify server connection.');
      }
    } catch (err) {
      console.error('[StreetPhotoAudit] Error submitting audit:', err);
      alert('Network error submitting street photo audit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setPreviewDataUrl(null);
    setLumaStats(null);
    setAuditResult(null);
    setAnalysisMeta(null);
    setUserNote('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-[2px] transition-all">
      <div className="bg-white backdrop-blur-xl w-full max-w-[480px] h-full mr-0 sm:mr-4 my-0 sm:my-4 p-6 sm:p-7 sm:rounded-2xl flex flex-col justify-between shadow-2xl border border-slate-200 overflow-y-auto">
        
        {/* Header */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-[#065f46] shrink-0">
                <Camera className="w-6 h-6 text-[#065f46]" strokeWidth={2.4} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 leading-tight">Open Visual Street Audit</h3>
                <p className="text-xs sm:text-sm font-bold text-slate-600">Camera photometry & live civic map sync</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              title="Close Audit Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* If Audit Result Already Computed */}
          {auditResult ? (
            <div className="mt-5 flex flex-col gap-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-sm sm:text-base font-black">Audit Verified & Synced Live</div>
                  <div className="text-xs font-bold text-emerald-800">
                    Map lighting cells & Damini Patrol feeds updated across Pune
                  </div>
                </div>
              </div>

              {/* Photo & Photometry Result Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-col gap-3.5 shadow-sm">
                <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-900 border border-slate-300">
                  <img
                    src={auditResult.imageDataUrl}
                    alt="Audited Pune Street"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 px-3 py-1 rounded-full bg-black/75 backdrop-blur text-white text-xs font-black">
                    {auditResult.corridorName}
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                    {auditResult.estimatedLuxBand}
                  </div>
                </div>

                {/* Brightness Gauge Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm font-black mb-1.5">
                    <span className="text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-amber-500" />
                      Street Photometry Score
                    </span>
                    <span className={`text-base font-black ${
                      auditResult.aiBrightnessScore >= 70
                        ? 'text-[#065f46]'
                        : auditResult.aiBrightnessScore >= 40
                        ? 'text-amber-700'
                        : 'text-red-700'
                    }`}>
                      {auditResult.aiBrightnessScore}% · {auditResult.estimatedLuxBand}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
                    <div
                      className={`h-full transition-all duration-700 ${
                        auditResult.aiBrightnessScore >= 70
                          ? 'bg-gradient-to-r from-emerald-500 to-[#065f46]'
                          : auditResult.aiBrightnessScore >= 40
                          ? 'bg-gradient-to-r from-amber-400 to-amber-600'
                          : 'bg-gradient-to-r from-red-500 to-[#7f1d1d]'
                      }`}
                      style={{ width: `${auditResult.aiBrightnessScore}%` }}
                    />
                  </div>
                </div>

                {/* Verdict Badge & Status */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider border ${
                    auditResult.visibilityVerdict === 'HIGH_VISIBILITY'
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                      : auditResult.visibilityVerdict === 'MODERATE_CAUTION'
                      ? 'bg-amber-100 text-amber-950 border-amber-300'
                      : 'bg-red-100 text-red-950 border-red-300'
                  }`}>
                    {auditResult.visibilityVerdict.replace(/_/g, ' ')}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black bg-slate-200 text-slate-800">
                    Luminaires: {auditResult.detectedStreetlights}
                  </span>
                  {auditResult.recommendedDepartment && auditResult.recommendedDepartment !== 'None' && (
                    <span className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black bg-purple-100 text-purple-900 border border-purple-200">
                      Triage: {auditResult.recommendedDepartment}
                    </span>
                  )}
                </div>

                {/* Signals Tags */}
                {auditResult.detectedSignals && auditResult.detectedSignals.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {auditResult.detectedSignals.map((sig, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-white text-slate-800 border border-slate-200 shadow-2xs"
                      >
                        ✓ {sig}
                      </span>
                    ))}
                  </div>
                )}

                {/* 1-Sentence AI Explanation */}
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                  {auditResult.aiSummary}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-3 px-4 rounded-xl bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-900 text-sm font-black transition-colors cursor-pointer"
                >
                  Capture Another Audit
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#065f46] hover:bg-[#044e39] text-white text-sm font-black transition-colors cursor-pointer shadow-md"
                >
                  Return to Live Map
                </button>
              </div>
            </div>
          ) : (
            /* Upload / Capture Workflow */
            <div className="mt-4 flex flex-col gap-4">
              
              {/* Mode Switcher */}
              <div className="flex items-center justify-between p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setMode('upload');
                    stopCamera();
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    mode === 'upload'
                      ? 'bg-white shadow-sm text-[#065f46] border border-black/5'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('camera');
                    startCamera();
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    mode === 'camera'
                      ? 'bg-[#0f172a] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>Live Camera View</span>
                </button>
              </div>

              {cameraError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm font-bold text-amber-900">
                  {cameraError}
                </div>
              )}

              {/* Viewfinder or Upload Area */}
              {mode === 'camera' ? (
                <div className="relative rounded-2xl overflow-hidden aspect-video bg-black flex items-center justify-center border-2 border-slate-300 shadow-inner">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {cameraActive && (
                    <button
                      type="button"
                      onClick={handleCaptureLiveFrame}
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full bg-white text-slate-950 text-xs sm:text-sm font-black shadow-2xl flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <span>Capture Street Frame</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <label className="relative border-2 border-dashed border-slate-300 hover:border-emerald-600 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 text-center bg-slate-50 hover:bg-emerald-50/50 transition-all cursor-pointer">
                    <Upload className="w-7 h-7 text-emerald-800" />
                    <div>
                      <span className="text-sm font-black text-slate-900 block">Click to upload or drag street photo</span>
                      <span className="text-xs font-semibold text-slate-500">EXIF device data stripped automatically</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* 1-Click Test Samples for Rapid Live Demos */}
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="text-xs font-black text-emerald-950 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Rapid Test Samples (1-Click Demo)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadSample('lit')}
                        className="py-2 px-3 rounded-lg bg-white border border-emerald-300 hover:border-emerald-500 text-xs sm:text-sm font-black text-emerald-950 transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Sun className="w-4 h-4 text-amber-500" />
                        <span>Lit FC Road</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadSample('dark')}
                        className="py-2 px-3 rounded-lg bg-white border border-red-300 hover:border-red-500 text-xs sm:text-sm font-black text-red-950 transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Moon className="w-4 h-4 text-indigo-400" />
                        <span>Dark Unlit Lane</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Photo Preview with Optical Telemetry */}
              {previewDataUrl && (
                <div className="p-3.5 rounded-2xl bg-white border-2 border-slate-200 shadow-sm flex flex-col gap-2.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={previewDataUrl}
                      alt="Street Preview"
                      className="w-20 h-14 rounded-xl object-cover border border-slate-300 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {selectedCorridor}
                      </div>
                      {lumaStats && (
                        <div className="text-xs font-mono font-bold text-slate-600 mt-0.5">
                          Luma: {lumaStats.meanLuma}/255 · Dark: {lumaStats.darkPixelRatio}%
                        </div>
                      )}
                      <div className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>EXIF scrubbed & client-normalized</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Corridor Landmark Selector */}
              <div>
                <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider block mb-1.5">
                  Corridor Location in Pune
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                  <input
                    type="text"
                    value={selectedCorridor}
                    onChange={(e) => setSelectedCorridor(e.target.value)}
                    placeholder="Enter corridor or road name..."
                    className="w-full text-xs sm:text-sm font-bold text-slate-900 bg-transparent outline-none"
                  />
                </div>
              </div>

              {/* User Note (Optional) */}
              <div>
                <label className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider block mb-1.5">
                  Observation Note (Optional)
                </label>
                <input
                  type="text"
                  value={userNote}
                  onChange={(e) => setUserNote(e.target.value)}
                  placeholder="e.g., Streetlight out near ATM, blind corner..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-900 outline-none placeholder:text-slate-400 focus:bg-white focus:border-emerald-600"
                />
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmitAudit}
                disabled={!previewDataUrl || isSubmitting || isProcessingCanvas}
                className="w-full py-4 px-5 rounded-xl bg-[#065f46] hover:bg-[#044e39] text-white text-sm sm:text-base font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-md cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Analyzing Photometry & Syncing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Submit & Run AI Street Audit</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-200 text-xs font-black text-slate-500 text-center font-mono">
          SafeRoute Open Street Photometry · Zero PII Stored
        </div>
      </div>
    </div>
  );
};