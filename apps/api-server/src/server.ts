import http from 'http';
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  punePlaces,
  puneHelpPoints,
  puneLightingCells,
  Hotspot,
  DistressAlert,
  VisualContribution,
  FeltOffSignal,
  FeltOffCluster
} from '@saferoute/data';
import { db } from './db';
import { wsServer } from './websocket';
import { patrolManager } from './patrols';
import { calculateSafeRoutes } from './routing';
import {
  extractAndScrubReport,
  generateCivicActionBrief,
  generateGuardianCallScript,
  converseSafetyAI,
  analyzeStreetPhotoAudit
} from './openai';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS and JSON parsing (20MB limit for base64 street photos)
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      origin.includes('localhost') ||
      origin.includes('127.0.0.1') ||
      origin.endsWith('.vercel.app') ||
      (process.env.ALLOWED_ORIGINS && process.env.ALLOWED_ORIGINS.split(',').includes(origin))
    ) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// 1. Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'saferoute-api-server',
    port: PORT,
    wsClients: wsServer.getConnectedClientsCount(),
    dbReady: true,
    stats: db.getStats(),
    timestamp: new Date().toISOString()
  });
});

// 2. Pune Places Search (Instant autocomplete over 75+ authentic Pune places + Nominatim fallback)
app.get('/api/places', async (req: Request, res: Response) => {
  const query = String(req.query.q || '').trim().toLowerCase();
  if (!query) {
    return res.json(punePlaces.slice(0, 15));
  }

  // Exact substring matches in authentic Pune places
  const localMatches = punePlaces.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    (p.ward && p.ward.toLowerCase().includes(query))
  );

  if (localMatches.length >= 3) {
    return res.json(localMatches.slice(0, 20));
  }

  // Fallback to OSM Nominatim strictly bounded to Pune region
  try {
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&viewbox=73.68,18.68,74.02,18.40&bounded=1&q=${encodeURIComponent(query + ' Pune')}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const nominatimRes = await fetch(nominatimUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SafeRoutePune/2.0' }
    });
    clearTimeout(timeoutId);

    if (nominatimRes.ok) {
      const data: any[] = await nominatimRes.json();
      const nominatimMatches = data.map(item => ({
        id: `nom-${item.place_id}`,
        name: item.display_name.split(',').slice(0, 3).join(','),
        category: 'nominatim_search',
        lng: parseFloat(item.lon),
        lat: parseFloat(item.lat),
        ward: 'Pune Region'
      }));
      return res.json([...localMatches, ...nominatimMatches].slice(0, 20));
    }
  } catch (err) {
    console.warn('[Places] Nominatim lookup fallback failed:', err);
  }

  return res.json(localMatches);
});

// 3. Multi-Route Corridor Calculation & Composite Safety Scoring
app.post('/api/routes', async (req: Request, res: Response) => {
  try {
    const { origin, destination, originName, destName, travelMode, timeContext, preferences } = req.body;

    if (!origin || !destination || origin.length !== 2 || destination.length !== 2) {
      return res.status(400).json({ error: 'Origin and Destination must be [lng, lat] coordinate arrays.' });
    }

    const result = await calculateSafeRoutes({
      origin,
      destination,
      originName,
      destName,
      travelMode: travelMode || 'foot',
      timeContext: timeContext || 'live',
      preferences: preferences || {}
    });

    res.json(result);
  } catch (err: any) {
    console.error('[Routes] Error calculating safe corridors:', err);
    res.status(500).json({ error: 'Failed to calculate corridors', details: err?.message });
  }
});

// 4. Community Reports: List Active & Create New Condition Report
app.get('/api/reports', (req: Request, res: Response) => {
  const status = req.query.status as string;
  const hotspots = db.getHotspots({ status });
  res.json(hotspots);
});

app.post('/api/reports', async (req: Request, res: Response) => {
  try {
    const { rawDescription, category: suggestedCategory, lng, lat, ward = 'Pune Central' } = req.body;

    if (!lng || !lat) {
      return res.status(400).json({ error: 'Coordinates [lng, lat] are required for incident reporting.' });
    }

    const textToProcess = rawDescription || 'Pedestrian infrastructure hazard reported by commuter';
    const extracted = await extractAndScrubReport(textToProcess, suggestedCategory);

    const now = new Date();
    const expiryDate = new Date(now.getTime() + extracted.ttlDays * 24 * 60 * 60 * 1000);

    const newHotspot: Hotspot = {
      id: `rep-${uuidv4().slice(0, 8)}`,
      title: extracted.title,
      category: extracted.category,
      severity: extracted.severity,
      description: extracted.description,
      lng: Number(lng),
      lat: Number(lat),
      ward: ward,
      corroborationCount: 1,
      status: 'active',
      source: 'commuter_verified',
      createdAt: now.toISOString(),
      expiresAt: expiryDate.toISOString(),
      pmcTicketId: `PMC-2026-${Math.floor(1000 + Math.random() * 9000)}`
    };

    const saved = db.createHotspot(newHotspot);
    // Broadcast live over WebSocket
    wsServer.broadcastReportCreated(saved);

    res.status(201).json(saved);
  } catch (err: any) {
    console.error('[Reports] Error submitting report:', err);
    res.status(500).json({ error: 'Failed to process report', details: err?.message });
  }
});

// 4b. Open Visual Street Audit: Photo Upload & AI Photometry Pipeline
app.post('/api/contributions/image', async (req: Request, res: Response) => {
  try {
    const {
      imageBase64,
      lat = 18.5204,
      lng = 73.8567,
      corridorName = 'Pune Street Corridor',
      captureMode = 'upload',
      clientLumaStats = { meanLuma: 120, darkPixelRatio: 20, brightSpotRatio: 15 },
      userNote
    } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 is required for visual audit.' });
    }

    // Run hybrid OpenAI Multimodal Vision + Optical Calibration analysis
    const analysis = await analyzeStreetPhotoAudit({
      imageBase64,
      clientLumaStats,
      corridorName,
      userNote
    });

    const now = new Date();
    const expiryDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days TTL

    const contribution: VisualContribution = {
      id: `contrib-${uuidv4().slice(0, 8)}`,
      lat: Number(lat),
      lng: Number(lng),
      corridorName,
      imageDataUrl: imageBase64,
      captureMode,
      pixelMeanLuma: clientLumaStats.meanLuma,
      darkPixelRatio: clientLumaStats.darkPixelRatio,
      brightSpotRatio: clientLumaStats.brightSpotRatio,
      aiBrightnessScore: analysis.aiBrightnessScore,
      estimatedLuxBand: analysis.estimatedLuxBand,
      visibilityVerdict: analysis.visibilityVerdict,
      detectedStreetlights: analysis.detectedStreetlights,
      detectedSignals: analysis.detectedSignals,
      aiSummary: analysis.aiSummary,
      recommendedDepartment: analysis.recommendedDepartment,
      createdAt: now.toISOString(),
      expiresAt: expiryDate.toISOString(),
      status: 'active',
      userNote
    };

    const savedContrib = db.createVisualContribution(contribution);

    // Dynamically blend aiBrightnessScore into nearest Pune lighting cell
    if (puneLightingCells && puneLightingCells.length > 0) {
      let nearestCell = puneLightingCells[0];
      let minDist = 999999;
      for (const cell of puneLightingCells) {
        const d = Math.hypot(cell.center[0] - Number(lng), cell.center[1] - Number(lat));
        if (d < minDist) {
          minDist = d;
          nearestCell = cell;
        }
      }
      if (nearestCell) {
        nearestCell.lateNightLux = Math.round(
          nearestCell.lateNightLux * 0.4 + analysis.aiBrightnessScore * 0.6
        );
      }
    }

    // If severe darkness or low visibility hazard, auto-create/boost hotspot
    let linkedHotspot: Hotspot | undefined;
    if (analysis.visibilityVerdict === 'LOW_VISIBILITY_HAZARD' || analysis.aiBrightnessScore < 40) {
      const ticketId = `PMC-ELEC-${Math.floor(2000 + Math.random() * 7000)}`;
      const autoHotspot: Hotspot = {
        id: `rep-photo-${savedContrib.id}`,
        title: `DARK STRETCH AUDITED · ${corridorName}`,
        category: 'broken_streetlight',
        severity: 'high',
        description: `${analysis.aiSummary} Audited via commuter street photography (${analysis.estimatedLuxBand}).`,
        lng: Number(lng),
        lat: Number(lat),
        ward: 'Pune Central Division',
        corroborationCount: 2,
        status: 'active',
        source: 'commuter_verified',
        createdAt: now.toISOString(),
        expiresAt: expiryDate.toISOString(),
        pmcTicketId: ticketId
      };
      linkedHotspot = db.createHotspot(autoHotspot);
      wsServer.broadcastReportCreated(linkedHotspot);
    }

    // Broadcast visual contribution live over WebSocket to :3000 and :3001
    wsServer.broadcastVisualContribution(savedContrib);

    res.status(201).json({
      contribution: savedContrib,
      analysis,
      linkedHotspot
    });
  } catch (err: any) {
    console.error('[Contributions] Error processing visual contribution:', err);
    res.status(500).json({ error: 'Failed to process visual contribution', details: err?.message });
  }
});

app.get('/api/contributions', (req: Request, res: Response) => {
  const status = req.query.status as string;
  const corridorName = req.query.corridor as string;
  const list = db.getVisualContributions({ status, corridorName });
  res.json(list);
});

app.patch('/api/contributions/:id/action', (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { action } = req.body; // 'issue_pmc_ticket' | 'resolve'
    const contrib = db.getVisualContributionById(id);
    if (!contrib) {
      return res.status(404).json({ error: 'Visual contribution not found' });
    }

    if (action === 'issue_pmc_ticket') {
      const updated = db.updateVisualContribution(id, {
        recommendedDepartment: 'PMC Electrical',
        status: 'active'
      });
      if (updated) wsServer.broadcastVisualContribution(updated);
      return res.json({ success: true, action, contribution: updated });
    }

    if (action === 'resolve') {
      const updated = db.updateVisualContribution(id, {
        status: 'resolved'
      });
      if (updated) wsServer.broadcastVisualContribution(updated);
      return res.json({ success: true, action, contribution: updated });
    }

    res.status(400).json({ error: 'Invalid action for visual contribution.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Action failed', details: err?.message });
  }
});

// 4c. 3-Tap Collective "Something Felt Off" Quorum Engine
app.post('/api/felt-off', (req: Request, res: Response) => {
  try {
    const {
      lat,
      lng,
      corridorName = 'Pune Corridor',
      optionalCue = 'Gut Feeling',
      sessionHash = `sess_${Date.now()}`,
      demoSimulateDistinctUser = false
    } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Coordinates [lat, lng] are required.' });
    }

    const result = db.recordFeltOffSignal({
      lat: Number(lat),
      lng: Number(lng),
      corridorName,
      optionalCue,
      sessionHash,
      demoSimulateDistinctUser: Boolean(demoSimulateDistinctUser)
    });

    if (result.isCaution) {
      wsServer.broadcastFeltOffCaution({
        cluster: result.cluster,
        message: result.message
      });
    }

    if (result.isEscalated) {
      wsServer.broadcastFeltOffEscalated({
        cluster: result.cluster,
        hotspot: result.linkedHotspot,
        message: result.message
      });
    }

    res.status(201).json({
      status: 'recorded',
      uniqueCount: result.cluster.uniqueCount,
      clusterStatus: result.cluster.status,
      message: result.message,
      cluster: result.cluster,
      isEscalated: result.isEscalated,
      isCaution: result.isCaution
    });
  } catch (err: any) {
    console.error('[FeltOff] Error recording signal:', err);
    res.status(500).json({ error: 'Failed to record felt-off signal', details: err?.message });
  }
});

app.get('/api/felt-off/clusters', (req: Request, res: Response) => {
  res.json(db.getFeltOffClusters());
});

// 4d. 30-Minute Women Commuter Footsteps: Start Route Logging
app.post('/api/routes/start', (req: Request, res: Response) => {
  try {
    const { corridorKey = 'fc-road' } = req.body;
    const updated = db.incrementFootsteps(corridorKey);
    wsServer.broadcastFootstepsUpdated({ corridorKey, updated });
    res.json({ status: 'recorded', footsteps: updated });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to record route start', details: err?.message });
  }
});

// 5. Phantom Shield: Discreet Trusted-Contact Check-In
app.post('/api/checkin', (req: Request, res: Response) => {
  try {
    const { lng, lat, hashSignature } = req.body;
    const token = uuidv4().slice(0, 12);
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(); // 2 hours TTL

    const checkin = db.createCheckin({
      id: `chk-${uuidv4().slice(0, 8)}`,
      timestamp: new Date().toISOString(),
      lng: Number(lng || 73.8567),
      lat: Number(lat || 18.5204),
      shareToken: token,
      expiresAt,
      hashSignature: hashSignature || `sha256-${Date.now()}`
    });

    res.json({
      status: 'success',
      checkinId: checkin.id,
      ephemeralTrackingUrl: `https://saferoute.pune.gov.in/track/${token}`,
      expiresAt: checkin.expiresAt,
      sha256Stamped: true
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Check-in failed', details: err?.message });
  }
});

// 6. Phantom Shield: Priority ERSS 112 / Damini Distress Alert (Broadcast to Authority Command :3001)
app.post('/api/sos', (req: Request, res: Response) => {
  try {
    const { lng, lat, emergencyType = 'Phantom Shield Corner Double-Tap Trigger', hashSignature } = req.body;

    const alert: DistressAlert = {
      id: `sos-${uuidv4().slice(0, 8)}`,
      type: 'sos_distress',
      timestamp: new Date().toISOString(),
      lng: Number(lng || 73.8567),
      lat: Number(lat || 18.5204),
      accuracyMeters: 8,
      emergencyType,
      hashSignature: hashSignature || `sha256-${Date.now()}`,
      status: 'active',
      anonymousId: `COMMUTER-${Math.floor(1000 + Math.random() * 9000)}`
    };

    const saved = db.createDistressAlert(alert);

    // Also auto-create high-priority incident node on map
    const sosHotspot: Hotspot = {
      id: `hotspot-sos-${saved.id}`,
      title: `ERSS 112 DISTRESS ALERT · ${alert.anonymousId}`,
      category: 'harassment_loitering',
      severity: 'critical',
      description: `Immediate Priority 1 Dispatch requested via Phantom Shield Stealth Trigger at coordinates [${alert.lng}, ${alert.lat}]. Zero PII logged.`,
      lng: alert.lng,
      lat: alert.lat,
      ward: 'Active Distress Zone',
      corroborationCount: 1,
      status: 'active',
      source: 'erss_distress',
      createdAt: alert.timestamp,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      pmcTicketId: `SOS-112-${Math.floor(1000 + Math.random() * 9000)}`
    };
    db.createHotspot(sosHotspot);

    // Broadcast immediately over WebSocket to authority-web (:3001)
    wsServer.broadcastSosAlert({ alert: saved, hotspot: sosHotspot });

    res.status(201).json({
      status: 'dispatched',
      alertId: saved.id,
      ticket: sosHotspot.pmcTicketId,
      dispatchedUnits: ['Damini Rapid Response', 'ERSS 112 Dial']
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process distress alert', details: err?.message });
  }
});

// 7. Authority Command: OpenAI Civic Action Dispatch Brief
app.post('/api/authority/brief', async (req: Request, res: Response) => {
  try {
    const { hotspotId } = req.body;
    const hotspot = db.getHotspotById(hotspotId);
    if (!hotspot) {
      return res.status(404).json({ error: 'Hotspot not found' });
    }

    const brief = await generateCivicActionBrief(hotspot);
    res.json(brief);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate civic brief', details: err?.message });
  }
});

// 8. Authority Command: Closed-Loop Actions (Dispatch Patrol, Create PMC Ticket, Resolve Hazard)
app.patch('/api/authority/hotspots/:id/action', (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { action } = req.body; // 'dispatch_patrol' | 'issue_pmc_ticket' | 'resolve'

    const hotspot = db.getHotspotById(id);
    if (!hotspot) {
      return res.status(404).json({ error: 'Hotspot not found' });
    }

    if (action === 'dispatch_patrol') {
      const unit = patrolManager.dispatchNearest(hotspot.lng, hotspot.lat, hotspot.id);
      db.updateHotspot(id, { status: 'triaged' });
      db.recordDispatch({
        id: `disp-${uuidv4().slice(0, 8)}`,
        unitId: unit?.id || 'damini-01',
        hotspotId: id,
        dispatchedAt: new Date().toISOString(),
        status: 'en_route'
      });
      wsServer.broadcastPatrolDispatched(unit, hotspot);
      return res.json({ success: true, action, unit, hotspot: db.getHotspotById(id) });
    }

    if (action === 'issue_pmc_ticket') {
      const ticketId = `PMC-2026-${Math.floor(2000 + Math.random() * 7000)}`;
      const updated = db.updateHotspot(id, { pmcTicketId: ticketId, status: 'triaged' });
      wsServer.broadcastReportCreated(updated);
      return res.json({ success: true, action, ticketId, hotspot: updated });
    }

    if (action === 'resolve') {
      const updated = db.updateHotspot(id, { status: 'resolved' });
      // Broadcast live sync so localhost:3000 turns affected roads green!
      wsServer.broadcastHotspotResolved(updated);
      return res.json({ success: true, action, hotspot: updated });
    }

    res.status(400).json({ error: 'Invalid action specified. Must be dispatch_patrol, issue_pmc_ticket, or resolve.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Action execution failed', details: err?.message });
  }
});

// 8b. Authority Command: Risk Corridors GeoJSON FeatureCollection
app.get('/api/authority/risk-corridors', (req: Request, res: Response) => {
  try {
    const features = db.getCorridors();
    res.json({
      type: 'FeatureCollection',
      features
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve risk corridors', details: err?.message });
  }
});

// 8c. Authority Command: Corridor Mitigation Action
app.patch('/api/authority/corridors/:id/action', (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { action } = req.body; // 'dispatch_patrol' | 'pmc_ticket' | 'resolve'

    if (action === 'dispatch_patrol') {
      const updated = db.updateCorridor(id, {
        status: 'patrolling'
      });
      if (updated) {
        wsServer.broadcastCorridorUpdated(updated);
        return res.json({ success: true, action, corridor: updated });
      }
    }

    if (action === 'resolve') {
      const updated = db.updateCorridor(id, {
        status: 'resolved',
        riskScore: 15,
        severity: 1
      });
      if (updated) {
        wsServer.broadcastCorridorUpdated(updated);
        return res.json({ success: true, action, corridor: updated });
      }
    }

    if (action === 'pmc_ticket') {
      const ticketId = `PMC-2026-CORR-${Math.floor(2000 + Math.random() * 7000)}`;
      const updated = db.updateCorridor(id, {
        status: 'patrolling'
      });
      if (updated) {
        wsServer.broadcastCorridorUpdated(updated);
        return res.json({ success: true, action, ticketId, corridor: updated });
      }
    }

    res.status(400).json({ error: 'Invalid action for corridor' });
  } catch (err: any) {
    res.status(500).json({ error: 'Corridor action failed', details: err?.message });
  }
});

// 9. AI Guardian Deterrent Call Script & Voice
app.post('/api/guardian-voice', async (req: Request, res: Response) => {
  try {
    const { language = 'english' } = req.body;
    const guardianData = await generateGuardianCallScript(language);
    res.json(guardianData);
  } catch (err: any) {
    res.status(500).json({ error: 'Guardian voice generation failed', details: err?.message });
  }
});

// 10. Help Points & Lighting Cells static query
app.get('/api/help-points', (req: Request, res: Response) => {
  res.json(puneHelpPoints);
});

app.get('/api/lighting-cells', (req: Request, res: Response) => {
  res.json(puneLightingCells);
});

// 11. Commuter AI Safety Assistant: Converse with OpenAI
app.post('/api/ai/converse', async (req: Request, res: Response) => {
  try {
    const { query, originName, destName, timeContext, history } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query string is required.' });
    }

    const aiResponse = await converseSafetyAI({
      query,
      originName,
      destName,
      timeContext,
      history
    });

    res.json(aiResponse);
  } catch (err: any) {
    console.error('[AI Converse] Error:', err);
    res.status(500).json({ error: 'AI safety assistant error', details: err?.message });
  }
});

// Create HTTP server and attach WebSocket server
const httpServer = http.createServer(app);
wsServer.init(httpServer);

if (!process.env.VERCEL) {
  httpServer.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` SafeRoute Pune Realtime API Server running on:`);
    console.log(` REST: http://localhost:${PORT}`);
    console.log(` WS:   ws://localhost:${PORT}`);
    console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`====================================================`);
  });
}

export default app;
export { app, httpServer };
