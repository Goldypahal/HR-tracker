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
    scaffoldBackgroundColor: const Color(0xFF020617), // slate-950
    colorScheme: ColorScheme.fromSeed(
      seedColor: Colors.blue,
      brightness: Brightness.dark,
      background: const Color(0xFF020617),
      surface: const Color(0xFF0F172A), // slate-900
      primary: Colors.blue,
      secondary: Colors.amber,
      tertiary: Color(0xFF10B981), // Emerald
    ),
    appBarTheme: const AppBarTheme(
      elevation: 0,
      centerTitle: false,
      backgroundColor: Colors.transparent,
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
