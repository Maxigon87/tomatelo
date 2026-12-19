import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:tomatelo/firebase_options.dart';
import 'package:tomatelo/screens/axo_shell_screen.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/services/notification_service.dart';
import 'package:tomatelo/theme/axo_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: AxoColors.background,
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );

  try {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
  } catch (e) {
    debugPrint('Firebase init skipped or offline: $e');
  }

  try {
    await NotificationService.instance.initialize();
  } catch (e) {
    debugPrint('NotificationService init skipped: $e');
  }

  final store = AxoStore();
  await store.load();

  runApp(TomateloApp(store: store));
}

class TomateloApp extends StatelessWidget {
  final AxoStore store;

  const TomateloApp({super.key, required this.store});

  @override
  Widget build(BuildContext context) {
    final baseDark = ThemeData.dark(useMaterial3: true);
    final baseLight = ThemeData.light(useMaterial3: true);
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        return MaterialApp(
          title: 'Axo Hidratación',
          debugShowCheckedModeBanner: false,
          themeMode: store.effectiveIsDarkMode ? ThemeMode.dark : ThemeMode.light,
          theme: baseLight.copyWith(
            scaffoldBackgroundColor: const Color(0xFFEAF7FC),
            colorScheme: const ColorScheme.light(
              surface: Color(0xFFEAF7FC),
              primary: Color(0xFF0891B2),
              onPrimary: Colors.white,
              primaryContainer: Color(0xFF22D3EE),
              onPrimaryContainer: Color(0xFF00363E),
              secondary: Color(0xFF6D28D9),
              onSecondary: Colors.white,
              secondaryContainer: Color(0xFFEDE9FE),
              onSecondaryContainer: Color(0xFF381385),
              onSurface: Color(0xFF0F172A),
              onSurfaceVariant: Color(0xFF475569),
            ),
            textTheme: GoogleFonts.plusJakartaSansTextTheme(baseLight.textTheme),
          ),
          darkTheme: baseDark.copyWith(
            scaffoldBackgroundColor: AxoColors.background,
            colorScheme: const ColorScheme.dark(
              surface: AxoColors.surface,
              primary: AxoColors.primary,
              onPrimary: AxoColors.onPrimary,
              primaryContainer: AxoColors.primaryContainer,
              onPrimaryContainer: AxoColors.onPrimaryContainer,
              secondary: AxoColors.secondary,
              onSecondary: AxoColors.onSecondary,
              secondaryContainer: AxoColors.secondaryContainer,
              onSecondaryContainer: AxoColors.onSecondaryContainer,
              tertiary: AxoColors.tertiary,
              onSurface: AxoColors.onSurface,
              onSurfaceVariant: AxoColors.onSurfaceVariant,
              outline: AxoColors.outline,
              outlineVariant: AxoColors.outlineVariant,
            ),
            textTheme: GoogleFonts.plusJakartaSansTextTheme(baseDark.textTheme),
          ),
          home: AxoShellScreen(store: store),
        );
      },
    );
  }
}
