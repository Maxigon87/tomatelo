import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';
import 'package:tomatelo/widgets/interactive_pet.dart';
import 'package:tomatelo/widgets/pixel_water_circle.dart';
import 'package:tomatelo/widgets/pixel_water_splash.dart';
import 'axo_admin_screen.dart';

class AxoInicioScreen extends StatefulWidget {
  final AxoStore store;

  const AxoInicioScreen({super.key, required this.store});

  @override
  State<AxoInicioScreen> createState() => _AxoInicioScreenState();
}

class _AxoInicioScreenState extends State<AxoInicioScreen> {
  int _drinkTriggerId = 0;
  String _drinkVessel = 'Vaso';
  String _drinkVariant = 'drink';
  final math.Random _rng = math.Random();

  AxoStore get store => widget.store;

  void _triggerDrink(String vessel) {
    final r = _rng.nextDouble();
    final bonkThreshold = vessel == 'Termo' ? 0.72 : 0.88;
    String variant = 'drink';
    if (r >= bonkThreshold) {
      variant = 'bonk';
      HapticFeedback.heavyImpact();
    } else if (r >= 0.60) {
      variant = 'shower';
    }
    setState(() {
      _drinkTriggerId++;
      _drinkVessel = vessel;
      _drinkVariant = variant;
    });
  }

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

  IconData _vesselIcon(String label) {
    return switch (label) {
      'Vaso' => Icons.local_drink_outlined,
      'Botella' => Icons.water_drop_outlined,
      'Termo' => Icons.sports_bar_outlined,
      _ => Icons.water_drop_outlined,
    };
  }

  Future<void> _showCustomAmountDialog(BuildContext context) async {
    final ctrl = TextEditingController(text: '350');
    final result = await showDialog<int>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AxoColors.surfaceContainer,
        title: Text(
          'Cantidad personalizada',
          style: AxoColors.pixel(size: 14),
        ),
        content: TextField(
          controller: ctrl,
          autofocus: true,
          keyboardType: TextInputType.number,
          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
          textAlign: TextAlign.center,
          style: AxoColors.mono(size: 24, weight: FontWeight.w700),
          decoration: const InputDecoration(
            hintText: 'ml',
            filled: true,
            fillColor: AxoColors.surfaceContainerLowest,
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.zero,
              borderSide: BorderSide(color: AxoColors.outlineVariant, width: 2),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.zero,
              borderSide: BorderSide(color: AxoColors.primary, width: 2),
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: Text(
              'Cancelar',
              style: AxoColors.jakarta(
                size: 13,
                color: AxoColors.onSurfaceVariant,
              ),
            ),
          ),
          TextButton(
            onPressed: () {
              final val = int.tryParse(ctrl.text);
              if (val != null && val > 1500) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text(
                      'Máximo 1500 ml por carga. ¡Dividilo en dos tomas para hidratarte mejor!',
                    ),
                  ),
                );
                return;
              }
              Navigator.of(ctx).pop(val);
            },
            child: Text(
              'AGREGAR',
              style: AxoColors.pixel(size: 11, color: AxoColors.primary),
            ),
          ),
        ],
      ),
    );
    ctrl.dispose();
    if (result != null && result > 0) {
      await _handleWaterAttempt(result, 'Otro');
    }
  }

  int _lastQuickTapMs = 0;

  Future<void> _handleWaterAttempt(
    int ml,
    String label, {
    bool isQuick = false,
  }) async {
    final nowMs = DateTime.now().millisecondsSinceEpoch;
    if (isQuick) {
      if (nowMs - _lastQuickTapMs < 2000) return;
      _lastQuickTapMs = nowMs;
    }
    if (store.recent30MinMl + ml <= 750) {
      _triggerDrink(label);
      await store.addWater(ml, label: label);
      return;
    }
    if (!mounted) return;
    final choice = await showDialog<int?>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AxoColors.surfaceContainerHigh,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.zero,
          side: BorderSide(color: AxoColors.primary, width: 2),
        ),
        title: Text(
          '💧 ¡Ey, más despacio!',
          style: AxoColors.pixel(size: 12, color: AxoColors.primary),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Tu cuerpo absorbe mejor el agua de a poco. ¿Te lo tomaste recién o estás anotando algo de antes?',
              style: AxoColors.jakarta(size: 12.5, color: AxoColors.onSurface),
            ),
            const SizedBox(height: 12),
            Text(
              'FUE DE ANTES (ELEGIR HORA)',
              style: AxoColors.pixel(size: 9, color: AxoColors.onSurfaceVariant),
            ),
            const SizedBox(height: 6),
            Row(
              children: [1, 2, 3].map((hrs) {
                return Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(right: hrs < 3 ? 6 : 0),
                    child: OutlinedButton(
                      onPressed: () => Navigator.of(ctx).pop(
                        nowMs - hrs * 60 * 60 * 1000,
                      ),
                      child: Text(
                        'Hace $hrs h',
                        style: AxoColors.pixel(size: 8.5),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(-1),
            child: Text(
              'Cancelar',
              style: AxoColors.jakarta(
                size: 12,
                color: AxoColors.onSurfaceVariant,
              ),
            ),
          ),
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(0),
            child: Text(
              'Sí, recién',
              style: AxoColors.pixel(size: 10, color: AxoColors.secondary),
            ),
          ),
        ],
      ),
    );
    if (choice == null || choice == -1) return;
    _triggerDrink(label);
    await store.addWater(ml, label: label, customTs: choice == 0 ? null : choice);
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

    final streakTargetMl = (store.effectiveGoalMl * 0.8).round();
    final remainingL =
        ((streakTargetMl - store.currentMl).clamp(0, 99999) / 1000)
            .toStringAsFixed(1);
    final subCounterText = pct >= 80
        ? '$pct% • ¡Racha asegurada!'
        : '$pct% • Faltan $remainingL L para racha';

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header: Saludo, fecha, botón tema y racha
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
                      if (store.accountEmail == 'maxgonn7@gmail.com') ...[
                        McButton(
                          baseColor: AxoColors.surfaceContainer,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 6,
                          ),
                          onPressed: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => const AxoAdminScreen(),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.admin_panel_settings_rounded,
                                size: 15,
                                color: AxoColors.tertiary,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                'Admin',
                                style: AxoColors.pixel(
                                  size: 9,
                                  color: AxoColors.tertiary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 6),
                      ],
                      AxoThemeToggleButton(
                        isDarkMode: store.effectiveIsDarkMode,
                        onToggle: store.toggleTheme,
                      ),
                      const SizedBox(width: 8),
                      AxoStreakBadge(
                        days: store.streakDays,
                        onTap: () => showDialog<void>(
                          context: context,
                          builder: (ctx) => AlertDialog(
                            backgroundColor: AxoColors.surfaceContainer,
                            title: Text(
                              'Racha: ${store.streakDays} días',
                              style: AxoColors.pixel(size: 14),
                            ),
                            content: Column(
                              mainAxisSize: MainAxisSize.min,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Escudos de agua: ${store.streakLives} / 5 🛡️',
                                  style: AxoColors.mono(
                                    size: 13,
                                    color: AxoColors.primary,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  'Mejor racha: ${store.bestStreakDays} días',
                                  style: AxoColors.jakarta(
                                    size: 12,
                                    color: AxoColors.tertiary,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  'Si un día no llegas al 80%, se usa 1 escudo automáticamente para salvar tu racha.',
                                  style: AxoColors.jakarta(
                                    size: 12,
                                    color: AxoColors.onSurfaceVariant,
                                  ),
                                ),
                              ],
                            ),
                            actions: [
                              TextButton(
                                onPressed: () => Navigator.of(ctx).pop(),
                                child: Text(
                                  'ENTENDIDO',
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
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Tanque cuadrado completo + línea 80% RACHA + recuadro inferior
              McPanel(
                fillColor: AxoColors.surfaceContainerLow,
                padding: const EdgeInsets.all(14),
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
                                width: 4,
                              ),
                            ),
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                Padding(
                                  padding: const EdgeInsets.all(2),
                                  child: PixelWaterCircle(
                                    progress: animatedProgress,
                                    currentMl: store.currentMl,
                                    progressPercent: pct,
                                  ),
                                ),
                                if (child != null) child,
                              ],
                            ),
                          );
                        },
                        child: Padding(
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const SizedBox(height: 10),
                              Builder(
                                builder: (context) {
                                  final isFloatingPet = const [
                                    'moon',
                                    'blackhole',
                                    'star',
                                    'astrocat',
                                  ].contains(store.petType);
                                  final isInWater = store.progressRatio >= 0.45;
                                  final shouldFloat =
                                      isFloatingPet || isInWater;
                                  return Transform.translate(
                                    offset: Offset(
                                      0,
                                      isInWater
                                          ? (0.45 - store.progressRatio) * 34
                                          : (shouldFloat
                                              ? (0.5 - store.progressRatio) * 10
                                              : 6),
                                    ),
                                    child: InteractivePet(
                                      mood: mood,
                                      petType: store.petType,
                                      petVariant: store.petVariant,
                                      primaryHex: store.petPrimaryColor,
                                      secondaryHex: store.petSecondaryColor,
                                      humanOutfit: store.humanOutfit,
                                      humanSkinHex: store.humanSkinColor,
                                      humanGender: store.humanGender,
                                      humanHairHex: store.humanHairColor,
                                      underwater: isInWater,
                                      animate: shouldFloat,
                                      size: 86,
                                      drinkTriggerId: _drinkTriggerId,
                                      drinkVessel: _drinkVessel,
                                      drinkVariant: _drinkVariant,
                                    ),
                                  );
                                },
                              ),
                              Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 12,
                                      vertical: 3,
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
                                      crossAxisAlignment:
                                          CrossAxisAlignment.baseline,
                                      textBaseline: TextBaseline.alphabetic,
                                      children: [
                                        Text(
                                          currentLiters,
                                          style: AxoColors.mono(
                                            size: 26,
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
                                  const SizedBox(height: 4),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 8,
                                      vertical: 2,
                                    ),
                                    color: (store.effectiveIsDarkMode
                                            ? AxoColors.surface
                                            : Colors.white)
                                        .withValues(alpha: 0.75),
                                    child: Text(
                                      subCounterText,
                                      style: AxoColors.jakarta(
                                        size: 11,
                                        weight: FontWeight.w600,
                                        color: AxoColors.onSurfaceVariant,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: AxoColors.surfaceContainerLowest,
                        border: Border.all(
                          color: AxoColors.outlineVariant,
                          width: 2,
                        ),
                      ),
                      child: Text(
                        moodText,
                        textAlign: TextAlign.center,
                        style: AxoColors.jakarta(
                          size: 12,
                          weight: FontWeight.w500,
                          color: AxoColors.onSurface,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Registro rápido (4 columnas) + Deshacer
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
                    onTap: canUndo
                        ? () {
                            HapticFeedback.lightImpact();
                            store.undoLastWater();
                          }
                        : null,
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
              const SizedBox(height: 10),

              Row(
                children: [
                  Expanded(
                    child: _QuickAddMcSlot(
                      icon: Icons.local_drink_outlined,
                      mlText: '+${store.presetVaso} ml',
                      label: 'Vaso',
                      onAdd: () => _handleWaterAttempt(
                        store.presetVaso,
                        'Vaso',
                        isQuick: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _QuickAddMcSlot(
                      icon: Icons.water_drop_outlined,
                      mlText: '+${store.presetBotella} ml',
                      label: 'Botella',
                      onAdd: () => _handleWaterAttempt(
                        store.presetBotella,
                        'Botella',
                        isQuick: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _QuickAddMcSlot(
                      icon: Icons.sports_bar_outlined,
                      mlText: '+${store.presetTermo} ml',
                      label: 'Termo',
                      onAdd: () => _handleWaterAttempt(
                        store.presetTermo,
                        'Termo',
                        isQuick: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: McButton(
                      baseColor: AxoColors.surfaceContainer,
                      padding: const EdgeInsets.symmetric(
                        vertical: 12,
                        horizontal: 4,
                      ),
                      onTap: () => _showCustomAmountDialog(context),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.add_rounded,
                            size: 20,
                            color: AxoColors.secondary,
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'OTRO',
                            style: AxoColors.pixel(
                              size: 11,
                              color: AxoColors.secondary,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Otro',
                            style: AxoColors.jakarta(
                              size: 10,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 18),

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
                            store.climateMode == 'heat'
                                ? 'Modo verano/calor activo en tu meta'
                                : 'Suma +${store.heatBoostMl} ml extra (~25 °C+)',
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

              // Bloque HOY • HISTORIAL
              Row(
                children: [
                  const Icon(
                    Icons.water_drop_rounded,
                    size: 16,
                    color: AxoColors.primary,
                  ),
                  const SizedBox(width: 6),
                  Text('HOY • HISTORIAL', style: AxoColors.pixel(size: 11)),
                ],
              ),
              const SizedBox(height: 8),
              McPanel(
                padding: const EdgeInsets.all(12),
                child: store.todayLogs.isEmpty
                    ? Text(
                        'Aún no registraste tomas hoy',
                        textAlign: TextAlign.center,
                        style: AxoColors.jakarta(
                          size: 12,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      )
                    : Column(
                        children: List.generate(
                          store.todayLogs.length.clamp(0, 8),
                          (revIdx) {
                            final originalIdx =
                                store.todayLogs.length - 1 - revIdx;
                            final log = store.todayLogs[originalIdx];
                            final ml = (log['ml'] as num?)?.toInt() ?? 0;
                            final label =
                                (log['label'] as String?) ?? 'Agua';
                            final time = (log['time'] as String?) ?? '';
                            return Container(
                              padding: const EdgeInsets.symmetric(vertical: 6),
                              decoration: BoxDecoration(
                                border: revIdx <
                                        store.todayLogs.length.clamp(0, 8) - 1
                                    ? Border(
                                        bottom: BorderSide(
                                          color: AxoColors.outlineVariant
                                              .withValues(alpha: 0.4),
                                        ),
                                      )
                                    : null,
                              ),
                              child: Row(
                                children: [
                                  Icon(
                                    _vesselIcon(label),
                                    size: 16,
                                    color: AxoColors.primary,
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      '$time • $label +$ml ml',
                                      style: AxoColors.mono(
                                        size: 12,
                                        color: AxoColors.onSurface,
                                      ),
                                    ),
                                  ),
                                  InkWell(
                                    onTap: () =>
                                        store.removeLogAt(originalIdx),
                                    child: Padding(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 6,
                                        vertical: 2,
                                      ),
                                      child: Text(
                                        '×',
                                        style: AxoColors.mono(
                                          size: 15,
                                          color: AxoColors.onSurfaceVariant,
                                        ),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                        ),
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
  final String mlText;
  final String label;
  final VoidCallback onAdd;

  const _QuickAddMcSlot({
    required this.icon,
    required this.mlText,
    required this.label,
    required this.onAdd,
  });

  @override
  Widget build(BuildContext context) {
    return Builder(
      builder: (btnCtx) {
        return McButton(
          baseColor: AxoColors.surfaceContainer,
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
          onTap: () {
            HapticFeedback.lightImpact();
            PixelWaterSplash.trigger(btnCtx);
            onAdd();
          },
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 20, color: AxoColors.primary),
              const SizedBox(height: 4),
              Text(
                mlText,
                style: AxoColors.pixel(
                  size: 11,
                  color: AxoColors.primary,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                label,
                style: AxoColors.jakarta(
                  size: 10,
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
