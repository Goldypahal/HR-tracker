import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../data/providers/bus_provider.dart';
import '../../../../data/models/bus_model.dart';

class ScheduledBusesScreen extends ConsumerWidget {
  const ScheduledBusesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final busesAsync = ref.watch(busesProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Buses Schedule')),
      body: busesAsync.when(
        data: (buses) {
          if (buses.isEmpty) {
            // Mock data if empty
            return _buildList(context, _getMockBuses());
          }
          return _buildList(context, buses);
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) {
          // Fallback to mock data on connection error for demo purposes
          return _buildList(context, _getMockBuses());
        },
      ),
    );
  }

  Widget _buildList(BuildContext context, List<Bus> buses) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: buses.length,
      itemBuilder: (context, index) {
        final bus = buses[index];
        // Mock departure time for now or use realistic derivation
        final time =
            TimeOfDay(hour: 6 + (index % 12), minute: (index * 15) % 60);

        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                Column(
                  children: [
                    Text(
                      '${time.hourOfPeriod}:${time.minute.toString().padLeft(2, '0')}',
                      style: const TextStyle(
                          fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    Text(time.period == DayPeriod.am ? 'AM' : 'PM',
                        style:
                            const TextStyle(fontSize: 12, color: Colors.grey)),
                  ],
                ),
                const SizedBox(width: 16),
                Container(
                  height: 40,
                  width: 2,
                  color: Colors.grey[300],
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        bus.route,
                        style: const TextStyle(
                            fontSize: 16, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 4),
                      Text('${bus.busNumber} • ${bus.isAC ? "AC" : "Non-AC"}'),
                    ],
                  ),
                ),
                Icon(
                  LucideIcons.arrowRightCircle,
                  color: Theme.of(context).primaryColor,
                )
              ],
            ),
          ),
        );
      },
    );
  }

  List<Bus> _getMockBuses() {
    return List.generate(
        10,
        (index) => Bus(
            id: 'bus_$index',
            busNumber: 'HR-55-${1000 + index}',
            route: index % 2 == 0 ? 'Delhi - Chandigarh' : 'Gurugram - Rohtak',
            isAC: index % 3 == 0,
            status: 'Scheduled',
            from: 'Origin',
            to: 'Dest'));
  }
}
