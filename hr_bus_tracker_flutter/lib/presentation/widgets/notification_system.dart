import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:geolocator/geolocator.dart';
import '../../core/utils/geo.dart';
import '../../data/models/bus_model.dart';
import '../../data/providers/bus_provider.dart';

// Model for active notifications
class ActiveNotification {
  final String type; // 'inside' or 'approaching'
  final String busNumber;
  final String destination;
  final String eta;
  final String dist;
  final double speed;
  final String nextStop;

  ActiveNotification({
    required this.type,
    required this.busNumber,
    this.destination = '',
    required this.eta,
    required this.dist,
    this.speed = 0.0,
    this.nextStop = '',
  });
}

class NotificationSystem extends ConsumerStatefulWidget {
  const NotificationSystem({super.key});

  @override
  ConsumerState<NotificationSystem> createState() => _NotificationSystemState();
}

class _NotificationSystemState extends ConsumerState<NotificationSystem>
    with SingleTickerProviderStateMixin {
  ActiveNotification? _activeNotification;
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;
  late Animation<Offset> _slideAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 500),
    );
    _scaleAnimation = Tween<double>(begin: 0.9, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOutBack),
    );
    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 1), // Start from bottom (off-screen)
      end: Offset.zero,
    ).animate(CurvedAnimation(parent: _controller, curve: Curves.easeOut));
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  // --- Logic to check proximity ---
  void _checkProximity(Position? userLocation, List<Bus> buses,
      Map<String, BusLocation> locations) {
    if (userLocation == null || buses.isEmpty) {
      if (_activeNotification != null) _hideNotification();
      return;
    }

    for (final bus in buses) {
      final loc = locations[bus.id];
      if (loc == null) continue;

      final dist = getDistance(
          userLocation.latitude, userLocation.longitude, loc.lat, loc.lng);

      // Extract Destination City from Route string "Source -> Dest"
      // Assuming route format "Source -> Dest" or just "Source-Dest"
      final parts = bus.route.split(RegExp(r' -> | - '));
      final destCity = parts.length > 1 ? parts.last : bus.to;
      final destCoords = cityCoords[destCity];

      if (dist < 0.2) {
        // INSIDE BUS (< 200m)
        if (destCoords != null) {
          final distToDest =
              getDistance(loc.lat, loc.lng, destCoords.lat, destCoords.lng);
          final eta = calculateETA(distToDest);

          _showNotification(ActiveNotification(
            type: 'inside',
            busNumber: bus.busNumber,
            destination: destCity,
            eta: eta.toString(),
            dist: distToDest.toStringAsFixed(1),
            speed: loc.speed ?? 45.0, // Fallback speed
            nextStop: destCity, // Fallback as we don't have next stop in model
          ));
          return; // Show first match priority
        }
      } else if (dist < 10.0) {
        // APPROACHING (< 10km)
        final eta = calculateETA(dist);
        _showNotification(ActiveNotification(
          type: 'approaching',
          busNumber: bus.busNumber,
          eta: eta.toString(),
          dist: dist.toStringAsFixed(1),
        ));
        return;
      }
    }

    // If loop finishes with no matches found
    if (_activeNotification != null) _hideNotification();
  }

  void _showNotification(ActiveNotification notification) {
    // Only update if content changed significantly to avoid re-animation trigger loop
    if (_activeNotification?.busNumber == notification.busNumber &&
        _activeNotification?.type == notification.type) {
      // Just update state without animation reset?
      // Ideally we should use a separate state update if values changed.
      return;
    }

    setState(() {
      _activeNotification = notification;
    });
    _controller.forward();
  }

  void _hideNotification() {
    _controller.reverse().then((_) {
      if (mounted) {
        setState(() {
          _activeNotification = null;
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    // Listen to Providers
    final busList = ref.watch(busesProvider).asData?.value ?? [];
    final busLocations = ref.watch(busLocationsProvider);
    // User Location (We need a provider for this, or just geolocator directly here)
    // For now, let's assume we fetch it via a stream or provider.
    // Implementing a simple StreamBuilder for Geolocator for demo accuracy.

    return StreamBuilder<Position>(
        stream: Geolocator.getPositionStream(
            locationSettings: const LocationSettings(
                accuracy: LocationAccuracy.high, distanceFilter: 100)),
        builder: (context, snapshot) {
          if (snapshot.hasData) {
            // Run logic
            // Note: Don't call setState inside build directly usually, but we need to react to stream data
            // Best practice: Use a ref.listen or useEffect hook.
            // Since this is StatefulWidget, we can do it in a lightweight way or use addPostFrameCallback
            WidgetsBinding.instance.addPostFrameCallback((_) {
              _checkProximity(snapshot.data, busList, busLocations);
            });
          }

          if (_activeNotification == null) return const SizedBox.shrink();

          final isInside = _activeNotification!.type == 'inside';

          return Positioned(
            bottom: 40,
            left: 16,
            right: 16,
            child: SlideTransition(
              position: _slideAnimation,
              child: ScaleTransition(
                scale: _scaleAnimation,
                child: Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color:
                        const Color(0xFF0F172A).withOpacity(0.95), // Slate-900
                    borderRadius: BorderRadius.circular(40),
                    border: Border.all(color: Colors.white.withOpacity(0.1)),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.5),
                        blurRadius: 50,
                        offset: const Offset(0, 20),
                      )
                    ],
                  ),
                  child: Row(
                    children: [
                      // Icon Box
                      Container(
                        width: 64,
                        height: 64,
                        decoration: BoxDecoration(
                          color: isInside
                              ? const Color(0xFF10B981)
                                  .withOpacity(0.2) // Emerald/20
                              : const Color(0xFFF59E0B)
                                  .withOpacity(0.2), // Amber/20
                          borderRadius: BorderRadius.circular(24),
                        ),
                        child: Icon(
                          isInside ? LucideIcons.navigation : LucideIcons.bus,
                          color: isInside
                              ? const Color(0xFF10B981)
                              : const Color(0xFFF59E0B),
                          size: 32,
                        ),
                      ),
                      const SizedBox(width: 20),

                      // Content
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            // Header
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  isInside ? 'IN PROGRESS' : 'APPROACHING',
                                  style: TextStyle(
                                    color: Colors.grey[500],
                                    fontSize: 10,
                                    fontWeight: FontWeight.w900,
                                    letterSpacing: 1.5,
                                  ),
                                ),
                                Row(
                                  children: [
                                    Container(
                                      width: 4,
                                      height: 4,
                                      decoration: const BoxDecoration(
                                          color: Color(0xFFF59E0B), // Amber
                                          shape: BoxShape.circle),
                                    ),
                                    const SizedBox(width: 4),
                                    const Text(
                                      'LIVE',
                                      style: TextStyle(
                                        color: Color(0xFFF59E0B),
                                        fontSize: 10,
                                        fontWeight: FontWeight.w900,
                                      ),
                                    ),
                                  ],
                                )
                              ],
                            ),

                            // Bus Number
                            Text(
                              _activeNotification!.busNumber,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 20,
                                fontWeight: FontWeight.w900,
                                height: 1.2,
                              ),
                            ),

                            const SizedBox(height: 4),

                            // Details
                            if (isInside) ...[
                              Row(
                                children: [
                                  _buildTag(
                                      snapshot.data?.speed == null
                                          ? 'SPEED'
                                          : 'SPEED',
                                      '${_activeNotification!.speed} km/h'),
                                  const SizedBox(width: 12),
                                  Expanded(
                                      child: _buildTag('NEXT STOP',
                                          _activeNotification!.nextStop,
                                          isLink: true)),
                                ],
                              )
                            ] else ...[
                              Text.rich(TextSpan(
                                text:
                                    '${_activeNotification!.dist} km away. Reaching you in ',
                                style: TextStyle(
                                    color: Colors.grey[400],
                                    fontSize: 12,
                                    fontWeight: FontWeight.w500),
                                children: [
                                  TextSpan(
                                    text: '${_activeNotification!.eta} mins',
                                    style: const TextStyle(
                                      color: Color(0xFFF59E0B),
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  const TextSpan(text: '.'),
                                ],
                              ))
                            ],

                            // ETA Chip
                            const SizedBox(height: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(
                                color: Colors.white.withOpacity(0.05),
                                borderRadius: BorderRadius.circular(100),
                                border: Border.all(
                                    color: Colors.white.withOpacity(0.05)),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(LucideIcons.shieldCheck,
                                      size: 10, color: Colors.grey[500]),
                                  const SizedBox(width: 4),
                                  Text(
                                    'ETA: ${_activeNotification!.eta}m',
                                    style: TextStyle(
                                      color: Colors.grey[500],
                                      fontSize: 9,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  )
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          );
        });
  }

  Widget _buildTag(String label, String value, {bool isLink = false}) {
    return Container(
      padding: const EdgeInsets.all(8),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              color: Colors.grey[500],
              fontSize: 8,
              fontWeight: FontWeight.bold,
            ),
          ),
          Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              color: isLink ? const Color(0xFFF59E0B) : const Color(0xFF10B981),
              fontSize: 14,
              fontWeight: FontWeight.w900,
              decoration: isLink ? TextDecoration.underline : null,
              decorationColor: const Color(0xFFF59E0B),
            ),
          ),
        ],
      ),
    );
  }
}
