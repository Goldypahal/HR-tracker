// src/pages/MapPage.tsx
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { io } from 'socket.io-client';
import 'leaflet/dist/leaflet.css';
import Layout from '../components/layout/Layout';
import { setBuses, updateBusLocation } from '../store';
import { busApi } from '../api/services';
import { SOCKET_URL } from '../api/config';
import type { RootState } from '../store';
import type { Bus } from '../types';

// Fix default marker icons
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const busIcon = (isAC: boolean, status: string) =>
  L.divIcon({
    html: `<div style="
      width:36px;height:36px;border-radius:50%;
      background:${status === 'delayed' ? '#ef4444' : isAC ? '#1d4ed8' : '#f97316'};
      border:2px solid white;display:flex;align-items:center;
      justify-content:center;font-size:18px;box-shadow:0 2px 6px rgba(0,0,0,0.3);
    ">🚌</div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

function GridSubscriber() {
  const map = useMap();
  const socket = useRef(io(SOCKET_URL, { transports: ['websocket'] }));
  const dispatch = useDispatch();

  useEffect(() => {
    const sub = () => {
      const c = map.getCenter();
      const gridKey = `grid_${(Math.floor(c.lat / 0.01) * 0.01).toFixed(2)}_${(Math.floor(c.lng / 0.01) * 0.01).toFixed(2)}`;
      socket.current.emit('subscribe_grid', { gridKeys: [gridKey] });
    };

    socket.current.on('bus_update', (data: unknown) => {
      const d = data as { busId: string; lat: number; lng: number; speed: number; heading: number; timestamp: string };
      dispatch(updateBusLocation({ busId: d.busId, location: { lat: d.lat, lng: d.lng, speed: d.speed, heading: d.heading, timestamp: d.timestamp } }));
    });

    map.on('moveend', sub);
    sub();
    return () => { map.off('moveend', sub); socket.current.disconnect(); };
  }, [map, dispatch]);

  return null;
}

export default function MapPage() {
  const dispatch = useDispatch();
  const buses = useSelector((s: RootState) => s.buses.items);
  const locations = useSelector((s: RootState) => s.buses.locations);
  const [selected, setSelected] = useState<Bus | null>(null);

  useEffect(() => {
    busApi.getAll().then(r => dispatch(setBuses(r.data))).catch(() => {});
  }, [dispatch]);

  return (
    <Layout title="Live Bus Map">
      <div className="h-[calc(100vh-56px)] relative">
        <MapContainer
          center={[29.0588, 76.0856]}
          zoom={9}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          />
          <GridSubscriber />

          {buses.map(bus => {
            const loc = locations[bus.id] ?? bus.currentLocation;
            if (!loc) return null;
            return (
              <Marker
                key={bus.id}
                position={[loc.lat, loc.lng]}
                icon={busIcon(bus.isAC, bus.status)}
                eventHandlers={{ click: () => setSelected(bus) }}
              >
                <Popup>
                  <div className="text-sm min-w-[160px]">
                    <p className="font-bold text-blue-700">{bus.busNumber}</p>
                    <p className="text-gray-600">{bus.routeName}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      {bus.isAC ? '❄️ AC' : '🌀 Non-AC'} · {loc.speed?.toFixed(0) ?? '—'} km/h
                    </p>
                    <p className="text-gray-500 text-xs">Driver: {bus.driverName ?? '—'}</p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Legend */}
        <div className="absolute top-3 right-3 z-[999] bg-white dark:bg-gray-800 rounded-xl p-3 shadow-lg text-xs space-y-1">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-700 inline-block" />AC Bus</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />Non-AC</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" />Delayed</div>
          <div className="font-semibold text-blue-700 mt-1">{buses.filter(b => b.status === 'active').length} active</div>
        </div>
      </div>
    </Layout>
  );
}
