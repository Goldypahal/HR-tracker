// src/services/socket.service.ts
import { Server as SocketServer, Socket } from 'socket.io';
import { query } from './db.service';

interface BusLocationPayload {
  id: string;
  routeId: string;
  busNo?: string;
  lat: number;
  lng: number;
  speed?: number;
  heading?: number;
  gridKey?: string;
  stopId?: string;
  eta?: number;
  status?: string;
  timestamp: string | Date;
}

// Memory buffer for batched diff emission (2-second batching window)
let updateBuffer: Map<string, BusLocationPayload> = new Map();

export const setupSocketHandlers = (io: SocketServer): void => {
  // Flush batched updates every 2 seconds to all active rooms
  setInterval(() => {
    if (updateBuffer.size === 0) return;

    const updates = Array.from(updateBuffer.values());
    updateBuffer.clear();

    // Group updates by route, stop, and bus for room-targeted delivery
    for (const update of updates) {
      // 1. Target route subscribers
      if (update.routeId) {
        io.to(`route:${update.routeId}`).emit('bus_update', update);
      }
      // 2. Target stop subscribers
      if (update.stopId) {
        io.to(`stop:${update.stopId}`).emit('bus_update', update);
      }
      // 3. Target single bus subscribers
      io.to(`bus:${update.id}`).emit('bus_update', update);

      // 4. Backwards compatibility: emit to grid room & general bus_location
      if (update.gridKey) {
        io.to(`grid:${update.gridKey}`).emit('bus_location', update);
      }
    }

    // Room-targeted batch for authorized control room dashboards only (avoids 180k global fan-out)
    io.to('control_room').emit('buses:batch', updates);
  }, 2000);

  io.on('connection', (socket: Socket) => {
    console.log('[Socket] Client connected:', socket.id);

    // ── Route Subscription (Passenger: "Show buses on my route") ──────────
    socket.on('subscribe_route', (data: { routeId: string }) => {
      if (data?.routeId) {
        socket.join(`route:${data.routeId}`);
        console.log(`[Socket] ${socket.id} subscribed to route:${data.routeId}`);
      }
    });

    socket.on('unsubscribe_route', (data: { routeId: string }) => {
      if (data?.routeId) {
        socket.leave(`route:${data.routeId}`);
      }
    });

    // ── Stop Subscription (Passenger: "Where is my bus at this stop?") ──────
    socket.on('subscribe_stop', (data: { stopId: string }) => {
      if (data?.stopId) {
        socket.join(`stop:${data.stopId}`);
        console.log(`[Socket] ${socket.id} subscribed to stop:${data.stopId}`);
      }
    });

    socket.on('unsubscribe_stop', (data: { stopId: string }) => {
      if (data?.stopId) {
        socket.leave(`stop:${data.stopId}`);
      }
    });

    // ── Single Bus Tracking ────────────────────────────────────────────────
    socket.on('track_bus', (busId: string) => {
      if (busId) {
        socket.join(`bus:${busId}`);
      }
    });

    socket.on('untrack_bus', (busId: string) => {
      if (busId) {
        socket.leave(`bus:${busId}`);
      }
    });

    // ── Legacy Grid Subscription (Backwards compatibility) ─────────────────
    socket.on('subscribe_grid', async (data: { gridKeys: string[] }) => {
      if (data?.gridKeys && Array.isArray(data.gridKeys)) {
        data.gridKeys.forEach((key) => socket.join('grid:' + key));
        try {
          const buses = await query(
            `SELECT DISTINCT ON (bus_id) bus_id, bus_number, lat, lng, speed, heading, time as timestamp, grid_key
             FROM bus_location_history
             WHERE grid_key = ANY($1::text[]) AND time > NOW() - INTERVAL '3 minutes'
             ORDER BY bus_id, time DESC`,
            [data.gridKeys]
          );
          socket.emit('buses:initial', buses);
        } catch (err) {
          console.error('[Socket] Grid query error:', err);
        }
      }
    });

    socket.on('disconnect', () => {
      // Clean up rooms automatically handled by socket.io
    });
  });
};

/**
 * Queue a live location update into the batch buffer
 */
export const queueBusLocationUpdate = (update: BusLocationPayload): void => {
  updateBuffer.set(update.id, update);
};
