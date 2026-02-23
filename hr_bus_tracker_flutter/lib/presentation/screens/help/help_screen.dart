import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../data/providers/auth_provider.dart';

class HelpScreen extends ConsumerStatefulWidget {
  const HelpScreen({super.key});

  @override
  ConsumerState<HelpScreen> createState() => _HelpScreenState();
}

class _HelpScreenState extends ConsumerState<HelpScreen> {
  final _searchController = TextEditingController();

  final List<Map<String, String>> _faqs = [
    {
      'q': 'How to track a bus?',
      'a':
          'Go to Search on Home screen, enter your destination, and select a bus to see real-time location.'
    },
    {
      'q': 'How to book a ticket?',
      'a':
          'Select a bus from the schedule, click "Book Now", choose your seat and pay.'
    },
    {
      'q': 'Are there AC buses?',
      'a': 'Yes, you can filter for AC buses in the Search or Schedule screens.'
    },
    {
      'q': 'How to file a complaint?',
      'a': 'Open the sidebar, click on "Complaints", and fill out the details.'
    },
    {
      'q': 'What is the refund policy?',
      'a':
          'Refunds are processed within 5-7 working days if cancelled 2 hours before departure.'
    },
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isAdmin = ref.watch(authProvider).isAdmin;
    final query = _searchController.text.toLowerCase();
    final filteredFaqs = _faqs
        .where((faq) =>
            faq['q']!.toLowerCase().contains(query) ||
            faq['a']!.toLowerCase().contains(query))
        .toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Help & FAQ'),
        actions: [
          if (isAdmin)
            IconButton(
              icon: const Icon(Icons.add),
              onPressed: () {
                // TODO: Admin Add FAQ
              },
            ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: TextField(
              controller: _searchController,
              decoration: const InputDecoration(
                hintText: 'Search FAQs...',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
              ),
              onChanged: (_) => setState(() {}),
            ),
          ),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: filteredFaqs.length,
              itemBuilder: (context, index) {
                final faq = filteredFaqs[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ExpansionTile(
                    title: Text(faq['q']!,
                        style: const TextStyle(fontWeight: FontWeight.bold)),
                    trailing: isAdmin
                        ? Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              IconButton(
                                  icon: const Icon(Icons.edit, size: 20),
                                  onPressed: () {}),
                              IconButton(
                                  icon: const Icon(Icons.delete,
                                      color: Colors.red, size: 20),
                                  onPressed: () {}),
                            ],
                          )
                        : null,
                    children: [
                      Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Text(faq['a']!),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
          const Padding(
            padding: EdgeInsets.all(24.0),
            child: Column(
              children: [
                Text('Still need help?',
                    style: TextStyle(fontWeight: FontWeight.bold)),
                SizedBox(height: 8),
                Text('Contact Support: support@hrbus.gov.in',
                    style: TextStyle(color: Colors.blue)),
                Text('Toll-Free: 1800-123-4567'),
              ],
            ),
          )
        ],
      ),
    );
  }
}
