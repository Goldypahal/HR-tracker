# HR Bus Tracker - React to Flutter Conversion Prompt

## Project Overview
Convert an existing HR bus tracking application from React/TypeScript to Flutter, maintaining all functionality while implementing native mobile experiences for Android and iOS.

## Current Tech Stack (Backend - Keep As Is)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Real-time**: Socket.io + MQTT (Aedes broker)
- **Database**: SQLite (primary)
- **Caching**: Redis
- **Containerization**: Docker + Docker Compose
- **Message Broker**: Mosquitto

**Base URL**: `http://localhost:3000/api`

## Target Flutter Stack
- **Framework**: Flutter (latest stable)
- **Language**: Dart
- **State Management**: Riverpod 2.x
- **Maps**: flutter_map (NOT Google Maps)
- **Design**: Material Design (Android) + Cupertino (iOS) - Adaptive UI
- **Routing**: go_router
- **HTTP Client**: dio
- **Real-time**: socket_io_client + mqtt_client
- **Local Storage**: shared_preferences + hive
- **Forms**: flutter_hooks + formz for validation

---

## Part 1: Project Setup & Structure

### 1.1 Create Flutter Project Structure
```
hr_bus_tracker_flutter/
├── lib/
│   ├── main.dart
│   ├── app.dart
│   ├── core/
│   │   ├── config/
│   │   │   ├── app_config.dart          # API base URLs, constants
│   │   │   ├── mqtt_config.dart         # MQTT broker settings
│   │   │   └── socket_config.dart       # Socket.io settings
│   │   ├── constants/
│   │   │   ├── api_endpoints.dart       # /api/buses, etc.
│   │   │   └── app_constants.dart       # Grid size, etc.
│   │   ├── theme/
│   │   │   ├── app_theme.dart           # Material + Cupertino themes
│   │   │   ├── colors.dart
│   │   │   └── text_styles.dart
│   │   ├── utils/
│   │   │   ├── grid_utils.dart          # Grid key calculation
│   │   │   └── logger.dart
│   │   └── errors/
│   │       └── exceptions.dart
│   ├── data/
│   │   ├── models/
│   │   │   ├── bus_model.dart           # Bus entity
│   │   │   ├── location_model.dart      # Lat/lng + metadata
│   │   │   ├── user_model.dart          # Demo user
│   │   │   └── route_model.dart         # Bus routes
│   │   ├── repositories/
│   │   │   ├── bus_repository.dart      # API calls
│   │   │   ├── auth_repository.dart     # Simulated auth
│   │   │   └── location_repository.dart # MQTT/Socket handling
│   │   └── providers/
│   │       ├── bus_provider.dart        # Riverpod providers
│   │       ├── auth_provider.dart
│   │       └── realtime_provider.dart
│   ├── presentation/
│   │   ├── screens/
│   │   │   ├── splash/
│   │   │   │   └── splash_screen.dart
│   │   │   ├── auth/
│   │   │   │   ├── login_screen.dart    # Simulated login
│   │   │   │   └── widgets/
│   │   │   │       └── demo_user_card.dart
│   │   │   ├── home/
│   │   │   │   ├── home_screen.dart     # Main dashboard
│   │   │   │   └── widgets/
│   │   │   ├── map/
│   │   │   │   ├── bus_map_screen.dart  # Main map view
│   │   │   │   └── widgets/
│   │   │   │       ├── bus_marker.dart  # Custom AC/Non-AC markers
│   │   │   │       ├── route_polyline.dart
│   │   │   │       └── map_controls.dart
│   │   │   ├── search/
│   │   │   │   ├── route_search_screen.dart
│   │   │   │   └── widgets/
│   │   │   └── profile/
│   │   │       └── profile_screen.dart
│   │   └── widgets/
│   │       ├── adaptive_scaffold.dart   # Material/Cupertino switch
│   │       ├── loading_indicator.dart
│   │       └── error_widget.dart
│   └── services/
│       ├── api_service.dart             # Dio HTTP client
│       ├── socket_service.dart          # Socket.io client
│       ├── mqtt_service.dart            # MQTT subscriber
│       └── storage_service.dart         # Local persistence
├── test/
├── android/
├── ios/
├── docker/
│   └── Dockerfile.flutter               # For local testing
├── pubspec.yaml
└── README.md
```

### 1.2 Required Dependencies (pubspec.yaml)
```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # State Management
  flutter_riverpod: ^2.5.1
  riverpod_annotation: ^2.3.5
  
  # Routing
  go_router: ^14.0.2
  
  # Maps
  flutter_map: ^6.1.0
  latlong2: ^0.9.0
  flutter_map_marker_cluster: ^1.3.0  # For clustering multiple buses
  
  # Real-time Communication
  socket_io_client: ^2.0.3+1
  mqtt_client: ^10.2.0
  
  # HTTP & API
  dio: ^5.4.0
  retrofit: ^4.0.3
  json_annotation: ^4.8.1
  
  # Local Storage
  shared_preferences: ^2.2.2
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  
  # UI & Icons
  flutter_hooks: ^0.20.5
  cached_network_image: ^3.3.1
  shimmer: ^3.0.0
  
  # Utils
  intl: ^0.19.0
  logger: ^2.0.2+1
  uuid: ^4.3.3
  geolocator: ^11.0.0
  permission_handler: ^11.2.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.1
  build_runner: ^2.4.8
  riverpod_generator: ^2.3.11
  json_serializable: ^6.7.1
  retrofit_generator: ^8.0.6
```

---

## Part 2: Core Implementation

### 2.1 App Configuration
Create `lib/core/config/app_config.dart`:
```dart
class AppConfig {
  static const String apiBaseUrl = 'http://localhost:3000/api';
  static const String socketUrl = 'http://localhost:3000';
  static const String mqttBrokerUrl = 'localhost';
  static const int mqttBrokerPort = 1883;
  static const String mqttTopicPattern = 'bus/updates/#';
  
  // Grid configuration (matching backend)
  static const double gridSize = 0.01; // ~1km
  
  // Demo users (matching React app)
  static const List<Map<String, String>> demoUsers = [
    {'name': 'Alex Jordan', 'email': 'alex@example.com', 'avatar': '👨‍💼'},
    {'name': 'Rahul Sharma', 'email': 'rahul@example.com', 'avatar': '👨‍💻'},
  ];
}
```

### 2.2 Data Models
Create `lib/data/models/bus_model.dart`:
```dart
import 'package:json_annotation/json_annotation.dart';

part 'bus_model.g.dart';

@JsonSerializable()
class Bus {
  final String id;
  final String busNumber;
  final String route;
  final bool isAC;
  final BusLocation? currentLocation;
  final String? driver;
  final int capacity;
  final String status; // 'active', 'inactive', 'maintenance'
  
  Bus({
    required this.id,
    required this.busNumber,
    required this.route,
    this.isAC = false,
    this.currentLocation,
    this.driver,
    this.capacity = 50,
    this.status = 'active',
  });
  
  factory Bus.fromJson(Map<String, dynamic> json) => _$BusFromJson(json);
  Map<String, dynamic> toJson() => _$BusToJson(this);
}

@JsonSerializable()
class BusLocation {
  final double lat;
  final double lng;
  final double? speed;
  final double? heading;
  final DateTime timestamp;
  final String? gridKey;
  
  BusLocation({
    required this.lat,
    required this.lng,
    this.speed,
    this.heading,
    required this.timestamp,
    this.gridKey,
  });
  
  factory BusLocation.fromJson(Map<String, dynamic> json) => _$BusLocationFromJson(json);
  Map<String, dynamic> toJson() => _$BusLocationToJson(this);
}
```

### 2.3 Grid Utility (Matching Backend Logic)
Create `lib/core/utils/grid_utils.dart`:
```dart
import '../config/app_config.dart';

class GridUtils {
  /// Calculate grid key matching backend implementation
  /// Formula: "grid_lat_lng" where lat/lng are floored to gridSize
  static String getGridKey(double lat, double lng) {
    final gridLat = (lat / AppConfig.gridSize).floor() * AppConfig.gridSize;
    final gridLng = (lng / AppConfig.gridSize).floor() * AppConfig.gridSize;
    return 'grid_${gridLat}_${gridLng}';
  }
  
  /// Get all adjacent grid keys (for subscribing to nearby areas)
  static List<String> getAdjacentGridKeys(double lat, double lng) {
    final keys = <String>[];
    for (var latOffset = -1; latOffset <= 1; latOffset++) {
      for (var lngOffset = -1; lngOffset <= 1; lngOffset++) {
        final offsetLat = lat + (latOffset * AppConfig.gridSize);
        final offsetLng = lng + (lngOffset * AppConfig.gridSize);
        keys.add(getGridKey(offsetLat, offsetLng));
      }
    }
    return keys;
  }
}
```

---

## Part 3: Services Layer

### 3.1 API Service (Dio + Retrofit)
Create `lib/services/api_service.dart`:
```dart
import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';
import '../data/models/bus_model.dart';

part 'api_service.g.dart';

@RestApi(baseUrl: AppConfig.apiBaseUrl)
abstract class ApiService {
  factory ApiService(Dio dio, {String baseUrl}) = _ApiService;
  
  @GET('/buses')
  Future<List<Bus>> getBuses();
  
  @POST('/buses')
  Future<Bus> createBus(@Body() Bus bus);
  
  @DELETE('/buses/{id}')
  Future<void> deleteBus(@Path('id') String id);
}

// Dio client provider
final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(BaseOptions(
    baseUrl: AppConfig.apiBaseUrl,
    connectTimeout: const Duration(seconds: 5),
    receiveTimeout: const Duration(seconds: 3),
  ));
  
  dio.interceptors.add(LogInterceptor(
    requestBody: true,
    responseBody: true,
  ));
  
  return dio;
});

final apiServiceProvider = Provider<ApiService>((ref) {
  return ApiService(ref.watch(dioProvider));
});
```

### 3.2 Socket.io Service
Create `lib/services/socket_service.dart`:
```dart
import 'package:socket_io_client/socket_io_client.dart' as IO;
import 'dart:async';
import '../core/utils/grid_utils.dart';

class SocketService {
  IO.Socket? _socket;
  final _locationController = StreamController<BusLocation>.broadcast();
  
  Stream<BusLocation> get locationStream => _locationController.stream;
  
  Future<void> connect() async {
    _socket = IO.io(
      AppConfig.socketUrl,
      IO.OptionBuilder()
          .setTransports(['websocket'])
          .enableAutoConnect()
          .build(),
    );
    
    _socket!.onConnect((_) {
      print('Socket.io connected');
    });
    
    _socket!.onDisconnect((_) {
      print('Socket.io disconnected');
    });
    
    _socket!.on('error', (data) {
      print('Socket.io error: $data');
    });
  }
  
  void subscribeToGrid(double lat, double lng) {
    if (filteredBuses.isEmpty) {
      return Center(
        child: Text('No buses found for this route'),
      );
    }
    
    return ListView.builder(
      itemCount: filteredBuses.length,
      itemBuilder: (context, index) {
        final bus = filteredBuses[index];
        return BusListCard(bus: bus);
      },
    );
  }
}
```

---

## Part 6: Advanced Features to Implement

### 6.1 Suggested Additional Features

1. **Real-time ETA Calculation**
   - Use current bus location + route data
   - Calculate estimated arrival time at stops
   - Show live countdown on UI

2. **Push Notifications**
   - Use `flutter_local_notifications` package
   - Notify when bus is near user's location
   - Alert for route delays

3. **Offline Support**
   - Cache bus routes and stops using Hive
   - Show last known positions when offline
   - Queue actions when connection restored

4. **Geofencing**
   - Use `geolocator` to detect when bus enters/exits zones
   - Alert passengers when bus approaches their stop
   - Track depot entry/exit for admin

5. **Route Optimization**
   - Show alternative routes on map
   - Calculate fastest route based on traffic
   - Suggest best bus for user's destination

6. **Analytics Dashboard**
   - Bus utilization statistics
   - Popular routes
   - Peak hour analysis
   - Driver performance metrics

7. **Booking System**
   - Seat reservation
   - QR code tickets
   - Payment integration

8. **Driver App Mode**
   - Separate UI for drivers
   - Route guidance
   - Passenger count tracking
   - Incident reporting

### 6.2 Implementation Priority
```
Phase 1 (Weeks 1-2): Core functionality
- Map view with real-time tracking
- Route search
- Basic UI

Phase 2 (Week 3): Enhanced features
- Custom markers (AC/Non-AC)
- Real-time updates (Socket.io + MQTT)
- User authentication simulation

Phase 3 (Week 4): Polish & testing
- Animations
- Error handling
- Performance optimization
- Platform-specific testing

Phase 4 (Future): Advanced features
- ETA calculation
- Push notifications
- Offline support
- Analytics
```

---

## Part 7: Docker Setup

### 7.1 Create Dockerfile for Flutter Testing
Create `docker/Dockerfile.flutter`:
```dockerfile
# Use Flutter SDK image
FROM cirrusci/flutter:stable

# Set working directory
WORKDIR /app

# Copy pubspec files
COPY pubspec.yaml pubspec.lock ./

# Get dependencies
RUN flutter pub get

# Copy source code
COPY . .

# Build APK (for Android testing)
RUN flutter build apk --release

# Expose port for debugging
EXPOSE 8080

# Run tests
CMD ["flutter", "test"]
```

### 7.2 Update docker-compose.yml (add to existing)
```yaml
services:
  # ... existing backend services ...
  
  flutter_app:
    build:
      context: ./hr_bus_tracker_flutter
      dockerfile: docker/Dockerfile.flutter
    volumes:
      - ./hr_bus_tracker_flutter:/app
      - /app/build  # Exclude build directory
    environment:
      - API_BASE_URL=http://backend:3000/api
      - SOCKET_URL=http://backend:3000
      - MQTT_BROKER_URL=mosquitto
    depends_on:
      - backend
      - mosquitto
    networks:
      - app_network
```

---

## Part 8: Setup Instructions

### 8.1 Prerequisites
```bash
# Install Flutter SDK (latest stable)
# https://docs.flutter.dev/get-started/install

# Verify installation
flutter doctor

# Install platform tools
flutter doctor --android-licenses  # For Android
# Install Xcode for iOS (macOS only)
```

### 8.2 Project Setup Steps
```bash
# 1. Create Flutter project
flutter create --org com.hrtracker hr_bus_tracker_flutter
cd hr_bus_tracker_flutter

# 2. Add dependencies (update pubspec.yaml with provided dependencies)
flutter pub get

# 3. Generate code (for JSON serialization, Riverpod)
flutter pub run build_runner build --delete-conflicting-outputs

# 4. Run code generation in watch mode (during development)
flutter pub run build_runner watch

# 5. Configure Android (android/app/build.gradle)
# - Set minSdkVersion to 21
# - Add internet permission in AndroidManifest.xml

# 6. Configure iOS (ios/Runner/Info.plist)
# - Add location permissions
# - Add internet capability

# 7. Run app
flutter run  # Default device
flutter run -d chrome  # Web
flutter run -d android  # Android emulator
flutter run -d ios  # iOS simulator (macOS only)
```

### 8.3 Android Configuration
Edit `android/app/src/main/AndroidManifest.xml`:
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Add permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    
    <application
        android:label="HR Bus Tracker"
        android:icon="@mipmap/ic_launcher">
        <!-- ... -->
    </application>
</manifest>
```

Edit `android/app/build.gradle`:
```gradle
android {
    compileSdkVersion 34
    
    defaultConfig {
        minSdkVersion 21  // Required for most packages
        targetSdkVersion 34
    }
}
```

### 8.4 iOS Configuration
Edit `ios/Runner/Info.plist`:
```xml
<dict>
    <!-- Add location permissions -->
    <key>NSLocationWhenInUseUsageDescription</key>
    <string>We need your location to show nearby buses</string>
    
    <key>NSLocationAlwaysUsageDescription</key>
    <string>We need your location to track buses</string>
    
    <!-- Add internet capability -->
    <key>NSAppTransportSecurity</key>
    <dict>
        <key>NSAllowsArbitraryLoads</key>
        <true/>
    </dict>
</dict>
```

---

## Part 9: Testing Strategy

### 9.1 Unit Tests
Create `test/services/grid_utils_test.dart`:
```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:hr_bus_tracker/core/utils/grid_utils.dart';

void main() {
  group('GridUtils', () {
    test('should calculate correct grid key', () {
      final key = GridUtils.getGridKey(28.4595, 77.0266);
      expect(key, 'grid_28.45_77.02');
    });
    
    test('should return 9 adjacent grid keys', () {
      final keys = GridUtils.getAdjacentGridKeys(28.4595, 77.0266);
      expect(keys.length, 9);
    });
  });
}
```

### 9.2 Widget Tests
Create `test/widgets/bus_marker_test.dart`:
```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';

void main() {
  testWidgets('CustomBusMarker displays correctly', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CustomBusMarker(
            isAC: true,
            busNumber: 'HR01',
            heading: 0,
          ),
        ),
      ),
    );
    
    expect(find.byIcon(Icons.directions_bus), findsOneWidget);
    expect(find.text('HR01'), findsOneWidget);
  });
}
```

### 9.3 Integration Tests
Create `integration_test/app_test.dart`:
```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:hr_bus_tracker/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  
  testWidgets('Full app flow test', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    
    // Test login flow
    expect(find.text('Login'), findsOneWidget);
    await tester.tap(find.text('Alex Jordan'));
    await tester.pumpAndSettle();
    
    // Test map screen
    expect(find.byType(BusMapScreen), findsOneWidget);
  });
}
```

---

## Part 10: Performance Optimization

### 10.1 Best Practices to Implement

1. **Lazy Loading**
   - Load bus data only for visible map area
   - Implement pagination for bus lists
   - Use `ListView.builder` for dynamic lists

2. **State Management Optimization**
   - Use `select` in Riverpod to listen to specific fields
   - Implement proper disposal of streams
   - Use `autoDispose` for temporary providers

3. **Map Performance**
   - Cluster markers when zoomed out
   - Limit visible markers to viewport
   - Use marker caching

4. **Network Optimization**
   - Implement request debouncing
   - Cache API responses
   - Use compression for Socket.io

5. **Memory Management**
   - Dispose controllers properly
   - Unsubscribe from streams
   - Clear image cache periodically

---

## Part 11: Deployment

### 11.1 Build Commands
```bash
# Android APK (for testing)
flutter build apk --release

# Android App Bundle (for Play Store)
flutter build appbundle --release

# iOS (macOS only)
flutter build ios --release

# Install directly to device
flutter install
```

### 11.2 Release Checklist
- [ ] Update version in `pubspec.yaml`
- [ ] Configure app icons (use `flutter_launcher_icons`)
- [ ] Set up splash screen (use `flutter_native_splash`)
- [ ] Configure app signing (Android keystore, iOS certificates)
- [ ] Test on multiple devices
- [ ] Enable ProGuard (Android)
- [ ] Configure backend URLs for production
- [ ] Test offline functionality
- [ ] Verify permissions work correctly
- [ ] Run performance profiling

---

## Part 12: Documentation Requirements

### 12.1 README.md Structure
```markdown
# HR Bus Tracker - Flutter

## Features
- Real-time bus tracking
- Route search (city to city)
- AC/Non-AC bus filtering
- Live location updates via Socket.io & MQTT
- Adaptive UI (Material Design + Cupertino)

## Prerequisites
- Flutter SDK 3.x
- Android Studio / Xcode
- Backend server running

## Setup
[Include setup instructions]

## Architecture
[Explain folder structure, state management]

## API Integration
[Document API endpoints used]

## Contributing
[Guidelines for contributing]
```

---

## Part 13: AI Implementation Instructions

### FOR AI ASSISTANT IMPLEMENTING THIS:

1. **Start with Project Structure**
   - Create all folders as specified
   - Set up pubspec.yaml with all dependencies
   - Run `flutter pub get`

2. **Implement Core Layer First**
   - Config files
   - Models with JSON serialization
   - Utils (GridUtils is critical)

3. **Services Layer**
   - API service with Retrofit
   - Socket.io service
   - MQTT service
   - Test each service independently

4. **State Management**
   - Set up Riverpod providers
   - Implement bus state management
   - Connect real-time streams

5. **UI Implementation**
   - Start with map screen (most critical)
   - Implement custom markers
   - Add route search
   - Create adaptive widgets

6. **Testing**
   - Write unit tests for utils
   - Widget tests for components
   - Integration tests for flows

7. **Optimization & Polish**
   - Performance profiling
   - Add error handling
   - Implement loading states

### CRITICAL POINTS:
- Match backend grid calculation exactly
- Socket.io and MQTT must work together
- Custom markers must differentiate AC/Non-AC
- Handle real-time updates efficiently
- Support both Android and iOS equally
- Follow Material Design + Cupertino guidelines

### TESTING ENDPOINTS:
```bash
# Test backend connectivity
curl http://localhost:3000/api/buses

# Test Socket.io connection
# Use socket.io-client-tool or browser console

# Test MQTT broker
mosquitto_sub -h localhost -t "bus/updates/#"
```

---

## Part 14: Common Issues & Solutions

### Issue 1: Socket.io Connection Failed
**Solution**: Ensure backend CORS is configured for mobile:
```typescript
io.configure({ 
  transports: ['websocket'],
  cors: { origin: '*' } 
});
```

### Issue 2: MQTT Connection Timeout
**Solution**: Check broker accessibility from mobile network, use external IP instead of localhost.

### Issue 3: Map Tiles Not Loading
**Solution**: Add internet permission, check tile server URL, implement retry logic.

### Issue 4: High Battery Consumption
**Solution**: Implement smart polling, unsubscribe from unused grids, use location updates wisely.

### Issue 5: Build Failures
**Solution**: Run `flutter clean`, `flutter pub get`, regenerate code with build_runner.

---

## Expected Deliverables

1. ✅ Complete Flutter project with all files
2. ✅ Working map with real-time bus tracking
3. ✅ Route search functionality
4. ✅ Custom AC/Non-AC markers
5. ✅ Socket.io + MQTT integration
6. ✅ Simulated authentication
7. ✅ Adaptive UI (Material + Cupertino)
8. ✅ Docker configuration
9. ✅ Setup documentation
10. ✅ Test suite

## Timeline Estimate: 3-4 weeks

**Week 1**: Foundation + Services
**Week 2**: State Management + Core UI
**Week 3**: Map Features + Real-time
**Week 4**: Testing + Polish + Deployment

---

## Questions to Ask During Implementation

1. Should we implement push notifications now or later?
2. Do you want separate driver/admin apps or unified?
3. Should we add payment integration?
4. Any specific branding/color scheme requirements?
5. Target minimum Android/iOS versions?
6. Need web version alongside mobile?
7. Analytics tracking requirements?
8. Localization (multiple languages)?

---

**END OF CONVERSION PROMPT**

Please review this prompt and provide any additional requirements or clarifications needed before proceeding with implementation._socket == null) return;
    
    final gridKey = GridUtils.getGridKey(lat, lng);
    _socket!.emit('subscribe', {'grid': gridKey});
    
    // Listen for location updates from this grid
    _socket!.off('location:$gridKey'); // Remove old listener
    _socket!.on('location:$gridKey', (data) {
      try {
        final location = BusLocation.fromJson(data);
        _locationController.add(location);
      } catch (e) {
        print('Error parsing location: $e');
      }
    });
  }
  
  void unsubscribeFromGrid(double lat, double lng) {
    if (_socket == null) return;
    
    final gridKey = GridUtils.getGridKey(lat, lng);
    _socket!.emit('unsubscribe', {'grid': gridKey});
    _socket!.off('location:$gridKey');
  }
  
  void disconnect() {
    _socket?.disconnect();
    _socket?.dispose();
    _locationController.close();
  }
}

final socketServiceProvider = Provider<SocketService>((ref) {
  final service = SocketService();
  ref.onDispose(() => service.disconnect());
  return service;
});
```

### 3.3 MQTT Service
Create `lib/services/mqtt_service.dart`:
```dart
import 'package:mqtt_client/mqtt_client.dart';
import 'package:mqtt_client/mqtt_server_client.dart';
import 'dart:async';
import 'dart:convert';

class MqttService {
  MqttServerClient? _client;
  final _locationController = StreamController<BusLocation>.broadcast();
  
  Stream<BusLocation> get locationStream => _locationController.stream;
  
  Future<void> connect() async {
    _client = MqttServerClient.withPort(
      AppConfig.mqttBrokerUrl,
      'flutter_client_${DateTime.now().millisecondsSinceEpoch}',
      AppConfig.mqttBrokerPort,
    );
    
    _client!.logging(on: true);
    _client!.keepAlivePeriod = 20;
    _client!.onDisconnected = _onDisconnected;
    _client!.onConnected = _onConnected;
    
    final connMessage = MqttConnectMessage()
        .withClientIdentifier('flutter_client')
        .startClean()
        .withWillQos(MqttQos.atLeastOnce);
    
    _client!.connectionMessage = connMessage;
    
    try {
      await _client!.connect();
    } catch (e) {
      print('MQTT connection error: $e');
      _client!.disconnect();
    }
    
    _client!.updates!.listen((List<MqttReceivedMessage<MqttMessage>> messages) {
      final recMessage = messages[0].payload as MqttPublishMessage;
      final payload = MqttPublishPayload.bytesToStringAsString(
        recMessage.payload.message,
      );
      
      try {
        final data = jsonDecode(payload);
        final location = BusLocation.fromJson(data);
        _locationController.add(location);
      } catch (e) {
        print('Error parsing MQTT message: $e');
      }
    });
  }
  
  void subscribeToBusUpdates() {
    _client?.subscribe(AppConfig.mqttTopicPattern, MqttQos.atLeastOnce);
  }
  
  void _onConnected() {
    print('MQTT connected');
    subscribeToBusUpdates();
  }
  
  void _onDisconnected() {
    print('MQTT disconnected');
  }
  
  void disconnect() {
    _client?.disconnect();
    _locationController.close();
  }
}

final mqttServiceProvider = Provider<MqttService>((ref) {
  final service = MqttService();
  ref.onDispose(() => service.disconnect());
  return service;
});
```

---

## Part 4: State Management with Riverpod

### 4.1 Bus State Provider
Create `lib/data/providers/bus_provider.dart`:
```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/bus_model.dart';
import '../../services/api_service.dart';

// Fetch all buses
final busesProvider = FutureProvider<List<Bus>>((ref) async {
  final apiService = ref.watch(apiServiceProvider);
  return await apiService.getBuses();
});

// Filtered buses by route (city to city search)
final filteredBusesProvider = Provider.family<List<Bus>, RouteFilter>((ref, filter) {
  final busesAsync = ref.watch(busesProvider);
  
  return busesAsync.when(
    data: (buses) {
      return buses.where((bus) {
        return bus.route.contains(filter.fromCity) && 
               bus.route.contains(filter.toCity) &&
               (filter.isACOnly ? bus.isAC : true);
      }).toList();
    },
    loading: () => [],
    error: (_, __) => [],
  );
});

// Real-time bus locations state
final busLocationsProvider = StateNotifierProvider<BusLocationsNotifier, Map<String, BusLocation>>((ref) {
  return BusLocationsNotifier(ref);
});

class BusLocationsNotifier extends StateNotifier<Map<String, BusLocation>> {
  final Ref ref;
  
  BusLocationsNotifier(this.ref) : super({}) {
    _initRealtime();
  }
  
  void _initRealtime() {
    // Listen to Socket.io
    final socketService = ref.read(socketServiceProvider);
    socketService.locationStream.listen((location) {
      updateLocation(location);
    });
    
    // Listen to MQTT
    final mqttService = ref.read(mqttServiceProvider);
    mqttService.locationStream.listen((location) {
      updateLocation(location);
    });
  }
  
  void updateLocation(BusLocation location) {
    final busId = location.busId; // Assuming location has busId
    state = {...state, busId: location};
  }
}

class RouteFilter {
  final String fromCity;
  final String toCity;
  final bool isACOnly;
  
  RouteFilter({
    required this.fromCity,
    required this.toCity,
    this.isACOnly = false,
  });
}
```

### 4.2 Auth Provider (Simulated)
Create `lib/data/providers/auth_provider.dart`:
```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});

class AuthState {
  final User? user;
  final bool isLoading;
  
  AuthState({this.user, this.isLoading = false});
  
  bool get isAuthenticated => user != null;
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(AuthState()) {
    _loadSession();
  }
  
  Future<void> _loadSession() async {
    final prefs = await SharedPreferences.getInstance();
    final userJson = prefs.getString('hr_user_session');
    
    if (userJson != null) {
      final user = User.fromJson(jsonDecode(userJson));
      state = AuthState(user: user);
    }
  }
  
  Future<void> login(User user) async {
    state = AuthState(isLoading: true);
    
    // Simulate delay
    await Future.delayed(const Duration(seconds: 1));
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('hr_user_session', jsonEncode(user.toJson()));
    
    state = AuthState(user: user);
  }
  
  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('hr_user_session');
    state = AuthState();
  }
}
```

---

## Part 5: UI Implementation

### 5.1 Adaptive Theme
Create `lib/core/theme/app_theme.dart`:
```dart
import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';

class AppTheme {
  static ThemeData materialLight = ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: Colors.blue,
      brightness: Brightness.light,
    ),
    appBarTheme: const AppBarTheme(
      elevation: 0,
      centerTitle: false,
    ),
  );
  
  static ThemeData materialDark = ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: Colors.blue,
      brightness: Brightness.dark,
    ),
    appBarTheme: const AppBarTheme(
      elevation: 0,
      centerTitle: false,
    ),
  );
  
  static CupertinoThemeData cupertinoLight = const CupertinoThemeData(
    brightness: Brightness.light,
    primaryColor: CupertinoColors.systemBlue,
  );
  
  static CupertinoThemeData cupertinoDark = const CupertinoThemeData(
    brightness: Brightness.dark,
    primaryColor: CupertinoColors.systemBlue,
  );
}
```

### 5.2 Bus Map Screen with Custom Markers
Create `lib/presentation/screens/map/bus_map_screen.dart`:
```dart
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class BusMapScreen extends ConsumerStatefulWidget {
  const BusMapScreen({Key? key}) : super(key: key);
  
  @override
  ConsumerState<BusMapScreen> createState() => _BusMapScreenState();
}

class _BusMapScreenState extends ConsumerState<BusMapScreen> {
  final MapController _mapController = MapController();
  LatLng? _currentCenter;
  
  @override
  void initState() {
    super.initState();
    _initializeServices();
  }
  
  Future<void> _initializeServices() async {
    // Connect Socket.io
    final socketService = ref.read(socketServiceProvider);
    await socketService.connect();
    
    // Connect MQTT
    final mqttService = ref.read(mqttServiceProvider);
    await mqttService.connect();
  }
  
  void _onMapMove(LatLng center) {
    if (_currentCenter == null || 
        _currentCenter!.distanceTo(center) > 1000) { // 1km threshold
      _currentCenter = center;
      
      // Subscribe to new grid
      final socketService = ref.read(socketServiceProvider);
      socketService.subscribeToGrid(center.latitude, center.longitude);
    }
  }
  
  @override
  Widget build(BuildContext context) {
    final busLocations = ref.watch(busLocationsProvider);
    final buses = ref.watch(busesProvider);
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Bus Tracker'),
      ),
      body: buses.when(
        data: (busList) => FlutterMap(
          mapController: _mapController,
          options: MapOptions(
            initialCenter: LatLng(28.4595, 77.0266), // Gurgaon
            initialZoom: 13.0,
            onPositionChanged: (position, hasGesture) {
              if (position.center != null) {
                _onMapMove(position.center!);
              }
            },
          ),
          children: [
            TileLayer(
              urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
              userAgentPackageName: 'com.example.hr_bus_tracker',
            ),
            MarkerLayer(
              markers: _buildBusMarkers(busList, busLocations),
            ),
          ],
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // Get current location and center map
        },
        child: const Icon(Icons.my_location),
      ),
    );
  }
  
  List<Marker> _buildBusMarkers(List<Bus> buses, Map<String, BusLocation> locations) {
    return buses.map((bus) {
      final location = locations[bus.id];
      if (location == null) return null;
      
      return Marker(
        point: LatLng(location.lat, location.lng),
        width: 40,
        height: 40,
        child: GestureDetector(
          onTap: () => _showBusDetails(bus, location),
          child: CustomBusMarker(
            isAC: bus.isAC,
            busNumber: bus.busNumber,
            heading: location.heading,
          ),
        ),
      );
    }).whereType<Marker>().toList();
  }
  
  void _showBusDetails(Bus bus, BusLocation location) {
    showModalBottomSheet(
      context: context,
      builder: (context) => BusDetailsSheet(bus: bus, location: location),
    );
  }
}

// Custom marker widget
class CustomBusMarker extends StatelessWidget {
  final bool isAC;
  final String busNumber;
  final double? heading;
  
  const CustomBusMarker({
    Key? key,
    required this.isAC,
    required this.busNumber,
    this.heading,
  }) : super(key: key);
  
  @override
  Widget build(BuildContext context) {
    return Transform.rotate(
      angle: heading ?? 0,
      child: Container(
        decoration: BoxDecoration(
          color: isAC ? Colors.blue : Colors.orange,
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.3),
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.directions_bus,
                color: Colors.white,
                size: 20,
              ),
              if (busNumber.length <= 4)
                Text(
                  busNumber,
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 8,
                    fontWeight: FontWeight.bold,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
```

### 5.3 Route Search Screen
Create `lib/presentation/screens/search/route_search_screen.dart`:
```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class RouteSearchScreen extends ConsumerStatefulWidget {
  const RouteSearchScreen({Key? key}) : super(key: key);
  
  @override
  ConsumerState<RouteSearchScreen> createState() => _RouteSearchScreenState();
}

class _RouteSearchScreenState extends ConsumerState<RouteSearchScreen> {
  final _fromController = TextEditingController();
  final _toController = TextEditingController();
  bool _acOnly = false;
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Search Routes'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: _fromController,
              decoration: InputDecoration(
                labelText: 'From City',
                prefixIcon: Icon(Icons.location_on),
                border: OutlineInputBorder(),
              ),
            ),
            SizedBox(height: 16),
            TextField(
              controller: _toController,
              decoration: InputDecoration(
                labelText: 'To City',
                prefixIcon: Icon(Icons.location_on),
                border: OutlineInputBorder(),
              ),
            ),
            SizedBox(height: 16),
            SwitchListTile(
              title: Text('AC Buses Only'),
              value: _acOnly,
              onChanged: (value) {
                setState(() => _acOnly = value);
              },
            ),
            SizedBox(height: 16),
            ElevatedButton(
              onPressed: _searchRoutes,
              child: Text('Search'),
              style: ElevatedButton.styleFrom(
                minimumSize: Size(double.infinity, 48),
              ),
            ),
            SizedBox(height: 24),
            Expanded(
              child: _buildResultsList(),
            ),
          ],
        ),
      ),
    );
  }
  
  void _searchRoutes() {
    // Trigger search with Riverpod provider
  }
  
  Widget _buildResultsList() {
    final filter = RouteFilter(
      fromCity: _fromController.text,
      toCity: _toController.text,
      isACOnly: _acOnly,
    );
    
    final filteredBuses = ref.watch(filteredBusesProvider(filter));
    
    if (