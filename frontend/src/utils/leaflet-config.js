// Leaflet global configuration - imported once at app startup to prevent duplicate registrations and crashes
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Define default icon once globally
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

// Set as default for all markers
L.Marker.prototype.options.icon = DefaultIcon;

// Export for any additional config if needed
export default L;
