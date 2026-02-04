import 'package:flutter/material.dart';

class FareResultCard extends StatelessWidget {
  final double distance;
  final int ordinaryFare;
  final int expressFare;
  final int acFare;

  const FareResultCard({
    super.key,
    required this.distance,
    required this.ordinaryFare,
    required this.expressFare,
    required this.acFare,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 0,
      color: Theme.of(context).colorScheme.surfaceContainerHighest,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            Text(
              'Estimated Distance: ${distance.toStringAsFixed(1)} km',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const Divider(height: 32),
            _buildFareRow(context, 'Ordinary Bus', ordinaryFare, Colors.blue),
            const SizedBox(height: 12),
            _buildFareRow(context, 'Express Bus', expressFare, Colors.orange),
            const SizedBox(height: 12),
            _buildFareRow(context, 'AC / Volvo', acFare, Colors.purple),
          ],
        ),
      ),
    );
  }

  Widget _buildFareRow(
      BuildContext context, String type, int fare, Color color) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Row(
          children: [
            Icon(Icons.directions_bus, color: color, size: 20),
            const SizedBox(width: 12),
            Text(type, style: const TextStyle(fontWeight: FontWeight.w600)),
          ],
        ),
        Text(
          '₹ $fare',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                color: color,
                fontWeight: FontWeight.bold,
              ),
        ),
      ],
    );
  }
}
