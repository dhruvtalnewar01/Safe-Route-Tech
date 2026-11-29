import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { RouteOption, Hotspot, PuneHelpPoint, VisualContribution, FeltOffCluster } from '@saferoute/data';

interface MapEngineProps {
  routes: RouteOption[];
  selectedRouteId: string | null;
  onSelectRoute: (id: string) => void;
  hotspots: Hotspot[];
  helpPoints: PuneHelpPoint[];
  visualContributions?: VisualContribution[];
  feltOffClusters?: FeltOffCluster[];
  pinSelectorMode: boolean;
  selectedPin: [number, number] | null;
  onSelectPin: (coords: [number, number]) => void;
  is3DBuildings: boolean;
  timeContext: 'live' | 'late_night';
}

const PUNE_CENTER: [number, number] = [73.8567, 18.5204];
const POSITRON_STYLE = 'https://tiles.openfreemap.org/styles/positron';
const LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export const MapEngine: React.FC<MapEngineProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  hotspots,
  helpPoints,
  visualContributions = [],
  feltOffClusters = [],
  pinSelectorMode,
  selectedPin,
  onSelectPin,
  is3DBuildings,
  timeContext
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const pinMarker = useRef<maplibregl.Marker | null>(null);
  const hotspotMarkers = useRef<maplibregl.Marker[]>([]);
  const helpPointMarkers = useRef<maplibregl.Marker[]>([]);
  const contributionMarkers = useRef<maplibregl.Marker[]>([]);
  const clusterMarkers = useRef<maplibregl.Marker[]>([]);
  const activeRouteLayerIds = useRef<string[]>([]);
  const activeRouteSourceIds = useRef<string[]>([]);
  const startEndMarkers = useRef<maplibregl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState<number>(0);

  // Initialize Map
  useEffect(() => {
    if (!mapContainer.current) return;

    activeRouteLayerIds.current = [];
    activeRouteSourceIds.current = [];
    startEndMarkers.current = [];
    hotspotMarkers.current = [];
    helpPointMarkers.current = [];

    const m = new maplibregl.Map({
      container: mapContainer.current,
      style: is3DBuildings ? LIBERTY_STYLE : POSITRON_STYLE,
      center: PUNE_CENTER,
      zoom: 12.6,
      maxBounds: [
        [73.65, 18.35], // Southwest
        [74.05, 18.72]  // Northeast
      ],
      attributionControl: false
    });

    m.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');

    m.on('load', () => {
      setMapLoaded((c: number) => c + 1);
    });

    m.on('click', (e) => {
      if (pinSelectorMode) {
        onSelectPin([e.lngLat.lng, e.lngLat.lat]);
      }
    });

    map.current = m;

    return () => {
      m.remove();
    };
  }, [is3DBuildings]);

  // Handle pin selector marker
  useEffect(() => {
    if (!map.current) return;

    if (selectedPin) {
      if (!pinMarker.current) {
        const el = document.createElement('div');
        el.className = 'w-7 h-7 rounded-full bg-[#065f46] border-2 border-white shadow-lg flex items-center justify-center animate-bounce';
        el.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><circle cx="12" cy="12" r="6"/></svg>';
        pinMarker.current = new maplibregl.Marker({ element: el })
          .setLngLat(selectedPin)
          .addTo(map.current);
      } else {
        pinMarker.current.setLngLat(selectedPin);
      }
    } else {
      pinMarker.current?.remove();
      pinMarker.current = null;
    }
  }, [selectedPin]);

  // Render Hotspots
  useEffect(() => {
    if (!map.current) return;

    // Clear old markers
    hotspotMarkers.current.forEach(m => m.remove());
    hotspotMarkers.current = [];

    hotspots.forEach(h => {
      if (h.status === 'resolved') return;

      const el = document.createElement('div');
      const isCritical = h.severity === 'critical';
      el.className = `w-5 h-5 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-125 ${
        isCritical ? 'bg-[#7f1d1d] shadow-[0_0_12px_#dc2626]' : 'bg-[#dc2626] shadow-[0_0_8px_rgba(220,38,38,0.6)]'
      }`;
      el.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-white opacity-90 animate-ping"></span>`;

      const popup = new maplibregl.Popup({ offset: 12, closeButton: false }).setHTML(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 6px 8px; font-size: 12px; color: #0f172a;">
          <div style="font-weight: 700; color: #dc2626; margin-bottom: 2px;">${h.title}</div>
          <div style="font-size: 11px; color: #475569; margin-bottom: 4px;">${h.description}</div>
          <div style="font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #64748b;">
            Verified report · ${h.ward}
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([h.lng, h.lat])
        .setPopup(popup)
        .addTo(map.current!);

      hotspotMarkers.current.push(marker);
    });
  }, [hotspots]);

  // Render Help Points
  useEffect(() => {
    if (!map.current) return;

    helpPointMarkers.current.forEach(m => m.remove());
    helpPointMarkers.current = [];

    helpPoints.forEach(hp => {
      const el = document.createElement('div');
      const isPolice = hp.type === 'police_station';
      el.className = 'w-3 h-3 rounded-full border border-white shadow-sm flex items-center justify-center opacity-85';
      el.style.backgroundColor = isPolice ? '#1e3a8a' : '#065f46';

      const popup = new maplibregl.Popup({ offset: 10, closeButton: false }).setHTML(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 6px 8px; font-size: 11px; color: #0f172a;">
          <div style="font-weight: 700; margin-bottom: 2px;">${hp.name}</div>
          <div style="font-size: 10px; color: #475569;">${hp.address}</div>
          ${hp.contact ? `<div style="font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #065f46; font-weight: 600; margin-top: 2px;">Tel: ${hp.contact}</div>` : ''}
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([hp.lng, hp.lat])
        .setPopup(popup)
        .addTo(map.current!);

      helpPointMarkers.current.push(marker);
    });
  }, [helpPoints]);

  // Render Visual Contributions (Camera Badges)
  useEffect(() => {
    if (!map.current) return;

    contributionMarkers.current.forEach(m => m.remove());
    contributionMarkers.current = [];

    if (!visualContributions || visualContributions.length === 0) return;

    visualContributions.forEach(contrib => {
      const el = document.createElement('div');
      const isLit = contrib.aiBrightnessScore >= 70;
      const isCaution = contrib.aiBrightnessScore >= 40 && contrib.aiBrightnessScore < 70;
      const borderColor = isLit ? '#065f46' : isCaution ? '#d97706' : '#b91c1c';
      const bgColor = isLit ? '#ecfdf5' : isCaution ? '#fffbeb' : '#fef2f2';
      const textColor = isLit ? '#065f46' : isCaution ? '#b45309' : '#991b1b';

      el.className = 'px-2 py-1 rounded-xl shadow-lg flex items-center gap-1 cursor-pointer transition-transform hover:scale-110';
      el.style.backgroundColor = bgColor;
      el.style.border = `2px solid ${borderColor}`;

      el.innerHTML = `
        <span style="font-size: 11px;">📷</span>
        <span style="font-size: 10px; font-weight: 900; color: ${textColor}; font-family: monospace;">${contrib.aiBrightnessScore}%</span>
      `;

      const popup = new maplibregl.Popup({ offset: 12, maxWidth: '280px' }).setHTML(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 6px; color: #0f172a;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 3px;">📷 ${contrib.corridorName}</div>
          <div style="position: relative; border-radius: 8px; overflow: hidden; margin-bottom: 6px; max-height: 120px;">
            <img src="${contrib.imageDataUrl}" style="width: 100%; height: 110px; object-fit: cover; display: block;" />
            <span style="position: absolute; bottom: 4px; right: 4px; background: rgba(0,0,0,0.75); color: #fff; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
              ${contrib.estimatedLuxBand}
            </span>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; font-weight: 800; margin-bottom: 4px;">
            <span style="color: ${textColor};">${contrib.visibilityVerdict.replace(/_/g, ' ')}</span>
            <span style="color: #475569;">${contrib.detectedStreetlights}</span>
          </div>
          <div style="font-size: 10.5px; color: #334155; line-height: 1.3;">
            ${contrib.aiSummary}
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([contrib.lng, contrib.lat])
        .setPopup(popup)
        .addTo(map.current!);

      contributionMarkers.current.push(marker);
    });
  }, [visualContributions]);

  // Render Felt-Off Clusters (Pulsing Caution or Escalated Rings)
  useEffect(() => {
    if (!map.current) return;

    clusterMarkers.current.forEach(m => m.remove());
    clusterMarkers.current = [];

    if (!feltOffClusters || feltOffClusters.length === 0) return;

    feltOffClusters.forEach(cluster => {
      const el = document.createElement('div');
      const isEscalated = cluster.status === 'escalated_authority_3' || cluster.uniqueCount >= 3;
      const ringColor = isEscalated ? '#dc2626' : '#f59e0b';
      const bgColor = isEscalated ? 'rgba(220, 38, 38, 0.25)' : 'rgba(245, 158, 11, 0.2)';

      el.className = 'rounded-full flex items-center justify-center animate-pulse cursor-pointer';
      el.style.width = '36px';
      el.style.height = '36px';
      el.style.backgroundColor = bgColor;
      el.style.border = `2.5px solid ${ringColor}`;

      el.innerHTML = `
        <span style="font-size: 11px; font-weight: 900; color: ${ringColor}; font-family: monospace;">
          ${cluster.uniqueCount}/3
        </span>
      `;

      const popup = new maplibregl.Popup({ offset: 14, maxWidth: '240px' }).setHTML(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 6px; color: #0f172a;">
          <div style="font-weight: 800; font-size: 12px; color: ${ringColor}; margin-bottom: 2px;">
            ${isEscalated ? '⚠️ COLLECTIVE PATTERN ALERT' : '⚡ CAUTION AREA (2/3)'}
          </div>
          <div style="font-weight: 700; font-size: 11px; margin-bottom: 4px;">${cluster.corridorName}</div>
          <div style="font-size: 10px; color: #475569; line-height: 1.3;">
            ${isEscalated
              ? '3+ women commuters independently felt unsafe along this stretch. Auto-escalated to Authority Command.'
              : '2 independent commuters logged discomfort. Discreet heads-up active.'}
          </div>
          ${cluster.cues && cluster.cues.length > 0 ? `<div style="font-size: 9.5px; color: #7f1d1d; font-weight: 700; margin-top: 4px;">Cues: ${cluster.cues.join(', ')}</div>` : ''}
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([cluster.lng, cluster.lat])
        .setPopup(popup)
        .addTo(map.current!);

      clusterMarkers.current.push(marker);
    });
  }, [feltOffClusters]);

  // Render Route Corridors & Immediate Cleanup
  useEffect(() => {
    if (!map.current) return;
    const m = map.current;

    const renderRoutesOnMap = () => {
      // 1. Remove previous route layers and sources
      activeRouteLayerIds.current.forEach(layerId => {
        if (m.getLayer(layerId)) m.removeLayer(layerId);
      });
      activeRouteSourceIds.current.forEach(sourceId => {
        if (m.getSource(sourceId)) m.removeSource(sourceId);
      });
      activeRouteLayerIds.current = [];
      activeRouteSourceIds.current = [];

      // 2. Clear previous start and end markers
      startEndMarkers.current.forEach(marker => marker.remove());
      startEndMarkers.current = [];

      if (!routes || routes.length === 0) return;

      // 3. Render all route alternatives (selected route rendered last so it sits on top)
      const sortedForPainting = [...routes].sort((a, b) => {
        const aSel = a.id === selectedRouteId;
        const bSel = b.id === selectedRouteId;
        return aSel ? 1 : bSel ? -1 : 0;
      });

      sortedForPainting.forEach((route, idx) => {
        const sourceId = `route-source-${route.id}`;
        const haloLayerId = `route-halo-${route.id}`;
        const coreLayerId = `route-core-${route.id}`;

        const isSelected = route.id === selectedRouteId || (!selectedRouteId && idx === routes.length - 1);

        // Core & Halo colors according to specification
        let coreColor = '#065f46';
        let haloColor = '#10b981';
        let coreWidth = isSelected ? 7 : 4;
        let haloWidth = isSelected ? 15 : 8;

        if (route.corridorType === 'caution') {
          coreColor = '#d97706';
          haloColor = '#f59e0b';
        } else if (route.corridorType === 'danger') {
          coreColor = '#7f1d1d';
          haloColor = '#dc2626';
        }

        m.addSource(sourceId, {
          type: 'geojson',
          data: route.geometry
        });
        activeRouteSourceIds.current.push(sourceId);

        // Halo layer
        m.addLayer({
          id: haloLayerId,
          type: 'line',
          source: sourceId,
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': haloColor,
            'line-width': haloWidth,
            'line-opacity': isSelected ? 0.45 : 0.18
          }
        });
        activeRouteLayerIds.current.push(haloLayerId);

        // Core layer
        m.addLayer({
          id: coreLayerId,
          type: 'line',
          source: sourceId,
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': coreColor,
            'line-width': coreWidth,
            'line-opacity': isSelected ? 0.95 : 0.6
          }
        });
        activeRouteLayerIds.current.push(coreLayerId);

        m.on('click', coreLayerId, () => {
          onSelectRoute(route.id);
        });
      });

      // 4. Add distinct Origin & Destination markers
      const active = routes.find(r => r.id === selectedRouteId) || routes[0];
      if (active && active.geometry && active.geometry.coordinates && active.geometry.coordinates.length > 1) {
        const coords = active.geometry.coordinates;
        const originCoord = coords[0];
        const destCoord = coords[coords.length - 1];

        // Origin marker (Emerald)
        const oEl = document.createElement('div');
        oEl.className = 'w-7 h-7 rounded-full bg-[#065f46] text-white border-2 border-white shadow-xl flex items-center justify-center font-bold text-xs shadow-[0_0_12px_rgba(6,95,70,0.6)] cursor-pointer';
        oEl.innerHTML = 'A';
        const oMarker = new maplibregl.Marker({ element: oEl })
          .setLngLat(originCoord)
          .addTo(m);
        startEndMarkers.current.push(oMarker);

        // Destination marker (Crimson)
        const dEl = document.createElement('div');
        dEl.className = 'w-7 h-7 rounded-full bg-[#dc2626] text-white border-2 border-white shadow-xl flex items-center justify-center font-bold text-xs shadow-[0_0_12px_rgba(220,38,38,0.6)] cursor-pointer';
        dEl.innerHTML = 'B';
        const dMarker = new maplibregl.Marker({ element: dEl })
          .setLngLat(destCoord)
          .addTo(m);
        startEndMarkers.current.push(dMarker);

        // 5. Fit map bounds to the new route coordinates
        const bounds = new maplibregl.LngLatBounds();
        coords.forEach(coord => bounds.extend(coord));
        m.fitBounds(bounds, {
          padding: { top: 90, bottom: 90, left: 450, right: 90 },
          maxZoom: 15.5,
          duration: 850
        });
      }
    };

    if (m.isStyleLoaded()) {
      renderRoutesOnMap();
    } else {
      m.once('style.load', renderRoutesOnMap);
    }
  }, [routes, selectedRouteId, mapLoaded]);

  return (
    <div className="fixed inset-0 z-0 isolate">
      <div ref={mapContainer} className="w-full h-full" />
      {pinSelectorMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 liquid-glass px-4 py-2 flex items-center gap-2.5 z-30 pointer-events-none shadow-xl">
          <span className="w-3 h-3 rounded-full bg-[#065f46] animate-ping" />
          <span className="text-xs font-semibold text-[#0f172a]">
            Click anywhere on the Pune map to position the hazard pin
          </span>
        </div>
      )}
    </div>
  );
};
