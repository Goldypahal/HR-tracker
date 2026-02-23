import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/bus_model.dart';
import '../../services/api_service.dart';
import '../../services/socket_service.dart';
import '../../services/mqtt_service.dart';

// Filter State Class
class RouteFilter {
  final String fromCity;
  final String toCity;
  final bool isACOnly;

  RouteFilter({
    required this.fromCity,
    required this.toCity,
    this.isACOnly = false,
  });
}

// Fetch all buses via REST API
final busesProvider = FutureProvider<List<Bus>>((ref) async {
  final apiService = ref.watch(apiServiceProvider);
  return await apiService.getBuses();
});

// Filtered buses logic
final filteredBusesProvider =
    Provider.family<List<Bus>, RouteFilter>((ref, filter) {
  final busesAsync = ref.watch(busesProvider);

  return busesAsync.when(
    data: (buses) {
      if (filter.fromCity.isEmpty && filter.toCity.isEmpty) return buses;

      final results = buses.where((bus) {
        final matchesFrom = filter.fromCity.isEmpty ||
            bus.from.toLowerCase().contains(filter.fromCity.toLowerCase()) ||
            bus.route.toLowerCase().contains(filter.fromCity.toLowerCase());
        final matchesTo = filter.toCity.isEmpty ||
            bus.to.toLowerCase().contains(filter.toCity.toLowerCase()) ||
            bus.route.toLowerCase().contains(filter.toCity.toLowerCase());
        final matchesAC = !filter.isACOnly || bus.isAC;

        return matchesFrom && matchesTo && matchesAC;
      }).toList();

      if (results.isEmpty && filter.toCity.isNotEmpty) {
        // Nearest Route Logic: Suggest buses to the same destination from other starts
        return buses
            .where((bus) =>
                bus.to.toLowerCase().contains(filter.toCity.toLowerCase()) ||
                bus.route.toLowerCase().contains(filter.toCity.toLowerCase()))
            .take(3)
            .toList();
      }

      return results;
    },
    loading: () => [],
    error: (_, __) => [],
  );
});

// Real-time Bus Locations Map management
final busLocationsProvider =
    StateNotifierProvider<BusLocationsNotifier, Map<String, BusLocation>>(
        (ref) {
  return BusLocationsNotifier(ref);
});

class BusLocationsNotifier extends StateNotifier<Map<String, BusLocation>> {
  final Ref ref;

  BusLocationsNotifier(this.ref) : super({}) {
    _initRealtime();
  }

  void _initRealtime() {
    // Listen to Socket.io (primary)
    final socketService = ref.read(socketServiceProvider);
    socketService.locationStream.listen((location) {
      updateLocation(location);
    });

    // Listen to MQTT (secondary/redundant) - purely for demo, beware duplicate updates if both used
    final mqttService = ref.read(mqttServiceProvider);
    mqttService.locationStream.listen((location) {
      updateLocation(location);
    });
  }

  void updateLocation(BusLocation location) {
    // We assume backend sends some identifier to link to a bus.
    // The BusLocation model has 'busId'.
    if (location.busId != null) {
      state = {...state, location.busId!: location};
    }
  }
}
