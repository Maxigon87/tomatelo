import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';
import 'package:tomatelo/widgets/interactive_pet.dart';
import 'package:tomatelo/widgets/pixel_water_circle.dart';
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
    } else if (pct >= 100) {
      mood = AxoMood.radiant;
      moodText = '¡Meta cumplida! $petName está radiante hoy.';
    } else if (pct >= 80) {
      mood = AxoMood.radiant;
      moodText = '¡Racha asegurada! Vas por el 100%';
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
                        isDarkMode: store.effectiveIsDarkMode,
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
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    SizedBox(
                      width: double.infinity,
                      height: 232,
                      child: TweenAnimationBuilder<double>(
                        tween: Tween<double>(
                          begin: 0,
                          end: store.progressRatio,
                        ),
                        duration: const Duration(milliseconds: 450),
                        curve: const Cubic(0.22, 1.0, 0.36, 1.0),
                        builder: (context, animatedProgress, child) {
                          return Container(
                            decoration: BoxDecoration(
                              color: store.effectiveIsDarkMode
                                  ? AxoColors.surfaceContainerLowest
                                  : const Color(0xFFF1F5F9),
                              border: Border.all(
                                color: store.effectiveIsDarkMode
                                    ? AxoColors.surfaceContainerHighest
                                    : const Color(0xFF94A3B8),
                                width: 6,
                              ),
                            ),
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                Padding(
                                  padding: const EdgeInsets.all(4),
                                  child: PixelWaterCircle(
                                    progress: animatedProgress,
                                    currentMl: store.currentMl,
                                  ),
                                ),
                                if (child != null) child,
                              ],
                            ),
                          );
                        },
                        child: Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Builder(
                                builder: (context) {
                                  final isFloatingPet = const [
                                    'moon',
                                    'blackhole',
                                    'star',
                                  ].contains(store.petType);
                                  final isInWater = store.progressRatio >= 0.45;
                                  final shouldFloat = isFloatingPet || isInWater;
                                  return Transform.translate(
                                    offset: Offset(
                                      0,
                                      shouldFloat
                                          ? (0.5 - store.progressRatio) * 14
                                          : 8,
                                    ),
                                    child: InteractivePet(
                                      mood: mood,
                                      petType: store.petType,
                                      primaryHex: store.petPrimaryColor,
                                      secondaryHex: store.petSecondaryColor,
                                      humanOutfit: store.humanOutfit,
                                      humanSkinHex: store.humanSkinColor,
                                      humanGender: store.humanGender,
                                      humanHairHex: store.humanHairColor,
                                      underwater: isInWater,
                                      animate: shouldFloat,
                                      size: 92,
                                    ),
                                  );
                                },
                              ),
                              const SizedBox(height: 2),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: (store.effectiveIsDarkMode
                                          ? AxoColors.surface
                                          : Colors.white)
                                      .withValues(alpha: 0.85),
                                  border: Border.all(
                                    color: AxoColors.outlineVariant,
                                    width: 2,
                                  ),
                                ),
                                child: Row(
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
                      icon: Icons.sports_bar_outlined,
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
              const SizedBox(height: 18),

              // Mini lista HOY con borde de 2px estilo bloques
              McPanel(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('HOY', style: AxoColors.pixel(size: 11)),
                        Text(
                          '${store.todayHistoryStack.length} ${store.todayHistoryStack.length == 1 ? 'registro' : 'registros'}',
                          style: AxoColors.mono(
                            size: 12,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    if (store.todayHistoryStack.isEmpty)
                      Text(
                        'Aún no sumaste agua hoy. ¡Toca un botón arriba!',
                        style: AxoColors.jakarta(
                          size: 12,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      )
                    else
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: store.todayHistoryStack.reversed
                            .take(6)
                            .map(
                              (ml) => Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: AxoColors.surfaceContainerLowest,
                                  border: Border.all(
                                    color: AxoColors.outlineVariant,
                                    width: 2,
                                  ),
                                ),
                                child: Text(
                                  '+$ml ml',
                                  style: AxoColors.mono(
                                    size: 12,
                                    color: AxoColors.primary,
                                  ),
                                ),
                              ),
                            )
                            .toList(),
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
                  size: 14,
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
