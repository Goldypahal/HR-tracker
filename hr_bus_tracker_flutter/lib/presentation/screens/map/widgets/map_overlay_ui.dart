import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/utils/geo.dart';

// -----------------------------------------------------------------------------
// Sidebar Search & Bus List
// -----------------------------------------------------------------------------
class MapSidebar extends StatelessWidget {
  const MapSidebar({super.key});

  @override
  Widget build(BuildContext context) {
    // Hidden on small screens? Or Drawer?
    // For now, let's make it a floating card on the left for Tablet/Desktop
    // On Mobile, maybe a collapsible bottom sheet or top card.
    // The requirement says "Left Side Sidebar". Let's stick to a floating card on top-left.

    final isMobile = MediaQuery.of(context).size.width < 600;

    if (isMobile) {
      // Mobile View: Collapsed search bar at top?
      // Leaving mobile optimized view for later refinement, implementing common structure
      return _buildPanel(context, width: 280, height: 400);
    }

    return Positioned(
      top: 20,
      left: 20,
      bottom: 100,
      child: _buildPanel(context, width: 320),
    );
  }

  Widget _buildPanel(BuildContext context, {double? width, double? height}) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor.withOpacity(0.95),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 10),
        ],
      ),
      child: Column(
        children: [
          // Search Header
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              children: [
                _buildCityAutocomplete(
                    context, 'From City', LucideIcons.mapPin),
                const SizedBox(height: 8),
                _buildCityAutocomplete(
                    context, 'To City', LucideIcons.navigation),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () {},
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Theme.of(context).colorScheme.primary,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('SEARCH BUSES'),
                  ),
                )
              ],
            ),
          ),
          const Divider(height: 1),
          // Bus List
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(8),
              itemCount: 5, // Demo items
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                return _BusListCard(
                  busNumber: 'HR-${38 + index}-${5670 + index}',
                  route: 'Chandigarh -> Delhi',
                  status: index == 0 ? 'On Time' : '${index * 5} min delay',
                  isAC: index % 2 == 0,
                  statusColor: index == 0 ? Colors.green : Colors.orange,
                );
              },
            ),
          )
        ],
      ),
    );
  }

  Widget _buildCityAutocomplete(
      BuildContext context, String hint, IconData icon) {
    return Autocomplete<String>(
      optionsBuilder: (TextEditingValue textEditingValue) {
        if (textEditingValue.text == '') {
          return const Iterable<String>.empty();
        }
        return haryanaLocations.where((String option) {
          return option
              .toLowerCase()
              .contains(textEditingValue.text.toLowerCase());
        });
      },
      onSelected: (String selection) {
        debugPrint('You selected $selection');
      },
      fieldViewBuilder:
          (context, textEditingController, focusNode, onFieldSubmitted) {
        return TextField(
          controller: textEditingController,
          focusNode: focusNode,
          decoration: InputDecoration(
            hintText: hint,
            prefixIcon: Icon(icon),
            filled: true,
            fillColor: Theme.of(context).colorScheme.surface,
            border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(8),
                borderSide: BorderSide.none),
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          ),
        );
      },
    );
  }
}

class _BusListCard extends StatelessWidget {
  final String busNumber;
  final String route;
  final String status;
  final bool isAC;
  final Color statusColor;

  const _BusListCard({
    required this.busNumber,
    required this.route,
    required this.status,
    required this.isAC,
    required this.statusColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey.withOpacity(0.1)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(busNumber,
                  style: const TextStyle(fontWeight: FontWeight.bold)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: isAC
                      ? Colors.blue.withOpacity(0.1)
                      : Colors.grey.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(isAC ? 'AC' : 'Non-AC',
                    style: TextStyle(
                        fontSize: 10,
                        color: isAC ? Colors.blue : Colors.grey[700])),
              )
            ],
          ),
          const SizedBox(height: 4),
          Text(route, style: TextStyle(fontSize: 12, color: Colors.grey[600])),
          const SizedBox(height: 8),
          Row(
            children: [
              Icon(LucideIcons.clock, size: 12, color: statusColor),
              const SizedBox(width: 4),
              Text(status,
                  style: TextStyle(
                      fontSize: 12,
                      color: statusColor,
                      fontWeight: FontWeight.w600)),
            ],
          )
        ],
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Inside Bus Toggle
// -----------------------------------------------------------------------------
class InsideBusToggle extends StatefulWidget {
  final ValueChanged<bool> onToggle;
  const InsideBusToggle({super.key, required this.onToggle});

  @override
  State<InsideBusToggle> createState() => _InsideBusToggleState();
}

class _InsideBusToggleState extends State<InsideBusToggle> {
  bool isInside = false;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: Colors.black87,
        borderRadius: BorderRadius.circular(30),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          _buildOption('Track Remotely', !isInside),
          _buildOption('Inside Bus', isInside),
        ],
      ),
    );
  }

  Widget _buildOption(String text, bool active) {
    return GestureDetector(
      onTap: () {
        setState(() {
          isInside = text == 'Inside Bus';
        });
        widget.onToggle(isInside);
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: active
              ? (text == 'Inside Bus' ? Colors.green : Colors.blue)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(24),
        ),
        child: Row(
          children: [
            if (active && text == 'Inside Bus') ...[
              const Icon(LucideIcons.navigation, size: 14, color: Colors.white),
              const SizedBox(width: 4),
            ],
            Text(
              text,
              style: TextStyle(
                color: active ? Colors.white : Colors.grey,
                fontWeight: FontWeight.bold,
                fontSize: 12,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Speedometer
// -----------------------------------------------------------------------------
class SpeedometerUpdate extends StatelessWidget {
  final double speed;
  const SpeedometerUpdate({super.key, required this.speed});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 80,
      height: 80,
      decoration: BoxDecoration(
        color: Colors.black.withOpacity(0.8),
        shape: BoxShape.circle,
        border: Border.all(color: Colors.amber, width: 2),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text('SPEED',
              style: TextStyle(color: Colors.grey, fontSize: 8)),
          Text(
            speed.toInt().toString(),
            style: const TextStyle(
              color: Colors.white,
              fontSize: 28,
              fontWeight: FontWeight.bold,
              fontFamily: 'monospace',
            ),
          ),
          const Text('km/h',
              style: TextStyle(color: Colors.amber, fontSize: 10)),
        ],
      ),
    );
  }
}
