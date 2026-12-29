import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class AxoPetsScreen extends StatefulWidget {
  final AxoStore store;
  final VoidCallback onBack;

  const AxoPetsScreen({
    super.key,
    required this.store,
    required this.onBack,
  });

  @override
  State<AxoPetsScreen> createState() => _AxoPetsScreenState();
}

class _AxoPetsScreenState extends State<AxoPetsScreen> {
  late String _petType;
  late String _petVariant;
  late TextEditingController _petNameCtrl;
  late String _primaryColor;
  late String _secondaryColor;
  late String _outfit;
  late String _skinColor;
  late String _gender;
  late String _hairColor;
  bool _savedFeedback = false;
  String? _lockedHintLabel;
  String? _lockedHintText;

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

  static const _hairColors = [
    '#3B2F2F',
    '#1C1917',
    '#B45309',
    '#F59E0B',
    '#FB7185',
    '#A855F7',
    '#22D3EE',
  ];

  static const Map<String, List<(String, String, String?)>> _petVariants = {
    'jake': [
      ('classic', 'Jake', null),
      ('cake', 'Cake', 'Racha de 20 días'),
    ],
    'finn': [
      ('classic', 'Finn', null),
      ('baby', 'Finn Bebé', 'Racha de 40 días'),
    ],
    'spiderman': [
      ('classic', 'Clásico', null),
      ('venom', 'Venom', 'Racha de 30 días'),
      ('antivenom', 'Anti-Venom', 'Racha de 45 días'),
      ('miles', 'Miles Morales', 'Racha de 60 días'),
    ],
  };

  @override
  void initState() {
    super.initState();
    final s = widget.store;
    _petType = s.petType;
    _petVariant = s.petVariant;
    _petNameCtrl = TextEditingController(text: s.petName);
    _primaryColor = s.petPrimaryColor;
    _secondaryColor = s.petSecondaryColor;
    _outfit = s.humanOutfit;
    _skinColor = s.humanSkinColor;
    _gender = s.humanGender;
    _hairColor = s.humanHairColor;
  }

  @override
  void dispose() {
    _petNameCtrl.dispose();
    super.dispose();
  }

  String _effectivePreviewName() {
    final custom = _petNameCtrl.text.trim();
    if (custom.isNotEmpty) return custom;
    return widget.store.defaultPetNameForType(_petType);
  }

  bool get _hasChanges {
    final s = widget.store;
    return _petType != s.petType ||
        _petVariant != s.petVariant ||
        _petNameCtrl.text.trim() != s.petName.trim() ||
        _primaryColor != s.petPrimaryColor ||
        _secondaryColor != s.petSecondaryColor ||
        _outfit != s.humanOutfit ||
        _skinColor != s.humanSkinColor ||
        _gender != s.humanGender ||
        _hairColor != s.humanHairColor;
  }

  Future<void> _handleBack() async {
    if (!_hasChanges) {
      widget.onBack();
      return;
    }
    final discard = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AxoColors.surfaceContainer,
        title: Text('¿Salir sin guardar?', style: AxoColors.pixel(size: 14)),
        content: Text(
          'Tienes cambios sin guardar en tu Mascota. Si sales ahora se perderán.',
          style: AxoColors.jakarta(size: 13, color: AxoColors.onSurfaceVariant),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text('Seguir editando', style: AxoColors.jakarta(size: 13, color: AxoColors.primary)),
          ),
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text('Descartar', style: AxoColors.jakarta(size: 13, color: AxoColors.secondary)),
          ),
        ],
      ),
    );
    if (discard == true) {
      widget.onBack();
    }
  }

  Future<void> _save() async {
    await widget.store.updatePet(
      type: _petType,
      name: _petNameCtrl.text.trim(),
      variant: _petVariant,
      primaryColor: _primaryColor,
      secondaryColor: _secondaryColor,
      outfit: _outfit,
      skinColor: _skinColor,
      gender: _gender,
      hairColor: _hairColor,
    );
    if (!mounted) return;
    setState(() => _savedFeedback = true);
  }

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
                    onTap: _handleBack,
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
                          'Mascotas',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          'Elige y personaliza tu única mascota activa',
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
                                'Mascota activa: ${_effectivePreviewName()}',
                                style: AxoColors.pixel(size: 13),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Solo puedes llevar 1 mascota a la vez',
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
                            petType: _petType,
                            petVariant: _petVariant,
                            primaryHex: _primaryColor,
                            secondaryHex: _secondaryColor,
                            humanOutfit: _outfit,
                            humanSkinHex: _skinColor,
                            humanGender: _gender,
                            humanHairHex: _hairColor,
                            size: 56,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Text(
                      'Nombre de tu mascota',
                      style: AxoColors.jakarta(
                        size: 12,
                        weight: FontWeight.w600,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _petNameCtrl,
                            maxLength: 20,
                            onChanged: (_) => setState(() {
                              _savedFeedback = false;
                            }),
                            style: AxoColors.jakarta(
                              size: 13,
                              weight: FontWeight.w600,
                              color: AxoColors.onSurface,
                            ),
                            decoration: InputDecoration(
                              counterText: '',
                              isDense: true,
                              hintText:
                                  'Ej: ${widget.store.defaultPetNameForType(_petType)}',
                              hintStyle: AxoColors.jakarta(
                                size: 12,
                                color: AxoColors.outline,
                              ),
                              filled: true,
                              fillColor: AxoColors.surfaceContainerLowest,
                              contentPadding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 10,
                              ),
                              enabledBorder: const OutlineInputBorder(
                                borderRadius: BorderRadius.zero,
                                borderSide: BorderSide(
                                  color: AxoColors.outlineVariant,
                                  width: 2,
                                ),
                              ),
                              focusedBorder: const OutlineInputBorder(
                                borderRadius: BorderRadius.zero,
                                borderSide: BorderSide(
                                  color: AxoColors.primary,
                                  width: 2,
                                ),
                              ),
                            ),
                          ),
                        ),
                        if (_petNameCtrl.text.trim().isNotEmpty) ...[
                          const SizedBox(width: 8),
                          McButton(
                            onTap: () => setState(() {
                              _petNameCtrl.clear();
                              _savedFeedback = false;
                            }),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 10,
                            ),
                            child: const Icon(
                              Icons.restart_alt_rounded,
                              size: 16,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                        ],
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
                        final selected = _petType == item.id;
                        final isUnlocked = widget.store.isPetUnlocked(item.id);
                        return GestureDetector(
                          onTap: () {
                            if (!isUnlocked) {
                              setState(() {
                                _lockedHintLabel = item.label;
                                _lockedHintText = item.unlockHint ?? 'Bloqueada';
                              });
                              return;
                            }
                            setState(() {
                              _lockedHintLabel = null;
                              _lockedHintText = null;
                              _petType = item.id;
                              _petVariant = 'classic';
                              _primaryColor = item.defaultHex;
                              _savedFeedback = false;
                            });
                          },
                          child: Stack(
                            children: [
                              Container(
                                width: double.infinity,
                                padding: const EdgeInsets.all(4),
                                decoration: BoxDecoration(
                                  color: !isUnlocked
                                      ? AxoColors.surfaceContainerLowest
                                          .withValues(alpha: 0.7)
                                      : selected
                                          ? AxoColors.primaryContainer
                                              .withValues(alpha: 0.18)
                                          : AxoColors.surfaceContainerLowest,
                                  border: Border.all(
                                    color: !isUnlocked
                                        ? AxoColors.outlineVariant
                                            .withValues(alpha: 0.6)
                                        : selected
                                            ? AxoColors.primary
                                            : AxoColors.outlineVariant,
                                    width: selected && isUnlocked ? 2.5 : 1.5,
                                  ),
                                ),
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    ColorFiltered(
                                      colorFilter: isUnlocked
                                          ? const ColorFilter.mode(
                                              Colors.transparent,
                                              BlendMode.dst,
                                            )
                                          : const ColorFilter.mode(
                                              Color(0xFF0A0E13),
                                              BlendMode.srcATop,
                                            ),
                                      child: Opacity(
                                        opacity: isUnlocked ? 1.0 : 0.45,
                                        child: AxoPixelSprite(
                                          mood: AxoMood.steady,
                                          petType: item.id,
                                          primaryHex: selected
                                              ? _primaryColor
                                              : item.defaultHex,
                                          secondaryHex: _secondaryColor,
                                          humanOutfit: _outfit,
                                          humanSkinHex: _skinColor,
                                          humanGender: _gender,
                                          humanHairHex: _hairColor,
                                          size: 34,
                                          animate: false,
                                        ),
                                      ),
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
                                        color: !isUnlocked
                                            ? AxoColors.onSurfaceVariant
                                                .withValues(alpha: 0.6)
                                            : selected
                                                ? AxoColors.primary
                                                : AxoColors.onSurfaceVariant,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              if (!isUnlocked)
                                Positioned(
                                  top: 3,
                                  right: 3,
                                  child: Container(
                                    padding: const EdgeInsets.all(2),
                                    decoration: BoxDecoration(
                                      color: AxoColors.surfaceContainer,
                                      border: Border.all(
                                        color: AxoColors.outlineVariant,
                                        width: 1,
                                      ),
                                    ),
                                    child: const Icon(
                                      Icons.lock_rounded,
                                      size: 10,
                                      color: AxoColors.tertiary,
                                    ),
                                  ),
                                ),
                            ],
                          ),
                        );
                      },
                    ),
                    if (_lockedHintText != null) ...[
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AxoColors.surfaceContainerLowest,
                          border: Border.all(
                            color: AxoColors.tertiary,
                            width: 1.5,
                          ),
                        ),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.lock_rounded,
                              size: 16,
                              color: AxoColors.tertiary,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                '$_lockedHintLabel: $_lockedHintText',
                                style: AxoColors.jakarta(
                                  size: 11.5,
                                  color: AxoColors.onSurface,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                    if (_petVariants.containsKey(_petType)) ...[
                      const SizedBox(height: 16),
                      Text(
                        'Variante / Skin',
                        style: AxoColors.jakarta(
                          size: 12,
                          weight: FontWeight.w600,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: _petVariants[_petType]!.map((v) {
                          final isSel = _petVariant == v.$1;
                          final isSkinUnlocked =
                              widget.store.isSkinUnlocked(_petType, v.$1);
                          return McButton(
                            selected: isSel && isSkinUnlocked,
                            onTap: () {
                              if (!isSkinUnlocked) {
                                setState(() {
                                  _lockedHintLabel = v.$2;
                                  _lockedHintText = v.$3 ?? 'Bloqueada';
                                });
                                return;
                              }
                              setState(() {
                                _lockedHintLabel = null;
                                _lockedHintText = null;
                                _petVariant = v.$1;
                                _savedFeedback = false;
                              });
                            },
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 8,
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                if (!isSkinUnlocked) ...[
                                  const Icon(
                                    Icons.lock_rounded,
                                    size: 12,
                                    color: AxoColors.tertiary,
                                  ),
                                  const SizedBox(width: 4),
                                ],
                                Text(
                                  v.$2,
                                  style: AxoColors.pixel(
                                    size: 9.5,
                                    color: !isSkinUnlocked
                                        ? AxoColors.onSurfaceVariant
                                            .withValues(alpha: 0.6)
                                        : isSel
                                            ? AxoColors.onPrimaryContainer
                                            : AxoColors.onSurfaceVariant,
                                  ),
                                ),
                              ],
                            ),
                          );
                        }).toList(),
                      ),
                    ],
                    const SizedBox(height: 16),

                    Text(
                      _petType == 'human'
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
                      selectedHex: _primaryColor,
                      onSelect: (hex) => setState(() {
                        _primaryColor = hex;
                        _savedFeedback = false;
                      }),
                    ),
                    const SizedBox(height: 12),

                    Text(
                      _petType == 'human'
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
                      selectedHex: _secondaryColor,
                      onSelect: (hex) => setState(() {
                        _secondaryColor = hex;
                        _savedFeedback = false;
                      }),
                    ),

                    if (_petType == 'human') ...[
                      const SizedBox(height: 12),
                      Text(
                        'Género',
                        style: AxoColors.jakarta(
                          size: 12,
                          weight: FontWeight.w600,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: McButton(
                              selected: _gender == 'male',
                              onTap: () => setState(() {
                                _gender = 'male';
                                _savedFeedback = false;
                              }),
                              padding: const EdgeInsets.symmetric(vertical: 8),
                              child: Text(
                                'Hombre',
                                textAlign: TextAlign.center,
                                style: AxoColors.pixel(
                                  size: 10,
                                  color: _gender == 'male'
                                      ? AxoColors.onPrimaryContainer
                                      : AxoColors.onSurfaceVariant,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: McButton(
                              selected: _gender == 'female',
                              onTap: () => setState(() {
                                _gender = 'female';
                                _savedFeedback = false;
                              }),
                              padding: const EdgeInsets.symmetric(vertical: 8),
                              child: Text(
                                'Mujer',
                                textAlign: TextAlign.center,
                                style: AxoColors.pixel(
                                  size: 10,
                                  color: _gender == 'female'
                                      ? AxoColors.onPrimaryContainer
                                      : AxoColors.onSurfaceVariant,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      if (_gender == 'female') ...[
                        const SizedBox(height: 12),
                        Text(
                          'Color de pelo',
                          style: AxoColors.jakarta(
                            size: 12,
                            weight: FontWeight.w600,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                        const SizedBox(height: 8),
                        _ColorSwatchRow(
                          colors: _hairColors,
                          selectedHex: _hairColor,
                          onSelect: (hex) => setState(() {
                            _hairColor = hex;
                            _savedFeedback = false;
                          }),
                        ),
                      ],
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
                          final isSel = _outfit == entry.$1;
                          return Expanded(
                            child: Padding(
                              padding: const EdgeInsets.only(right: 6),
                              child: McButton(
                                selected: isSel,
                                onTap: () => setState(() {
                                  _outfit = entry.$1;
                                  _savedFeedback = false;
                                }),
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
                        selectedHex: _skinColor,
                        onSelect: (hex) => setState(() {
                          _skinColor = hex;
                          _savedFeedback = false;
                        }),
                      ),
                    ],
                  ],
                ),
              ),
              if (_savedFeedback && !_hasChanges) ...[
                const SizedBox(height: 12),
                Text(
                  'Cambios guardados en la nube.',
                  textAlign: TextAlign.center,
                  style: AxoColors.jakarta(size: 12, color: AxoColors.success),
                ),
              ],
              if (_hasChanges) ...[
                const SizedBox(height: 16),
                McButton(
                  selected: true,
                  onTap: _save,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  child: Text(
                    'GUARDAR CAMBIOS',
                    textAlign: TextAlign.center,
                    style: AxoColors.pixel(
                      size: 11,
                      color: AxoColors.onPrimaryContainer,
                    ),
                  ),
                ),
              ],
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
