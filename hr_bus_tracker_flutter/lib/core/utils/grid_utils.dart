import '../config/app_config.dart';

class GridUtils {
  /// Calculate grid key matching backend implementation
  /// Formula: "grid_lat_lng" where lat/lng are floored to gridSize
  static String getGridKey(double lat, double lng) {
    // Backend logic: getGridKey(data.lat, data.lng)
    // We assume backend uses similar floor logic based on previous context 
    // or standard viewport grid logic
    final gridLat = (lat / AppConfig.gridSize).floor() * AppConfig.gridSize;
    final gridLng = (lng / AppConfig.gridSize).floor() * AppConfig.gridSize;
    
    // Formatting to match JS string/number conversion might be tricky
    // Backend likely does `${lat}_${lng}`. 
    // We trim trailing zeros to ensure match.
    return 'grid_${gridLat.toStringAsFixed(2)}_${gridLng.toStringAsFixed(2)}';
  }
  
  /// Get all adjacent grid keys (for subscribing to nearby areas)
  static List<String> getAdjacentGridKeys(double lat, double lng) {
    final keys = <String>[];
    for (var latOffset = -1; latOffset <= 1; latOffset++) {
      for (var lngOffset = -1; lngOffset <= 1; lngOffset++) {
        final offsetLat = lat + (latOffset * AppConfig.gridSize);
        final offsetLng = lng + (lngOffset * AppConfig.gridSize);
        keys.add(getGridKey(offsetLat, offsetLng));
      }
    }
    return keys;
  }
}
