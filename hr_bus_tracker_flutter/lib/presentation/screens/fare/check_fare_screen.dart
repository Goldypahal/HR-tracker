import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/utils/geo.dart';
import 'widgets/fare_result_card.dart';

class CheckFareScreen extends ConsumerStatefulWidget {
  const CheckFareScreen({super.key});

  @override
  ConsumerState<CheckFareScreen> createState() => _CheckFareScreenState();
}

class _CheckFareScreenState extends ConsumerState<CheckFareScreen> {
  final _fromController = TextEditingController();
  final _toController = TextEditingController();

  String? _selectedFrom;
  String? _selectedTo;

  Map<String, dynamic>? _fareResult;

  void _calculateFare() {
    if (_selectedFrom == null || _selectedTo == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select both cities')),
      );
      return;
    }

    final fromCoords = cityCoords[_selectedFrom];
    final toCoords = cityCoords[_selectedTo];

    if (fromCoords == null || toCoords == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Coordinates not found for selected cities')),
      );
      return;
    }

    final distance =
        getDistance(fromCoords.lat, fromCoords.lng, toCoords.lat, toCoords.lng);

    // Fare Rules (Approximate for Haryana Roadways)
    // Ordinary: ~1.25 INR/km
    // Express: ~1.5 INR/km
    // AC/Volvo: ~2.5 INR/km
    // Min Fare: 10 INR

    // Adding 20% buffer for road distance vs displacement
    final roadDistance = distance * 1.25;

    setState(() {
      _fareResult = {
        'distance': roadDistance,
        'ordinary': (roadDistance * 1.25).round().clamp(10, 9999),
        'express': (roadDistance * 1.50).round().clamp(15, 9999),
        'ac': (roadDistance * 2.50).round().clamp(30, 9999),
        'from': _selectedFrom,
        'to': _selectedTo,
      };
    });
  }

  void _swapCities() {
    setState(() {
      final tempStr = _selectedFrom;
      _selectedFrom = _selectedTo;
      _selectedTo = tempStr;

      _fromController.text = _selectedFrom ?? '';
      _toController.text = _selectedTo ?? '';
      _fareResult = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Check Fare'),
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Card(
              elevation: 2,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  children: [
                    _buildCityAutocomplete(
                      label: 'From',
                      controller: _fromController,
                      onSelected: (val) => _selectedFrom = val,
                    ),
                    const SizedBox(height: 8),
                    Container(
                      alignment: Alignment.centerRight,
                      child: IconButton.filledTonal(
                        onPressed: _swapCities,
                        icon: const Icon(Icons.swap_vert),
                        tooltip: 'Swap Cities',
                      ),
                    ),
                    const SizedBox(height: 8),
                    _buildCityAutocomplete(
                      label: 'To',
                      controller: _toController,
                      onSelected: (val) => _selectedTo = val,
                    ),
                    const SizedBox(height: 24),
                    FilledButton.icon(
                      onPressed: _calculateFare,
                      icon: const Icon(Icons.calculate),
                      label: const Text('CALCULATE FARE'),
                      style: FilledButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            if (_fareResult != null)
              FareResultCard(
                distance: _fareResult!['distance'] as double,
                ordinaryFare: _fareResult!['ordinary'] as int,
                expressFare: _fareResult!['express'] as int,
                acFare: _fareResult!['ac'] as int,
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildCityAutocomplete({
    required String label,
    required TextEditingController controller,
    required Function(String) onSelected,
  }) {
    return Autocomplete<String>(
      initialValue: TextEditingValue(text: controller.text),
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
        controller.text = selection;
        onSelected(selection);
      },
      fieldViewBuilder: (context, textController, focusNode, onFieldSubmitted) {
        // Sync local controller if needed, but Autocomplete manages its own unless we force it.
        // We use the passed controller to manually update text on swap.
        if (controller.text != textController.text) {
          textController.text = controller.text;
        }

        return TextField(
          controller: textController,
          focusNode: focusNode,
          decoration: InputDecoration(
            labelText: label,
            border: const OutlineInputBorder(),
            prefixIcon: const Icon(Icons.location_city),
          ),
        );
      },
      optionsViewBuilder: (context, onSelected, options) {
        return Align(
          alignment: Alignment.topLeft,
          child: Material(
            elevation: 4.0,
            child: SizedBox(
              height: 200.0,
              width: MediaQuery.of(context).size.width -
                  64, // Width of card - padding
              child: ListView.builder(
                padding: const EdgeInsets.all(8.0),
                itemCount: options.length,
                itemBuilder: (BuildContext context, int index) {
                  final String option = options.elementAt(index);
                  return ListTile(
                    title: Text(option),
                    onTap: () {
                      onSelected(option);
                    },
                  );
                },
              ),
            ),
          ),
        );
      },
    );
  }
}
