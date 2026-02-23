import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../data/providers/auth_provider.dart';
import '../../../../data/providers/bus_provider.dart';
import '../../../../data/models/bus_model.dart';

class ScheduledBusesScreen extends ConsumerStatefulWidget {
  const ScheduledBusesScreen({super.key});

  @override
  ConsumerState<ScheduledBusesScreen> createState() =>
      _ScheduledBusesScreenState();
}

class _ScheduledBusesScreenState extends ConsumerState<ScheduledBusesScreen> {
  final _fromController = TextEditingController();
  final _toController = TextEditingController();

  @override
  void dispose() {
    _fromController.dispose();
    _toController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);
    final isAdmin = authState.isAdmin;
    final busesAsync = ref.watch(busesProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Buses Schedule'),
        actions: [
          if (isAdmin)
            IconButton(
              icon: const Icon(Icons.add),
              onPressed: () {
                // TODO: Implement Add Bus
              },
            ),
        ],
      ),
      body: Column(
        children: [
          // Search Section
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _fromController,
                    decoration: const InputDecoration(
                      hintText: 'From City',
                      prefixIcon: Icon(Icons.location_on_outlined),
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                ),
                const SizedBox(width: 8),
                const Icon(Icons.swap_horiz, color: Colors.blue),
                const SizedBox(width: 8),
                Expanded(
                  child: TextField(
                    controller: _toController,
                    decoration: const InputDecoration(
                      hintText: 'To City',
                      prefixIcon: Icon(Icons.location_on),
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setState(() {}),
                  ),
                ),
              ],
            ),
          ),

          Expanded(
            child: busesAsync.when(
              data: (buses) {
                final filtered = _filterBuses(buses);
                if (filtered.isEmpty) {
                  return const Center(
                      child: Text('No buses found for this route.'));
                }
                return _buildList(context, filtered, isAdmin);
              },
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (err, stack) {
                final filtered = _filterBuses(_getMockBuses());
                return _buildList(context, filtered, isAdmin);
              },
            ),
          ),
        ],
      ),
    );
  }

  List<Bus> _filterBuses(List<Bus> buses) {
    final from = _fromController.text.toLowerCase();
    final to = _toController.text.toLowerCase();

    if (from.isEmpty && to.isEmpty) return buses;

    return buses.where((bus) {
      final matchesFrom = bus.from.toLowerCase().contains(from) ||
          bus.route.toLowerCase().contains(from);
      final matchesTo = bus.to.toLowerCase().contains(to) ||
          bus.route.toLowerCase().contains(to);
      return matchesFrom && matchesTo;
    }).toList();
  }

  Widget _buildList(BuildContext context, List<Bus> buses, bool isAdmin) {
    return ListView.builder(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      itemCount: buses.length,
      itemBuilder: (context, index) {
        final bus = buses[index];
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
                Container(height: 40, width: 2, color: Colors.grey[300]),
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
                if (isAdmin)
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      IconButton(
                        icon: const Icon(Icons.edit, color: Colors.blue),
                        onPressed: () {
                          // TODO: Implement Edit
                        },
                      ),
                      IconButton(
                        icon: const Icon(Icons.delete, color: Colors.red),
                        onPressed: () {
                          // TODO: Implement Delete
                        },
                      ),
                    ],
                  )
                else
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
            from: index % 2 == 0 ? 'Delhi' : 'Gurugram',
            to: index % 2 == 0 ? 'Chandigarh' : 'Rohtak'));
  }
}
