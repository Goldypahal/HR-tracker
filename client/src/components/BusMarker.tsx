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
    // Extract position directly from the position property if available (from MapStateContext)
    // or from latitude/longitude (standard/legacy)
    const lat = bus.position?.[0] ?? bus.latitude;
    const lng = bus.position?.[1] ?? bus.longitude;
    const { speed = 0, bearing = 0, status = 'active' } = bus;

    const [pos, setPos] = useState<[number, number]>([lat, lng]);
    const [angle, setAngle] = useState(bearing);

    const animRef = useRef<number | null>(null);

    useEffect(() => {
        const start = pos;
        const target: [number, number] = [lat, lng];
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
    }, [lat, lng, speed, bearing, status]);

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

            {/* Custom Styled SVG Bus Marker */}
            <div
                className={`relative z-10 transition-transform duration-500 ease-out flex flex-col items-center gap-1 p-1`}
                style={{ transform: `rotate(${angle}deg)` }}
            >
                <svg width="40" height="30" viewBox="0 0 40 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Main Body */}
                    <rect x="2" y="4" width="36" height="20" rx="4" fill={bus.type?.includes('AC') ? '#0056b3' : '#2e7d32'} stroke="white" strokeWidth="1" />
                    
                    {/* Top Section */}
                    <rect x="4" y="2" width="32" height="4" rx="2" fill={bus.type?.includes('AC') ? '#004085' : '#1b5e20'} />
                    
                    {/* Windows */}
                    <rect x="5" y="7" width="8" height="6" rx="1" fill="white" opacity="0.6" />
                    <rect x="14" y="7" width="12" height="6" rx="1" fill="white" opacity="0.6" />
                    <rect x="27" y="7" width="8" height="6" rx="1" fill="white" opacity="0.6" />
                    
                    <rect x="5" y="14" width="8" height="6" rx="1" fill="white" opacity="0.4" />
                    <rect x="14" y="14" width="12" height="6" rx="1" fill="white" opacity="0.4" />
                    <rect x="27" y="14" width="8" height="6" rx="1" fill="white" opacity="0.4" />

                    {/* AC Text on top if applicable */}
                    {bus.type?.includes('AC') && (
                        <text x="20" y="5" textAnchor="middle" fill="white" fontSize="3" fontWeight="bold" fontFamily="sans-serif">AC</text>
                    )}

                    {/* Wheels */}
                    <circle cx="10" cy="24" r="3" fill="#333" stroke="white" strokeWidth="1" />
                    <circle cx="30" cy="24" r="3" fill="#333" stroke="white" strokeWidth="1" />
                    <circle cx="10" cy="24" r="1.5" fill="#666" />
                    <circle cx="30" cy="24" r="1.5" fill="#666" />
                </svg>

                {/* Badge Label */}
                <div 
                    className={`px-1.5 py-0.5 rounded-full text-[6px] font-black text-white uppercase tracking-tighter shadow-sm border border-white/20`}
                    style={{ backgroundColor: bus.type?.includes('AC') ? '#0062cc' : '#388e3c' }}
                >
                    {bus.type?.includes('AC') ? 'HR AC' : 'HR Ord'}
                </div>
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
