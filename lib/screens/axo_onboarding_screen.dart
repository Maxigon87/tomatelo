import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class AxoOnboardingScreen extends StatefulWidget {
  final AxoStore store;

  const AxoOnboardingScreen({super.key, required this.store});

  @override
  State<AxoOnboardingScreen> createState() => _AxoOnboardingScreenState();
}

class _AxoOnboardingScreenState extends State<AxoOnboardingScreen> {
  int _step = 0; // 0: peso, 1: altura, 2: sueño, 3: frecuencia
  late final TextEditingController _weightCtrl;
  late final TextEditingController _heightCtrl;
  late String _wakeTime;
  late String _sleepTime;
  late String _frequency;

  static const _frequencies = [
    'Cada 1 h',
    'Cada 2 h',
    'Cada 3 h',
    'Si falta agua',
  ];

  @override
  void initState() {
    super.initState();
    _weightCtrl = TextEditingController(text: widget.store.weightKg.toString());
    _heightCtrl = TextEditingController(text: widget.store.heightCm.toString());
    _wakeTime = widget.store.wakeTime;
    _sleepTime = widget.store.sleepTime;
    _frequency = widget.store.reminderFrequency;
  }

  @override
  void dispose() {
    _weightCtrl.dispose();
    _heightCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickTime({required bool isWake}) async {
    final parts = (isWake ? _wakeTime : _sleepTime).split(':');
    final initial = TimeOfDay(
      hour: int.tryParse(parts[0]) ?? 7,
      minute: int.tryParse(parts[1]) ?? 30,
    );
    final picked = await showTimePicker(
      context: context,
      initialTime: initial,
      builder: (context, child) {
        return MediaQuery(
          data: MediaQuery.of(context).copyWith(alwaysUse24HourFormat: true),
          child: Theme(
            data: ThemeData.dark().copyWith(
              colorScheme: const ColorScheme.dark(
                primary: AxoColors.primaryContainer,
                onPrimary: AxoColors.onPrimaryContainer,
                surface: AxoColors.surfaceContainer,
                onSurface: AxoColors.onSurface,
              ),
            ),
            child: child!,
          ),
        );
      },
    );
    if (picked != null) {
      final formatted =
          '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}';
      setState(() {
        if (isWake) {
          _wakeTime = formatted;
        } else {
          _sleepTime = formatted;
        }
      });
    }
  }

  Future<void> _handleNext() async {
    if (_step < 3) {
      setState(() => _step++);
      return;
    }
    final weight = int.tryParse(_weightCtrl.text) ?? 68;
    final height = int.tryParse(_heightCtrl.text) ?? 172;
    await widget.store.completeOnboarding(
      weight: weight,
      height: height,
      wake: _wakeTime,
      sleep: _sleepTime,
      frequency: _frequency,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AxoColors.background,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 390),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Center(
                    child: AxoPixelSprite(
                      mood: AxoMood.radiant,
                      petType: widget.store.petType,
                      primaryHex: widget.store.petPrimaryColor,
                      secondaryHex: widget.store.petSecondaryColor,
                      size: 68,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'PASO ${_step + 1} DE 4',
                    textAlign: TextAlign.center,
                    style: AxoColors.pixel(
                      size: 11,
                      color: AxoColors.primary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: List.generate(4, (i) {
                      return Expanded(
                        child: Container(
                          height: 8,
                          margin: EdgeInsets.only(right: i < 3 ? 6 : 0),
                          decoration: BoxDecoration(
                            color: i <= _step
                                ? AxoColors.primaryContainer
                                : AxoColors.surfaceContainerHigh,
                            border: Border.all(
                              color: AxoColors.surfaceDim,
                              width: 1.5,
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                  const SizedBox(height: 20),

                  McPanel(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        if (_step == 0) ...[
                          Text(
                            '¿Cuánto pesas?',
                            style: AxoColors.pixel(size: 16),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Lo usamos para calcular tu meta diaria de agua.',
                            style: AxoColors.jakarta(
                              size: 12,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Peso (kg)',
                            style: AxoColors.jakarta(
                              size: 12,
                              weight: FontWeight.w600,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 6),
                          _OnboardingNumField(controller: _weightCtrl),
                        ] else if (_step == 1) ...[
                          Text(
                            '¿Cuál es tu altura?',
                            style: AxoColors.pixel(size: 16),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Ajustamos el cálculo a tu estatura en centímetros.',
                            style: AxoColors.jakarta(
                              size: 12,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Altura (cm)',
                            style: AxoColors.jakarta(
                              size: 12,
                              weight: FontWeight.w600,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 6),
                          _OnboardingNumField(controller: _heightCtrl),
                        ] else if (_step == 2) ...[
                          Text(
                            'Horarios de sueño',
                            style: AxoColors.pixel(size: 16),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'No te enviaremos avisos mientras duermes.',
                            style: AxoColors.jakarta(
                              size: 12,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(
                                child: McButton(
                                  baseColor: AxoColors.surfaceContainerLowest,
                                  onTap: () => _pickTime(isWake: true),
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 12,
                                  ),
                                  child: Column(
                                    children: [
                                      Text(
                                        'Despertar',
                                        style: AxoColors.jakarta(
                                          size: 11,
                                          color: AxoColors.onSurfaceVariant,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        _wakeTime,
                                        style: AxoColors.mono(size: 16),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: McButton(
                                  baseColor: AxoColors.surfaceContainerLowest,
                                  onTap: () => _pickTime(isWake: false),
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 12,
                                  ),
                                  child: Column(
                                    children: [
                                      Text(
                                        'Dormir',
                                        style: AxoColors.jakarta(
                                          size: 11,
                                          color: AxoColors.onSurfaceVariant,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        _sleepTime,
                                        style: AxoColors.mono(size: 16),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ] else ...[
                          Text(
                            '¿Cada cuánto te avisamos?',
                            style: AxoColors.pixel(size: 16),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Elige la frecuencia de tus recordatorios.',
                            style: AxoColors.jakarta(
                              size: 12,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 16),
                          GridView.count(
                            crossAxisCount: 2,
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            mainAxisSpacing: 10,
                            crossAxisSpacing: 10,
                            childAspectRatio: 2.8,
                            children: _frequencies.map((freq) {
                              final selected = _frequency == freq;
                              return McButton(
                                selected: selected,
                                onTap: () => setState(() => _frequency = freq),
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                ),
                                child: Center(
                                  child: Text(
                                    freq,
                                    textAlign: TextAlign.center,
                                    style: AxoColors.pixel(
                                      size: 10,
                                      color: selected
                                          ? AxoColors.onPrimaryContainer
                                          : AxoColors.onSurfaceVariant,
                                    ),
                                  ),
                                ),
                              );
                            }).toList(),
                          ),
                        ],
                        const SizedBox(height: 22),
                        Row(
                          children: [
                            if (_step > 0) ...[
                              McButton(
                                onTap: () => setState(() => _step--),
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 16,
                                  vertical: 12,
                                ),
                                child: Text(
                                  'Atrás',
                                  style: AxoColors.pixel(
                                    size: 11,
                                    color: AxoColors.onSurface,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 10),
                            ],
                            Expanded(
                              child: McButton(
                                selected: true,
                                onTap: _handleNext,
                                padding: const EdgeInsets.symmetric(
                                  vertical: 12,
                                ),
                                child: Text(
                                  _step < 3 ? 'SIGUIENTE' : '¡EMPEZAR!',
                                  textAlign: TextAlign.center,
                                  style: AxoColors.pixel(
                                    size: 11,
                                    color: AxoColors.onPrimaryContainer,
                                  ),
                                ),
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
        ),
      ),
    );
  }
}

class _OnboardingNumField extends StatelessWidget {
  final TextEditingController controller;

  const _OnboardingNumField({required this.controller});

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      textAlign: TextAlign.center,
      keyboardType: TextInputType.number,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
      style: AxoColors.mono(size: 26, weight: FontWeight.w700),
      decoration: const InputDecoration(
        isDense: true,
        filled: true,
        fillColor: AxoColors.surfaceContainerLowest,
        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 14),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.zero,
          borderSide: BorderSide(color: AxoColors.outlineVariant, width: 2),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.zero,
          borderSide: BorderSide(color: AxoColors.primary, width: 2),
        ),
      ),
    );
  }
}

