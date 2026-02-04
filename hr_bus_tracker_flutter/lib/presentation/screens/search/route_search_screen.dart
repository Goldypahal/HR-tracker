import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../data/providers/bus_provider.dart';

class RouteSearchScreen extends ConsumerStatefulWidget {
  const RouteSearchScreen({super.key});

  @override
  ConsumerState<RouteSearchScreen> createState() => _RouteSearchScreenState();
}

class _RouteSearchScreenState extends ConsumerState<RouteSearchScreen> {
  final _fromController = TextEditingController();
  final _toController = TextEditingController();
  bool _acOnly = false;

  @override
  Widget build(BuildContext context) {
    // Watch filtered buses based on current state
    final filter = RouteFilter(
      fromCity: _fromController.text,
      toCity: _toController.text,
      isACOnly: _acOnly,
    );
    final buses = ref.watch(filteredBusesProvider(filter));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Search Routes'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: _fromController,
              decoration: const InputDecoration(
                labelText: 'From City',
                prefixIcon: Icon(Icons.departure_board),
                border: OutlineInputBorder(),
              ),
              onChanged: (_) => setState(() {}), // Trigger rebuild for filter
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _toController,
              decoration: const InputDecoration(
                labelText: 'To City',
                prefixIcon: Icon(Icons.location_on),
                border: OutlineInputBorder(),
              ),
              onChanged: (_) => setState(() {}),
            ),
            const SizedBox(height: 16),
            SwitchListTile(
              title: const Text('AC Buses Only'),
              value: _acOnly,
              onChanged: (value) {
                setState(() => _acOnly = value);
              },
            ),
            const SizedBox(height: 16),
            Expanded(
              child: buses.isEmpty
                  ? const Center(child: Text('No buses found'))
                  : ListView.builder(
                      itemCount: buses.length,
                      itemBuilder: (context, index) {
                        final bus = buses[index];
                        return Card(
                          child: ListTile(
                            leading: Icon(Icons.directions_bus,
                                color: bus.isAC ? Colors.red : Colors.blue),
                            title: Text(bus.busNumber),
                            subtitle: Text(
                                '${bus.route}\nFrom ${bus.from} to ${bus.to}'),
                            isThreeLine: true,
                            trailing: Text(bus.status),
                          ),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
