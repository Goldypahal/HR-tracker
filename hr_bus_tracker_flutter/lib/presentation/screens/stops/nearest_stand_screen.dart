import 'package:flutter/material.dart';

class NearestStandScreen extends StatelessWidget {
  const NearestStandScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Nearest Bus Stand')),
      body: const Center(child: Text('Nearest Bus Stands Coming Soon')),
    );
  }
}
