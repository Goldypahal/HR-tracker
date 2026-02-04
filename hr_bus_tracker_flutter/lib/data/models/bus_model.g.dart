// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'bus_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Bus _$BusFromJson(Map<String, dynamic> json) => Bus(
      id: json['id'] as String,
      busNumber: json['busNo'] as String,
      route: json['via'] as String,
      isAC: json['isAC'] as bool? ?? false,
      currentLocation: json['currentLocation'] == null
          ? null
          : BusLocation.fromJson(
              json['currentLocation'] as Map<String, dynamic>),
      driver: json['driver'] as String?,
      capacity: json['capacity'] as int? ?? 50,
      status: json['status'] as String? ?? 'Active',
      from: json['source'] as String,
      to: json['destination'] as String,
    );

Map<String, dynamic> _$BusToJson(Bus instance) => <String, dynamic>{
      'id': instance.id,
      'busNo': instance.busNumber,
      'via': instance.route,
      'isAC': instance.isAC,
      'currentLocation': instance.currentLocation,
      'driver': instance.driver,
      'capacity': instance.capacity,
      'status': instance.status,
      'source': instance.from,
      'destination': instance.to,
    };

BusLocation _$BusLocationFromJson(Map<String, dynamic> json) => BusLocation(
      lat: (json['lat'] as num).toDouble(),
      lng: (json['lng'] as num).toDouble(),
      speed: (json['speed'] as num?)?.toDouble(),
      heading: (json['heading'] as num?)?.toDouble(),
      busId: json['busId'] as String?,
    );

Map<String, dynamic> _$BusLocationToJson(BusLocation instance) =>
    <String, dynamic>{
      'lat': instance.lat,
      'lng': instance.lng,
      'speed': instance.speed,
      'heading': instance.heading,
      'busId': instance.busId,
    };
