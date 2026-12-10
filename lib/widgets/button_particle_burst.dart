import 'dart:math' as math;
import 'package:flutter/material.dart';

enum ParticleEffectType {
  waterSplash,
  pixelCrumbs,
  whitePowder,
}

class ParticleBurstHelper {
  static void trigger(
    BuildContext context,
    ParticleEffectType type,
  ) {
    final renderBox = context.findRenderObject() as RenderBox?;
    if (renderBox == null || !renderBox.hasSize) return;

    final offset = renderBox.localToGlobal(
      Offset(renderBox.size.width / 2, renderBox.size.height / 2),
    );

    final overlay = Overlay.of(context, rootOverlay: true);
    late OverlayEntry entry;
    entry = OverlayEntry(
      builder: (_) => _ParticleOverlay(
        origin: offset,
        type: type,
        onComplete: () => entry.remove(),
      ),
    );
    overlay.insert(entry);
  }
}

class _Particle {
  final double angle;
  final double speed;
  final double size;
  final Color color;
  final double rotationSpeed;

  _Particle({
    required this.angle,
    required this.speed,
    required this.size,
    required this.color,
    required this.rotationSpeed,
  });
}

class _ParticleOverlay extends StatefulWidget {
  final Offset origin;
  final ParticleEffectType type;
  final VoidCallback onComplete;

  const _ParticleOverlay({
    required this.origin,
    required this.type,
    required this.onComplete,
  });

  @override
  State<_ParticleOverlay> createState() => _ParticleOverlayState();
}

class _ParticleOverlayState extends State<_ParticleOverlay>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final List<_Particle> _particles;

  @override
  void initState() {
    super.initState();
    final rng = math.Random();
    _particles = List.generate(18, (_) {
      final spreadAngle = -math.pi / 2 + (rng.nextDouble() - 0.5) * math.pi * 1.4;
      switch (widget.type) {
        case ParticleEffectType.waterSplash:
          return _Particle(
            angle: spreadAngle,
            speed: 70 + rng.nextDouble() * 90,
            size: 3.5 + rng.nextDouble() * 3.5,
            color: rng.nextBool()
                ? const Color(0xFF00E5FF)
                : const Color(0xFFBAE6FD),
            rotationSpeed: 0,
          );
        case ParticleEffectType.pixelCrumbs:
          const crumbColors = [
            Color(0xFFF59E0B),
            Color(0xFF10B981),
            Color(0xFFD97706),
            Color(0xFFFDE68A),
          ];
          return _Particle(
            angle: spreadAngle,
            speed: 65 + rng.nextDouble() * 85,
            size: 4.5 + rng.nextDouble() * 3.5,
            color: crumbColors[rng.nextInt(crumbColors.length)],
            rotationSpeed: (rng.nextDouble() - 0.5) * 6,
          );
        case ParticleEffectType.whitePowder:
          return _Particle(
            angle: -math.pi / 2 + (rng.nextDouble() - 0.5) * math.pi * 1.6,
            speed: 45 + rng.nextDouble() * 75,
            size: 2.5 + rng.nextDouble() * 3.0,
            color: Colors.white.withValues(alpha: 0.85),
            rotationSpeed: 0,
          );
      }
    });

    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 650),
    )
      ..addStatusListener((status) {
        if (status == AnimationStatus.completed) {
          widget.onComplete();
        }
      })
      ..forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, _) {
          return CustomPaint(
            size: MediaQuery.of(context).size,
            painter: _ParticlePainter(
              origin: widget.origin,
              progress: _controller.value,
              particles: _particles,
              type: widget.type,
            ),
          );
        },
      ),
    );
  }
}

class _ParticlePainter extends CustomPainter {
  final Offset origin;
  final double progress;
  final List<_Particle> particles;
  final ParticleEffectType type;

  _ParticlePainter({
    required this.origin,
    required this.progress,
    required this.particles,
    required this.type,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final opacity = (1.0 - progress).clamp(0.0, 1.0);
    final gravity = type == ParticleEffectType.whitePowder ? 20.0 : 180.0;

    for (final p in particles) {
      final t = progress;
      final dx = math.cos(p.angle) * p.speed * t;
      final dy = math.sin(p.angle) * p.speed * t + 0.5 * gravity * t * t;
      final pos = Offset(origin.dx + dx, origin.dy + dy);
      final paint = Paint()..color = p.color.withValues(alpha: opacity);

      if (type == ParticleEffectType.pixelCrumbs) {
        // Cuadrados pixelados estilo Minecraft
        canvas.save();
        canvas.translate(pos.dx, pos.dy);
        canvas.rotate(p.rotationSpeed * t);
        canvas.drawRect(
          Rect.fromCenter(center: Offset.zero, width: p.size, height: p.size),
          paint,
        );
        canvas.restore();
      } else {
        canvas.drawCircle(pos, p.size * (1 - t * 0.3), paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _ParticlePainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}

