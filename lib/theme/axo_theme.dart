import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AxoColors {
  static const Color primary = Color(0xFF8AEBFF);
  static const Color onPrimary = Color(0xFF00363E);
  static const Color primaryContainer = Color(0xFF22D3EE);
  static const Color onPrimaryContainer = Color(0xFF00363E);

  static const Color secondary = Color(0xFFCEBDFF);
  static const Color onSecondary = Color(0xFF381385);
  static const Color secondaryContainer = Color(0xFF4F319C);
  static const Color onSecondaryContainer = Color(0xFFE8DDFF);

  static const Color tertiary = Color(0xFFFFB957);
  static const Color onTertiary = Color(0xFF462B00);
  static const Color tertiaryContainer = Color(0xFF643F00);
  static const Color onTertiaryContainer = Color(0xFFFFDDB5);

  static const Color background = Color(0xFF101419);
  static const Color onBackground = Color(0xFFE0E2EA);
  static const Color surface = Color(0xFF101419);
  static const Color surfaceDim = Color(0xFF0A0E13);
  static const Color surfaceBright = Color(0xFF31353B);
  static const Color surfaceContainerLowest = Color(0xFF0A0E13);
  static const Color surfaceContainerLow = Color(0xFF181C21);
  static const Color surfaceContainer = Color(0xFF1C2025);
  static const Color surfaceContainerHigh = Color(0xFF262A30);
  static const Color surfaceContainerHighest = Color(0xFF31353B);

  static const Color onSurface = Color(0xFFE0E2EA);
  static const Color onSurfaceVariant = Color(0xFFBBC9CD);
  static const Color outline = Color(0xFF859397);
  static const Color outlineVariant = Color(0xFF3C494C);

  static const Color error = Color(0xFFFFB4AB);
  static const Color success = Color(0xFF4ADE80);
  static const Color warning = Color(0xFFFBBF24);

  // Paleta de colores personalizables para Pets y ropa
  static const List<String> petColorHexPalette = [
    '#22D3EE', // Cian agua
    '#CEBDFF', // Violeta
    '#4ADE80', // Esmeralda
    '#FFB957', // Ámbar
    '#FB7185', // Coral
    '#F8FAFC', // Blanco nieve
    '#38BDF8', // Celeste
    '#A855F7', // Púrpura intenso
  ];

  static Color fromHex(String hex, [Color fallback = primaryContainer]) {
    final cleaned = hex.replaceAll('#', '').trim();
    if (cleaned.length == 6) {
      final parsed = int.tryParse('FF$cleaned', radix: 16);
      if (parsed != null) return Color(parsed);
    }
    return fallback;
  }

  static Color lighten(Color c, [double amount = 0.22]) {
    final hsl = HSLColor.fromColor(c);
    return hsl
        .withLightness((hsl.lightness + amount).clamp(0.0, 1.0))
        .toColor();
  }

  static Color darken(Color c, [double amount = 0.22]) {
    final hsl = HSLColor.fromColor(c);
    return hsl
        .withLightness((hsl.lightness - amount).clamp(0.0, 1.0))
        .toColor();
  }

  static TextStyle jakarta({
    required double size,
    FontWeight weight = FontWeight.w500,
    Color color = onSurface,
    double? height,
    double letterSpacing = 0,
  }) {
    return GoogleFonts.plusJakartaSans(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
      letterSpacing: letterSpacing,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
  }

  static TextStyle mono({
    required double size,
    FontWeight weight = FontWeight.w600,
    Color color = onSurface,
    double? height,
    double letterSpacing = 0,
  }) {
    return GoogleFonts.redHatMono(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
      letterSpacing: letterSpacing,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
  }

  static TextStyle pixel({
    required double size,
    FontWeight weight = FontWeight.w700,
    Color color = onSurface,
    double? height,
    double letterSpacing = 0.4,
  }) {
    return GoogleFonts.silkscreen(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
      letterSpacing: letterSpacing,
    );
  }
}
