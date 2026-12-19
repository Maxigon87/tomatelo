import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';
import 'package:tomatelo/widgets/pixel_water_splash.dart';

class AxoInicioScreen extends StatelessWidget {
  final AxoStore store;

  const AxoInicioScreen({super.key, required this.store});

  String _formattedSpanishDate(DateTime dt) {
    const weekdays = [
      'Lunes',
      'Martes',
      'Miércoles',
      'Jueves',
      'Viernes',
      'Sábado',
      'Domingo',
    ];
    const months = [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ];
    final wd = weekdays[(dt.weekday - 1).clamp(0, 6)];
    final mo = months[(dt.month - 1).clamp(0, 11)];
    return '$wd, ${dt.day} de $mo';
  }

  @override
  Widget build(BuildContext context) {
    final pct = store.progressPercent;
    final petName = store.petDisplayName;
    final AxoMood mood;
    final String moodText;
    if (pct < 40) {
      mood = AxoMood.thirsty;
      moodText = '$petName tiene un poco de sed. ¡Toma un vaso!';
    } else if (pct >= 80) {
      mood = AxoMood.radiant;
      moodText = pct >= 100
          ? '¡Meta cumplida! $petName está radiante hoy.'
          : '¡$petName está radiante! Ya casi llegas a tu meta.';
    } else {
      mood = AxoMood.steady;
      moodText = '$petName está contento. ¡Un par de sorbos más!';
    }

    final currentLiters = (store.currentMl / 1000).toStringAsFixed(1);
    final goalLiters = (store.effectiveGoalMl / 1000).toStringAsFixed(1);
    final canUndo = store.todayHistoryStack.isNotEmpty;

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header: Saludo, fecha y racha
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '¡Hola, ${store.userName}!',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          _formattedSpanishDate(DateTime.now()),
                          style: AxoColors.jakarta(
                            size: 12,
                            weight: FontWeight.w500,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      AxoThemeToggleButton(
                        isDarkMode: store.isDarkMode,
                        onToggle: store.toggleTheme,
                      ),
                      const SizedBox(width: 8),
                      AxoStreakBadge(days: store.streakDays),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 22),

              // Centro: Contador circular pixelado + Mascota Pixel Art activa
              McPanel(
                fillColor: AxoColors.surfaceContainerLow,
                padding: const EdgeInsets.all(22),
                child: Column(
                  children: [
                    SizedBox(
                      width: 228,
                      height: 228,
                      child: TweenAnimationBuilder<double>(
                        tween: Tween<double>(
                          begin: 0,
                          end: store.progressRatio,
                        ),
                        duration: const Duration(milliseconds: 450),
                        curve: const Cubic(0.22, 1.0, 0.36, 1.0),
                        builder: (context, animatedProgress, child) {
                          return CustomPaint(
                            painter: _HydrationRingPainter(
                              progress: animatedProgress,
                            ),
                            child: child,
                          );
                        },
                        child: Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              AxoPixelSprite(
                                mood: mood,
                                petType: store.petType,
                                primaryHex: store.petPrimaryColor,
                                secondaryHex: store.petSecondaryColor,
                                humanOutfit: store.humanOutfit,
                                humanSkinHex: store.humanSkinColor,
                                size: 80,
                              ),
                              const SizedBox(height: 2),
                              Row(
                                mainAxisSize: MainAxisSize.min,
                                crossAxisAlignment: CrossAxisAlignment.baseline,
                                textBaseline: TextBaseline.alphabetic,
                                children: [
                                  Text(
                                    currentLiters,
                                    style: AxoColors.mono(
                                      size: 28,
                                      weight: FontWeight.w700,
                                      letterSpacing: -0.5,
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  Text(
                                    '/ $goalLiters L',
                                    style: AxoColors.mono(
                                      size: 12,
                                      weight: FontWeight.w500,
                                      color: AxoColors.onSurfaceVariant,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 3,
                                ),
                                decoration: BoxDecoration(
                                  color: AxoColors.surfaceContainerHigh,
                                  border: Border.all(
                                    color: AxoColors.outlineVariant,
                                    width: 1.5,
                                  ),
                                ),
                                child: Text(
                                  '$pct%',
                                  style: AxoColors.pixel(
                                    size: 11,
                                    color: AxoColors.primary,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      moodText,
                      textAlign: TextAlign.center,
                      style: AxoColors.jakarta(
                        size: 13,
                        weight: FontWeight.w500,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Registro rápido + Deshacer
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Registro rápido',
                    style: AxoColors.pixel(
                      size: 13,
                      color: AxoColors.onSurface,
                    ),
                  ),
                  McButton(
                    onTap: canUndo ? store.undoLastWater : null,
                    baseColor: AxoColors.surfaceContainer,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 6,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.undo_rounded,
                          size: 15,
                          color: AxoColors.onSurfaceVariant,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          'Deshacer',
                          style: AxoColors.pixel(
                            size: 10,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              Row(
                children: [
                  Expanded(
                    child: _QuickAddMcSlot(
                      icon: Icons.local_drink_outlined,
                      ml: store.presetVaso,
                      label: 'Vaso',
                      onAdd: () => store.addWater(store.presetVaso),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _QuickAddMcSlot(
                      icon: Icons.water_drop_outlined,
                      ml: store.presetBotella,
                      label: 'Botella',
                      onAdd: () => store.addWater(store.presetBotella),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _QuickAddMcSlot(
                      icon: Icons.local_cafe_outlined,
                      ml: store.presetTermo,
                      label: 'Termo',
                      onAdd: () => store.addWater(store.presetTermo),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 22),

              // Toggle Día caluroso / Entrené
              McPanel(
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 12,
                ),
                child: Row(
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: AxoColors.surfaceContainerHigh,
                        border: Border.all(
                          color: AxoColors.outlineVariant,
                          width: 2,
                        ),
                      ),
                      child: const Icon(
                        Icons.wb_sunny_outlined,
                        size: 18,
                        color: AxoColors.tertiary,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Día caluroso / Entrené',
                            style: AxoColors.jakarta(
                              size: 14,
                              weight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Suma +500 ml extra a tu meta',
                            style: AxoColors.jakarta(
                              size: 12,
                              weight: FontWeight.w500,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                    AxoSwitch(
                      value: store.heatActiveToday,
                      onChanged: store.toggleHeat,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickAddMcSlot extends StatelessWidget {
  final IconData icon;
  final int ml;
  final String label;
  final VoidCallback onAdd;

  const _QuickAddMcSlot({
    required this.icon,
    required this.ml,
    required this.label,
    required this.onAdd,
  });

  @override
  Widget build(BuildContext context) {
    return Builder(
      builder: (btnCtx) {
        return McButton(
          baseColor: AxoColors.surfaceContainer,
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 8),
          onTap: () {
            PixelWaterSplash.trigger(btnCtx);
            onAdd();
          },
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 22, color: AxoColors.primary),
              const SizedBox(height: 6),
              Text(
                '+$ml ml',
                style: AxoColors.pixel(
                  size: 12,
                  color: AxoColors.primary,
                ),
              ),
              const SizedBox(height: 3),
              Text(
                label,
                style: AxoColors.jakarta(
                  size: 12,
                  weight: FontWeight.w500,
                  color: AxoColors.onSurfaceVariant,
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _HydrationRingPainter extends CustomPainter {
  final double progress;

  _HydrationRingPainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width / 2) - 10;

    final trackPaint = Paint()
      ..color = AxoColors.surfaceContainerHighest
      ..style = PaintingStyle.stroke
      ..strokeWidth = 14
      ..isAntiAlias = false;
    canvas.drawCircle(center, radius, trackPaint);

    if (progress <= 0) return;

    final ringPaint = Paint()
      ..color = AxoColors.primaryContainer
      ..style = PaintingStyle.stroke
      ..strokeWidth = 14
      ..strokeCap = StrokeCap.butt
      ..isAntiAlias = false;

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      2 * math.pi * progress.clamp(0.0, 1.0),
      false,
      ringPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _HydrationRingPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}
