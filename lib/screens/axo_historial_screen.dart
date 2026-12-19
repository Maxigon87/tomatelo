import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';

class AxoHistorialScreen extends StatefulWidget {
  final AxoStore store;

  const AxoHistorialScreen({super.key, required this.store});

  @override
  State<AxoHistorialScreen> createState() => _AxoHistorialScreenState();
}

class _AxoHistorialScreenState extends State<AxoHistorialScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _barsCtrl;
  int _revealedDay = 0;
  Timer? _dayTimer;

  @override
  void initState() {
    super.initState();
    _barsCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 550),
    )..forward();

    final maxDay = DateTime.now().day;
    _dayTimer = Timer.periodic(const Duration(milliseconds: 22), (t) {
      if (!mounted) {
        t.cancel();
        return;
      }
      if (_revealedDay >= maxDay) {
        t.cancel();
      } else {
        setState(() => _revealedDay++);
      }
    });
  }

  @override
  void dispose() {
    _dayTimer?.cancel();
    _barsCtrl.dispose();
    super.dispose();
  }

  static const _shortMonths = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];

  static const _fullMonths = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ];

  String _formatThousands(int val) {
    final s = val.toString();
    final buf = StringBuffer();
    for (int i = 0; i < s.length; i++) {
      final posFromEnd = s.length - i;
      buf.write(s[i]);
      if (posFromEnd > 1 && posFromEnd % 3 == 1) {
        buf.write(',');
      }
    }
    return buf.toString();
  }

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final int todayWeekdayIdx = (today.weekday - 1).clamp(0, 6);
    final DateTime monday = today.subtract(Duration(days: todayWeekdayIdx));
    final DateTime sunday = monday.add(const Duration(days: 6));

    final int goalMl = store.baseGoalMl;
    final String goalLiters = (goalMl / 1000).toStringAsFixed(1);

    final List<int> weekValues = List.generate(7, (i) {
      final d = monday.add(Duration(days: i));
      return store.dailyIntakeByDate[AxoStore.dateKey(d)] ?? 0;
    });

    final recordedKeys = store.dailyIntakeByDate.entries
        .where((e) => e.value > 0)
        .map((e) => e.key)
        .toList()
      ..sort();
    final String firstRecordedKey =
        recordedKeys.isNotEmpty ? recordedKeys.first : AxoStore.dateKey(today);

    int elapsedDays = 0;
    int totalWeekMl = 0;
    int metWeekDays = 0;
    for (int i = 0; i <= todayWeekdayIdx; i++) {
      elapsedDays++;
      totalWeekMl += weekValues[i];
      final target = i == todayWeekdayIdx ? store.effectiveGoalMl : goalMl;
      if (weekValues[i] >= (target * 0.8).round()) metWeekDays++;
    }
    final int avgDailyMl =
        elapsedDays > 0 ? (totalWeekMl / elapsedDays).round() : 0;

    final String weekRangeSubtitle = monday.month == sunday.month
        ? 'Semana del ${monday.day} al ${sunday.day} de ${_shortMonths[monday.month - 1]}'
        : 'Semana del ${monday.day} ${_shortMonths[monday.month - 1]} al ${sunday.day} ${_shortMonths[sunday.month - 1]}';

    final DateTime firstOfMonth = DateTime(today.year, today.month, 1);
    final int daysInMonth = DateTime(today.year, today.month + 1, 0).day;
    final int leadingBlanks = (firstOfMonth.weekday - 1).clamp(0, 6);

    int monthDaysInGoal = 0;
    for (int d = 1; d <= daysInMonth; d++) {
      final dt = DateTime(today.year, today.month, d);
      final ml = store.dailyIntakeByDate[AxoStore.dateKey(dt)] ?? 0;
      final target = (d == today.day) ? store.effectiveGoalMl : goalMl;
      if (ml >= (target * 0.8).round()) monthDaysInGoal++;
    }

    final int maxBarRef = math.max(
      (goalMl * 1.15).round(),
      weekValues.reduce(math.max),
    );

    const dayLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Tu progreso',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          weekRangeSubtitle,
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

              // Métricas resumen
              Row(
                children: [
                  Expanded(
                    child: McPanel(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Promedio diario',
                            style: AxoColors.jakarta(
                              size: 12,
                              weight: FontWeight.w500,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '${_formatThousands(avgDailyMl)} ml',
                            style: AxoColors.pixel(
                              size: 14,
                              color: AxoColors.primary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: McPanel(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Metas cumplidas',
                            style: AxoColors.jakarta(
                              size: 12,
                              weight: FontWeight.w500,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '$metWeekDays / 7 días',
                            style: AxoColors.pixel(
                              size: 14,
                              color: AxoColors.secondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 22),

              // Consumo semanal
              McPanel(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Consumo semanal',
                            style: AxoColors.pixel(size: 13),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Meta: $goalLiters L',
                          style: AxoColors.mono(
                            size: 12,
                            weight: FontWeight.w500,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),

                    Stack(
                      clipBehavior: Clip.none,
                      children: [
                        CustomPaint(
                          size: const Size(double.infinity, 1),
                          painter: _DashedLinePainter(
                            color: AxoColors.secondary.withValues(alpha: 0.5),
                          ),
                        ),
                        Positioned(
                          right: 0,
                          top: -16,
                          child: Container(
                            color: AxoColors.surfaceContainer,
                            padding: const EdgeInsets.symmetric(horizontal: 6),
                            child: Text(
                              '$goalLiters L',
                              style: AxoColors.pixel(
                                size: 10,
                                color: AxoColors.secondary,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    // Barras estilo bloques de Minecraft
                    SizedBox(
                      height: 144,
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: List.generate(7, (i) {
                          final ml = weekValues[i];
                          final isToday = i == todayWeekdayIdx;
                          final isFuture = i > todayWeekdayIdx;
                          final target =
                              isToday ? store.effectiveGoalMl : goalMl;
                          final isMet = !isFuture && ml >= (target * 0.8).round();

                          final double rawRatio =
                              maxBarRef > 0 ? (ml / maxBarRef) : 0.0;
                          final double barFactor = isFuture
                              ? 0.12
                              : rawRatio.clamp(0.10, 1.0);

                          Color barColor;
                          Color borderColor;
                          if (isFuture) {
                            barColor = AxoColors.surfaceContainerHigh;
                            borderColor = AxoColors.outlineVariant;
                          } else if (isMet) {
                            barColor = AxoColors.primaryContainer;
                            borderColor = AxoColors.primary;
                          } else if (isToday) {
                            barColor =
                                AxoColors.secondary.withValues(alpha: 0.75);
                            borderColor = AxoColors.secondary;
                          } else {
                            barColor = AxoColors.surfaceContainerHighest;
                            borderColor = AxoColors.outlineVariant;
                          }

                          return Expanded(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                Expanded(
                                  child: Align(
                                    alignment: Alignment.bottomCenter,
                                    child: AnimatedBuilder(
                                      animation: _barsCtrl,
                                      builder: (context, child) {
                                        final animFactor = (barFactor *
                                                Curves.easeOutCubic
                                                    .transform(_barsCtrl.value))
                                            .clamp(0.04, 1.0);
                                        return FractionallySizedBox(
                                          heightFactor: animFactor,
                                          child: child,
                                        );
                                      },
                                      child: Container(
                                        width: 24,
                                        decoration: BoxDecoration(
                                          color: barColor,
                                          border: Border.all(
                                            color: borderColor,
                                            width: 2,
                                          ),
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  dayLabels[i],
                                  style: AxoColors.pixel(
                                    size: 11,
                                    color: isToday
                                        ? AxoColors.primary
                                        : (isFuture
                                            ? AxoColors.outline
                                            : AxoColors.onSurfaceVariant),
                                  ),
                                ),
                              ],
                            ),
                          );
                        }),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Mapa de calor mensual estilo inventario Minecraft
              McPanel(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            '${_fullMonths[today.month - 1]} ${today.year}',
                            style: AxoColors.pixel(size: 13),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '$monthDaysInGoal días en meta',
                          style: AxoColors.jakarta(
                            size: 12,
                            weight: FontWeight.w500,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    Row(
                      children: List.generate(7, (i) {
                        return Expanded(
                          child: Center(
                            child: Text(
                              dayLabels[i],
                              style: AxoColors.pixel(
                                size: 10,
                                color: AxoColors.outline,
                              ),
                            ),
                          ),
                        );
                      }),
                    ),
                    const SizedBox(height: 10),

                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: leadingBlanks + daysInMonth,
                      gridDelegate:
                          const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 7,
                        mainAxisSpacing: 6,
                        crossAxisSpacing: 6,
                        mainAxisExtent: 34,
                      ),
                      itemBuilder: (context, idx) {
                        if (idx < leadingBlanks) {
                          return const SizedBox.shrink();
                        }
                        final int dayNum = idx - leadingBlanks + 1;
                        final dt = DateTime(today.year, today.month, dayNum);
                        final bool isToday = dayNum == today.day;
                        final bool isFuture = dayNum > today.day;
                        final int ml =
                            store.dailyIntakeByDate[AxoStore.dateKey(dt)] ?? 0;
                        final int target =
                            isToday ? store.effectiveGoalMl : goalMl;
                        final double ratio = target > 0 ? (ml / target) : 0;

                        final dKey = AxoStore.dateKey(dt);
                        final bool isBeforeFirst =
                            dKey.compareTo(firstRecordedKey) < 0;
                        final bool isRevealed = dayNum <= _revealedDay;
                        Color bg;
                        Color fg;
                        Color borderCol;

                        if (isFuture || !isRevealed || isBeforeFirst) {
                          bg = AxoColors.surfaceContainerLowest;
                          fg = AxoColors.outline;
                          borderCol = AxoColors.surfaceContainerHigh;
                        } else if (isToday && ratio < 0.8) {
                          bg = AxoColors.secondaryContainer;
                          fg = AxoColors.onSecondaryContainer;
                          borderCol = AxoColors.secondary;
                        } else if (ratio >= 0.8) {
                          bg = AxoColors.primaryContainer;
                          fg = AxoColors.onPrimaryContainer;
                          borderCol = AxoColors.primary;
                        } else if (ratio >= 0.5) {
                          bg = AxoColors.surfaceContainerHighest;
                          fg = AxoColors.primary;
                          borderCol = AxoColors.primary.withValues(alpha: 0.55);
                        } else {
                          bg = AxoColors.surfaceContainerHigh;
                          fg = AxoColors.onSurfaceVariant;
                          borderCol = AxoColors.outlineVariant;
                        }

                        return Container(
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: bg,
                            border: Border.all(color: borderCol, width: 2),
                          ),
                          child: Text(
                            '$dayNum',
                            style: AxoColors.mono(
                              size: 12,
                              weight: FontWeight.w600,
                              color: fg,
                            ),
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: 16),

                    Wrap(
                      alignment: WrapAlignment.spaceBetween,
                      spacing: 12,
                      runSpacing: 6,
                      children: [
                        const _LegendItem(
                          boxColor: AxoColors.surfaceContainerHigh,
                          borderColor: AxoColors.outlineVariant,
                          label: '< 50%',
                        ),
                        _LegendItem(
                          boxColor: AxoColors.surfaceContainerHighest,
                          borderColor:
                              AxoColors.primary.withValues(alpha: 0.55),
                          label: '50–79%',
                        ),
                        const _LegendItem(
                          boxColor: AxoColors.primaryContainer,
                          borderColor: AxoColors.primary,
                          label: '80%+ (Meta)',
                        ),
                      ],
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

class _LegendItem extends StatelessWidget {
  final Color boxColor;
  final Color borderColor;
  final String label;

  const _LegendItem({
    required this.boxColor,
    required this.borderColor,
    required this.label,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: boxColor,
            border: Border.all(color: borderColor, width: 1.5),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: AxoColors.jakarta(
            size: 12,
            weight: FontWeight.w500,
            color: AxoColors.onSurfaceVariant,
          ),
        ),
      ],
    );
  }
}

class _DashedLinePainter extends CustomPainter {
  final Color color;

  _DashedLinePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..isAntiAlias = false;
    const double dashWidth = 5;
    const double dashSpace = 4;
    double startX = 0;
    while (startX < size.width) {
      canvas.drawLine(
        Offset(startX, 0),
        Offset(math.min(startX + dashWidth, size.width), 0),
        paint,
      );
      startX += dashWidth + dashSpace;
    }
  }

  @override
  bool shouldRepaint(covariant _DashedLinePainter oldDelegate) => false;
}
