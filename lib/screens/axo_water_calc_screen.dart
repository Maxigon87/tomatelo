import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';

class AxoWaterCalcScreen extends StatefulWidget {
  final AxoStore store;
  final VoidCallback onBack;

  const AxoWaterCalcScreen({
    super.key,
    required this.store,
    required this.onBack,
  });

  @override
  State<AxoWaterCalcScreen> createState() => _AxoWaterCalcScreenState();
}

class _AxoWaterCalcScreenState extends State<AxoWaterCalcScreen> {
  late final TextEditingController _weightCtrl;
  late final TextEditingController _heightCtrl;
  late final TextEditingController _manualGoalCtrl;
  late final TextEditingController _vasoCtrl;
  late final TextEditingController _botellaCtrl;
  late final TextEditingController _termoCtrl;

  @override
  void initState() {
    super.initState();
    final s = widget.store;
    _weightCtrl = TextEditingController(text: s.weightKg.toString());
    _heightCtrl = TextEditingController(text: s.heightCm.toString());
    _manualGoalCtrl = TextEditingController(
      text: s.customGoalMl != null ? (s.customGoalMl! / 1000).toStringAsFixed(1) : '',
    );
    _vasoCtrl = TextEditingController(text: s.presetVaso.toString());
    _botellaCtrl = TextEditingController(text: s.presetBotella.toString());
    _termoCtrl = TextEditingController(text: s.presetTermo.toString());
  }

  @override
  void dispose() {
    _weightCtrl.dispose();
    _heightCtrl.dispose();
    _manualGoalCtrl.dispose();
    _vasoCtrl.dispose();
    _botellaCtrl.dispose();
    _termoCtrl.dispose();
    super.dispose();
  }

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
    final recommendedMl = store.recommendedBaseGoalMl;
    final activeGoalMl = store.baseGoalMl;
    final hasManualGoal = store.customGoalMl != null;
    final activeGoalLiters = (activeGoalMl / 1000).toStringAsFixed(1);
    final recLiters = (recommendedMl / 1000).toStringAsFixed(1);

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
                    onTap: widget.onBack,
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
                          'Calcular agua',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          'Meta diaria realista y botones rápidos',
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

              // Resultado calculado / activo
              McPanel(
                highlightBorder: AxoColors.primary.withValues(alpha: 0.45),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            hasManualGoal
                                ? 'Meta diaria manual activa'
                                : 'Meta diaria recomendada',
                            style: AxoColors.jakarta(
                              size: 12,
                              weight: FontWeight.w500,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '$activeGoalLiters L',
                            style: AxoColors.pixel(
                              size: 22,
                              color: AxoColors.primary,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            hasManualGoal
                                ? '${_formatThousands(activeGoalMl)} ml · Sugerida: $recLiters L'
                                : '${_formatThousands(activeGoalMl)} ml · 80% asegura tu racha',
                            style: AxoColors.jakarta(
                              size: 11,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 5,
                      ),
                      decoration: BoxDecoration(
                        color:
                            AxoColors.primaryContainer.withValues(alpha: 0.18),
                        border: Border.all(
                          color: AxoColors.primary,
                          width: 1.5,
                        ),
                      ),
                      child: Text(
                        '$activeGoalLiters L',
                        style: AxoColors.pixel(
                          size: 11,
                          color: AxoColors.primary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Calculadora de meta
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Calculadora de meta',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: _NumericInputField(
                            label: 'Peso (kg)',
                            controller: _weightCtrl,
                            onChanged: (val) {
                              final parsed = int.tryParse(val);
                              if (parsed != null && parsed >= 30) {
                                store.updateProfile(weight: parsed);
                              }
                            },
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _NumericInputField(
                            label: 'Altura (cm)',
                            controller: _heightCtrl,
                            onChanged: (val) {
                              final parsed = int.tryParse(val);
                              if (parsed != null && parsed >= 100) {
                                store.updateProfile(height: parsed);
                              }
                            },
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    Text(
                      'Sexo biológico',
                      style: AxoColors.jakarta(
                        size: 13,
                        weight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: McButton(
                            selected: store.userSex == 'female',
                            onTap: () => store.updateProfile(sex: 'female'),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Mujer',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.userSex == 'female'
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: McButton(
                            selected: store.userSex != 'female',
                            onTap: () => store.updateProfile(sex: 'male'),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Hombre',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.userSex != 'female'
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    Text(
                      'Nivel de actividad',
                      style: AxoColors.jakarta(
                        size: 13,
                        weight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: McButton(
                            selected: store.activityBonus == 0,
                            onTap: () => store.updateProfile(activity: 0),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Ligera',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.activityBonus == 0
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: McButton(
                            selected: store.activityBonus == 300,
                            onTap: () => store.updateProfile(activity: 300),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Moderada',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.activityBonus == 300
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: McButton(
                            selected: store.activityBonus == 600,
                            onTap: () => store.updateProfile(activity: 600),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Intensa',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.activityBonus == 600
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    Text(
                      'Clima habitual',
                      style: AxoColors.jakarta(
                        size: 13,
                        weight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: McButton(
                            selected: store.climateMode != 'heat',
                            onTap: () => store.updateProfile(climate: 'normal'),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Normal',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.climateMode != 'heat'
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: McButton(
                            selected: store.climateMode == 'heat',
                            onTap: () => store.updateProfile(climate: 'heat'),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Verano / Calor',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: store.climateMode == 'heat'
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Ajuste manual opcional (múltiplos de 0.1 L / 100 ml)
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Meta manual (opcional)',
                          style: AxoColors.pixel(size: 13),
                        ),
                        if (hasManualGoal)
                          GestureDetector(
                            onTap: () {
                              _manualGoalCtrl.clear();
                              store.updateProfile(clearManualGoal: true);
                            },
                            child: Text(
                              'Usar sugerida ($recLiters L)',
                              style: AxoColors.jakarta(
                                size: 11,
                                weight: FontWeight.w700,
                                color: AxoColors.primary,
                              ),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Ajusta en pasos de 0.1 L (100 ml) si prefieres tu propia meta.',
                      style: AxoColors.jakarta(
                        size: 12,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        McButton(
                          onTap: () {
                            final next = (activeGoalMl - 100).clamp(1000, 6000);
                            _manualGoalCtrl.text =
                                (next / 1000).toStringAsFixed(1);
                            store.updateProfile(manualGoalMl: next);
                          },
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 10,
                          ),
                          child: Text(
                            '-0.1 L',
                            style: AxoColors.pixel(
                              size: 10,
                              color: AxoColors.secondary,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 10),
                            decoration: BoxDecoration(
                              color: AxoColors.surfaceContainerLowest,
                              border: Border.all(
                                color: hasManualGoal
                                    ? AxoColors.primary
                                    : AxoColors.outlineVariant,
                                width: 2,
                              ),
                            ),
                            alignment: Alignment.center,
                            child: Text(
                              '$activeGoalLiters L (${_formatThousands(activeGoalMl)} ml)',
                              style: AxoColors.mono(
                                size: 13,
                                weight: FontWeight.w700,
                                color: AxoColors.onSurface,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        McButton(
                          onTap: () {
                            final next = (activeGoalMl + 100).clamp(1000, 6000);
                            _manualGoalCtrl.text =
                                (next / 1000).toStringAsFixed(1);
                            store.updateProfile(manualGoalMl: next);
                          },
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 10,
                          ),
                          child: Text(
                            '+0.1 L',
                            style: AxoColors.pixel(
                              size: 10,
                              color: AxoColors.primary,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Botones rápidos (ml)
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Botones rápidos (ml)',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Personaliza el volumen de tus 3 accesos directos',
                      style: AxoColors.jakarta(
                        size: 12,
                        weight: FontWeight.w500,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: _NumericInputField(
                            label: 'Vaso',
                            smallLabel: true,
                            controller: _vasoCtrl,
                            onChanged: (val) {
                              final parsed = int.tryParse(val);
                              if (parsed != null && parsed >= 50) {
                                store.updatePresets(vaso: parsed);
                              }
                            },
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: _NumericInputField(
                            label: 'Botella',
                            smallLabel: true,
                            controller: _botellaCtrl,
                            onChanged: (val) {
                              final parsed = int.tryParse(val);
                              if (parsed != null && parsed >= 50) {
                                store.updatePresets(botella: parsed);
                              }
                            },
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: _NumericInputField(
                            label: 'Termo',
                            smallLabel: true,
                            controller: _termoCtrl,
                            onChanged: (val) {
                              final parsed = int.tryParse(val);
                              if (parsed != null && parsed >= 50) {
                                store.updatePresets(termo: parsed);
                              }
                            },
                          ),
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

class _NumericInputField extends StatelessWidget {
  final String label;
  final bool smallLabel;
  final TextEditingController controller;
  final ValueChanged<String> onChanged;

  const _NumericInputField({
    required this.label,
    required this.controller,
    required this.onChanged,
    this.smallLabel = false,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AxoColors.jakarta(
            size: smallLabel ? 12 : 13,
            weight: smallLabel ? FontWeight.w500 : FontWeight.w600,
            color:
                smallLabel ? AxoColors.onSurfaceVariant : AxoColors.onSurface,
          ),
        ),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          keyboardType: TextInputType.number,
          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
          onChanged: onChanged,
          style: AxoColors.mono(
            size: smallLabel ? 13 : 16,
            weight: smallLabel ? FontWeight.w500 : FontWeight.w600,
          ),
          decoration: InputDecoration(
            isDense: true,
            filled: true,
            fillColor: AxoColors.surfaceContainerLowest,
            contentPadding: EdgeInsets.symmetric(
              horizontal: 12,
              vertical: smallLabel ? 10 : 12,
            ),
            enabledBorder: const OutlineInputBorder(
              borderRadius: BorderRadius.zero,
              borderSide: BorderSide(color: AxoColors.outlineVariant, width: 2),
            ),
            focusedBorder: const OutlineInputBorder(
              borderRadius: BorderRadius.zero,
              borderSide: BorderSide(color: AxoColors.primary, width: 2),
            ),
          ),
        ),
      ],
    );
  }
}
