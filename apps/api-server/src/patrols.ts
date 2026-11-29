import { PatrolUnit } from '@saferoute/data';

interface PatrolWaypoint {
  lng: number;
  lat: number;
}

interface PatrolState {
  unit: PatrolUnit;
  waypoints: PatrolWaypoint[];
  waypointIndex: number;
  isEmergencyDispatched: boolean;
}

export class DaminiPatrolManager {
  private patrols: PatrolState[] = [];

  constructor() {
    this.initPatrols();
  }

  private initPatrols() {
    this.patrols = [
      {
        unit: {
          id: 'damini-01',
          callsign: 'Damini Alpha 1',
          vehicleNumber: 'MH-12-PA-1101',
          officerInCharge: 'PSI Smita Patil',
          currentLng: 73.8415,
          currentLat: 18.5246,
          heading: 180,
          speedKmH: 26,
          status: 'patrolling',
          zone: 'Shivajinagar / FC Road'
        },
        waypoints: [
          { lng: 73.8415, lat: 18.5246 },
          { lng: 73.8412, lat: 18.5195 },
          { lng: 73.8428, lat: 18.5179 },
          { lng: 73.8475, lat: 18.5284 },
          { lng: 73.8523, lat: 18.5314 }
        ],
        waypointIndex: 0,
        isEmergencyDispatched: false
      },
      {
        unit: {
          id: 'damini-02',
          callsign: 'Damini Bravo 2',
          vehicleNumber: 'MH-12-PA-1102',
          officerInCharge: 'API Neha Shinde',
          currentLng: 73.8298,
          currentLat: 18.5529,
          heading: 90,
          speedKmH: 30,
          status: 'patrolling',
          zone: 'SPPU / Ganeshkhind / Aundh'
        },
        waypoints: [
          { lng: 73.8298, lat: 18.5529 },
          { lng: 73.8214, lat: 18.5562 },
          { lng: 73.8078, lat: 18.5613 },
          { lng: 73.8115, lat: 18.5574 },
          { lng: 73.8265, lat: 18.5398 }
        ],
        waypointIndex: 0,
        isEmergencyDispatched: false
      },
      {
        unit: {
          id: 'damini-03',
          callsign: 'Damini Charlie 3',
          vehicleNumber: 'MH-12-PA-1103',
          officerInCharge: 'PSI Kavita Jadhav',
          currentLng: 73.7388,
          currentLat: 18.5912,
          heading: 270,
          speedKmH: 34,
          status: 'patrolling',
          zone: 'Hinjawadi IT Corridor'
        },
        waypoints: [
          { lng: 73.7388, lat: 18.5912 },
          { lng: 73.7179, lat: 18.5969 },
          { lng: 73.7145, lat: 18.5982 },
          { lng: 73.7441, lat: 18.5925 },
          { lng: 73.7634, lat: 18.5991 }
        ],
        waypointIndex: 0,
        isEmergencyDispatched: false
      },
      {
        unit: {
          id: 'damini-04',
          callsign: 'Damini Delta 4',
          vehicleNumber: 'MH-12-PA-1104',
          officerInCharge: 'API Anita Bhosale',
          currentLng: 73.8152,
          currentLat: 18.5065,
          heading: 240,
          speedKmH: 28,
          status: 'patrolling',
          zone: 'Kothrud / Paud Road'
        },
        waypoints: [
          { lng: 73.8152, lat: 18.5065 },
          { lng: 73.8052, lat: 18.5037 },
          { lng: 73.8039, lat: 18.5042 },
          { lng: 73.8214, lat: 18.5021 },
          { lng: 73.8341, lat: 18.5147 }
        ],
        waypointIndex: 0,
        isEmergencyDispatched: false
      },
      {
        unit: {
          id: 'damini-05',
          callsign: 'Damini Echo 5',
          vehicleNumber: 'MH-12-PA-1105',
          officerInCharge: 'PSI Pooja Kadam',
          currentLng: 73.9142,
          currentLat: 18.5638,
          heading: 120,
          speedKmH: 31,
          status: 'patrolling',
          zone: 'Viman Nagar / Airport Road'
        },
        waypoints: [
          { lng: 73.9142, lat: 18.5638 },
          { lng: 73.9168, lat: 18.5621 },
          { lng: 73.9048, lat: 18.5492 },
          { lng: 73.8998, lat: 18.5412 },
          { lng: 73.8872, lat: 18.5489 }
        ],
        waypointIndex: 0,
        isEmergencyDispatched: false
      },
      {
        unit: {
          id: 'damini-06',
          callsign: 'Damini Foxtrot 6',
          vehicleNumber: 'MH-12-PA-1106',
          officerInCharge: 'API Deepali Mane',
          currentLng: 73.7742,
          currentLat: 18.5641,
          heading: 330,
          speedKmH: 32,
          status: 'patrolling',
          zone: 'Baner / Balewadi High Street'
        },
        waypoints: [
          { lng: 73.7742, lat: 18.5641 },
          { lng: 73.7725, lat: 18.5724 },
          { lng: 73.7845, lat: 18.5428 },
          { lng: 73.8078, lat: 18.5613 }
        ],
        waypointIndex: 0,
        isEmergencyDispatched: false
      }
    ];
  }

  public tick(): PatrolUnit[] {
    for (const p of this.patrols) {
      if (p.isEmergencyDispatched && p.unit.targetLng && p.unit.targetLat) {
        // Move towards target hotspot
        const dx = p.unit.targetLng - p.unit.currentLng;
        const dy = p.unit.targetLat - p.unit.currentLat;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.0008) {
          // Reached scene
          p.unit.status = 'at_scene';
          p.unit.speedKmH = 0;
        } else {
          p.unit.status = 'dispatched';
          p.unit.speedKmH = 46;
          const step = 0.00035;
          p.unit.currentLng += (dx / dist) * step;
          p.unit.currentLat += (dy / dist) * step;
          p.unit.heading = Math.round((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
        }
      } else {
        // Normal patrol movement along waypoints
        const currentTarget = p.waypoints[p.waypointIndex];
        const dx = currentTarget.lng - p.unit.currentLng;
        const dy = currentTarget.lat - p.unit.currentLat;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.0006) {
          p.waypointIndex = (p.waypointIndex + 1) % p.waypoints.length;
        } else {
          const step = 0.00018; // ~20m per sec
          p.unit.currentLng += (dx / dist) * step;
          p.unit.currentLat += (dy / dist) * step;
          p.unit.heading = Math.round((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
          p.unit.speedKmH = 26 + Math.round(Math.random() * 6);
        }
      }

      // Round coordinates
      p.unit.currentLng = Number(p.unit.currentLng.toFixed(6));
      p.unit.currentLat = Number(p.unit.currentLat.toFixed(6));
    }

    return this.patrols.map(p => p.unit);
  }

  public dispatchNearest(targetLng: number, targetLat: number, hotspotId: string): PatrolUnit | null {
    let nearest: PatrolState | null = null;
    let minDist = 999999;

    for (const p of this.patrols) {
      if (p.unit.status !== 'at_scene') {
        const d = Math.hypot(p.unit.currentLng - targetLng, p.unit.currentLat - targetLat);
        if (d < minDist) {
          minDist = d;
          nearest = p;
        }
      }
    }

    if (nearest) {
      nearest.isEmergencyDispatched = true;
      nearest.unit.targetLng = targetLng;
      nearest.unit.targetLat = targetLat;
      nearest.unit.status = 'dispatched';
      nearest.unit.assignedHotspotId = hotspotId;
      return nearest.unit;
    }

    return null;
  }

  public getPatrols(): PatrolUnit[] {
    return this.patrols.map(p => p.unit);
  }
}

export const patrolManager = new DaminiPatrolManager();
