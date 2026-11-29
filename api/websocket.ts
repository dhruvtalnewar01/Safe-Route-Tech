import { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { patrolManager } from './patrols';
import { db } from './db';

interface BroadcastMessage {
  type: string;
  data: any;
  timestamp: string;
}

export class SafeRouteWebSocketServer {
  private wss: WebSocketServer | null = null;
  private intervalId: NodeJS.Timeout | null = null;

  public init(server: HttpServer) {
    this.wss = new WebSocketServer({ server });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log(`[WebSocket] Client connected. Total active clients: ${this.wss?.clients.size}`);

      // Send initial snapshot to client
      const initialPayload: BroadcastMessage = {
        type: 'initial:snapshot',
        data: {
          patrols: patrolManager.getPatrols(),
          hotspots: db.getHotspots(),
          alerts: db.getDistressAlerts(),
          stats: db.getStats()
        },
        timestamp: new Date().toISOString()
      };

      ws.send(JSON.stringify(initialPayload));

      ws.on('message', (message: string) => {
        try {
          const parsed = JSON.parse(message.toString());
          if (parsed.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
          }
        } catch {
          // ignore non-json messages
        }
      });

      ws.on('close', () => {
        console.log(`[WebSocket] Client disconnected. Total active clients: ${this.wss?.clients.size}`);
      });
    });

    // Start 1Hz (1000ms) telemetry tick loop
    this.startTelemetryLoop();
  }

  private startTelemetryLoop() {
    this.intervalId = setInterval(() => {
      const updatedPatrols = patrolManager.tick();
      const stats = db.getStats();

      const tickPayload: BroadcastMessage = {
        type: 'telemetry:tick',
        data: {
          patrols: updatedPatrols,
          stats: stats
        },
        timestamp: new Date().toISOString()
      };

      this.broadcast(tickPayload);
    }, 1000);
  }

  public broadcast(message: BroadcastMessage) {
    if (!this.wss) return;
    const payload = JSON.stringify(message);
    this.wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  public broadcastReportCreated(hotspot: any) {
    this.broadcast({
      type: 'report:created',
      data: hotspot,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastSosAlert(alert: any) {
    this.broadcast({
      type: 'sos:alert',
      data: alert,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastPatrolDispatched(patrolUnit: any, hotspot: any) {
    this.broadcast({
      type: 'patrol:dispatched',
      data: { patrolUnit, hotspot },
      timestamp: new Date().toISOString()
    });
  }

  public broadcastHotspotResolved(hotspot: any) {
    this.broadcast({
      type: 'hotspot:resolved',
      data: hotspot,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastCorridorUpdated(corridor: any) {
    this.broadcast({
      type: 'corridor:updated',
      data: corridor,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastVisualContribution(contribution: any) {
    this.broadcast({
      type: 'contribution:new',
      data: contribution,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastFeltOffCaution(data: any) {
    this.broadcast({
      type: 'felt-off:caution',
      data,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastFeltOffEscalated(data: any) {
    this.broadcast({
      type: 'felt-off:escalated',
      data,
      timestamp: new Date().toISOString()
    });
  }

  public broadcastFootstepsUpdated(data: any) {
    this.broadcast({
      type: 'footsteps:updated',
      data,
      timestamp: new Date().toISOString()
    });
  }

  public getConnectedClientsCount(): number {
    return this.wss ? this.wss.clients.size : 0;
  }
}

export const wsServer = new SafeRouteWebSocketServer();
