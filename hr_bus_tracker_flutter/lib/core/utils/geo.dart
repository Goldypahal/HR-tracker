import 'dart:math';

// -----------------------------------------------------------------------------
// Geo Utilities
// -----------------------------------------------------------------------------

/// Calculate distance between two points in KM
double getDistance(double lat1, double lon1, double lat2, double lon2) {
  const R = 6371.0; // Radius of the earth in km
  final dLat = _deg2rad(lat2 - lat1);
  final dLon = _deg2rad(lon2 - lon1);
  final a = sin(dLat / 2) * sin(dLat / 2) +
      cos(_deg2rad(lat1)) * cos(_deg2rad(lat2)) * sin(dLon / 2) * sin(dLon / 2);
  final c = 2 * atan2(sqrt(a), sqrt(1 - a));
  return R * c;
}

double _deg2rad(double deg) {
  return deg * (pi / 180);
}

/// Calculate ETA in minutes based on distance
/// [distance] in KM
/// [speed] in km/h (default 40)
/// [trafficFactor] multiplier for traffic/stops (default 1.25)
int calculateETA(double distance,
    {double speed = 40.0, double trafficFactor = 1.25}) {
  if (distance <= 0) return 0;
  final timeHours = distance / speed;
  final timeMinutes = timeHours * 60 * trafficFactor;
  return timeMinutes.round();
}

// -----------------------------------------------------------------------------
// Constants (Ported from frontend/src/constants/data.js)
// -----------------------------------------------------------------------------

// Simplified HARYANA_LOCATIONS list from React
const List<String> haryanaLocations = [
  "Agra",
  "Alalpur",
  "Ambala",
  "Asavata",
  "Badoli",
  "Bahadurgarh",
  "Ballabgarh",
  "Bawal",
  "Beri",
  "Bhiwani",
  "Chandigarh",
  "Charkhi Dadri",
  "Delhi",
  "Dharuhera",
  "Dhighot",
  "Durgapur",
  "Faridabad",
  "Fatehabad",
  "Gurugram",
  "Gurvari",
  "Haridwar",
  "Hasanpur",
  "Hassanpur",
  "Hathin",
  "Hisar",
  "Hissar",
  "Hodal",
  "Jaipur",
  "Jatoli",
  "Jhajjar",
  "Jind",
  "Kaithal",
  "Kalanour",
  "Karnal",
  "Kithwari",
  "Koshli",
  "Kulana",
  "Kurukshetra",
  "Kyaroli",
  "Mahendragarh",
  "Mindkola",
  "Mitrol",
  "Mohna",
  "Narnoul",
  "Nuh",
  "Palwal",
  "Panchkula",
  "Panipat",
  "Pingava",
  "Rewari",
  "Rohtak",
  "Sehlangh",
  "Sirsa",
  "Sohna",
  "Sonipat",
  "Taoru",
  "Utawar",
  "Yamuna Nagar",
  "Yamunanagar"
];

// Simplified City Coordinates Map
// Using Dart Records: ({double lat, double lng})
const Map<String, ({double lat, double lng})> cityCoords = {
  "Hisar": (lat: 29.1492, lng: 75.7217),
  "Delhi": (lat: 28.6139, lng: 77.2090),
  "Rohtak": (lat: 28.8955, lng: 76.6066),
  "Bahadurgarh": (lat: 28.6924, lng: 76.9240),
  "Gurugram": (lat: 28.4595, lng: 77.0266),
  "Gurgaon": (lat: 28.4595, lng: 77.0266),
  "Chandigarh": (lat: 30.7333, lng: 76.7794),
  "Panipat": (lat: 29.3909, lng: 76.9635),
  "Ambala": (lat: 30.3782, lng: 76.7767),
  "Sirsa": (lat: 29.5335, lng: 75.0177),
  "Fatehabad": (lat: 29.5122, lng: 75.4544),
  "Rewari": (lat: 28.1833, lng: 76.6167),
  "Sonipat": (lat: 28.9948, lng: 77.0194),
  "Karnal": (lat: 29.6857, lng: 76.9907),
  "Palwal": (lat: 28.1487, lng: 77.3320),
  "Faridabad": (lat: 28.4089, lng: 77.3178),
  "Bhiwani": (lat: 28.7836, lng: 76.1398),
  "Yamuna Nagar": (lat: 30.1290, lng: 77.2674),
  "Yamunanagar": (lat: 30.1290, lng: 77.2674),
  "Kaithal": (lat: 29.8015, lng: 76.3995),
  "Haridwar": (lat: 29.9457, lng: 78.1642),
  "Jhajjar": (lat: 28.6063, lng: 76.6565),
  "Barwala": (lat: 29.3551, lng: 75.9126),
  "Delhi Kashmiri Gate": (lat: 28.6664, lng: 77.2332),
  "Delhi Anand Vihar": (lat: 28.6469, lng: 77.3160),
  "Sohna": (lat: 28.2460, lng: 77.0682),
  "Delhi Sarai Kale Khan": (lat: 28.5907, lng: 77.2575),
  "Dharuhera": (lat: 28.2057, lng: 76.7918),
  "Siwani": (lat: 28.9167, lng: 75.6167),
  "Jind": (lat: 29.3198, lng: 76.2974),
  "Meham": (lat: 28.9733, lng: 76.3536),
  "Ballabhgarh": (lat: 28.3418, lng: 77.3186),
  "Dehradun": (lat: 30.3165, lng: 78.0322),
  "Saharanpur": (lat: 29.9640, lng: 77.5448),
  "Narnaul": (lat: 28.0428, lng: 76.1026),
  "Ateli": (lat: 28.1064, lng: 76.2829),
  "Mahendragarh": (lat: 28.2690, lng: 76.1557),
  "Panchkula": (lat: 30.6942, lng: 76.8606),
  "Jaipur": (lat: 26.9124, lng: 75.7873),
  "Najafgarh": (lat: 28.6090, lng: 76.9835),
  "Kalanaur": (lat: 28.8354, lng: 76.4024),
  "Gharaunda": (lat: 29.5350, lng: 76.9723),
};
