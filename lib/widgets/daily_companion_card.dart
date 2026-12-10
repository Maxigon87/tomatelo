import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/app_theme.dart';
import 'package:tomatelo/widgets/glass_card.dart';

class DailyCompanionCard extends StatefulWidget {
  final double progress; // 0.0 a 1.0
  final int completedObjectives;

  const DailyCompanionCard({
    super.key,
    required this.progress,
    required this.completedObjectives,
  });

  @override
  State<DailyCompanionCard> createState() => _DailyCompanionCardState();
}

class _DailyCompanionCardState extends State<DailyCompanionCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isHappy = widget.progress >= 0.65 || widget.completedObjectives >= 2;
    final isSad = widget.progress < 0.25 && widget.completedObjectives == 0;

    final Color moodColor = isHappy
        ? AppTheme.creatineViolet
        : (isSad ? AppTheme.secondaryCoral : AppTheme.primaryAqua);

    final String moodTitle = isHappy
        ? 'Agujero Negro Feliz'
        : (isSad ? 'Agujero Negro Triste...' : 'Agujero Negro Activo');

    final String moodSubtitle = isHappy
        ? 'Todo en orden, su órbita brilla con fuerza.'
        : (isSad
            ? 'Necesita agua y hábitos para recuperar energía.'
            : 'Sigue sumando para estabilizar su órbita.');

    return GlassCard(
      accentColor: moodColor,
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
      child: Row(
        children: [
          AnimatedBuilder(
            animation: _controller,
            builder: (context, _) {
              final floatOffset = math.sin(_controller.value * 2 * math.pi) * 3.5;
              return Transform.translate(
                offset: Offset(0, floatOffset),
                child: SizedBox(
                  width: 60,
                  height: 60,
                  child: CustomPaint(
                    painter: _BlackHolePainter(
                      orbitProgress: _controller.value,
                      isHappy: isHappy,
                      isSad: isSad,
                      accentColor: moodColor,
                    ),
                  ),
                ),
              );
            },
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  moodTitle,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: AppTheme.onSurface,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  moodSubtitle,
                  style: TextStyle(
                    fontSize: 12,
                    color: AppTheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _BlackHolePainter extends CustomPainter {
  final double orbitProgress;
  final bool isHappy;
  final bool isSad;
  final Color accentColor;

  _BlackHolePainter({
    required this.orbitProgress,
    required this.isHappy,
    required this.isSad,
    required this.accentColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final coreRadius = size.width * 0.28;

    // Halo / disco de acreción exterior
    final glowPaint = Paint()
      ..shader = RadialGradient(
        colors: [
          accentColor.withValues(alpha: isSad ? 0.22 : 0.45),
          accentColor.withValues(alpha: 0.0),
        ],
      ).createShader(Rect.fromCircle(center: center, radius: size.width * 0.5));
    canvas.drawCircle(center, size.width * 0.5, glowPaint);

    // Anillo de acreción inclinado y girando
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(-0.35 + math.sin(orbitProgress * 2 * math.pi) * 0.08);
    final ringPaint = Paint()
      ..color = accentColor.withValues(alpha: isSad ? 0.35 : 0.8)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4;
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset.zero,
        width: size.width * 0.88,
        height: size.height * 0.34,
      ),
      ringPaint,
    );
    canvas.restore();

    // Partícula orbitando
    final angle = orbitProgress * 2 * math.pi;
    final px = center.dx + math.cos(angle) * (size.width * 0.41);
    final py = center.dy + math.sin(angle) * (size.height * 0.16);
    canvas.drawCircle(
      Offset(px, py),
      2.3,
      Paint()..color = Colors.white.withValues(alpha: isSad ? 0.4 : 0.9),
    );

    // Núcleo negro
    canvas.drawCircle(center, coreRadius, Paint()..color = const Color(0xFF030305));
    canvas.drawCircle(
      center,
      coreRadius,
      Paint()
        ..color = accentColor.withValues(alpha: 0.65)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.4,
    );

    // Expresión facial (ojos + boca)
    final facePaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.92)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8
      ..strokeCap = StrokeCap.round;

    final leftEye = Offset(center.dx - 5.5, center.dy - 2);
    final rightEye = Offset(center.dx + 5.5, center.dy - 2);

    if (isHappy) {
      // Ojos felices arqueados ^ ^
      canvas.drawArc(
        Rect.fromCenter(center: leftEye, width: 5, height: 4),
        math.pi,
        math.pi,
        false,
        facePaint,
      );
      canvas.drawArc(
        Rect.fromCenter(center: rightEye, width: 5, height: 4),
        math.pi,
        math.pi,
        false,
        facePaint,
      );
      // Sonrisa
      canvas.drawArc(
        Rect.fromCenter(center: Offset(center.dx, center.dy + 3), width: 8, height: 6),
        0.15,
        math.pi - 0.3,
        false,
        facePaint,
      );
    } else if (isSad) {
      // Ojos caídos
      canvas.drawCircle(leftEye, 1.5, Paint()..color = Colors.white70);
      canvas.drawCircle(rightEye, 1.5, Paint()..color = Colors.white70);
      // Boquita triste
      canvas.drawArc(
        Rect.fromCenter(center: Offset(center.dx, center.dy + 6), width: 7, height: 5),
        math.pi + 0.2,
        math.pi - 0.4,
        false,
        facePaint,
      );
    } else {
      // Ojos normales y boquita neutra
      canvas.drawCircle(leftEye, 1.6, Paint()..color = Colors.white);
      canvas.drawCircle(rightEye, 1.6, Paint()..color = Colors.white);
      canvas.drawLine(
        Offset(center.dx - 3.5, center.dy + 4),
        Offset(center.dx + 3.5, center.dy + 4),
        facePaint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _BlackHolePainter oldDelegate) {
    return oldDelegate.orbitProgress != orbitProgress ||
        oldDelegate.isHappy != isHappy ||
        oldDelegate.isSad != isSad;
  }
}
