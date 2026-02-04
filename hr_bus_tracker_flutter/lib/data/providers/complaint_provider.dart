import 'package:flutter_riverpod/flutter_riverpod.dart';

class Complaint {
  final String id;
  final String category;
  final String description;
  final String? busNumber;
  final DateTime date;
  final String status; // Pending, Processing, Resolved

  Complaint({
    required this.id,
    required this.category,
    required this.description,
    this.busNumber,
    required this.date,
    this.status = 'Pending',
  });
}

class ComplaintNotifier extends StateNotifier<List<Complaint>> {
  ComplaintNotifier() : super([]);

  void addComplaint(Complaint complaint) {
    state = [complaint, ...state];
  }
}

final complaintsProvider =
    StateNotifierProvider<ComplaintNotifier, List<Complaint>>((ref) {
  return ComplaintNotifier();
});
