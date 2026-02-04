import 'package:flutter/foundation.dart';

class AppConfig {
  // Use 10.0.2.2 for Android Emulator to access host localhost
  // Use localhost for iOS Simulator or Web
  // For Physical Device, use your machine's LAN IP (e.g., 192.168.x.x)

  static String get apiBaseUrl {
    if (kIsWeb) return 'http://localhost:3000/api';
    return 'http://10.0.2.2:3000/api'; // Default to Emulator for mobile
  }

  static String get socketUrl {
    if (kIsWeb) return 'http://localhost:3000';
    return 'http://10.0.2.2:3000';
  }

  static String get mqttBrokerUrl {
    if (kIsWeb) return 'localhost';
    return '10.0.2.2';
  }

  static const int mqttBrokerPort = 1884;
  static const String mqttTopicPattern = 'bus/updates/#';

  // Grid configuration (matching backend)
  static const double gridSize = 0.01; // ~1km

  // Demo users
  static const List<Map<String, String>> demoUsers = [
    {
      'name': 'Alex Jordan',
      'email': 'alex.jordan@gmail.com',
      'picture':
          'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop'
    },
    {
      'name': 'Rahul Sharma',
      'email': 'rahul.sharma@example.com',
      'picture':
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop'
    },
  ];
}
