# Android Build Notes — HR Bus Tracker Flutter App

## Quick Start

```bash
cd hr_bus_tracker
flutter pub get
flutter run                  # Android emulator or connected device
flutter run -d chrome        # Web browser
flutter build apk --release  # Release APK
```

## Demo Credentials

- **OTP**: Any 6-digit code works in development (auto-filled as `123456`)
- **Admin login**: Use the Admin tab + any Employee ID + any 10-digit phone number

## Android Configuration

File: `android/app/src/main/AndroidManifest.xml`

Key permissions already added:
- `INTERNET`
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `android:usesCleartextTraffic="true"` (required for local HTTP)

File: `android/app/build.gradle`
- `minSdkVersion 21` (Android 5.0+)
- `targetSdkVersion 34` (Android 14)
- `compileSdkVersion 34`

## Connect to Backend

Edit `lib/core/config/app_config.dart`:

```dart
static const String serverIp = '192.168.0.101'; // Your PC's local IP
static const bool useMockData = false;           // Set false to use real API
```

Find your PC's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)

Both phone and PC must be on the same Wi-Fi network.

## Building Release APK

```bash
cd hr_bus_tracker
flutter build apk --release --target-platform android-arm64
# Output: build/app/outputs/flutter-apk/app-release.apk
```

## iOS (requires macOS + Xcode)

```bash
flutter build ios --release
# Then open ios/Runner.xcworkspace in Xcode and archive
```

## Features

| Feature | Status |
|---|---|
| OTP login | ✅ |
| Google Sign-in | ✅ |
| Admin login (Employee ID) | ✅ |
| Live bus map (OSM) | ✅ |
| Route search + city autocomplete | ✅ |
| Nearest route fallback | ✅ |
| Bus timetables | ✅ |
| Sidebar with all menu items | ✅ |
| Dark / light theme toggle | ✅ |
| Complaints | ✅ |
| FAQ (Admin edit/delete) | ✅ |
| Government notifications | ✅ |
| Profile + booking history | ✅ |
| Admin dashboard | ✅ |
| Offline mode (cached routes) | 🔄 Partial |
| Push notifications (FCM) | 🔜 Phase 2 |
