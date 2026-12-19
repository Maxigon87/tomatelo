import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class InteractivePet extends StatefulWidget {
  final AxoMood mood;
  final String petType;
  final String primaryHex;
  final String secondaryHex;
  final String humanOutfit;
  final String humanSkinHex;
  final String humanGender;
  final String humanHairHex;
  final bool underwater;
  final bool animate;
  final double size;

  const InteractivePet({
    super.key,
    required this.mood,
    required this.petType,
    required this.primaryHex,
    required this.secondaryHex,
    required this.humanOutfit,
    required this.humanSkinHex,
    required this.humanGender,
    required this.humanHairHex,
    required this.underwater,
    required this.animate,
    this.size = 92,
  });

  @override
  State<InteractivePet> createState() => _InteractivePetState();
}

class _InteractivePetState extends State<InteractivePet>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  final List<DateTime> _tapTimes = [];
  bool _isDizzy = false;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 750),
    );
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  void _handleTap() {
    if (_isDizzy) return;
    final now = DateTime.now();
    _tapTimes.removeWhere((t) => now.difference(t).inMilliseconds > 1500);
    _tapTimes.add(now);

    if (_tapTimes.length >= 3) {
      _tapTimes.clear();
      setState(() => _isDizzy = true);
      _ctrl.duration = const Duration(milliseconds: 2400);
      _ctrl.forward(from: 0).then((_) {
        if (mounted) setState(() => _isDizzy = false);
      });
      return;
    }

    _ctrl.duration = const Duration(milliseconds: 720);
    _ctrl.forward(from: 0);
  }

  String _particleText() {
    if (_isDizzy) return '@.@';
    return switch (widget.petType) {
      'cat' => '♥',
      'human' => '!',
      'blackhole' => '✦',
      'star' || 'moon' => '★',
      'crocodile' => 'o',
      _ => '💧',
    };
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: _handleTap,
      behavior: HitTestBehavior.opaque,
      child: AnimatedBuilder(
        animation: _ctrl,
        builder: (context, child) {
          final t = _ctrl.value;
          double dx = 0;
          double dy = 0;
          double sx = 1;
          double sy = 1;
          double angle = 0;

          if (_ctrl.isAnimating || t > 0 && t < 1) {
            if (_isDizzy) {
              if (t < 0.14) {
                angle = Curves.easeOut.transform(t / 0.14) * (math.pi / 2);
                dy = Curves.easeOut.transform(t / 0.14) * 8;
              } else if (t < 0.78) {
                angle = math.pi / 2;
                dy = 8;
              } else {
                final up = Curves.easeInOut.transform((t - 0.78) / 0.22);
                angle = (1.0 - up) * (math.pi / 2);
                dy = (1.0 - up) * 8;
              }
            } else {
              switch (widget.petType) {
                case 'droplet':
                  if (t < 0.3) {
                    sx = 1.22;
                    sy = 0.78;
                  } else if (t < 0.65) {
                    sx = 0.88;
                    sy = 1.16;
                    dy = -8;
                  }
                  break;
                case 'dog':
                  dx = math.sin(t * math.pi * 6) * 6;
                  dy = -math.sin(t * math.pi * 2).abs() * 6;
                  break;
                case 'crocodile':
                  angle = math.sin(t * math.pi * 2) * 0.2;
                  break;
                case 'blackhole':
                  angle = t * 2 * math.pi;
                  final s = 1.0 - math.sin(t * math.pi) * 0.18;
                  sx = s;
                  sy = s;
                  break;
                case 'star':
                  angle = t * 2 * math.pi;
                  break;
                case 'moon':
                  angle = math.sin(t * math.pi * 2) * 0.25;
                  dy = -math.sin(t * math.pi) * 6;
                  break;
                default:
                  dy = -math.sin(t * math.pi) * 14;
                  break;
              }
            }
          }

          return Stack(
            clipBehavior: Clip.none,
            alignment: Alignment.center,
            children: [
              Transform.translate(
                offset: Offset(dx, dy),
                child: Transform.rotate(
                  angle: angle,
                  child: Transform.scale(
                    scaleX: sx,
                    scaleY: sy,
                    child: child,
                  ),
                ),
              ),
              if (_ctrl.isAnimating)
                Positioned(
                  top: -12 - (t * 18),
                  child: Opacity(
                    opacity: (1.0 - t).clamp(0.0, 1.0),
                    child: Text(
                      _particleText(),
                      style: AxoColors.pixel(
                        size: 12,
                        color: widget.petType == 'cat'
                            ? const Color(0xFFFB7185)
                            : AxoColors.primary,
                      ),
                    ),
                  ),
                ),
            ],
          );
        },
        child: AxoPixelSprite(
          mood: widget.mood,
          petType: widget.petType,
          primaryHex: widget.primaryHex,
          secondaryHex: widget.secondaryHex,
          humanOutfit: widget.humanOutfit,
          humanSkinHex: widget.humanSkinHex,
          humanGender: widget.humanGender,
          humanHairHex: widget.humanHairHex,
          underwater: widget.underwater,
          animate: widget.animate,
          size: widget.size,
        ),
      ),
    );
  }
}

