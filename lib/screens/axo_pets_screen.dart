import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class AxoPetsScreen extends StatelessWidget {
  final AxoStore store;
  final VoidCallback onBack;

  const AxoPetsScreen({
    super.key,
    required this.store,
    required this.onBack,
  });

  static const _skinTones = [
    '#FFDDB5',
    '#F5C29B',
    '#D2996C',
    '#8D5524',
    '#523218',
  ];

  static const _humanOutfits = [
    ('hoodie', 'Buzo'),
    ('tee', 'Remera'),
    ('armor', 'Armadura'),
  ];

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  McButton(
                    onTap: onBack,
                    padding: const EdgeInsets.all(10),
                    child: const Icon(
                      Icons.arrow_back_rounded,
                      color: AxoColors.onSurface,
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Pets',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          'Elige y personaliza tu único pet activo',
                          style: AxoColors.jakarta(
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
              const SizedBox(height: 22),

              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Pet activo: ${store.petDisplayName}',
                                style: AxoColors.pixel(size: 13),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Solo puedes llevar 1 pet a la vez',
                                style: AxoColors.jakarta(
                                  size: 12,
                                  color: AxoColors.onSurfaceVariant,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.all(6),
                          decoration: BoxDecoration(
                            color: AxoColors.surfaceContainerLowest,
                            border: Border.all(
                              color: AxoColors.primary,
                              width: 2,
                            ),
                          ),
                          child: AxoPixelSprite(
                            mood: AxoMood.radiant,
                            petType: store.petType,
                            primaryHex: store.petPrimaryColor,
                            secondaryHex: store.petSecondaryColor,
                            humanOutfit: store.humanOutfit,
                            humanSkinHex: store.humanSkinColor,
                            size: 56,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: kAxoPetCatalog.length,
                      gridDelegate:
                          const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 4,
                        mainAxisSpacing: 8,
                        crossAxisSpacing: 8,
                        childAspectRatio: 0.92,
                      ),
                      itemBuilder: (context, idx) {
                        final item = kAxoPetCatalog[idx];
                        final selected = store.petType == item.id;
                        return GestureDetector(
                          onTap: () => store.updatePet(
                            type: item.id,
                            primaryColor: item.defaultHex,
                          ),
                          child: Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: selected
                                  ? AxoColors.primaryContainer
                                      .withValues(alpha: 0.18)
                                  : AxoColors.surfaceContainerLowest,
                              border: Border.all(
                                color: selected
                                    ? AxoColors.primary
                                    : AxoColors.outlineVariant,
                                width: selected ? 2.5 : 1.5,
                              ),
                            ),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                AxoPixelSprite(
                                  mood: AxoMood.steady,
                                  petType: item.id,
                                  primaryHex: selected
                                      ? store.petPrimaryColor
                                      : item.defaultHex,
                                  secondaryHex: store.petSecondaryColor,
                                  humanOutfit: store.humanOutfit,
                                  humanSkinHex: store.humanSkinColor,
                                  size: 34,
                                  animate: false,
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  item.label,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  textAlign: TextAlign.center,
                                  style: AxoColors.jakarta(
                                    size: 10,
                                    weight: FontWeight.w600,
                                    color: selected
                                        ? AxoColors.primary
                                        : AxoColors.onSurfaceVariant,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: 16),

                    Text(
                      store.petType == 'human'
                          ? 'Color de ropa superior'
                          : 'Color principal',
                      style: AxoColors.jakarta(
                        size: 12,
                        weight: FontWeight.w600,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 8),
                    _ColorSwatchRow(
                      colors: AxoColors.petColorHexPalette,
                      selectedHex: store.petPrimaryColor,
                      onSelect: (hex) => store.updatePet(primaryColor: hex),
                    ),
                    const SizedBox(height: 12),

                    Text(
                      store.petType == 'human'
                          ? 'Color de pantalón / detalles'
                          : 'Color de detalles / accesorios',
                      style: AxoColors.jakarta(
                        size: 12,
                        weight: FontWeight.w600,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 8),
                    _ColorSwatchRow(
                      colors: AxoColors.petColorHexPalette,
                      selectedHex: store.petSecondaryColor,
                      onSelect: (hex) => store.updatePet(secondaryColor: hex),
                    ),

                    if (store.petType == 'human') ...[
                      const SizedBox(height: 12),
                      Text(
                        'Estilo de ropa',
                        style: AxoColors.jakarta(
                          size: 12,
                          weight: FontWeight.w600,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: _humanOutfits.map((entry) {
                          final isSel = store.humanOutfit == entry.$1;
                          return Expanded(
                            child: Padding(
                              padding: const EdgeInsets.only(right: 6),
                              child: McButton(
                                selected: isSel,
                                onTap: () => store.updatePet(outfit: entry.$1),
                                padding:
                                    const EdgeInsets.symmetric(vertical: 8),
                                child: Text(
                                  entry.$2,
                                  textAlign: TextAlign.center,
                                  style: AxoColors.pixel(
                                    size: 10,
                                    color: isSel
                                        ? AxoColors.onPrimaryContainer
                                        : AxoColors.onSurfaceVariant,
                                  ),
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Tono de piel',
                        style: AxoColors.jakarta(
                          size: 12,
                          weight: FontWeight.w600,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      ),
                      const SizedBox(height: 8),
                      _ColorSwatchRow(
                        colors: _skinTones,
                        selectedHex: store.humanSkinColor,
                        onSelect: (hex) => store.updatePet(skinColor: hex),
                      ),
                    ],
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

class _ColorSwatchRow extends StatelessWidget {
  final List<String> colors;
  final String selectedHex;
  final ValueChanged<String> onSelect;

  const _ColorSwatchRow({
    required this.colors,
    required this.selectedHex,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: colors.map((hex) {
        final isSel = selectedHex.toUpperCase() == hex.toUpperCase();
        return GestureDetector(
          onTap: () => onSelect(hex),
          child: Container(
            width: 28,
            height: 28,
            decoration: BoxDecoration(
              color: AxoColors.fromHex(hex),
              border: Border.all(
                color: isSel ? Colors.white : AxoColors.surfaceDim,
                width: isSel ? 3 : 2,
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}

