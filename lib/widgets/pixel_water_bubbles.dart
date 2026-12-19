import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

class PixelWaterBubblesBackground extends StatefulWidget {
  const PixelWaterBubblesBackground({super.key});

  @override
  State<PixelWaterBubblesBackground> createState() =>
      _PixelWaterBubblesBackgroundState();
}

class _PixelWaterBubblesBackgroundState
    extends State<PixelWaterBubblesBackground>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final List<_BubbleSeed> _bubbles;

  @override
  void initState() {
    super.initState();
    final rng = math.Random(77);
    _bubbles = List.generate(14, (i) {
      return _BubbleSeed(
        xFraction: 0.05 + rng.nextDouble() * 0.9,
        speed: 0.35 + rng.nextDouble() * 0.45,
        phase: rng.nextDouble(),
        size: (10 + rng.nextInt(5) * 2).toDouble(), // 10px - 18px
        pops: i % 2 == 0,
        popAt: 0.78 + rng.nextDouble() * 0.14, // Explota entre 78% y 92% de altura
      );
    });
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 11),
    )..repeat();
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: AnimatedBuilder(
        animation: _ctrl,
        builder: (context, _) {
          return CustomPaint(
            size: Size.infinite,
            painter: _BubblesPainter(
              t: _ctrl.value,
              bubbles: _bubbles,
            ),
          );
        },
      ),
    );
  }
}

class _BubbleSeed {
  final double xFraction;
  final double speed;
  final double phase;
  final double size;
  final bool pops;
  final double popAt;

  const _BubbleSeed({
    required this.xFraction,
    required this.speed,
    required this.phase,
    required this.size,
    required this.pops,
    required this.popAt,
  });
}

class _BubblesPainter extends CustomPainter {
  final double t;
  final List<_BubbleSeed> bubbles;

  _BubblesPainter({required this.t, required this.bubbles});

  @override
  void paint(Canvas canvas, Size size) {
    for (final b in bubbles) {
      final progress = (t * b.speed + b.phase) % 1.0;
      final x = (b.xFraction * size.width / 2).round() * 2.0;

      if (b.pops && progress >= b.popAt) {
        final popProgress = ((progress - b.popAt) / 0.12).clamp(0.0, 1.0);
        if (popProgress >= 1.0) continue;
        final popY = (size.height * (1.0 - b.popAt) / 2).round() * 2.0;
        final alpha = (1.0 - popProgress) * 0.55;
        final spread = popProgress * 16.0;
        final miniPaint = Paint()
          ..color = AxoColors.primary.withValues(alpha: alpha)
          ..isAntiAlias = false;

        const offsets = [
          Offset(-1, -1),
          Offset(1, -1),
          Offset(-1, 1),
          Offset(1, 1),
        ];
        for (final off in offsets) {
          canvas.drawRect(
            Rect.fromLTWH(
              x + off.dx * spread,
              popY + off.dy * spread,
              4,
              4,
            ),
            miniPaint,
          );
        }
        continue;
      }

      final y = size.height * (1.05 - progress * 1.15);
      final snappedY = (y / 2).round() * 2.0;
      final alpha = (math.sin(progress * math.pi) * 0.42).clamp(0.0, 0.42);

      final fill = Paint()
        ..color = AxoColors.primaryContainer.withValues(alpha: alpha)
        ..isAntiAlias = false;
      final border = Paint()
        ..color = AxoColors.primary.withValues(alpha: alpha * 1.2)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..isAntiAlias = false;
      final shine = Paint()
        ..color = Colors.white.withValues(alpha: alpha * 0.9)
        ..isAntiAlias = false;

      final rect = Rect.fromLTWH(x, snappedY, b.size, b.size);
      canvas.drawRect(rect, fill);
      canvas.drawRect(rect, border);
      canvas.drawRect(Rect.fromLTWH(x + 2, snappedY + 2, 3, 3), shine);
    }
  }

  @override
  bool shouldRepaint(covariant _BubblesPainter oldDelegate) => oldDelegate.t != t;
}
