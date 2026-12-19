import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';

class AxoRecordatoriosScreen extends StatelessWidget {
  final AxoStore store;
  final VoidCallback onBack;

  const AxoRecordatoriosScreen({
    super.key,
    required this.store,
    required this.onBack,
  });

  TimeOfDay _parseTime(String hhmm) {
    final parts = hhmm.split(':');
    if (parts.length != 2) return const TimeOfDay(hour: 7, minute: 30);
    return TimeOfDay(
      hour: int.tryParse(parts[0]) ?? 7,
      minute: int.tryParse(parts[1]) ?? 30,
    );
  }

  String _formatTime(TimeOfDay tod) {
    final h = tod.hour.toString().padLeft(2, '0');
    final m = tod.minute.toString().padLeft(2, '0');
    return '$h:$m';
  }

  Future<void> _pickTime(BuildContext context, {required bool isWake}) async {
    final initial = _parseTime(isWake ? store.wakeTime : store.sleepTime);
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
      final formatted = _formatTime(picked);
      if (isWake) {
        await store.updateReminders(wake: formatted);
      } else {
        await store.updateReminders(sleep: formatted);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    const frequencies = ['Cada 1 h', 'Cada 2 h', 'Cada 3 h', 'Si falta agua'];

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header contextual con regreso a Ajustes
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
                          'Recordatorios',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          'Avisos suaves sin molestar de noche',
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

              // Interruptor principal
              McPanel(
                padding: const EdgeInsets.all(16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Activar recordatorios',
                            style: AxoColors.pixel(size: 12),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            'Silencio automático al dormir',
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
                      value: store.remindersEnabled,
                      onChanged: () => store.updateReminders(
                        enabled: !store.remindersEnabled,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Horario activo
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Horario activo',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      'Solo recibirás avisos dentro de este rango',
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
                          child: _TimeSelectorBox(
                            label: 'Despertar',
                            icon: Icons.wb_sunny_outlined,
                            iconColor: AxoColors.primary,
                            timeText: store.wakeTime,
                            onTap: () => _pickTime(context, isWake: true),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _TimeSelectorBox(
                            label: 'Dormir',
                            icon: Icons.bedtime_outlined,
                            iconColor: AxoColors.secondary,
                            timeText: store.sleepTime,
                            onTap: () => _pickTime(context, isWake: false),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Frecuencia
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Frecuencia',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 16),
                    GridView.count(
                      crossAxisCount: 2,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      mainAxisSpacing: 10,
                      crossAxisSpacing: 10,
                      childAspectRatio: 2.9,
                      children: frequencies.map((freq) {
                        final selected = store.reminderFrequency == freq;
                        return McButton(
                          selected: selected,
                          onTap: () => store.updateReminders(frequency: freq),
                          padding: const EdgeInsets.symmetric(horizontal: 6),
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
                ),
              ),
              const SizedBox(height: 22),

              // Próximo recordatorio
              McPanel(
                fillColor: AxoColors.surfaceContainerLow,
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    Expanded(
                      child: Row(
                        children: [
                          Container(
                            width: 10,
                            height: 10,
                            decoration: BoxDecoration(
                              color: store.remindersEnabled
                                  ? AxoColors.primaryContainer
                                  : AxoColors.outline,
                              border: Border.all(
                                color: AxoColors.surfaceDim,
                                width: 1.5,
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Próximo recordatorio',
                                  style: AxoColors.jakarta(
                                    size: 14,
                                    weight: FontWeight.w600,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  store.remindersEnabled
                                      ? 'Frecuencia: ${store.reminderFrequency}'
                                      : 'Recordatorios pausados',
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
                    ),
                    const SizedBox(width: 8),
                    Text(
                      store.computeNextReminderTime(),
                      style: AxoColors.pixel(
                        size: 15,
                        color: AxoColors.primary,
                      ),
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

class _TimeSelectorBox extends StatelessWidget {
  final String label;
  final IconData icon;
  final Color iconColor;
  final String timeText;
  final VoidCallback onTap;

  const _TimeSelectorBox({
    required this.label,
    required this.icon,
    required this.iconColor,
    required this.timeText,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AxoColors.jakarta(
            size: 13,
            weight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 6),
        McButton(
          baseColor: AxoColors.surfaceContainerLowest,
          onTap: onTap,
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
          child: Row(
            children: [
              Icon(icon, size: 17, color: iconColor),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  timeText,
                  style: AxoColors.mono(
                    size: 13,
                    weight: FontWeight.w600,
                  ),
                ),
              ),
              const Icon(
                Icons.access_time_rounded,
                size: 15,
                color: AxoColors.outline,
              ),
            ],
          ),
        ),
      ],
    );
  }
}
