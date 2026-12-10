import 'package:flutter/material.dart';
import 'package:tomatelo/theme/app_theme.dart';
import 'package:tomatelo/widgets/button_particle_burst.dart';
import 'package:tomatelo/widgets/glass_card.dart';

class HealthyFoodItem {
  final String id;
  final String emoji;
  final String label;

  const HealthyFoodItem({
    required this.id,
    required this.emoji,
    required this.label,
  });
}

const List<HealthyFoodItem> kHealthyFoodItems = [
  HealthyFoodItem(id: 'fruta', emoji: '🍎', label: 'Fruta'),
  HealthyFoodItem(id: 'frutos_secos', emoji: '🥜', label: 'Frutos secos'),
  HealthyFoodItem(id: 'pescado', emoji: '🐟', label: 'Pescado'),
  HealthyFoodItem(id: 'carne', emoji: '🥩', label: 'Carne'),
  HealthyFoodItem(id: 'verduras', emoji: '🥗', label: 'Verduras'),
  HealthyFoodItem(id: 'huevos', emoji: '🥚', label: 'Huevos'),
];

class HealthyFoodCard extends StatelessWidget {
  final Set<String> selectedIds;
  final ValueChanged<String> onToggle;

  const HealthyFoodCard({
    super.key,
    required this.selectedIds,
    required this.onToggle,
  });

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      accentColor: AppTheme.tertiaryMint,
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppTheme.tertiaryMint.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.eco_rounded,
                  color: AppTheme.tertiaryMint,
                  size: 18,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Comida Sana',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w700,
                            color: AppTheme.onSurface,
                          ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Sin calorías, solo hábitos reales',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: AppTheme.onSurfaceVariant,
                            fontSize: 12,
                          ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            runSpacing: 10,
            children: kHealthyFoodItems.map((item) {
              final isSelected = selectedIds.contains(item.id);
              return _FoodChip(
                item: item,
                isSelected: isSelected,
                onTap: () => onToggle(item.id),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}

class _FoodChip extends StatelessWidget {
  final HealthyFoodItem item;
  final bool isSelected;
  final VoidCallback onTap;

  const _FoodChip({
    required this.item,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: isSelected
          ? AppTheme.tertiaryMint.withValues(alpha: 0.16)
          : Colors.white.withValues(alpha: 0.04),
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        onTap: () {
          if (!isSelected) {
            ParticleBurstHelper.trigger(context, ParticleEffectType.pixelCrumbs);
          }
          onTap();
        },
        borderRadius: BorderRadius.circular(20),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: isSelected
                  ? AppTheme.tertiaryMint.withValues(alpha: 0.7)
                  : Colors.white.withValues(alpha: 0.08),
              width: 1,
            ),
            boxShadow: isSelected
                ? [
                    BoxShadow(
                      color: AppTheme.tertiaryMint.withValues(alpha: 0.18),
                      blurRadius: 12,
                      spreadRadius: -2,
                    ),
                  ]
                : null,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(item.emoji, style: const TextStyle(fontSize: 15)),
              const SizedBox(width: 6),
              Text(
                item.label,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  color: isSelected ? AppTheme.tertiaryMintBright : AppTheme.onSurface,
                ),
              ),
              if (isSelected) ...[
                const SizedBox(width: 5),
                const Icon(
                  Icons.check_rounded,
                  size: 15,
                  color: AppTheme.tertiaryMintBright,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

