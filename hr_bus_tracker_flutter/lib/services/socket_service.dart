import 'package:socket_io_client/socket_io_client.dart' as IO;
import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/utils/grid_utils.dart';
import '../core/config/app_config.dart';
import '../data/models/bus_model.dart';
import 'dart:convert';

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
    
    // Global listener if we want, or per grid
     _socket!.on('bus_location', (data) {
       _processLocationData(data);
    });
  }
  
  void subscribeToGrid(double lat, double lng) {
    if (_socket == null) return;
    
    // We subscribe to multiple grids (center + neighbors) for smooth ux?
    // Start with just center
    final gridKeys = GridUtils.getAdjacentGridKeys(lat, lng);
    
    _socket!.emit('subscribe_viewport', gridKeys);
    print('Subscribed to grids: $gridKeys');
  }
  
  void _processLocationData(dynamic data) {
    try {
      // Handle raw JSON if needed, or Map
      final map = data is String ? jsonDecode(data) : data;
      final location = BusLocation.fromJson(map);
      _locationController.add(location);
    } catch (e) {
      print('Error parsing location: $e');
    }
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
