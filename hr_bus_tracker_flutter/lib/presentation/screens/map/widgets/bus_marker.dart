import 'package:flutter/material.dart';

class CustomBusMarker extends StatelessWidget {
  final bool isAC;
  final String busNumber;
  final double? heading;

  const CustomBusMarker({
    super.key,
    required this.isAC,
    required this.busNumber,
    this.heading,
  });

  @override
  Widget build(BuildContext context) {
    return Transform.rotate(
      angle: heading ??
          0, // In radians usually for flutter transforms, but map rotation might expect something else. Assuming 0 for now.
      child: Container(
        decoration: BoxDecoration(
          color: isAC
              ? Colors.redAccent
              : Colors
                  .blueAccent, // Red/White for AC, Blue/White for Non-AC per user req
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.3),
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.directions_bus,
                color: Colors.white,
                size: 16,
              ),
              if (busNumber.isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 2),
                  color: Colors.black54,
                  child: Text(
                    busNumber,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 8,
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
