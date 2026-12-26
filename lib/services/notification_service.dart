import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:awesome_notifications/awesome_notifications.dart';
import 'package:tomatelo/models/hydration_advice.dart';

class ReminderSuggestion {
  const ReminderSuggestion({
    required this.minutesUntilNextReminder,
    required this.suggestedAt,
    required this.reason,
  });

  final int minutesUntilNextReminder;
  final DateTime suggestedAt;
  final String reason;
}

class NotificationService {
  NotificationService._();

  static final NotificationService instance = NotificationService._();

  static const String _channelKey = 'hydration_reminders_water';
  static const String _waterDropSound = 'resource://raw/res_water_drop';
  static const int _reminderId = 1001;
  static const int _minReminderMinutes = 15;
  static const int _maxReminderMinutes = 120;

  Future<void> initialize() async {
    try {
      if (kIsWeb || Platform.isAndroid || Platform.isIOS || Platform.isMacOS) {
        await AwesomeNotifications().initialize(null, [
          NotificationChannel(
            channelKey: _channelKey,
            channelName: 'Recordatorios de hidratación',
            channelDescription: 'Notificaciones para tomar agua',
            defaultColor: const Color(0xFF4FA3FF),
            importance: NotificationImportance.High,
            playSound: true,
            soundSource: _waterDropSound,
          ),
        ]);

        await AwesomeNotifications().isNotificationAllowed().then((
          isAllowed,
        ) async {
          if (!isAllowed) {
            await AwesomeNotifications().requestPermissionToSendNotifications();
          }
        });
      }
    } catch (e) {
      debugPrint('NotificationService init bypassed on current platform: $e');
    }
  }

  Future<void> scheduleHydrationReminder({
    required int minutes,
    String? petName,
  }) async {
    try {
      if (kIsWeb || Platform.isAndroid || Platform.isIOS || Platform.isMacOS) {
        await cancelHydrationReminder();

        final safeMinutes = _sanitizeMinutes(minutes);
        final companion = (petName != null && petName.trim().isNotEmpty)
            ? petName.trim()
            : 'Tu mascota';
        final messages = <String>[
          '$companion tiene un poquito de sed 💧 ¡Hora de un sorbo!',
          'Mini pausa acuática 🚰 $companion cuida tu racha de hoy.',
          '¡Ping de hidratación! 😄 Un vaso para ti y alegría para $companion.',
          'Agüita fresca 🥤 Un brindis por tu energía de hoy.',
          'Recordatorio de $companion: tu cuerpo pide agua con cariño 💙',
        ];

        await AwesomeNotifications().createNotification(
          content: NotificationContent(
            id: _reminderId,
            channelKey: _channelKey,
            title: 'Recordatorio de $companion',
            body: messages[(safeMinutes ~/ 15) % messages.length],
            notificationLayout: NotificationLayout.Default,
          ),
          schedule: NotificationInterval(
            interval: Duration(minutes: safeMinutes),
            repeats: true,
          ),
        );
      }
    } catch (e) {
      debugPrint('scheduleHydrationReminder error: $e');
    }
  }

  Future<void> cancelHydrationReminder() async {
    try {
      if (kIsWeb || Platform.isAndroid || Platform.isIOS || Platform.isMacOS) {
        await AwesomeNotifications().cancel(_reminderId);
      }
    } catch (e) {
      debugPrint('cancelHydrationReminder error: $e');
    }
  }

  ReminderSuggestion buildSuggestion({
    required DateTime now,
    required int fallbackMinutes,
    HydrationAdvice? hydrationAdvice,
  }) {
    final computedMinutes = switch (hydrationAdvice?.status) {
      HydrationStatus.critical => 20,
      HydrationStatus.behind => 30,
      HydrationStatus.slightlyBehind => 45,
      HydrationStatus.onTrack => hydrationAdvice?.recommendedIntervalMinutes,
      null => fallbackMinutes,
    };

    final minutesUntilNextReminder = _sanitizeMinutes(
      computedMinutes ?? fallbackMinutes,
    );
    final reason = switch (hydrationAdvice?.status) {
      HydrationStatus.critical => 'Recordatorio intensivo por atraso alto.',
      HydrationStatus.behind =>
        'Recordatorio frecuente para recuperar el ritmo.',
      HydrationStatus.slightlyBehind =>
        'Recordatorio moderado para mantener constancia.',
      HydrationStatus.onTrack => 'Vas bien, mantenemos un ritmo saludable.',
      null => 'Recordatorio base de hidratación.',
    };

    return ReminderSuggestion(
      minutesUntilNextReminder: minutesUntilNextReminder,
      suggestedAt: now.add(Duration(minutes: minutesUntilNextReminder)),
      reason: reason,
    );
  }

  int _sanitizeMinutes(int minutes) {
    return minutes.clamp(_minReminderMinutes, _maxReminderMinutes).toInt();
  }
}
