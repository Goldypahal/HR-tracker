import 'package:json_annotation/json_annotation.dart';

part 'bus_model.g.dart';

@JsonSerializable()
class Bus {
  final String id;
  @JsonKey(name: 'busNo')
  final String busNumber;
  @JsonKey(name: 'via')
  final String route;
  @JsonKey(defaultValue: false)
  final bool isAC;
  final BusLocation? currentLocation;
  final String? driver;
  @JsonKey(defaultValue: 50)
  final int capacity;
  @JsonKey(defaultValue: 'Active')
  final String status;
  @JsonKey(name: 'source')
  final String from;
  @JsonKey(name: 'destination')
  final String to;
  
  Bus({
    required this.id,
    required this.busNumber,
    required this.route,
    this.isAC = false,
    this.currentLocation,
    this.driver,
    this.capacity = 50,
    this.status = 'Active',
    required this.from,
    required this.to,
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
  final String? busId; // Added busId to map update to bus
  @JsonKey(ignore: true)
  DateTime? timestamp; // specialized handling might be needed
  
  BusLocation({
    required this.lat,
    required this.lng,
    this.speed,
    this.heading,
    this.busId,
    this.timestamp,
  });
  
  factory BusLocation.fromJson(Map<String, dynamic> json) => _$BusLocationFromJson(json);
  Map<String, dynamic> toJson() => _$BusLocationToJson(this);
}
