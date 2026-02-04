import 'package:mqtt_client/mqtt_client.dart';
import 'package:mqtt_client/mqtt_server_client.dart';
import 'dart:async';
import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/config/app_config.dart';
import '../data/models/bus_model.dart';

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
      print('Connecting to MQTT...');
      await _client!.connect();
    } catch (e) {
      print('MQTT connection error: $e');
      _client!.disconnect();
    }
    
    // Listen to updates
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
    print('Subscribing to ${AppConfig.mqttTopicPattern}');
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
