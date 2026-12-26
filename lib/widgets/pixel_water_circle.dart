import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

class PixelWaterCircle extends StatefulWidget {
  final double progress;
  final int currentMl;
  final int progressPercent;

  const PixelWaterCircle({
    super.key,
    required this.progress,
    required this.currentMl,
    this.progressPercent = 0,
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
      duration: const Duration(milliseconds: 8000),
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
    final pct = widget.progressPercent > 0
        ? widget.progressPercent
        : (widget.progress * 100).round();
    return ClipRect(
      child: AnimatedBuilder(
        animation: _waveCtrl,
        builder: (context, _) {
          return CustomPaint(
            painter: _PixelWaterCirclePainter(
              progress: widget.progress.clamp(0.0, 1.0),
              progressPercent: pct,
              cycle: _waveCtrl.value,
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
  final int progressPercent;
  final double cycle; // 0..1 cada 8s
  final double agitation;

  static const int _grid = 96;

  _PixelWaterCirclePainter({
    required this.progress,
    required this.progressPercent,
    required this.cycle,
    required this.agitation,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (progress <= 0) return;

    final double cellW = size.width / _grid;
    final double cellH = size.height / _grid;
    final double phase = cycle * 8 * math.pi;
    final double waveAmp = agitation > 0 ? 4.2 : 2.1;
    final double baseRow = _grid * (1.0 - progress);
    final List<int> surfaceCols = List<int>.filled(_grid, _grid);

    void drawCell(int gx, int gy, Color color, {int w = 1, int h = 1}) {
      if (gx < 0 || gy < 0 || gx >= _grid || gy >= _grid) return;
      final p = Paint()
        ..color = color
        ..isAntiAlias = false;
      canvas.drawRect(
        Rect.fromLTWH(gx * cellW, gy * cellH, w * cellW + 0.25, h * cellH + 0.25),
        p,
      );
    }

    final waterPaint = Paint()
      ..color = AxoColors.primaryContainer.withValues(alpha: 0.34)
      ..isAntiAlias = false;
    final foamPaint = Paint()
      ..color = AxoColors.primary.withValues(alpha: 0.72)
      ..isAntiAlias = false;

    for (int x = 0; x < _grid; x++) {
      final double wave = math.sin(phase + x * 0.17) * waveAmp;
      final int surfaceRow = (baseRow + wave).round().clamp(0, _grid);
      surfaceCols[x] = surfaceRow;
      if (surfaceRow < _grid) {
        canvas.drawRect(
          Rect.fromLTWH(x * cellW, surfaceRow * cellH, cellW + 0.3, cellH * 2 + 0.3),
          foamPaint,
        );
        if (surfaceRow + 2 < _grid) {
          canvas.drawRect(
            Rect.fromLTWH(
              x * cellW,
              (surfaceRow + 2) * cellH,
              cellW + 0.3,
              (_grid - surfaceRow - 2) * cellH + 0.3,
            ),
            waterPaint,
          );
        }
      }
    }

    void drawSeaweed({
      required int baseX,
      required int heightCells,
      required double swayOffset,
      required Color darkCol,
      required Color mainCol,
      required Color tipCol,
    }) {
      final surf = surfaceCols[baseX.clamp(0, _grid - 1)];
      for (int i = 0; i < heightCells; i++) {
        final gy = _grid - 1 - i;
        if (gy <= surf) break;
        final sway = (math.sin(phase * 0.55 + i * 0.25 + swayOffset) * (i >= 4 ? 1.8 : 0.0)).round();
        final gx = (baseX + sway).clamp(2, _grid - 3);
        final col = i >= heightCells - 2
            ? tipCol
            : (i % 3 == 0 ? darkCol : mainCol);
        drawCell(gx, gy, col, w: 2);
        if (i > 3 && i < heightCells - 1 && i % 5 == 0) {
          final dir = (i ~/ 5).isEven ? 1 : -1;
          drawCell(gx + dir * 2, gy, mainCol, w: 2);
          drawCell(gx + dir * 3, gy - 1, tipCol);
        }
      }
    }

    void drawFish({
      required int fx,
      required int fy,
      required int dir,
      required Color bodyCol,
      required Color finCol,
      required Color shadeCol,
    }) {
      final int d = dir >= 0 ? 1 : -1;
      void px(int ox, int oy, int w, int h, Color col) {
        final drawX = d > 0 ? fx + ox : fx - ox - w + 1;
        drawCell(drawX, fy + oy, col, w: w, h: h);
      }

      px(-2, -3, 5, 1, const Color(0xFF083344));
      px(-2, 3, 5, 1, const Color(0xFF083344));
      px(3, -2, 1, 5, const Color(0xFF083344));
      px(-3, -2, 1, 5, const Color(0xFF083344));

      px(-5, -2, 2, 2, finCol);
      px(-5, 1, 2, 2, finCol);
      px(-4, -1, 1, 3, bodyCol);

      px(-2, -2, 5, 5, bodyCol);
      px(-1, 1, 3, 2, shadeCol);
      px(-1, -2, 3, 1, finCol);

      px(-1, -4, 2, 1, finCol);
      px(0, 3, 2, 1, finCol);

      px(1, -1, 2, 2, const Color(0xFF0A0E13));
      px(1, -1, 1, 1, const Color(0xFFF8FAFC));
    }

    void drawRubberDuck(int dx, int surfaceY) {
      final y = surfaceY - 6;
      if (y < 1 || y >= _grid - 2) return;
      drawCell(dx, y + 3, const Color(0xFFFACC15), w: 8, h: 4);
      drawCell(dx + 1, y + 2, const Color(0xFFFACC15), w: 6, h: 1);
      drawCell(dx + 1, y + 6, const Color(0xFFEAB308), w: 6, h: 1);
      drawCell(dx - 1, y + 2, const Color(0xFFFACC15), w: 2, h: 2);
      drawCell(dx + 2, y + 4, const Color(0xFFCA8A04), w: 3, h: 2);
      drawCell(dx + 2, y + 4, const Color(0xFFFEF08A), w: 2, h: 1);
      drawCell(dx + 4, y - 2, const Color(0xFFFEF08A), w: 4, h: 4);
      drawCell(dx + 5, y - 3, const Color(0xFFFEF08A), w: 2, h: 1);
      drawCell(dx + 6, y - 1, const Color(0xFF0A0E13));
      drawCell(dx + 8, y, const Color(0xFFFB923C), w: 2, h: 2);
      drawCell(dx + 8, y, const Color(0xFFFDBA74));
    }

    // 50% a 79%: 2 plantitas/algas pixeladas moviéndose en el fondo
    if (progressPercent >= 50 && progress > 0.2) {
      drawSeaweed(
        baseX: 13,
        heightCells: 18,
        swayOffset: 0.4,
        darkCol: const Color(0xFF15803D),
        mainCol: const Color(0xFF22C55E),
        tipCol: const Color(0xFF86EFAC),
      );
      drawSeaweed(
        baseX: 81,
        heightCells: 15,
        swayOffset: 1.8,
        darkCol: const Color(0xFF0F766E),
        mainCol: const Color(0xFF14B8A6),
        tipCol: const Color(0xFF5EEAD4),
      );

      if (progressPercent >= 100) {
        drawSeaweed(
          baseX: 24,
          heightCells: 12,
          swayOffset: 2.7,
          darkCol: const Color(0xFF166534),
          mainCol: const Color(0xFF4ADE80),
          tipCol: const Color(0xFFBBF7D0),
        );
        drawSeaweed(
          baseX: 70,
          heightCells: 20,
          swayOffset: 1.1,
          darkCol: const Color(0xFF15803D),
          mainCol: const Color(0xFF22C55E),
          tipCol: const Color(0xFF86EFAC),
        );
        drawSeaweed(
          baseX: 48,
          heightCells: 13,
          swayOffset: 3.5,
          darkCol: const Color(0xFF0F766E),
          mainCol: const Color(0xFF2DD4BF),
          tipCol: const Color(0xFF99F6E4),
        );
      }
    }

    // 80% a 99%: Pececito pixelado nadando despacio detrás de la mascota
    if (progressPercent >= 80 && progress > 0.35) {
      final fishCycle1 = (cycle * 2.0) % 2.0;
      final dir1 = fishCycle1 < 1.0 ? 1 : -1;
      final normX1 = fishCycle1 < 1.0 ? fishCycle1 : 2.0 - fishCycle1;
      final fx1 = (14 + normX1 * 68).round().clamp(6, _grid - 7);
      final minY1 = math.max(surfaceCols[fx1] + 9, _grid - 28);
      final fy1 = (minY1 + math.sin(cycle * 4 * math.pi) * 3.0)
          .round()
          .clamp(6, _grid - 10);
      if (fy1 > surfaceCols[fx1] + 6) {
        drawFish(
          fx: fx1,
          fy: fy1,
          dir: dir1,
          bodyCol: const Color(0xFFFB923C),
          finCol: const Color(0xFFFDBA74),
          shadeCol: const Color(0xFFEA580C),
        );
      }
    }

    // 100%+: Segundo pececito + patito de goma acompañando a la mascota
    if (progressPercent >= 100 && progress > 0.5) {
      final fishCycle2 = (cycle * 2.0 + 1.1) % 2.0;
      final dir2 = fishCycle2 < 1.0 ? 1 : -1;
      final normX2 = fishCycle2 < 1.0 ? fishCycle2 : 2.0 - fishCycle2;
      final fx2 = (16 + normX2 * 64).round().clamp(6, _grid - 7);
      final midDepth = (baseRow + (_grid - baseRow) * 0.44 + math.cos(cycle * 4 * math.pi) * 3.2).round();
      final fy2 = midDepth.clamp(surfaceCols[fx2] + 10, _grid - 16);
      if (fy2 > surfaceCols[fx2] + 6) {
        drawFish(
          fx: fx2,
          fy: fy2,
          dir: dir2,
          bodyCol: const Color(0xFFF472B6),
          finCol: const Color(0xFFFBCFE8),
          shadeCol: const Color(0xFFDB2777),
        );
      }

      final duckX = (18 + (math.sin(cycle * 2 * math.pi) * 0.5 + 0.5) * 16)
          .round()
          .clamp(6, _grid - 12);
      drawRubberDuck(duckX, surfaceCols[duckX]);
    }

    // Burbujas pixeladas 2x2
    if (progress > 0.08) {
      final bubbleCol = const Color(0xFFE0F7FA).withValues(alpha: 0.78);
      const baseBubbles = [
        (24, 2.0, 0.1),
        (64, 3.0, 0.55),
      ];
      const extraBubbles = [
        (14, 3.0, 0.3),
        (38, 4.0, 0.72),
        (52, 2.0, 0.18),
        (76, 3.0, 0.85),
        (85, 4.0, 0.44),
      ];
      final activeBubbles = progressPercent >= 100
          ? [...baseBubbles, ...extraBubbles]
          : baseBubbles;
      for (final b in activeBubbles) {
        final t = (cycle * b.$2 + b.$3) % 1.0;
        final by = (_grid - 2 - t * (_grid * progress - 5)).round();
        if (by > surfaceCols[b.$1] + 3 && by < _grid - 1) {
          drawCell(b.$1, by, bubbleCol, w: 2, h: 2);
        }
      }
    }
  }

  @override
  bool shouldRepaint(covariant _PixelWaterCirclePainter oldDelegate) {
    return oldDelegate.progress != progress ||
        oldDelegate.progressPercent != progressPercent ||
        oldDelegate.cycle != cycle ||
        oldDelegate.agitation != agitation;
  }
}
