import 'package:flutter_riverpod/flutter_riverpod.dart';

final searchServiceProvider = Provider((ref) => SearchService());

class SearchService {
  // Mock data for cities, towns, villages in Haryana
  final List<String> _locations = [
    'Ambala',
    'Bhiwani',
    'Charkhi Dadri',
    'Faridabad',
    'Fatehabad',
    'Gurugram',
    'Hisar',
    'Jhajjar',
    'Jind',
    'Kaithal',
    'Karnal',
    'Kurukshetra',
    'Mahendragarh',
    'Nuh',
    'Palwal',
    'Panchkula',
    'Panipat',
    'Rewari',
    'Rohtak',
    'Sirsa',
    'Sonipat',
    'Yamunanagar',
    'Manesar',
    'Hansi',
    'Bahadurgarh',
    'Gohana',
    'Assandh',
    'Barwala',
    'Morni',
    'Sohna',
    'Pataudi',
    'Bawal',
    'Hodal',
    'Hathin'
  ];

  List<String> getRecommendations(String query) {
    if (query.isEmpty) return [];

    return _locations
        .where((loc) => loc.toLowerCase().contains(query.toLowerCase()))
        .take(5)
        .toList();
  }
}
