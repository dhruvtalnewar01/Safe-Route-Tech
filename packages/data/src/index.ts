export interface PunePlace {
  id: string;
  name: string;
  category: string;
  lng: number;
  lat: number;
  ward?: string;
}

export interface PuneHelpPoint {
  id: string;
  name: string;
  type: 'police_station' | 'hospital' | 'pharmacy' | 'metro_station';
  lng: number;
  lat: number;
  is24x7: boolean;
  contact?: string;
  address: string;
}

export interface LightingCell {
  cellId: string;
  center: [number, number];
  daytimeLux: number;
  lateNightLux: number;
  openShopsLive: number;
  openShopsLateNight: number;
  cctvCoverageRatio: number;
  status: string;
  prabhag: string;
}

export interface Hotspot {
  id: string;
  title: string;
  category: 'broken_streetlight' | 'dark_bus_stop' | 'broken_footpath' | 'harassment_loitering' | 'blind_underpass';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  lng: number;
  lat: number;
  ward: string;
  corroborationCount: number;
  status: 'active' | 'triaged' | 'resolved';
  source: 'commuter_verified' | 'osint_prior' | 'erss_distress';
  createdAt: string;
  expiresAt: string;
  pmcTicketId?: string;
}

export interface VisualContribution {
  id: string;
  lat: number;
  lng: number;
  corridorName: string;
  imageDataUrl: string; // compressed WebP/JPEG max 800px wide, EXIF-stripped
  captureMode: 'live_camera' | 'upload';
  pixelMeanLuma: number; // 0-255
  darkPixelRatio: number; // 0-100%
  brightSpotRatio?: number; // 0-100%
  aiBrightnessScore: number; // 0-100
  estimatedLuxBand: string; // e.g. "~4 lux · Severe Darkness", "~18 lux · Dim", "~48 lux · Well-Lit"
  visibilityVerdict: 'HIGH_VISIBILITY' | 'MODERATE_CAUTION' | 'LOW_VISIBILITY_HAZARD';
  detectedStreetlights: 'working' | 'flickering' | 'broken' | 'none_visible';
  detectedSignals: string[]; // max 4 verifiable observations
  aiSummary: string; // max 24 words
  recommendedDepartment?: 'PMC Electrical' | 'PMC Roads' | 'Damini Patrol' | 'None';
  createdAt: string;
  expiresAt: string; // +7 days
  status: 'active' | 'resolved';
  userNote?: string;
}

export interface FeltOffSignal {
  id: string;
  lat: number;
  lng: number;
  corridorId?: string;
  corridorName: string;
  anonymousSessionHash: string;
  optionalCue: 'Staring / Loitering' | 'Unlit Corner' | 'Following / Bike Slowdown' | 'Isolated Stretch' | 'Gut Feeling';
  createdAt: string;
  expiresAt: string; // +60 mins rolling window
}

export interface FeltOffCluster {
  clusterId: string;
  id?: string;
  lat: number;
  lng: number;
  corridorName: string;
  uniqueCount: number; // 1, 2, 3+
  sessionHashes: string[];
  status: 'watching_1' | 'caution_2' | 'escalated_authority_3' | 'resolved';
  escalatedAt?: string;
  linkedHotspotId?: string;
  cues: string[];
  updatedAt: string;
}

export interface CorridorFootsteps {
  corridorKey: string;
  timestamp: string;
  rawCount: number;
  isAbovePrivacyFloor: boolean;
  displayLabel: string;
  activityLevel: 'HIGH' | 'MODERATE' | 'QUIET';
}

export interface RouteOption {
  id: string;
  name: string;
  corridorType: 'safe' | 'caution' | 'danger';
  label: string;
  distanceMeters: number;
  durationSeconds: number;
  lightingScore: number;
  openShopsCount: number;
  helpPointsCount: number;
  hazardFlagsCount: number;
  explanation: string;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  steps?: Array<{
    instruction: string;
    distance: number;
    duration: number;
  }>;
  footsteps30m?: {
    rawCount: number;
    isAbovePrivacyFloor: boolean;
    displayLabel: string;
    activityLevel: 'HIGH' | 'MODERATE' | 'QUIET';
  };
  nearbyVisualAudits?: Array<{
    id: string;
    imageDataUrl: string;
    aiBrightnessScore: number;
    estimatedLuxBand: string;
    visibilityVerdict: string;
    createdAt: string;
  }>;
}

export interface PatrolUnit {
  id: string;
  callsign: string;
  vehicleNumber: string;
  officerInCharge: string;
  currentLng: number;
  currentLat: number;
  targetLng?: number;
  targetLat?: number;
  heading: number;
  speedKmH: number;
  status: 'patrolling' | 'dispatched' | 'at_scene';
  zone: string;
  assignedHotspotId?: string;
}

export interface DistressAlert {
  id: string;
  type: 'sos_distress' | 'trusted_checkin';
  timestamp: string;
  lng: number;
  lat: number;
  accuracyMeters: number;
  emergencyType: string;
  hashSignature: string;
  status: 'active' | 'dispatched' | 'closed';
  anonymousId: string;
}

export interface RiskCorridorFeature {
  type: 'Feature';
  id: string;
  properties: {
    id: string;
    corridorName: string;
    riskScore: number;
    severity: number;
    rootCause: string;
    activeReports: number;
    status: 'active' | 'patrolling' | 'resolved';
    ward: string;
  };
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
}

export interface RiskCorridorCollection {
  type: 'FeatureCollection';
  features: RiskCorridorFeature[];
}

import punePlacesData from '../pune-places.json';
import puneHelpPointsData from '../pune-help-points.json';
import puneLightingCellsData from '../pune-lighting-cells.json';
import puneHotspotsData from '../pune-hotspots.json';
import puneRiskCorridorsData from '../pune-risk-corridors.json';
import puneFallbackRoutesData from '../pune-fallback-routes.json';
import puneVisualContributionsData from '../pune-visual-contributions.json';

// Export typed datasets
export const punePlaces: PunePlace[] = punePlacesData as any;
export const puneHelpPoints: PuneHelpPoint[] = puneHelpPointsData as any;
export const puneLightingCells: LightingCell[] = puneLightingCellsData as any;
export const puneHotspots: Hotspot[] = puneHotspotsData as any;
export const puneRiskCorridors: RiskCorridorCollection = puneRiskCorridorsData as any;
export const puneVisualContributions: VisualContribution[] = puneVisualContributionsData as any;
export const puneFallbackRoutes: Record<string, {
  origin: { name: string; coords: [number, number] };
  destination: { name: string; coords: [number, number] };
  routes: RouteOption[];
}> = puneFallbackRoutesData as any;
