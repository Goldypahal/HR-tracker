// src/services/socket.service.ts
import { Server as SocketServer, Socket } from 'socket.io';
import { query } from './db.service';

const subscriptions = new Map<string, string[]>();

export const setupSocketHandlers = (io: SocketServer): void => {
  io.on('connection', (socket: Socket) => {
    console.log('[Socket] Connected:', socket.id);

    socket.on('subscribe_grid', async (data: { gridKeys: string[] }) => {
      const existing = subscriptions.get(socket.id);
      if (existing) existing.forEach((key) => socket.leave('grid:' + key));
      data.gridKeys.forEach((key) => socket.join('grid:' + key));
      subscriptions.set(socket.id, data.gridKeys);
      try {
        const buses = await query(
          `SELECT DISTINCT ON (bus_id) bus_id, bus_number, lat, lng, speed, heading, time as timestamp, grid_key
           FROM bus_location_history
           WHERE grid_key = ANY($1::text[]) AND time > NOW() - INTERVAL '2 minutes'
           ORDER BY bus_id, time DESC`,
          [data.gridKeys]
        );
        socket.emit('buses:initial', buses);
      } catch (err) {
        console.error('[Socket] Error:', err);
      }
    });

    socket.on('track_bus', (busId: string) => socket.join('bus:' + busId));
    socket.on('untrack_bus', (busId: string) => socket.leave('bus:' + busId));
    socket.on('disconnect', () => subscriptions.delete(socket.id));
  });
};

export const broadcastBusLocation = (
  io: SocketServer,
  location: { id: string; routeId: string; lat: number; lng: number; speed?: number; heading?: number; gridKey: string; timestamp: Date }
): void => {
  io.to('grid:' + location.gridKey).emit('bus_location', location);
  io.to('bus:' + location.id).emit('bus_location', location);
};
