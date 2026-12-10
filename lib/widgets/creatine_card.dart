import 'package:flutter/material.dart';
import 'package:tomatelo/theme/app_theme.dart';
import 'package:tomatelo/widgets/button_particle_burst.dart';
import 'package:tomatelo/widgets/glass_card.dart';

class CreatineCard extends StatelessWidget {
  final bool isTaken;
  final VoidCallback onToggle;

  const CreatineCard({
    super.key,
    required this.isTaken,
    required this.onToggle,
  });

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      accentColor: AppTheme.creatineViolet,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: AppTheme.creatineViolet.withValues(alpha: 0.16),
              borderRadius: BorderRadius.circular(14),
            ),
            child: const Icon(
              Icons.bolt_rounded,
              color: AppTheme.creatineViolet,
              size: 22,
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Creatina diaria',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                        color: AppTheme.onSurface,
                      ),
                ),
                const SizedBox(height: 2),
                Text(
                  '5g • Mantenimiento',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppTheme.onSurfaceVariant,
                        fontSize: 12,
                      ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Material(
            color: isTaken
                ? AppTheme.creatineViolet
                : Colors.white.withValues(alpha: 0.05),
            borderRadius: BorderRadius.circular(24),
            child: Builder(
              builder: (btnContext) => InkWell(
                onTap: () {
                  if (!isTaken) {
                    ParticleBurstHelper.trigger(
                      btnContext,
                      ParticleEffectType.whitePowder,
                    );
                  }
                  onToggle();
                },
                borderRadius: BorderRadius.circular(24),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(
                    color: isTaken
                        ? AppTheme.creatineViolet
                        : Colors.white.withValues(alpha: 0.16),
                  ),
                  boxShadow: isTaken
                      ? [
                          BoxShadow(
                            color: AppTheme.creatineViolet.withValues(alpha: 0.45),
                            blurRadius: 16,
                            spreadRadius: -2,
                          ),
                        ]
                      : null,
                ),
                child: Text(
                  isTaken ? 'Tomada ✓' : 'Pendiente',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: isTaken ? Colors.white : AppTheme.onSurfaceVariant,
                  ),
                ),
              ),
            ),
            ),
          ),
        ],
      ),
    );
  }
}

