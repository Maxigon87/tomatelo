import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class InteractivePet extends StatefulWidget {
  final AxoMood mood;
  final String petType;
  final String petVariant;
  final String primaryHex;
  final String secondaryHex;
  final String humanOutfit;
  final String humanSkinHex;
  final String humanGender;
  final String humanHairHex;
  final bool underwater;
  final bool animate;
  final double size;
  final int drinkTriggerId;
  final String drinkVessel;
  final String drinkVariant; // 'drink' | 'shower' | 'bonk'

  const InteractivePet({
    super.key,
    required this.mood,
    required this.petType,
    this.petVariant = 'classic',
    required this.primaryHex,
    required this.secondaryHex,
    required this.humanOutfit,
    required this.humanSkinHex,
    required this.humanGender,
    required this.humanHairHex,
    required this.underwater,
    required this.animate,
    this.size = 92,
    this.drinkTriggerId = 0,
    this.drinkVessel = 'Vaso',
    this.drinkVariant = 'drink',
  });

  @override
  State<InteractivePet> createState() => _InteractivePetState();
}

class _InteractivePetState extends State<InteractivePet>
    with TickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final AnimationController _drinkCtrl;
  final List<DateTime> _tapTimes = [];
  bool _isDizzy = false;
  String? _specialSpamAnim; // 'jake' | 'finn' | 'spiderman'
  String _activeVessel = 'Vaso';
  String _activeVariant = 'drink';

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 750),
    );
    _drinkCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    );
  }

  @override
  void didUpdateWidget(covariant InteractivePet oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.drinkTriggerId != oldWidget.drinkTriggerId &&
        widget.drinkTriggerId > 0) {
      _activeVessel = widget.drinkVessel;
      _activeVariant = widget.drinkVariant;
      _drinkCtrl.duration = Duration(
        milliseconds: _activeVariant == 'bonk'
            ? 2550
            : (_activeVariant == 'shower' ? 2050 : 1800),
      );
      _drinkCtrl.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _ctrl.dispose();
    _drinkCtrl.dispose();
    super.dispose();
  }

  void _handleTap() {
    if (_isDizzy || _specialSpamAnim != null) return;
    final now = DateTime.now();
    _tapTimes.removeWhere((t) => now.difference(t).inMilliseconds > 1500);
    _tapTimes.add(now);

    if (_tapTimes.length >= 4) {
      _tapTimes.clear();
      if (widget.petType == 'jake' ||
          widget.petType == 'finn' ||
          widget.petType == 'spiderman') {
        setState(() => _specialSpamAnim = widget.petType);
        _ctrl.duration = Duration(
          milliseconds: widget.petType == 'spiderman' ? 2000 : 1200,
        );
        _ctrl.forward(from: 0).then((_) {
          if (mounted) setState(() => _specialSpamAnim = null);
        });
        return;
      }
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
    if (_isDizzy) return widget.petType == 'bmo' ? 'ERR 404' : '@.@';
    return switch (widget.petType) {
      'cat' => '♥',
      'human' => '!',
      'blackhole' => '✦',
      'star' || 'moon' || 'finn' => '★',
      'spiderman' => '🕸️',
      'astrocat' => '✦ ★',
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
        animation: Listenable.merge([_ctrl, _drinkCtrl]),
        builder: (context, child) {
          final t = _ctrl.value;
          final dt = _drinkCtrl.value;
          final isDrinking = _drinkCtrl.isAnimating;

          double dx = 0;
          double dy = 0;
          double sx = 1;
          double sy = 1;
          double angle = 0;

          if (isDrinking && !_isDizzy) {
            if (_activeVariant == 'bonk') {
              // Golpe cómico: cae de costado con estrellitas y se vuelve a parar
              if (dt < 0.16) {
                final k = Curves.easeOut.transform(dt / 0.16);
                angle = -k * (math.pi / 2);
                dx = -k * 8;
                dy = k * 10;
              } else if (dt < 0.78) {
                angle = -math.pi / 2;
                dx = -8;
                dy = 10;
              } else {
                final up = Curves.easeInOut.transform((dt - 0.78) / 0.22);
                angle = -(1.0 - up) * (math.pi / 2);
                dx = -(1.0 - up) * 8;
                dy = (1.0 - up) * 10;
              }
            } else if (_activeVariant == 'shower') {
              // Ducha desde arriba: se sacude sorprendida
              dx = math.sin(dt * math.pi * 8) * 5.0;
              angle = math.sin(dt * math.pi * 8) * 0.10;
            } else {
              // Beber normal: "glup / beber" elástico
              final gulpWave = math.sin(dt * math.pi * 4);
              dy = -gulpWave.abs() * 4.0;
              sx = 1.0 - gulpWave * 0.07;
              sy = 1.0 + gulpWave * 0.07;
            }
          } else if (_ctrl.isAnimating || (t > 0 && t < 1)) {
            if (_specialSpamAnim == 'jake') {
              sx = 1.0 + math.sin(t * math.pi * 4) * 0.34;
              sy = 1.0 + math.cos(t * math.pi * 4).abs() * 0.32;
              dy = -math.sin(t * math.pi) * 14;
              angle = math.sin(t * math.pi * 4) * 0.14;
            } else if (_specialSpamAnim == 'finn') {
              dx = math.sin(t * math.pi * 3) * 7;
              angle = math.sin(t * math.pi * 3) * 0.16;
            } else if (_specialSpamAnim == 'spiderman') {
              dy = -math.sin((t * 3).clamp(0.0, 1.0) * math.pi) * 12;
            } else if (_isDizzy) {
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
                case 'astrocat':
                  angle = t * 2 * math.pi;
                  break;
                case 'jake':
                  sx = 1.0 - math.sin(t * math.pi) * 0.16;
                  sy = 1.0 + math.sin(t * math.pi) * 0.34;
                  dy = -math.sin(t * math.pi) * 14;
                  break;
                case 'finn':
                case 'spiderman':
                  dy = -math.sin(t * math.pi) * 15;
                  angle = math.sin(t * math.pi * 2) * 0.12;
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

          // Cálculo de inclinación del recipiente y gotitas
          double vesselOpacity = 0;
          double vesselTilt = 0;
          if (isDrinking) {
            if (dt < 0.18) {
              vesselOpacity = (dt / 0.18).clamp(0.0, 1.0);
              vesselTilt = -0.58 * (dt / 0.18);
            } else if (dt < 0.76) {
              vesselOpacity = 1.0;
              vesselTilt = -0.58 - math.sin(((dt - 0.18) / 0.58) * math.pi) * 0.26;
            } else {
              final out = (dt - 0.76) / 0.24;
              vesselOpacity = (1.0 - out).clamp(0.0, 1.0);
              vesselTilt = -0.58 * (1.0 - out);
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
              if (isDrinking) ...[
                // Texto mini según variante (¡GLUP! / ¡SPLASH! / BONK!)
                Positioned(
                  top: _activeVariant == 'shower' ? -24 : -10 - (dt * 14),
                  right: _activeVariant == 'shower' ? null : -8,
                  child: Opacity(
                    opacity: (1.0 - dt).clamp(0.0, 1.0),
                    child: Text(
                      _activeVariant == 'bonk'
                          ? 'BONK!'
                          : (_activeVariant == 'shower' ? '¡SPLASH!' : '¡GLUP!'),
                      style: AxoColors.pixel(
                        size: 9,
                        color: _activeVariant == 'bonk'
                            ? const Color(0xFFFB7185)
                            : (_activeVariant == 'shower'
                                ? const Color(0xFFFACC15)
                                : AxoColors.primary),
                      ),
                    ),
                  ),
                ),
                // Estrellitas girando sobre la cabeza durante el BONK
                if (_activeVariant == 'bonk' && dt > 0.16 && dt < 0.85)
                  Positioned(
                    top: -4,
                    left: 8 + math.sin(dt * math.pi * 6) * 14,
                    child: Text(
                      '★ ✦',
                      style: AxoColors.pixel(
                        size: 10,
                        color: const Color(0xFFFACC15),
                      ),
                    ),
                  ),
                // Mini sprite pixel art del recipiente inclinándose al lado o arriba
                Positioned(
                  right: _activeVariant == 'shower' ? null : -22,
                  top: _activeVariant == 'shower' ? -22 : 6,
                  child: Opacity(
                    opacity: vesselOpacity,
                    child: SizedBox(
                      width: 36,
                      height: 36,
                      child: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          if (_activeVariant == 'shower' && dt > 0.15 && dt < 0.85)
                            Positioned(
                              left: 10,
                              top: 22 + ((dt * 3) % 1.0) * 18,
                              child: Container(
                                width: 5,
                                height: 8,
                                decoration: BoxDecoration(
                                  color: AxoColors.primary,
                                  border: Border.all(
                                    color: const Color(0xFF083344),
                                    width: 1,
                                  ),
                                ),
                              ),
                            ),
                          // Gotitas pixeladas cayendo hacia la mascota
                          if (_activeVariant == 'drink' && dt > 0.16 && dt < 0.62)
                            Positioned(
                              left: -4 - ((dt - 0.16) / 0.46) * 10,
                              top: 12 + ((dt - 0.16) / 0.46) * 11,
                              child: Container(
                                width: 6,
                                height: 6,
                                decoration: BoxDecoration(
                                  color: AxoColors.primary,
                                  border: Border.all(
                                    color: const Color(0xFF083344),
                                    width: 1,
                                  ),
                                ),
                              ),
                            ),
                          if (dt > 0.34 && dt < 0.80)
                            Positioned(
                              left: -2 - ((dt - 0.34) / 0.46) * 11,
                              top: 14 + ((dt - 0.34) / 0.46) * 11,
                              child: Container(
                                width: 5,
                                height: 5,
                                decoration: BoxDecoration(
                                  color: AxoColors.primaryContainer,
                                  border: Border.all(
                                    color: const Color(0xFF083344),
                                    width: 1,
                                  ),
                                ),
                              ),
                            ),
                          Transform.rotate(
                            angle: vesselTilt,
                            alignment: const Alignment(-0.5, 0.5),
                            child: CustomPaint(
                              size: const Size(30, 30),
                              painter: _PixelVesselPainter(vessel: _activeVessel),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
              if (_specialSpamAnim == 'finn')
                Positioned(
                  right: -18,
                  top: 10,
                  child: IgnorePointer(
                    child: Transform.rotate(
                      angle: math.sin(t * math.pi * 6) * 0.85,
                      child: CustomPaint(
                        size: const Size(28, 28),
                        painter: _FinnSwordPainter(),
                      ),
                    ),
                  ),
                ),
              if (_specialSpamAnim == 'spiderman')
                Positioned(
                  top: -28,
                  child: IgnorePointer(
                    child: Opacity(
                      opacity: t > 0.78
                          ? ((1.0 - t) / 0.22).clamp(0.0, 1.0)
                          : 0.92,
                      child: CustomPaint(
                        size: const Size(140, 140),
                        painter: _SpiderWebOverlayPainter(),
                      ),
                    ),
                  ),
                ),
              if (_ctrl.isAnimating && _specialSpamAnim == null)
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
          petVariant: widget.petVariant,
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

class _PixelVesselPainter extends CustomPainter {
  final String vessel;

  _PixelVesselPainter({required this.vessel});

  @override
  void paint(Canvas canvas, Size size) {
    final u = size.width / 16.0;
    void px(int x, int y, int w, int h, Color c) {
      final p = Paint()
        ..color = c
        ..isAntiAlias = false;
      canvas.drawRect(Rect.fromLTWH(x * u, y * u, w * u + 0.2, h * u + 0.2), p);
    }

    if (vessel == 'Botella') {
      px(6, 1, 4, 2, const Color(0xFF083344));
      px(6, 1, 4, 1, const Color(0xFF0284C7));
      px(6, 3, 4, 2, const Color(0xFF083344));
      px(7, 3, 2, 2, const Color(0xFFE0F7FA));
      px(4, 5, 8, 10, const Color(0xFF083344));
      px(5, 6, 6, 8, const Color(0xFFCFFAFE));
      px(5, 8, 6, 6, const Color(0xFF22D3EE));
      px(5, 9, 6, 2, const Color(0xFF0284C7));
      px(5, 6, 1, 7, Colors.white);
    } else if (vessel == 'Termo') {
      px(6, 1, 4, 1, const Color(0xFF38BDF8));
      px(5, 2, 6, 3, const Color(0xFF0A0E13));
      px(6, 2, 4, 2, const Color(0xFF334155));
      px(4, 5, 8, 10, const Color(0xFF0A0E13));
      px(12, 6, 2, 6, const Color(0xFF0A0E13));
      px(12, 7, 1, 4, const Color(0xFF64748B));
      px(5, 5, 6, 9, const Color(0xFF0EA5E9));
      px(5, 5, 2, 9, const Color(0xFF7DD3FC));
      px(9, 5, 2, 9, const Color(0xFF0369A1));
      px(5, 12, 6, 2, const Color(0xFFCBD5E1));
    } else {
      // Vaso u Otro
      px(3, 3, 10, 12, const Color(0xFF083344));
      px(4, 4, 8, 10, const Color(0xFFE0F7FA));
      px(4, 6, 8, 8, const Color(0xFF22D3EE));
      px(4, 6, 8, 1, const Color(0xFF8AEBFF));
      px(9, 7, 3, 7, const Color(0xFF06B6D4));
      px(5, 5, 1, 8, Colors.white);
      if (vessel == 'Otro') {
        px(9, 1, 2, 5, const Color(0xFFFB7185));
        px(10, 1, 3, 2, const Color(0xFFFB7185));
      }
    }
  }

  @override
  bool shouldRepaint(covariant _PixelVesselPainter oldDelegate) =>
      oldDelegate.vessel != vessel;
}

class _FinnSwordPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final u = size.width / 16.0;
    void px(int x, int y, int w, int h, Color c) {
      final p = Paint()
        ..color = c
        ..isAntiAlias = false;
      canvas.drawRect(Rect.fromLTWH(x * u, y * u, w * u + 0.2, h * u + 0.2), p);
    }

    px(2, 1, 10, 2, const Color(0xFF8AEBFF));
    px(4, 3, 8, 1, Colors.white);
    px(6, 4, 2, 8, const Color(0xFFE2E8F0));
    px(6, 4, 1, 8, Colors.white);
    px(4, 11, 6, 2, const Color(0xFFFACC15));
    px(6, 13, 2, 2, const Color(0xFF78350F));
  }

  @override
  bool shouldRepaint(covariant _FinnSwordPainter oldDelegate) => false;
}

class _SpiderWebOverlayPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final u = size.width / 32.0;
    void px(int x, int y, int w, int h, Color c) {
      final p = Paint()
        ..color = c
        ..isAntiAlias = false;
      canvas.drawRect(Rect.fromLTWH(x * u, y * u, w * u + 0.2, h * u + 0.2), p);
    }

    px(15, 2, 2, 28, Colors.white);
    px(2, 15, 28, 2, Colors.white);
    for (int i = 5; i <= 25; i += 3) {
      px(i, i, 2, 2, Colors.white);
      px(30 - i, i, 2, 2, Colors.white);
    }
    px(10, 9, 12, 1, const Color(0xFFE0F2FE));
    px(10, 22, 12, 1, const Color(0xFFE0F2FE));
    px(9, 10, 1, 12, const Color(0xFFE0F2FE));
    px(22, 10, 1, 12, const Color(0xFFE0F2FE));
  }

  @override
  bool shouldRepaint(covariant _SpiderWebOverlayPainter oldDelegate) => false;
}
