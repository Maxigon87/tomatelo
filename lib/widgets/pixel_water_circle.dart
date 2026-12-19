import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

class PixelWaterCircle extends StatefulWidget {
  final double progress;
  final int currentMl;

  const PixelWaterCircle({
    super.key,
    required this.progress,
    required this.currentMl,
  });

  @override
  State<PixelWaterCircle> createState() => _PixelWaterCircleState();
}

class _PixelWaterCircleState extends State<PixelWaterCircle>
    with SingleTickerProviderStateMixin {
  late final AnimationController _waveCtrl;
  double _agitation = 0.0;
  Timer? _agitationTimer;

  @override
  void initState() {
    super.initState();
    _waveCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..repeat();
  }

  @override
  void didUpdateWidget(covariant PixelWaterCircle oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.currentMl > oldWidget.currentMl) {
      _agitationTimer?.cancel();
      setState(() => _agitation = 1.0);
      _agitationTimer = Timer(const Duration(seconds: 1), () {
        if (mounted) setState(() => _agitation = 0.0);
      });
    }
  }

  @override
  void dispose() {
    _agitationTimer?.cancel();
    _waveCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ClipRect(
      child: AnimatedBuilder(
        animation: _waveCtrl,
        builder: (context, _) {
          return CustomPaint(
            painter: _PixelWaterCirclePainter(
              progress: widget.progress.clamp(0.0, 1.0),
              phase: _waveCtrl.value * 2 * math.pi,
              agitation: _agitation,
            ),
          );
        },
      ),
    );
  }
}

class _PixelWaterCirclePainter extends CustomPainter {
  final double progress;
  final double phase;
  final double agitation;

  static const int _grid = 36;

  _PixelWaterCirclePainter({
    required this.progress,
    required this.phase,
    required this.agitation,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (progress <= 0) return;

    final double cellW = size.width / _grid;
    final double cellH = size.height / _grid;
    final double waveAmp = agitation > 0 ? 1.8 : 0.85;
    final double baseRow = _grid * (1.0 - progress);

    final waterPaint = Paint()
      ..color = AxoColors.primaryContainer.withValues(alpha: 0.34)
      ..isAntiAlias = false;
    final foamPaint = Paint()
      ..color = AxoColors.primary.withValues(alpha: 0.72)
      ..isAntiAlias = false;
    final bubblePaint = Paint()
      ..color = const Color(0xFFE0F7FA).withValues(alpha: 0.75)
      ..isAntiAlias = false;

    for (int x = 0; x < _grid; x++) {
      final double wave = math.sin(phase + x * 0.45) * waveAmp;
      final int surfaceRow = (baseRow + wave).round().clamp(0, _grid);
      if (surfaceRow < _grid) {
        // Espuma superior
        canvas.drawRect(
          Rect.fromLTWH(x * cellW, surfaceRow * cellH, cellW + 0.3, cellH + 0.3),
          foamPaint,
        );
        // Cuerpo de agua debajo
        if (surfaceRow + 1 < _grid) {
          canvas.drawRect(
            Rect.fromLTWH(
              x * cellW,
              (surfaceRow + 1) * cellH,
              cellW + 0.3,
              (_grid - surfaceRow - 1) * cellH + 0.3,
            ),
            waterPaint,
          );
        }
      }
    }

    // Burbujas pixeladas pequeñas subiendo lentamente
    if (progress > 0.08) {
      const bubbles = [
        (9, 1.4, 0.1),
        (18, 1.1, 0.5),
        (26, 1.7, 0.8),
      ];
      for (final b in bubbles) {
        final t = ((phase / (2 * math.pi)) * b.$2 + b.$3) % 1.0;
        final by = (_grid - 1 - t * (_grid * progress - 2)).round();
        if (by > baseRow + 1 && by < _grid) {
          canvas.drawRect(
            Rect.fromLTWH(b.$1 * cellW, by * cellH, cellW, cellH),
            bubblePaint,
          );
        }
      }
    }
  }

  @override
  bool shouldRepaint(covariant _PixelWaterCirclePainter oldDelegate) {
    return oldDelegate.progress != progress ||
        oldDelegate.phase != phase ||
        oldDelegate.agitation != agitation;
  }
}

