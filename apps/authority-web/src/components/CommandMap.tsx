import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Hotspot, PatrolUnit, PuneHelpPoint, VisualContribution, FeltOffCluster } from '@saferoute/data';
import { getApiUrl } from '../config';

interface CommandMapProps {
  hotspots: Hotspot[];
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspot: Hotspot) => void;
  patrols: PatrolUnit[];
  helpPoints: PuneHelpPoint[];
  visualContributions?: VisualContribution[];
  feltOffClusters?: FeltOffCluster[];
  is3DBuildings: boolean;
  flyToCoords: [number, number] | null;
  showRedCorridors?: boolean;
  showHeatmap?: boolean;
  showPatrols?: boolean;
  showHelpPoints?: boolean;
  showPhotoAudits?: boolean;
}

const PUNE_CENTER: [number, number] = [73.8567, 18.5204];
const POSITRON_STYLE = 'https://tiles.openfreemap.org/styles/positron';
const LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export const CommandMap: React.FC<CommandMapProps> = ({
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  patrols,
  helpPoints,
  visualContributions = [],
  feltOffClusters = [],
  is3DBuildings,
  flyToCoords,
  showRedCorridors = true,
  showHeatmap = true,
  showPatrols = true,
  showHelpPoints = true,
  showPhotoAudits = true
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const patrolMarkers = useRef<Map<string, maplibregl.Marker>>(new Map());
  const hotspotMarkers = useRef<Map<string, maplibregl.Marker>>(new Map());
  const helpPointMarkers = useRef<maplibregl.Marker[]>([]);
  const contributionMarkers = useRef<maplibregl.Marker[]>([]);
  const clusterMarkers = useRef<maplibregl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState<number>(0);
  const [corridorsData, setCorridorsData] = useState<any | null>(null);

  // Fetch risk corridors GeoJSON once
  useEffect(() => {
    fetch(`${getApiUrl()}/api/authority/risk-corridors`)
      .then(res => res.json())
      .then(data => setCorridorsData(data))
      .catch(err => console.warn('Could not fetch risk corridors:', err));
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainer.current) return;

    patrolMarkers.current.clear();
    hotspotMarkers.current.clear();
    helpPointMarkers.current = [];

    const m = new maplibregl.Map({
      container: mapContainer.current,
      style: is3DBuildings ? LIBERTY_STYLE : POSITRON_STYLE,
      center: PUNE_CENTER,
      zoom: 12.6,
      maxBounds: [
        [73.65, 18.35],
        [74.05, 18.72]
      ],
      attributionControl: false
    });

    m.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-left');

    m.on('load', () => {
      setMapLoaded((c: number) => c + 1);
    });

    map.current = m;

    return () => {
      m.remove();
    };
  }, [is3DBuildings]);

  // Handle flyTo when an alert is selected
  useEffect(() => {
    if (!map.current || !flyToCoords) return;
    map.current.flyTo({
      center: flyToCoords,
      zoom: 15.2,
      speed: 1.4,
      curve: 1.2
    });
  }, [flyToCoords]);

  // Render Risk Corridors Layers (Core + Glow)
  useEffect(() => {
    const m = map.current;
    if (!m || !m.isStyleLoaded() || !corridorsData) return;

    const sourceId = 'pune-risk-corridors';
    const glowLayerId = 'risk-corridors-glow';
    const coreLayerId = 'risk-corridors-core';

    if (m.getSource(sourceId)) {
      (m.getSource(sourceId) as maplibregl.GeoJSONSource).setData(corridorsData);
    } else {
      m.addSource(sourceId, {
        type: 'geojson',
        data: corridorsData
      });

      // 1. Risk Corridors Outer Crimson Glow
      m.addLayer({
        id: glowLayerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
          visibility: showRedCorridors ? 'visible' : 'none'
        },
        paint: {
          'line-color': [
            'match',
            ['get', 'status'],
            'resolved',
            '#10b981',
            ['interpolate', ['linear'], ['coalesce', ['get', 'riskScore'], 50], 30, '#f87171', 65, '#dc2626', 90, '#7f1d1d']
          ],
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 14, 16, 28],
          'line-blur': 10,
          'line-opacity': 0.75
        }
      });

      // 2. Risk Corridors Inner Crimson Core
      m.addLayer({
        id: coreLayerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
          visibility: showRedCorridors ? 'visible' : 'none'
        },
        paint: {
          'line-color': [
            'match',
            ['get', 'status'],
            'resolved',
            '#059669',
            ['interpolate', ['linear'], ['coalesce', ['get', 'riskScore'], 50], 30, '#ef4444', 65, '#b91c1c', 90, '#450a0a']
          ],
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 5, 16, 12],
          'line-opacity': 0.95
        }
      });

      // Click Interaction on Risk Corridors
      m.on('click', coreLayerId, (e: any) => {
        if (!e.features || e.features.length === 0) return;
        const feat = e.features[0];
        const props = feat.properties;
        const coords = e.lngLat;

        new maplibregl.Popup({ offset: 12 })
          .setLngLat(coords)
          .setHTML(`
            <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px; min-width: 200px;">
              <div style="font-size: 13px; font-weight: 700; color: #7f1d1d; margin-bottom: 3px;">
                ${props.corridorName || 'Hazardous Corridor'}
              </div>
              <div style="font-size: 11px; color: #334155; margin-bottom: 4px;">
                <strong>Ward:</strong> ${props.ward || 'Central Pune'}
              </div>
              <div style="font-size: 11px; color: #475569; margin-bottom: 6px;">
                ${props.rootCause || 'Deficient street lighting & pedestrian blind spots'}
              </div>
              <div style="display: flex; gap: 8px; font-family: 'JetBrains Mono', monospace; font-size: 10px;">
                <span style="background: #fee2e2; color: #991b1b; padding: 2px 6px; border-radius: 4px; font-weight: 600;">
                  Risk: ${props.riskScore}/100
                </span>
                <span style="background: #f1f5f9; color: #334155; padding: 2px 6px; border-radius: 4px;">
                  Status: ${(props.status || 'ACTIVE').toUpperCase()}
                </span>
              </div>
            </div>
          `)
          .addTo(m);
      });

      m.on('mouseenter', coreLayerId, () => {
        m.getCanvas().style.cursor = 'pointer';
      });
      m.on('mouseleave', coreLayerId, () => {
        m.getCanvas().style.cursor = '';
      });
    }

    // Toggle layer visibility
    if (m.getLayer(glowLayerId)) {
      m.setLayoutProperty(glowLayerId, 'visibility', showRedCorridors ? 'visible' : 'none');
    }
    if (m.getLayer(coreLayerId)) {
      m.setLayoutProperty(coreLayerId, 'visibility', showRedCorridors ? 'visible' : 'none');
    }
  }, [corridorsData, showRedCorridors, mapLoaded]);

  // Render Hotspots Heatmap Layer
  useEffect(() => {
    const m = map.current;
    if (!m || !m.isStyleLoaded() || hotspots.length === 0) return;

    const sourceId = 'hotspots-geojson-source';
    const heatmapLayerId = 'hotspots-heatmap';

    const geojsonData: any = {
      type: 'FeatureCollection',
      features: hotspots
        .filter(h => h.status !== 'resolved')
        .map(h => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [h.lng, h.lat]
          },
          properties: {
            severityWeight: h.severity === 'critical' ? 1.0 : h.severity === 'high' ? 0.75 : 0.4
          }
        }))
    };

    if (m.getSource(sourceId)) {
      (m.getSource(sourceId) as maplibregl.GeoJSONSource).setData(geojsonData);
    } else {
      m.addSource(sourceId, {
        type: 'geojson',
        data: geojsonData
      });

      m.addLayer({
        id: heatmapLayerId,
        type: 'heatmap',
        source: sourceId,
        layout: {
          visibility: showHeatmap ? 'visible' : 'none'
        },
        paint: {
          'heatmap-weight': ['get', 'severityWeight'],
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 11, 1, 15, 3],
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0,
            'rgba(239, 68, 68, 0)',
            0.2,
            'rgba(248, 113, 113, 0.4)',
            0.5,
            'rgba(220, 38, 38, 0.75)',
            0.8,
            'rgba(185, 28, 28, 0.85)',
            1.0,
            'rgba(127, 29, 29, 0.95)'
          ],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 11, 22, 15, 45],
          'heatmap-opacity': 0.75
        }
      });
    }

    if (m.getLayer(heatmapLayerId)) {
      m.setLayoutProperty(heatmapLayerId, 'visibility', showHeatmap ? 'visible' : 'none');
    }
  }, [hotspots, showHeatmap, mapLoaded]);

  // Render & Smoothly Animate Damini Patrol Markers (1Hz Updates)
  useEffect(() => {
    if (!map.current) return;

    if (!showPatrols) {
      patrolMarkers.current.forEach(m => m.remove());
      patrolMarkers.current.clear();
      return;
    }

    patrols.forEach(p => {
      const existing = patrolMarkers.current.get(p.id);

      if (existing) {
        existing.setLngLat([p.currentLng, p.currentLat]);
        const el = existing.getElement();
        const arrow = el.querySelector('.patrol-heading') as HTMLElement;
        if (arrow) {
          arrow.style.transform = `rotate(${p.heading}deg)`;
        }
        const badge = el.querySelector('.patrol-speed') as HTMLElement;
        if (badge) {
          badge.textContent = `${p.speedKmH} km/h`;
        }
      } else {
        const el = document.createElement('div');
        el.className = 'relative flex flex-col items-center cursor-pointer group';
        el.innerHTML = `
          <div class="px-1.5 py-0.5 rounded bg-[#1e3a8a] text-white text-[9.5px] font-bold font-mono tracking-tight shadow-md whitespace-nowrap mb-0.5 border border-white/80">
            ${p.callsign} <span class="patrol-speed font-normal opacity-80">${p.speedKmH} km/h</span>
          </div>
          <div class="w-6 h-6 rounded-full bg-[#1e3a8a] border-2 border-white shadow-lg flex items-center justify-center text-white">
            <svg class="patrol-heading w-3.5 h-3.5 transition-transform duration-500" style="transform: rotate(${p.heading}deg)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 2L19 21L12 17L5 21L12 2Z"/>
            </svg>
          </div>
        `;

        const popup = new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(`
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 6px 8px; font-size: 11.5px; color: #0f172a;">
            <div style="font-weight: 700; color: #1e3a8a;">${p.callsign} · ${p.vehicleNumber}</div>
            <div style="font-size: 10.5px; color: #475569;">In Charge: ${p.officerInCharge}</div>
            <div style="font-size: 10px; color: #065f46; font-weight: 600; margin-top: 2px;">Zone: ${p.zone}</div>
            <div style="font-family: 'JetBrains Mono', monospace; font-size: 9.5px; color: #64748b; margin-top: 2px;">
              Status: ${p.status.toUpperCase()} · Speed: ${p.speedKmH} km/h
            </div>
          </div>
        `);

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([p.currentLng, p.currentLat])
          .setPopup(popup)
          .addTo(map.current!);

        patrolMarkers.current.set(p.id, marker);
      }
    });
  }, [patrols, showPatrols, mapLoaded]);

  // Render Hotspots Markers
  useEffect(() => {
    if (!map.current) return;

    hotspotMarkers.current.forEach(m => m.remove());
    hotspotMarkers.current.clear();

    hotspots.forEach(h => {
      const isSelected = h.id === selectedHotspotId;
      const isDistress = h.source === 'erss_distress' || h.severity === 'critical';
      const isResolved = h.status === 'resolved';

      const el = document.createElement('div');
      el.className = `relative flex items-center justify-center cursor-pointer transition-transform ${
        isSelected ? 'scale-125 z-40' : 'hover:scale-110 z-30'
      }`;

      if (isResolved) {
        el.innerHTML = `
          <div class="w-4 h-4 rounded-full bg-[#065f46] border border-white shadow flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
        `;
      } else if (isDistress) {
        el.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-[#7f1d1d] border-2 border-white shadow-[0_0_16px_#dc2626] flex items-center justify-center animate-pulse">
            <div class="w-3.5 h-3.5 rounded-full bg-white opacity-95 animate-ping"></div>
          </div>
        `;
      } else {
        el.innerHTML = `
          <div class="w-5 h-5 rounded-full bg-[#dc2626] border-2 border-white shadow-[0_0_10px_rgba(220,38,38,0.7)] flex items-center justify-center">
            <div class="w-2 h-2 rounded-full bg-white"></div>
          </div>
        `;
      }

      el.addEventListener('click', () => {
        onSelectHotspot(h);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([h.lng, h.lat])
        .addTo(map.current!);

      hotspotMarkers.current.set(h.id, marker);
    });
  }, [hotspots, selectedHotspotId, onSelectHotspot, mapLoaded]);

  // Render Help Points
  useEffect(() => {
    if (!map.current) return;

    helpPointMarkers.current.forEach(m => m.remove());
    helpPointMarkers.current = [];

    if (!showHelpPoints) return;

    helpPoints.forEach(hp => {
      const el = document.createElement('div');
      const isPolice = hp.type === 'police_station';
      el.className = 'w-3.5 h-3.5 rounded-full border border-white shadow-sm flex items-center justify-center opacity-85';
      el.style.backgroundColor = isPolice ? '#1e3a8a' : '#059669';

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([hp.lng, hp.lat])
        .addTo(map.current!);

      helpPointMarkers.current.push(marker);
    });
  }, [helpPoints, showHelpPoints, mapLoaded]);

  // Render Visual Contributions (Camera Badges)
  useEffect(() => {
    if (!map.current) return;

    contributionMarkers.current.forEach(m => m.remove());
    contributionMarkers.current = [];

    if (!showPhotoAudits || !visualContributions || visualContributions.length === 0) return;

    visualContributions.forEach(contrib => {
      const el = document.createElement('div');
      const isLit = contrib.aiBrightnessScore >= 70;
      const isCaution = contrib.aiBrightnessScore >= 40 && contrib.aiBrightnessScore < 70;
      const borderColor = isLit ? '#065f46' : isCaution ? '#d97706' : '#dc2626';
      const bgColor = isLit ? '#ecfdf5' : isCaution ? '#fffbeb' : '#fef2f2';
      const textColor = isLit ? '#065f46' : isCaution ? '#b45309' : '#b91c1c';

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
            <span style="position: absolute; bottom: 4px; right: 4px; background: rgba(0,0,0,0.8); color: #fff; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
              ${contrib.estimatedLuxBand}
            </span>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; font-weight: 800; margin-bottom: 4px;">
            <span style="color: ${textColor};">${contrib.visibilityVerdict.replace(/_/g, ' ')}</span>
            <span style="color: #475569;">${contrib.detectedStreetlights}</span>
          </div>
          <div style="font-size: 10.5px; color: #334155; line-height: 1.3; margin-bottom: 6px;">
            ${contrib.aiSummary}
          </div>
          <div style="display: flex; gap: 4px; font-size: 10px;">
            <span style="padding: 2px 6px; border-radius: 4px; background: ${contrib.status === 'resolved' ? '#dcfce7' : '#fee2e2'}; color: ${contrib.status === 'resolved' ? '#166534' : '#991b1b'}; font-weight: 700;">
              STATUS: ${contrib.status.toUpperCase()}
            </span>
            ${contrib.recommendedDepartment ? `<span style="padding: 2px 6px; border-radius: 4px; background: #e0e7ff; color: #3730a3; font-weight: 700;">${contrib.recommendedDepartment}</span>` : ''}
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([contrib.lng, contrib.lat])
        .setPopup(popup)
        .addTo(map.current!);

      contributionMarkers.current.push(marker);
    });
  }, [visualContributions, showPhotoAudits, mapLoaded]);

  // Render Felt-Off Clusters (Pulsing Warning Rings)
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
      el.style.width = '38px';
      el.style.height = '38px';
      el.style.backgroundColor = bgColor;
      el.style.border = `2.5px solid ${ringColor}`;

      el.innerHTML = `
        <span style="font-size: 11px; font-weight: 900; color: ${ringColor}; font-family: monospace;">
          ${cluster.uniqueCount}/3
        </span>
      `;

      const popup = new maplibregl.Popup({ offset: 14, maxWidth: '260px' }).setHTML(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 6px; color: #0f172a;">
          <div style="font-weight: 800; font-size: 12px; color: ${ringColor}; margin-bottom: 2px;">
            ${isEscalated ? '⚠️ COLLECTIVE PATTERN ESCALATION' : '⚡ CAUTION AREA (2/3)'}
          </div>
          <div style="font-weight: 700; font-size: 11px; margin-bottom: 4px;">${cluster.corridorName}</div>
          <div style="font-size: 10.5px; color: #475569; line-height: 1.3;">
            ${isEscalated
              ? '3+ women commuters independently felt unsafe along this stretch. Priority dispatch recommended.'
              : '2 independent commuters logged discomfort. Discreet monitoring active.'}
          </div>
          ${cluster.cues && cluster.cues.length > 0 ? `<div style="font-size: 10px; color: #7f1d1d; font-weight: 700; margin-top: 4px;">Cues: ${cluster.cues.join(', ')}</div>` : ''}
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([cluster.lng, cluster.lat])
        .setPopup(popup)
        .addTo(map.current!);

      clusterMarkers.current.push(marker);
    });
  }, [feltOffClusters, mapLoaded]);

  return (
    <div className="fixed inset-0 z-0 isolate">
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
};
