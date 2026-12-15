import 'package:material_ui/material_ui.dart';
import 'theme/app_colors.dart';
import 'screens/mor_map_01_home_screen.dart';

void main() {
  runApp(const BarrioSeguroApp());
}

class BarrioSeguroApp extends StatelessWidget {
  const BarrioSeguroApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Barrio Seguro',
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: AppColors.background,
        fontFamily: AppFonts.body,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.primary,
          primary: AppColors.primary,
          surface: AppColors.white,
        ),
      ),
      home: const MorMap01HomeScreen(),
    );
  }
}
