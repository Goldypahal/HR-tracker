import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'dart:async';

class EmergencyScreen extends StatefulWidget {
  const EmergencyScreen({super.key});

  @override
  State<EmergencyScreen> createState() => _EmergencyScreenState();
}

class _EmergencyScreenState extends State<EmergencyScreen> {
  bool _isSosActive = false;
  Timer? _countdownTimer;
  int _countdown = 5;

  void _activateSos() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        title: const Text('ACTIVATE SOS?',
            style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
                'Emergency mode will send your location to contacts and authorities immediately.'),
            const SizedBox(height: 20),
            Text('Starting in $_countdown...',
                style:
                    const TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _cancelCountdown();
            },
            child: const Text('CANCEL'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red, foregroundColor: Colors.white),
            onPressed: () {
              Navigator.pop(context);
              _triggerEmergencyMode();
            },
            child: const Text('ACTIVATE NOW'),
          ),
        ],
      ),
    );

    // Start countdown logic inside the dialog usage if standard dialog doesn't update,
    // but simplified here:
    // In real implementation, we would use a StatefulBuilder or separate widget for the dialog content to update the timer.
  }

  void _cancelCountdown() {
    // Cancel logic
  }

  void _triggerEmergencyMode() {
    setState(() {
      _isSosActive = true;
    });
    // Simulate background tasks
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
      content: Text('SOS ACTIVE: Sharing Location & Recording Audio...'),
      backgroundColor: Colors.red,
      duration: Duration(seconds: 10),
    ));
  }

  @override
  Widget build(BuildContext context) {
    if (_isSosActive) {
      return _buildActiveSosView();
    }

    return Scaffold(
      appBar: AppBar(
          title: const Text('Emergency SOS'), foregroundColor: Colors.red),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const SizedBox(height: 20),
              GestureDetector(
                onTap: _activateSos,
                child: Container(
                  width: 200,
                  height: 200,
                  decoration: BoxDecoration(
                    color: Colors.red.shade50,
                    shape: BoxShape.circle,
                    border: Border.all(color: Colors.red, width: 4),
                    boxShadow: [
                      BoxShadow(
                          color: Colors.red.withOpacity(0.3),
                          blurRadius: 20,
                          spreadRadius: 10)
                    ],
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: const [
                      Icon(LucideIcons.bellRing, size: 60, color: Colors.red),
                      SizedBox(height: 8),
                      Text("TAP FOR\nSOS",
                          textAlign: TextAlign.center,
                          style: TextStyle(
                              color: Colors.red,
                              fontWeight: FontWeight.bold,
                              fontSize: 20)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 48),
              const Text('Quick Emergency Actions',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _buildQuickDialButton(Icons.local_police, 'Police', '100'),
                  _buildQuickDialButton(
                      Icons.medical_services, 'Ambulance', '108'),
                  _buildQuickDialButton(Icons.woman, 'Women Help', '1091'),
                ],
              ),
              const SizedBox(height: 40),
              Card(
                child: ListTile(
                  leading: const Icon(Icons.contact_phone, color: Colors.blue),
                  title: const Text('Emergency Contacts'),
                  subtitle: const Text('2 contacts added'),
                  trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                  onTap: () {
                    // Manage contacts flow
                  },
                ),
              ),
              Card(
                child: ListTile(
                  leading:
                      const Icon(Icons.report_problem, color: Colors.orange),
                  title: const Text('Report Incident'),
                  subtitle: const Text('Accident, Harassment, etc.'),
                  trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                  onTap: () {
                    // Report incident flow
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildActiveSosView() {
    return Scaffold(
      backgroundColor: Colors.black,
      body: SafeArea(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Spacer(),
            Container(
              // Flashing effect could be added here
              padding: const EdgeInsets.all(30),
              decoration: const BoxDecoration(
                color: Colors.red,
                shape: BoxShape.circle,
              ),
              child:
                  const Icon(LucideIcons.siren, size: 80, color: Colors.white),
            ),
            const SizedBox(height: 30),
            const Text('EMERGENCY MODE ACTIVE',
                style: TextStyle(
                    color: Colors.red,
                    fontSize: 24,
                    fontWeight: FontWeight.bold)),
            const SizedBox(height: 10),
            const Text('Location sharing is ON',
                style: TextStyle(color: Colors.white70)),
            const Text('Audio recording is ON',
                style: TextStyle(color: Colors.white70)),
            const Spacer(),
            Padding(
              padding: const EdgeInsets.all(24.0),
              child: SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: Colors.red),
                  onPressed: () {
                    setState(() {
                      _isSosActive = false;
                    });
                  },
                  child: const Text('I AM SAFE NOW (DEACTIVATE)',
                      style: TextStyle(fontWeight: FontWeight.bold)),
                ),
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildQuickDialButton(IconData icon, String label, String number) {
    return Column(
      children: [
        FloatingActionButton(
          heroTag: label,
          backgroundColor: Colors.red.shade100,
          foregroundColor: Colors.red.shade900,
          elevation: 0,
          onPressed: () {
            // Call logic
          },
          child: Icon(icon),
        ),
        const SizedBox(height: 8),
        Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
        Text(number, style: const TextStyle(color: Colors.grey, fontSize: 12)),
      ],
    );
  }
}
