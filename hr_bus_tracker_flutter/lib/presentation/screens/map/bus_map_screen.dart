import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../data/providers/bus_provider.dart';
import '../../../../data/models/bus_model.dart';
import '../../../../services/socket_service.dart';
import '../../../../services/mqtt_service.dart';
import 'widgets/bus_marker.dart';
import '../../widgets/notification_system.dart';
import 'widgets/map_overlay_ui.dart';
import '../../widgets/mode_selection_dialog.dart';
import '../../widgets/app_drawer.dart';

class BusMapScreen extends ConsumerStatefulWidget {
  const BusMapScreen({super.key});

  @override
  ConsumerState<BusMapScreen> createState() => _BusMapScreenState();
}

class _BusMapScreenState extends ConsumerState<BusMapScreen> {
  final MapController _mapController = MapController();
  LatLng? _currentCenter;
  bool _isSidebarOpen = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _initializeServices();
    });
  }

  Future<void> _initializeServices() async {
    final socketService = ref.read(socketServiceProvider);
    await socketService.connect();

    final mqttService = ref.read(mqttServiceProvider);
    await mqttService.connect();

    socketService.subscribeToGrid(28.4595, 77.0266);

    if (mounted) {
      _showModeSelection();
    }
  }

  void _showModeSelection() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => ModeSelectionDialog(
        onModeSelected: (isInside) {
          if (isInside) {
            ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
                content: Text('Inside Bus Mode Activated: GPS Enabled')));
          }
        },
      ),
    );
  }

  void _onMapMove(LatLng center) {
    if (_currentCenter == null ||
        const Distance().as(LengthUnit.Meter, _currentCenter!, center) > 1000) {
      _currentCenter = center;
      final socketService = ref.read(socketServiceProvider);
      socketService.subscribeToGrid(center.latitude, center.longitude);
    }
  }

  @override
  Widget build(BuildContext context) {
    final busLocations = ref.watch(busLocationsProvider);
    final busesAsync = ref.watch(busesProvider);

    return Scaffold(
      body: Stack(
        children: [
          // 1. Map Layer (Always Visible)
          // We wrap in Stack to handle loading/error separately without hiding map
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(
              initialCenter: const LatLng(28.4595, 77.0266),
              initialZoom: 13.0,
              onPositionChanged: (position, hasGesture) {
                _onMapMove(position.center);
              },
            ),
            children: [
              TileLayer(
                urlTemplate:
                    'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
                subdomains: const ['a', 'b', 'c', 'd'],
                userAgentPackageName: 'com.hrtracker.app',
              ),
              // Markers only if data available
              if (busesAsync.hasValue)
                MarkerLayer(
                  markers: _buildBusMarkers(busesAsync.value!, busLocations),
                ),
            ],
          ),

          // 2. Loading Indicator (Overlay)
          if (busesAsync.isLoading)
            const Positioned(
              top: 100,
              right: 20,
              child: Card(
                  child: Padding(
                padding: EdgeInsets.all(8.0),
                child: CircularProgressIndicator(),
              )),
            ),

          // 3. Right Side UI (Speedometer, Notification) - Push down or adjust if sidebar open?
          // Keeping them fixed for now
          const Positioned(
            bottom: 150,
            right: 20,
            child: SpeedometerUpdate(speed: 45.0),
          ),
          const Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: NotificationSystem(),
          ),

          // 4. Map Overlay UI (Search) - Only visible if Sidebar is CLOSED
          if (!_isSidebarOpen) const MapSidebar(),

          // 5. Custom Sidebar (Animated)
          AnimatedPositioned(
            duration: const Duration(milliseconds: 300),
            curve: Curves.easeInOut,
            left: _isSidebarOpen ? 0 : -300,
            top: 0,
            bottom: 0,
            width: 300,
            child: Material(
              elevation: 16,
              color: Colors.white,
              child: const AppDrawer(), // Reusing AppDrawer structure
            ),
          ),

          // 6. Top Toggle (Inside Bus) - Moved down below header area
          // Only show if sidebar closed to avoid clutter? Or keep it.
          if (!_isSidebarOpen)
            Positioned(
              top:
                  80, // Moved down to avoid overlapping with menu/back button area if needed
              left: 0,
              right: 0,
              child: Center(
                child: InsideBusToggle(
                  onToggle: (val) {
                    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                        content: Text(val
                            ? "Inside Bus Mode: GPS Active"
                            : "Remote Tracking Mode")));
                  },
                ),
              ),
            ),

          // 7. Top Left Button (The Toggle) - Last in Stack = Topmost Z-Index
          Positioned(
            top: 20, // SafeArea friendly
            left: 20, // More margin
            child: SafeArea(
              child: Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  shape: BoxShape.circle,
                  boxShadow: [
                    BoxShadow(
                        color: Colors.black.withOpacity(0.3),
                        blurRadius: 8,
                        offset: const Offset(0, 2))
                  ],
                ),
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(30),
                    onTap: () {
                      setState(() {
                        // Toggle sidebar
                        _isSidebarOpen = !_isSidebarOpen;
                      });
                    },
                    child: Padding(
                      padding: const EdgeInsets.all(12.0), // Larger touch area
                      child: Icon(
                        _isSidebarOpen ? Icons.arrow_back : Icons.menu,
                        color: Colors.black87,
                        size: 24,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),

          // FAB - Bottom Right
          Positioned(
            bottom: 100, // Above notification
            right: 20,
            child: FloatingActionButton(
              onPressed: () {
                _mapController.move(const LatLng(28.4595, 77.0266), 13.0);
              },
              mini: true,
              child: const Icon(Icons.my_location),
            ),
          ),
        ],
      ),
    );
  }

  List<Marker> _buildBusMarkers(
      List<Bus> buses, Map<String, BusLocation> locations) {
    return buses
        .map((bus) {
          final location = locations[bus.id];
          // Use location if available, else skip or use static if we had it
          // For now, if no live location, we skip markers on map to avoid confusion
          // UNLESS we want to show all buses at depot?

          // DEMO FIX: Validating markers even without live location for "Demo" visualization
          // If no location, map to a default or skip.
          if (location == null) return null;

          return Marker(
            point: LatLng(location.lat, location.lng),
            width: 48,
            height: 48,
            child: GestureDetector(
              onTap: () => _showBusDetails(bus, location),
              child: CustomBusMarker(
                isAC: bus.isAC,
                busNumber: bus.busNumber,
                heading: location.heading,
              ),
            ),
          );
        })
        .whereType<Marker>()
        .toList();
  }

  void _showBusDetails(Bus bus, BusLocation location) {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        height: 200,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${bus.busNumber} (${bus.isAC ? "AC" : "Non-AC"})',
                style:
                    const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text('Route: ${bus.route}'),
            Text('Status: ${bus.status}'),
            Text('Speed: ${location.speed ?? 0} km/h'),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Close')),
            )
          ],
        ),
      ),
    );
  }
}
