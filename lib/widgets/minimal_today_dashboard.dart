import 'package:flutter/material.dart';
import 'package:tomatelo/theme/app_theme.dart';
import 'package:tomatelo/widgets/creatine_card.dart';
import 'package:tomatelo/widgets/daily_companion_card.dart';
import 'package:tomatelo/widgets/healthy_food_card.dart';
import 'package:tomatelo/widgets/hydration_dashboard_card.dart';

class MinimalTodayDashboard extends StatelessWidget {
  final int streak;
  final int lives;
  final List<bool> weeklyCompleted;
  final int todayWeekdayIndex; // 0 = Lunes ... 6 = Domingo
  final int currentMl;
  final int goalMl;
  final Set<String> selectedFoodIds;
  final bool creatineTaken;
  final int activeDockIndex; // 0 = Hoy, 1 = Historial, 2 = Ajustes
  final VoidCallback onAdd250;
  final VoidCallback onAdd500;
  final VoidCallback onUndoWater;
  final ValueChanged<String> onToggleFood;
  final VoidCallback onToggleCreatine;
  final ValueChanged<int> onSelectDock;
  final VoidCallback onToggleTheme;
  final bool isLightMode;

  const MinimalTodayDashboard({
    super.key,
    required this.streak,
    required this.lives,
    required this.weeklyCompleted,
    required this.todayWeekdayIndex,
    required this.currentMl,
    required this.goalMl,
    required this.selectedFoodIds,
    required this.creatineTaken,
    required this.activeDockIndex,
    required this.onAdd250,
    required this.onAdd500,
    required this.onUndoWater,
    required this.onToggleFood,
    required this.onToggleCreatine,
    required this.onSelectDock,
    required this.onToggleTheme,
    required this.isLightMode,
  });

  int get _completedObjectives {
    int count = 0;
    if (currentMl >= (goalMl > 0 ? goalMl : 2500)) count++;
    if (selectedFoodIds.isNotEmpty) count++;
    if (creatineTaken) count++;
    return count;
  }

  @override
  Widget build(BuildContext context) {
    final completed = _completedObjectives;
    final safeGoal = goalMl > 0 ? goalMl : 2500;
    final waterProgress = (currentMl / safeGoal).clamp(0.0, 1.0);
    final overallProgress = ((waterProgress +
                (selectedFoodIds.isNotEmpty ? 1.0 : 0.0) +
                (creatineTaken ? 1.0 : 0.0)) /
            3.0)
        .clamp(0.0, 1.0);

    return Stack(
      children: [
        // Ambient vibrant background glow
        Positioned(
          top: -80,
          right: -60,
          child: Container(
            width: 240,
            height: 240,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: RadialGradient(
                colors: [
                  AppTheme.primaryAqua.withValues(alpha: isLightMode ? 0.22 : 0.14),
                  Colors.transparent,
                ],
              ),
            ),
          ),
        ),
        Positioned(
          top: 260,
          left: -90,
          child: Container(
            width: 220,
            height: 220,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: RadialGradient(
                colors: [
                  AppTheme.creatineViolet.withValues(alpha: isLightMode ? 0.16 : 0.10),
                  Colors.transparent,
                ],
              ),
            ),
          ),
        ),
        SafeArea(
          bottom: false,
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 150),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _TopHeader(
                  streak: streak,
                  lives: lives,
                  isLightMode: isLightMode,
                  onToggleTheme: onToggleTheme,
                ),
                const SizedBox(height: 16),
                _SevenDayStrip(
                  weeklyCompleted: weeklyCompleted,
                  todayIndex: todayWeekdayIndex,
                ),
                const SizedBox(height: 16),
                DailyCompanionCard(
                  progress: overallProgress,
                  completedObjectives: completed,
                ),
                const SizedBox(height: 14),
                HydrationDashboardCard(
                  currentMl: currentMl,
                  goalMl: goalMl,
                  onAdd250: onAdd250,
                  onAdd500: onAdd500,
                  onUndo: onUndoWater,
                ),
                const SizedBox(height: 14),
                HealthyFoodCard(
                  selectedIds: selectedFoodIds,
                  onToggle: onToggleFood,
                ),
                const SizedBox(height: 14),
                CreatineCard(
                  isTaken: creatineTaken,
                  onToggle: onToggleCreatine,
                ),
              ],
            ),
          ),
        ),
        Positioned(
          left: 20,
          right: 20,
          bottom: MediaQuery.of(context).padding.bottom + 14,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _DailyProgressPill(completed: completed),
              const SizedBox(height: 10),
              _FloatingBottomDock(
                activeIndex: activeDockIndex,
                onSelect: onSelectDock,
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _TopHeader extends StatelessWidget {
  final int streak;
  final int lives;
  final bool isLightMode;
  final VoidCallback onToggleTheme;

  const _TopHeader({
    required this.streak,
    required this.lives,
    required this.isLightMode,
    required this.onToggleTheme,
  });

  @override
  Widget build(BuildContext context) {
    final clampedLives = lives.clamp(0, 3);

    return Row(
      children: [
        Text(
          'Hoy',
          style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                fontWeight: FontWeight.w800,
                color: AppTheme.onSurface,
                letterSpacing: -0.5,
              ),
        ),
        const Spacer(),
        // Theme toggle button
        InkWell(
          onTap: onToggleTheme,
          borderRadius: BorderRadius.circular(20),
          child: Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: isLightMode ? 0.6 : 0.05),
              shape: BoxShape.circle,
              border: Border.all(
                color: AppTheme.cardBorder,
              ),
            ),
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 250),
              child: Icon(
                isLightMode ? Icons.dark_mode_rounded : Icons.light_mode_rounded,
                key: ValueKey(isLightMode),
                size: 16,
                color: isLightMode ? AppTheme.lightOnSurface : AppTheme.streakAmber,
              ),
            ),
          ),
        ),
        const SizedBox(width: 8),
        // Streak badge
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
          decoration: BoxDecoration(
            color: AppTheme.streakAmber.withValues(alpha: 0.14),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: AppTheme.streakAmber.withValues(alpha: 0.4),
            ),
            boxShadow: [
              BoxShadow(
                color: AppTheme.streakAmber.withValues(alpha: 0.2),
                blurRadius: 12,
                spreadRadius: -2,
              ),
            ],
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.local_fire_department_rounded,
                color: AppTheme.streakAmber,
                size: 16,
              ),
              const SizedBox(width: 5),
              Text(
                '$streak días',
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppTheme.streakAmber,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(width: 8),
        // Lives badge
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
          decoration: BoxDecoration(
            color: Colors.white.withValues(alpha: 0.04),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: Colors.white.withValues(alpha: 0.08),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: List.generate(3, (index) {
              final isFilled = index < clampedLives;
              return Padding(
                padding: EdgeInsets.only(left: index == 0 ? 0 : 4),
                child: Icon(
                  isFilled ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                  size: 16,
                  color: isFilled
                      ? AppTheme.secondaryCoral
                      : AppTheme.onSurfaceVariant.withValues(alpha: 0.35),
                ),
              );
            }),
          ),
        ),
      ],
    );
  }
}

class _SevenDayStrip extends StatelessWidget {
  final List<bool> weeklyCompleted;
  final int todayIndex;

  const _SevenDayStrip({
    required this.weeklyCompleted,
    required this.todayIndex,
  });

  static const _labels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.03),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.white.withValues(alpha: 0.06)),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: List.generate(7, (index) {
          final isToday = index == todayIndex;
          final isDone = index < weeklyCompleted.length && weeklyCompleted[index];

          return Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 34,
                height: 34,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: isToday
                      ? AppTheme.primaryAqua.withValues(alpha: 0.14)
                      : Colors.transparent,
                  border: isToday
                      ? Border.all(color: AppTheme.primaryAqua, width: 1.5)
                      : null,
                ),
                child: Text(
                  _labels[index],
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: isToday ? FontWeight.w800 : FontWeight.w600,
                    color: isToday ? AppTheme.primaryAqua : AppTheme.onSurfaceVariant,
                  ),
                ),
              ),
              const SizedBox(height: 5),
              Container(
                width: 5,
                height: 5,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: isDone
                      ? AppTheme.tertiaryMint
                      : Colors.white.withValues(alpha: 0.12),
                  boxShadow: isDone
                      ? [
                          BoxShadow(
                            color: AppTheme.tertiaryMint.withValues(alpha: 0.6),
                            blurRadius: 6,
                          ),
                        ]
                      : null,
                ),
              ),
            ],
          );
        }),
      ),
    );
  }
}

class _DailyProgressPill extends StatelessWidget {
  final int completed;

  const _DailyProgressPill({required this.completed});

  @override
  Widget build(BuildContext context) {
    final progress = (completed / 3).clamp(0.0, 1.0);
    final isLight = AppTheme.isLightMode;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      decoration: BoxDecoration(
        color: isLight
            ? Colors.white.withValues(alpha: 0.92)
            : const Color(0xFF0E0E14).withValues(alpha: 0.92),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.cardBorder),
        boxShadow: isLight
            ? [
                BoxShadow(
                  color: AppTheme.cardShadow,
                  blurRadius: 12,
                  offset: const Offset(0, 4),
                ),
              ]
            : null,
      ),
      child: Row(
        children: [
          Expanded(
            child: Text(
              '$completed/3 objetivos para mantener racha',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppTheme.onSurface,
              ),
            ),
          ),
          const SizedBox(width: 12),
          SizedBox(
            width: 56,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(999),
              child: LinearProgressIndicator(
                value: progress,
                minHeight: 5,
                backgroundColor: isLight
                    ? Colors.black.withValues(alpha: 0.08)
                    : Colors.white.withValues(alpha: 0.1),
                valueColor: AlwaysStoppedAnimation<Color>(
                  completed == 3 ? AppTheme.tertiaryMint : AppTheme.primaryAqua,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _FloatingBottomDock extends StatelessWidget {
  final int activeIndex;
  final ValueChanged<int> onSelect;

  const _FloatingBottomDock({
    required this.activeIndex,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    final isLight = AppTheme.isLightMode;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: isLight
            ? Colors.white.withValues(alpha: 0.95)
            : const Color(0xFF0E0E14).withValues(alpha: 0.95),
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: AppTheme.cardBorder),
        boxShadow: [
          BoxShadow(
            color: isLight
                ? AppTheme.cardShadow
                : Colors.black.withValues(alpha: 0.5),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _DockItem(
            icon: Icons.today_rounded,
            label: 'Hoy',
            isSelected: activeIndex == 0,
            onTap: () => onSelect(0),
          ),
          _DockItem(
            icon: Icons.bar_chart_rounded,
            label: 'Historial',
            isSelected: activeIndex == 1,
            onTap: () => onSelect(1),
          ),
          _DockItem(
            icon: Icons.tune_rounded,
            label: 'Ajustes',
            isSelected: activeIndex == 2,
            onTap: () => onSelect(2),
          ),
        ],
      ),
    );
  }
}

class _DockItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _DockItem({
    required this.icon,
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected
              ? AppTheme.primaryAqua.withValues(alpha: 0.14)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 19,
              color: isSelected ? AppTheme.primaryAqua : AppTheme.onSurfaceVariant,
            ),
            if (isSelected) ...[
              const SizedBox(width: 6),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: AppTheme.primaryAqua,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

