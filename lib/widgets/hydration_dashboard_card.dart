import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/app_theme.dart';
import 'package:tomatelo/widgets/button_particle_burst.dart';
import 'package:tomatelo/widgets/glass_card.dart';

class HydrationDashboardCard extends StatelessWidget {
  final int currentMl;
  final int goalMl;
  final VoidCallback onAdd250;
  final VoidCallback onAdd500;
  final VoidCallback? onUndo;

  const HydrationDashboardCard({
    super.key,
    required this.currentMl,
    required this.goalMl,
    required this.onAdd250,
    required this.onAdd500,
    this.onUndo,
  });

  @override
  Widget build(BuildContext context) {
    final safeGoal = goalMl > 0 ? goalMl : 2500;
    final progress = (currentMl / safeGoal).clamp(0.0, 1.0);
    final percent = (progress * 100).round();
    final currentLiters = (currentMl / 1000).toStringAsFixed(1);
    final goalLiters = (safeGoal / 1000).toStringAsFixed(1);
    final isGoalMet = currentMl >= safeGoal;

    return GlassCard(
      accentColor: AppTheme.primaryAqua,
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppTheme.primaryAqua.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.water_drop_rounded,
                  color: AppTheme.primaryAqua,
                  size: 18,
                ),
              ),
              const SizedBox(width: 10),
              Text(
                'Agua',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w700,
                      color: AppTheme.onSurface,
                    ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: (isGoalMet ? AppTheme.tertiaryMint : AppTheme.primaryAqua)
                      .withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '$percent%',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: isGoalMet ? AppTheme.tertiaryMint : AppTheme.primaryAqua,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            children: [
              SizedBox(
                width: 86,
                height: 86,
                child: CustomPaint(
                  painter: _CircularWaterPainter(
                    progress: progress,
                    accentColor: AppTheme.primaryAqua,
                    trackColor: Colors.white.withValues(alpha: 0.08),
                  ),
                  child: Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          currentLiters,
                          style: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w800,
                            color: AppTheme.darkOnSurface,
                            height: 1.0,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '/ $goalLiters L',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: AppTheme.darkOnSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 18),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: _WaterQuickButton(
                            label: '+250 ml',
                            onTap: onAdd250,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _WaterQuickButton(
                            label: '+500 ml',
                            isPrimary: true,
                            onTap: onAdd500,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Align(
                      alignment: Alignment.centerRight,
                      child: InkWell(
                        onTap: currentMl > 0 ? onUndo : null,
                        borderRadius: BorderRadius.circular(14),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 6,
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.undo_rounded,
                                size: 15,
                                color: currentMl > 0
                                    ? AppTheme.onSurfaceVariant
                                    : AppTheme.onSurfaceVariant.withValues(alpha: 0.3),
                              ),
                              const SizedBox(width: 4),
                              Text(
                                'Deshacer',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: currentMl > 0
                                      ? AppTheme.onSurfaceVariant
                                      : AppTheme.onSurfaceVariant.withValues(alpha: 0.3),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _WaterQuickButton extends StatelessWidget {
  final String label;
  final bool isPrimary;
  final VoidCallback onTap;

  const _WaterQuickButton({
    required this.label,
    required this.onTap,
    this.isPrimary = false,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: isPrimary
          ? AppTheme.primaryAqua.withValues(alpha: 0.2)
          : Colors.white.withValues(alpha: 0.06),
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: () {
          ParticleBurstHelper.trigger(context, ParticleEffectType.waterSplash);
          onTap();
        },
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: isPrimary
                  ? AppTheme.primaryAqua.withValues(alpha: 0.5)
                  : Colors.white.withValues(alpha: 0.08),
            ),
          ),
          alignment: Alignment.center,
          child: Text(
            label,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: isPrimary ? AppTheme.primaryAqua : AppTheme.onSurface,
            ),
          ),
        ),
      ),
    );
  }
}

class _CircularWaterPainter extends CustomPainter {
  final double progress;
  final Color accentColor;
  final Color trackColor;

  _CircularWaterPainter({
    required this.progress,
    required this.accentColor,
    required this.trackColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width / 2) - 6;

    final trackPaint = Paint()
      ..color = trackColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = 7
      ..strokeCap = StrokeCap.round;

    canvas.drawCircle(center, radius, trackPaint);

    if (progress <= 0) return;

    final sweepAngle = 2 * math.pi * progress;
    final progressPaint = Paint()
      ..color = accentColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = 7
      ..strokeCap = StrokeCap.round;

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      sweepAngle,
      false,
      progressPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _CircularWaterPainter oldDelegate) {
    return oldDelegate.progress != progress || oldDelegate.accentColor != accentColor;
  }
}

