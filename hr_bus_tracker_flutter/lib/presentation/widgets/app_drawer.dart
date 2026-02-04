import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/theme/app_colors.dart';
import '../../data/providers/auth_provider.dart';
import '../screens/fare/check_fare_screen.dart';
import '../screens/stops/nearest_stand_screen.dart';
import '../screens/schedule/scheduled_buses_screen.dart';
import '../screens/sos/emergency_screen.dart';
import '../screens/complaints/file_complaint_screen.dart';
import '../screens/complaints/complaint_history_screen.dart';
import '../screens/pass/bus_pass_screen.dart';
import '../screens/help/help_screen.dart';
import '../screens/about/about_screen.dart';

class AppDrawer extends ConsumerWidget {
  const AppDrawer({super.key});

  void _navigateTo(BuildContext context, Widget screen) {
    Navigator.pop(context); // Close drawer
    Navigator.push(context, MaterialPageRoute(builder: (context) => screen));
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);
    final userEmail = authState.user?.email ?? 'User';
    final userInitial = userEmail.isNotEmpty ? userEmail[0].toUpperCase() : 'U';

    return Drawer(
      backgroundColor: Colors.transparent, // Important for glass effect
      elevation: 0,
      width: MediaQuery.of(context).size.width * 0.85,
      child: Stack(
        children: [
          // Blur Background
          BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 20, sigmaY: 20),
            child: Container(
              color: AppColors.backgroundDark.withOpacity(0.85),
            ),
          ),

          SafeArea(
            child: Column(
              children: [
                // Custom Header
                _buildHeader(context, userInitial, userEmail),

                const SizedBox(height: 20),

                // Menu Items
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    children: [
                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.indianRupee,
                        title: 'Check Fare',
                        color: Colors.white,
                        onTap: () =>
                            _navigateTo(context, const CheckFareScreen()),
                      ),
                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.qrCode, // Changed icon for pass
                        title: 'Bus Pass',
                        color: AppColors.secondary,
                        onTap: () =>
                            _navigateTo(context, const BusPassScreen()),
                      ),
                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.calendarClock,
                        title: 'Schedule',
                        color: Colors.white,
                        onTap: () =>
                            _navigateTo(context, const ScheduledBusesScreen()),
                      ),
                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.mapPin,
                        title: 'Nearest Stop',
                        color: Colors.white,
                        onTap: () =>
                            _navigateTo(context, const NearestStandScreen()),
                      ),

                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 12),
                        child: Divider(color: Colors.white24),
                      ),

                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.alertTriangle,
                        title: 'File Complaint',
                        color: Colors.white,
                        onTap: () =>
                            _navigateTo(context, const FileComplaintScreen()),
                      ),
                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.history,
                        title: 'My Complaints',
                        color: Colors.white,
                        onTap: () => _navigateTo(
                            context, const ComplaintHistoryScreen()),
                      ),

                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 12),
                        child: Divider(color: Colors.white24),
                      ),

                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.helpCircle,
                        title: 'Help & FAQ',
                        color: Colors.white70,
                        onTap: () => _navigateTo(context, const HelpScreen()),
                      ),
                      const SizedBox(height: 16),

                      // Logout
                      _buildDrawerItem(
                        context,
                        icon: LucideIcons.logOut,
                        title: 'Logout',
                        color: Colors.redAccent,
                        tileColor: Colors.red.withOpacity(0.1),
                        onTap: () {
                          ref.read(authProvider.notifier).logout();
                        },
                      ),
                    ],
                  ),
                ),

                // SOS Button at bottom
                Padding(
                  padding: const EdgeInsets.all(20.0),
                  child: SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () =>
                          _navigateTo(context, const EmergencyScreen()),
                      icon: const Icon(LucideIcons.siren, color: Colors.white),
                      label: const Text('EMERGENCY SOS'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.error,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        elevation: 10,
                        shadowColor: AppColors.error.withOpacity(0.5),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeader(BuildContext context, String initial, String email) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        border:
            Border(bottom: BorderSide(color: Colors.white.withOpacity(0.1))),
      ),
      child: Row(
        children: [
          Container(
            width: 60,
            height: 60,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: const LinearGradient(
                colors: [AppColors.primary, AppColors.primaryDark],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              boxShadow: [
                BoxShadow(
                  color: AppColors.primary.withOpacity(0.4),
                  blurRadius: 15,
                  offset: const Offset(0, 5),
                ),
              ],
            ),
            child: Center(
              child: Text(
                initial,
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Welcome,',
                  style: TextStyle(
                    color: Colors.white60,
                    fontSize: 14,
                  ),
                ),
                Text(
                  'Traveler', // Or User Name
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text(
                  email,
                  style: TextStyle(
                    color: Colors.white.withOpacity(0.5),
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDrawerItem(
    BuildContext context, {
    required IconData icon,
    required String title,
    required VoidCallback onTap,
    required Color color,
    Color? tileColor,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: tileColor ?? Colors.transparent,
        borderRadius: BorderRadius.circular(12),
      ),
      child: ListTile(
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: color.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, color: color, size: 20),
        ),
        title: Text(
          title,
          style: TextStyle(
            color: color == Colors.redAccent ? Colors.redAccent : Colors.white,
            fontWeight: FontWeight.w500,
            fontSize: 16,
          ),
        ),
        onTap: onTap,
        contentPadding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        hoverColor: Colors.white.withOpacity(0.05),
      ),
    );
  }
}
