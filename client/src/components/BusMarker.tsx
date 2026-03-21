import { useEffect, useMemo, useRef, useState } from 'react';
import { Marker } from 'react-leaflet';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import busIcon from '../assets/bus-3d-blue.png';

const MIN_DURATION = 400;
const MAX_DURATION = 2000;
const TELEPORT_METERS = 300;

// Distance in meters
const distanceMeters = (a: [number, number], b: [number, number]) => {
    const R = 6371000;
    const dLat = (b[0] - a[0]) * Math.PI / 180;
    const dLng = (b[1] - a[1]) * Math.PI / 180;
    const lat1 = a[0] * Math.PI / 180;
    const lat2 = b[0] * Math.PI / 180;
    const x = dLng * Math.cos((lat1 + lat2) / 2);
    const y = dLat;
    return Math.sqrt(x * x + y * y) * R;
};

// Shortest rotation
const smoothAngle = (current: number, target: number) => {
    let delta = ((target - current + 540) % 360) - 180;
    return current + delta * 0.15;
};

interface BusMarkerProps {
    bus: any;
    onClick: (bus: any) => void;
    isHighlighted?: boolean;
}

const BusMarker = ({ bus, onClick, isHighlighted }: BusMarkerProps) => {
    // Force a read of bus if TS is not detecting it
    if (!bus) return null;
    const { latitude, longitude, speed = 0, bearing = 0, status = 'active' } = bus;

    const [pos, setPos] = useState<[number, number]>([latitude, longitude]);
    const [angle, setAngle] = useState(bearing);

    const animRef = useRef<number | null>(null);

    useEffect(() => {
        const start = pos;
        const target: [number, number] = [latitude, longitude];
        const dist = distanceMeters(start, target);

        if (animRef.current) cancelAnimationFrame(animRef.current);

        if (dist > TELEPORT_METERS || status === 'offline') {
            setPos(target);
            setAngle(bearing);
            return;
        }

        const duration = Math.min(
            MAX_DURATION,
            Math.max(MIN_DURATION, 2000 - speed * 20)
        );

        const startTime = performance.now();

        const animate = (t: number) => {
            const p = Math.min((t - startTime) / duration, 1);
            const ease = 1 - Math.pow(1 - p, 3);

            setPos([
                start[0] + (target[0] - start[0]) * ease,
                start[1] + (target[1] - start[1]) * ease
            ]);

            setAngle((a: number) => smoothAngle(a, bearing));

            if (p < 1) animRef.current = requestAnimationFrame(animate);
        };

        animRef.current = requestAnimationFrame(animate);
        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
        };
    }, [latitude, longitude, speed, bearing, status]);

    const iconMarkup = useMemo(() => renderToStaticMarkup(
        <div className="w-[80px] h-[80px] relative flex items-center justify-center">
            {/* Selection Highlight - Blue */}
            {isHighlighted && (
                <div className="absolute inset-0 bg-blue-500/10 dark:bg-blue-500/20 rounded-full animate-pulse blur-lg scale-150" />
            )}

            {/* Pulsing effect for active buses - Blue */}
            {status === 'active' && (
                <div className={`absolute inset-0 rounded-full animate-ping opacity-20 scale-110 ${isHighlighted ? 'bg-blue-400' : 'bg-blue-500/40'}`} />
            )}

            {/* 3D Bus Image with Rotation */}
            <div
                className={`relative z-10 transition-transform duration-500 ease-out p-1 bg-white dark:bg-slate-900 rounded-full shadow-md border ${isHighlighted ? 'border-blue-500 scale-125' : 'border-slate-100 dark:border-slate-800'}`}
                style={{ transform: `rotate(${angle}deg)` }}
            >
                <img
                    src={busIcon}
                    alt="Bus"
                    className="w-12 h-12 object-contain"
                />
            </div>
        </div>
    ), [status, angle, isHighlighted]);

    const icon = useMemo(() => L.divIcon({
        html: iconMarkup,
        className: '',
        iconSize: [80, 80],
        iconAnchor: [40, 40]
    }), [iconMarkup]);

    return (
        <Marker
            position={pos}
            icon={icon}
            eventHandlers={{ click: () => onClick(bus) }}
        />
    );
};

export default BusMarker;
