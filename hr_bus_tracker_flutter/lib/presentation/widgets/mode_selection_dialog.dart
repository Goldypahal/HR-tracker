import 'package:flutter/material.dart';

class ModeSelectionDialog extends StatefulWidget {
  final Function(bool) onModeSelected; // true for inside bus, false for remote

  const ModeSelectionDialog({super.key, required this.onModeSelected});

  @override
  State<ModeSelectionDialog> createState() => _ModeSelectionDialogState();
}

class _ModeSelectionDialogState extends State<ModeSelectionDialog> {
  bool _rememberChoice = false;

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.directions_bus_filled,
                size: 60, color: Colors.blue),
            const SizedBox(height: 24),
            const Text(
              'How are you using the app?',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            _buildOptionButton(
              context,
              icon: Icons.airline_seat_recline_normal,
              title: "I'm Inside the Bus",
              subtitle: "Enable GPS for accurate tracking",
              color: Colors.green,
              isInside: true,
            ),
            const SizedBox(height: 16),
            _buildOptionButton(
              context,
              icon: Icons.map,
              title: "Track Remotely",
              subtitle: "View map and schedules",
              color: Colors.blue,
              isInside: false,
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Checkbox(
                    value: _rememberChoice,
                    onChanged: (val) {
                      setState(() {
                        _rememberChoice = val ?? false;
                      });
                    }),
                const Text("Remember my choice"),
              ],
            )
          ],
        ),
      ),
    );
  }

  Widget _buildOptionButton(
    BuildContext context, {
    required IconData icon,
    required String title,
    required String subtitle,
    required Color color,
    required bool isInside,
  }) {
    return InkWell(
      onTap: () {
        // Handle remember choice logic here if needed (e.g. save to prefs)
        widget.onModeSelected(isInside);
        Navigator.pop(context);
      },
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          border: Border.all(color: color.withOpacity(0.5)),
          borderRadius: BorderRadius.circular(12),
          color: color.withOpacity(0.05),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: color),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: const TextStyle(
                          fontWeight: FontWeight.bold, fontSize: 16)),
                  Text(subtitle,
                      style: const TextStyle(fontSize: 12, color: Colors.grey)),
                ],
              ),
            ),
            Icon(Icons.arrow_forward_ios, size: 16, color: color),
          ],
        ),
      ),
    );
  }
}
