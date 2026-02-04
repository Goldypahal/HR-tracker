import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';

class BusPassScreen extends StatefulWidget {
  const BusPassScreen({super.key});

  @override
  State<BusPassScreen> createState() => _BusPassScreenState();
}

class _BusPassScreenState extends State<BusPassScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  // Mock Data
  double walletBalance = 150.0;
  List<Map<String, dynamic>> passes = [
    {
      'type': 'Monthly Pass',
      'route': 'Chandigarh - Panchkula',
      'expiry': '2026-02-28',
      'isActive': true,
      'id': 'PASS-8839'
    }
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Bus Pass'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'My Passes'),
            Tab(text: 'Buy New Pass'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildMyPasses(),
          _buildBuyPass(),
        ],
      ),
    );
  }

  Widget _buildMyPasses() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          // Wallet Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                  colors: [Colors.blue.shade700, Colors.blue.shade500]),
              borderRadius: BorderRadius.circular(16),
              boxShadow: const [
                BoxShadow(
                    color: Colors.black26, blurRadius: 10, offset: Offset(0, 4))
              ],
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Wallet Balance',
                        style: TextStyle(color: Colors.white70, fontSize: 14)),
                    const SizedBox(height: 8),
                    Text('₹${walletBalance.toStringAsFixed(2)}',
                        style: const TextStyle(
                            color: Colors.white,
                            fontSize: 32,
                            fontWeight: FontWeight.bold)),
                  ],
                ),
                ElevatedButton.icon(
                  onPressed: () {
                    // Start Add Money Flow
                    _showAddMoneyDialog();
                  },
                  icon: const Icon(Icons.add),
                  label: const Text('Add Money'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.white,
                    foregroundColor: Colors.blue.shade700,
                  ),
                )
              ],
            ),
          ),
          const SizedBox(height: 24),

          if (passes.isEmpty)
            const Center(child: Text("No active passes found."))
          else
            ...passes.map((pass) => _buildPassCard(pass)),
        ],
      ),
    );
  }

  Widget _buildPassCard(Map<String, dynamic> pass) {
    return Card(
      elevation: 4,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      margin: const EdgeInsets.only(bottom: 16),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.green.shade50,
              borderRadius:
                  const BorderRadius.vertical(top: Radius.circular(16)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(pass['type'],
                    style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: Colors.green.shade800)),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                      color: Colors.green,
                      borderRadius: BorderRadius.circular(4)),
                  child: const Text('ACTIVE',
                      style: TextStyle(color: Colors.white, fontSize: 12)),
                )
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                // QR Code Placeholder
                Container(
                  width: 100,
                  height: 100,
                  color: Colors.black, // Placeholder for QR
                  alignment: Alignment.center,
                  child: const Icon(Icons.qr_code_2,
                      color: Colors.white, size: 60),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Route: ${pass['route']}',
                          style: const TextStyle(fontWeight: FontWeight.w500)),
                      const SizedBox(height: 8),
                      Text('ID: ${pass['id']}',
                          style: const TextStyle(color: Colors.grey)),
                      const SizedBox(height: 8),
                      Text('Expires: ${pass['expiry']}',
                          style: const TextStyle(color: Colors.redAccent)),
                    ],
                  ),
                )
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBuyPass() {
    final passTypes = [
      {'name': 'Daily Pass', 'price': 50, 'validity': '1 Day'},
      {'name': 'Weekly Pass', 'price': 300, 'validity': '7 Days'},
      {'name': 'Monthly Pass', 'price': 1000, 'validity': '30 Days'},
      {'name': 'Student Pass', 'price': 500, 'validity': '30 Days (Req ID)'},
    ];

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: passTypes.length,
      itemBuilder: (context, index) {
        final type = passTypes[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: ListTile(
            leading: CircleAvatar(
              backgroundColor: Colors.blue.shade100,
              child: Icon(LucideIcons.ticket, color: Colors.blue.shade700),
            ),
            title: Text(type['name'] as String),
            subtitle: Text('Validity: ${type['validity']}'),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('₹${type['price']}',
                    style: const TextStyle(
                        fontWeight: FontWeight.bold, fontSize: 16)),
                const SizedBox(width: 12),
                ElevatedButton(
                  onPressed: () {
                    // Buy Logic
                    ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Processing Payment...')));
                  },
                  child: const Text('Buy'),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  void _showAddMoneyDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add Money to Wallet'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const TextField(
              decoration: InputDecoration(
                labelText: 'Amount (₹)',
                prefixText: '₹',
                border: OutlineInputBorder(),
              ),
              keyboardType: TextInputType.number,
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              children: [100, 200, 500, 1000]
                  .map((amt) => ActionChip(
                        label: Text('₹$amt'),
                        onPressed: () {
                          // Set text field value
                        },
                      ))
                  .toList(),
            )
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel')),
          ElevatedButton(
              onPressed: () {
                setState(() {
                  walletBalance += 500; // Mock addition
                });
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Money Added Successfully!')));
              },
              child: const Text('Add')),
        ],
      ),
    );
  }
}
