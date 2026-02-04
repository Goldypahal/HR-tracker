import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../data/providers/complaint_provider.dart';

class FileComplaintScreen extends ConsumerStatefulWidget {
  const FileComplaintScreen({super.key});

  @override
  ConsumerState<FileComplaintScreen> createState() =>
      _FileComplaintScreenState();
}

class _FileComplaintScreenState extends ConsumerState<FileComplaintScreen> {
  final _formKey = GlobalKey<FormState>();
  String? _selectedCategory;
  bool _isAnonymous = false;
  final TextEditingController _busNumberController = TextEditingController();
  final TextEditingController _descriptionController = TextEditingController();

  final List<String> _categories = [
    'Driver Behavior',
    'Bus Condition',
    'Delay / Schedule',
    'Route Deviation',
    'Fare Issues',
    'Safety Concerns',
    'Other'
  ];

  @override
  void dispose() {
    _busNumberController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  void _submitComplaint() {
    if (_formKey.currentState!.validate()) {
      final newComplaint = Complaint(
        id: 'CMP-${DateTime.now().millisecondsSinceEpoch}',
        category: _selectedCategory!,
        description: _descriptionController.text,
        busNumber: _busNumberController.text.isNotEmpty
            ? _busNumberController.text
            : null,
        date: DateTime.now(),
        status:
            'Processing', // As requested "shown ... as processing or completed"
      );

      ref.read(complaintsProvider.notifier).addComplaint(newComplaint);

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
            content: Text(
                'Complaint Submitted Successfully! ID: ${newComplaint.id}')),
      );
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('File Complaint')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'We take your feedback seriously.',
                style: TextStyle(fontSize: 16, color: Colors.grey),
              ),
              const SizedBox(height: 24),
              DropdownButtonFormField<String>(
                initialValue: _selectedCategory,
                decoration: const InputDecoration(
                  labelText: 'Issue Category',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.category),
                ),
                items: _categories
                    .map(
                        (cat) => DropdownMenuItem(value: cat, child: Text(cat)))
                    .toList(),
                onChanged: (val) => setState(() => _selectedCategory = val),
                validator: (value) =>
                    value == null ? 'Please select a category' : null,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _busNumberController,
                decoration: const InputDecoration(
                    labelText: 'Bus Number (Optional)',
                    border: OutlineInputBorder(),
                    prefixIcon: Icon(Icons.directions_bus),
                    hintText: 'e.g. HR-38-5678'),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _descriptionController,
                maxLines: 5,
                decoration: const InputDecoration(
                    labelText: 'Description',
                    alignLabelWithHint: true,
                    border: OutlineInputBorder(),
                    hintText: 'Please describe the incident in detail...'),
                validator: (value) {
                  if (value == null || value.isEmpty)
                    return 'Please enter details';
                  if (value.length < 20)
                    return 'Please provide more details (min 20 chars)';
                  return null;
                },
              ),
              const SizedBox(height: 16),
              CheckboxListTile(
                value: _isAnonymous,
                title: const Text('Submit Anonymously'),
                controlAffinity: ListTileControlAffinity.leading,
                contentPadding: EdgeInsets.zero,
                onChanged: (val) => setState(() => _isAnonymous = val ?? false),
              ),
              const SizedBox(height: 32),
              ElevatedButton(
                onPressed: _submitComplaint,
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Colors.white,
                ),
                child: const Text('SUBMIT COMPLAINT',
                    style:
                        TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              )
            ],
          ),
        ),
      ),
    );
  }
}
