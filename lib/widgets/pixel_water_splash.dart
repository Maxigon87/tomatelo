import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

class PixelWaterSplash {
  static void trigger(BuildContext buttonContext) {
    final overlay = Overlay.maybeOf(buttonContext, rootOverlay: true);
    if (overlay == null) return;
    final box = buttonContext.findRenderObject() as RenderBox?;
    if (box == null || !box.hasSize) return;

    final origin = box.localToGlobal(
      Offset(box.size.width / 2, box.size.height / 3),
    );

    late OverlayEntry entry;
    entry = OverlayEntry(
      builder: (_) => _PixelSplashOverlay(
        origin: origin,
        onDone: () {
          if (entry.mounted) entry.remove();
        },
      ),
    );
    overlay.insert(entry);
  }
}

class _SplashDrop {
  final double vx;
  final double vy;
  final double pixelSize;
  final Color color;

  const _SplashDrop({
    required this.vx,
    required this.vy,
    required this.pixelSize,
    required this.color,
  });
}

class _PixelSplashOverlay extends StatefulWidget {
  final Offset origin;
  final VoidCallback onDone;

  const _PixelSplashOverlay({
    required this.origin,
    required this.onDone,
  });

  @override
  State<_PixelSplashOverlay> createState() => _PixelSplashOverlayState();
}

class _PixelSplashOverlayState extends State<_PixelSplashOverlay>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final List<_SplashDrop> _drops;

  @override
  void initState() {
    super.initState();
    final rng = math.Random();
    const palette = [
      AxoColors.primaryContainer,
      AxoColors.primary,
      Color(0xFFE0F7FA),
      Color(0xFF0284C7),
    ];

    _drops = List.generate(22, (_) {
      final angle = -math.pi / 2 + (rng.nextDouble() - 0.5) * math.pi * 1.35;
      final speed = 95 + rng.nextDouble() * 145;
      return _SplashDrop(
        vx: math.cos(angle) * speed,
        vy: math.sin(angle) * speed - 35,
        pixelSize: (5 + rng.nextInt(4)).toDouble(),
        color: palette[rng.nextInt(palette.length)],
      );
    });

    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 620),
    )
      ..addStatusListener((st) {
        if (st == AnimationStatus.completed) {
          widget.onDone();
        }
      })
      ..forward();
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
            size: MediaQuery.of(context).size,
            painter: _PixelSplashPainter(
              origin: widget.origin,
              t: _ctrl.value,
              drops: _drops,
            ),
          );
        },
      ),
    );
  }
}

class _PixelSplashPainter extends CustomPainter {
  final Offset origin;
  final double t;
  final List<_SplashDrop> drops;

  _PixelSplashPainter({
    required this.origin,
    required this.t,
    required this.drops,
  });

  @override
  void paint(Canvas canvas, Size size) {
    const double gravity = 520.0;
    final double alpha = (1.0 - Curves.easeIn.transform(t)).clamp(0.0, 1.0);

    for (final d in drops) {
      // Snap a coordenadas enteras de 2px para movimiento pixelado estilo Minecraft
      final rawX = origin.dx + d.vx * t;
      final rawY = origin.dy + d.vy * t + 0.5 * gravity * t * t;
      final snappedX = (rawX / 2).round() * 2.0;
      final snappedY = (rawY / 2).round() * 2.0;

      final mainPaint = Paint()
        ..color = d.color.withValues(alpha: alpha)
        ..isAntiAlias = false;
      final borderPaint = Paint()
        ..color = const Color(0xFF0A0E13).withValues(alpha: alpha * 0.75)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1
        ..isAntiAlias = false;

      final rect = Rect.fromLTWH(snappedX, snappedY, d.pixelSize, d.pixelSize);
      canvas.drawRect(rect, mainPaint);
      canvas.drawRect(rect, borderPaint);
    }
  }

  @override
  bool shouldRepaint(covariant _PixelSplashPainter oldDelegate) {
    return oldDelegate.t != t;
  }
}

