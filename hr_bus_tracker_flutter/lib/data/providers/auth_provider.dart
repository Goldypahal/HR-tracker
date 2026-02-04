import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';
import '../models/user_model.dart';

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});

class AuthState {
  final User? user;
  final bool isLoading;
  final String? error;
  final bool otpSent;
  final String? verificationId;

  AuthState({
    this.user,
    this.isLoading = false,
    this.error,
    this.otpSent = false,
    this.verificationId,
  });

  bool get isAuthenticated => user != null;
  bool get isAdmin => user?.role == 'admin';

  AuthState copyWith({
    User? user,
    bool? isLoading,
    String? error,
    bool? otpSent,
    String? verificationId,
  }) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error:
          error, // Reset error if not provided? No, pass null explicitly if want to clear
      otpSent: otpSent ?? this.otpSent,
      verificationId: verificationId ?? this.verificationId,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(AuthState()) {
    _loadSession();
  }

  Future<void> _loadSession() async {
    final prefs = await SharedPreferences.getInstance();
    final userJson = prefs.getString('hr_user_session');

    if (userJson != null) {
      try {
        final user = User.fromJson(jsonDecode(userJson));
        state = AuthState(user: user);
      } catch (_) {
        await logout();
      }
    }
  }

  // Demo Login (kept for backward compatibility/quick access)
  Future<void> login(Map<String, String> demoUser) async {
    state = state.copyWith(isLoading: true, error: null);
    await Future.delayed(const Duration(seconds: 1));

    final user = User(
      id: const Uuid().v4(),
      name: demoUser['name']!,
      email: demoUser['email']!,
      picture: demoUser['picture']!,
      role: 'user',
    );
    await _saveSession(user);
  }

  Future<void> loginWithGoogle() async {
    state = state.copyWith(isLoading: true, error: null);
    // Simulate Google Sign In
    await Future.delayed(const Duration(seconds: 2));

    // Random demo user from AppConfig or new one
    final user = User(
      id: const Uuid().v4(),
      name: 'Google User',
      email: 'user@google.com',
      picture: 'https://ui-avatars.com/api/?name=Google+User&background=random',
      role: 'user',
    );
    await _saveSession(user);
  }

  Future<void> sendOtp(String phoneNumber, {bool isAdmin = false}) async {
    state = state.copyWith(isLoading: true, error: null);
    await Future.delayed(const Duration(seconds: 1)); // Simulate Network

    if (isAdmin) {
      // Validate admin number (mock)
      if (phoneNumber != '9999999999') {
        state = state.copyWith(
            isLoading: false, error: 'Unauthorized Admin Number');
        return;
      }
    }

    state = state.copyWith(
        isLoading: false,
        otpSent: true,
        verificationId: 'mock_ver_id_${const Uuid().v4()}');
  }

  Future<void> verifyOtp(String otp, String phoneNumber) async {
    state = state.copyWith(isLoading: true, error: null);
    await Future.delayed(const Duration(seconds: 1)); // Simulate verify

    if (otp == '123456') {
      // Mock OTP
      final user = User(
        id: const Uuid().v4(),
        name: phoneNumber, // Name is Phone for OTP login initially
        phoneNumber: phoneNumber,
        role: phoneNumber == '9999999999' ? 'admin' : 'user',
      );
      await _saveSession(user);
    } else {
      state = state.copyWith(isLoading: false, error: 'Invalid OTP');
    }
  }

  Future<void> _saveSession(User user) async {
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
