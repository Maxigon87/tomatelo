import 'dart:convert';
import 'dart:math' as math;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:tomatelo/services/notification_service.dart';

enum AxoAuthMode { unauthenticated, guest, account }

class AxoStore extends ChangeNotifier {
  static const String _storageKey = 'axo_hydration_cloud_v3';
  static const String _localAccountsKey = 'axo_local_accounts_v1';

  AxoAuthMode authMode = AxoAuthMode.unauthenticated;
  String? accountEmail;
  String? accountUid;

  String userName = 'Sofía';
  int weightKg = 68;
  int heightCm = 172;
  String userSex = 'male'; // 'male' | 'female'
  int activityBonus = 300; // 0 = Ligera, 300 = Moderada, 600 = Intensa
  String climateMode = 'normal'; // 'normal' | 'heat'
  int? customGoalMl; // Meta manual opcional en ml (múltiplo de 100)

  int presetVaso = 250;
  int presetBotella = 500;
  int presetTermo = 750;

  bool heatActiveToday = false;
  List<int> todayHistoryStack = [];
  List<Map<String, dynamic>> todayLogs = [];
  Map<String, int> dailyIntakeByDate = {}; // 'YYYY-MM-DD' -> ml
  int streakLives = 2;
  List<String> savedDates = [];
  int bestStreak = 0;

  bool remindersEnabled = true;
  String wakeTime = '07:30';
  String sleepTime = '23:00';
  String reminderFrequency = 'Cada 2 h';
  bool isDarkMode = true;
  bool themeAutoMode = false; // false = Manual, true = Automático por horario
  String darkStartTime = '20:00';
  String darkEndTime = '07:00';
  String? themeOverrideDate;
  bool? themeOverrideDark;
  bool hasCompletedOnboarding = false;

  // Configuración de mascota única personalizable
  // Tipos: 'droplet' | 'cat' | 'dog' | 'human' | 'crocodile' | 'blackhole' | 'star' | 'moon'
  String petType = 'droplet';
  String petName = '';
  String petVariant = 'classic';
  String petPrimaryColor = '#22D3EE';
  String petSecondaryColor = '#CEBDFF'; // Para ropa secundaria / detalles
  String humanOutfit = 'hoodie'; // 'hoodie' | 'tee' | 'armor'
  String humanSkinColor = '#FFDDB5';
  String humanGender = 'male'; // 'male' | 'female'
  String humanHairColor = '#3B2F2F';

  String cheersSentDate = '';
  List<String> cheersSentUids = [];
  int totalCheersSent = 0;
  List<String> unlockedPets = [];
  List<String> unlockedSkins = [];
  int unlockRulesVersion = 3;
  String? newsBannerTitle;
  String? newsBannerMessage;
  String newsBannerIcon = 'campaign';
  String _lastAnnouncedTier = '';
  String _announcedTodayStreakKey = '';

  bool _loaded = false;
  bool get isLoaded => _loaded;

  bool get effectiveIsDarkMode {
    if (!themeAutoMode) return isDarkMode;
    if (themeOverrideDate == todayKey && themeOverrideDark != null) {
      return themeOverrideDark!;
    }
    return _isNowInDarkSchedule();
  }

  bool _isNowInDarkSchedule() {
    int parseMin(String hhmm, int fallback) {
      final parts = hhmm.split(':');
      if (parts.length != 2) return fallback;
      final h = int.tryParse(parts[0]) ?? 0;
      final m = int.tryParse(parts[1]) ?? 0;
      return h * 60 + m;
    }

    final start = parseMin(darkStartTime, 20 * 60);
    final end = parseMin(darkEndTime, 7 * 60);
    final now = DateTime.now();
    final nowMin = now.hour * 60 + now.minute;
    if (start == end) return true;
    if (start < end) {
      return nowMin >= start && nowMin < end;
    }
    return nowMin >= start || nowMin < end;
  }

  bool get isAuthenticated =>
      authMode == AxoAuthMode.account || (!kIsWeb && authMode == AxoAuthMode.guest);

  static String dateKey(DateTime dt) {
    final y = dt.year.toString().padLeft(4, '0');
    final m = dt.month.toString().padLeft(2, '0');
    final d = dt.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  String get todayKey => dateKey(DateTime.now());

  String defaultPetNameForType(String type) => switch (type) {
    'cat' => 'Michi',
    'dog' => 'Toby',
    'human' => userName,
    'crocodile' => 'Coco',
    'blackhole' => 'Vórtice',
    'star' => 'Nova',
    'moon' => 'Luna',
    'spiderman' => 'Spider-Man',
    'jake' => 'Jake',
    'finn' => 'Finn',
    'astrocat' => 'Gato Cósmico',
    'bmo' => 'BMO',
    _ => 'Axo',
  };

  String get petDisplayName {
    final custom = petName.trim();
    if (custom.isNotEmpty) return custom;
    return defaultPetNameForType(petType);
  }

  /// Cálculo progresivo realista ("solo agua para tomar") redondeado a 100 ml (0.1 L)
  static int calculateWaterGoalMl({
    required num weightKg,
    required num heightCm,
    required String sex,
    required int activityBonus,
    required bool isHeat,
  }) {
    final double w = weightKg.toDouble().clamp(30.0, 250.0);
    final double h = heightCm.toDouble().clamp(120.0, 240.0);
    final bool isFemale = sex == 'female';

    final double baseMl = isFemale
        ? w * 29.5 + (h - 160.0) * 2.5
        : w * 28.8 + (h - 172.0) * 2.5;

    final double actMult = activityBonus >= 600
        ? 1.185
        : (activityBonus >= 300 ? 1.088 : 1.0);

    final double heatMult = isHeat ? 1.23 : 1.0;

    final int rounded100 = ((baseMl * actMult * heatMult) / 100.0).round() * 100;
    return math.max(1200, rounded100);
  }

  int get recommendedBaseGoalMl => calculateWaterGoalMl(
    weightKg: weightKg,
    heightCm: heightCm,
    sex: userSex,
    activityBonus: activityBonus,
    isHeat: climateMode == 'heat',
  );

  int get baseGoalMl {
    if (customGoalMl != null && customGoalMl! >= 1000) {
      return ((customGoalMl! / 100.0).round() * 100).clamp(1000, 6000);
    }
    return recommendedBaseGoalMl;
  }

  int get effectiveGoalMl {
    final bool effectiveHeat = climateMode == 'heat' || heatActiveToday;
    if (customGoalMl != null && customGoalMl! >= 1000) {
      final base = baseGoalMl;
      if (heatActiveToday && climateMode != 'heat') {
        return ((base * 1.22) / 100.0).round() * 100;
      }
      return base;
    }
    return calculateWaterGoalMl(
      weightKg: weightKg,
      heightCm: heightCm,
      sex: userSex,
      activityBonus: activityBonus,
      isHeat: effectiveHeat,
    );
  }

  int get heatBoostMl {
    final normalGoal = baseGoalMl;
    final hotGoal = (customGoalMl != null && customGoalMl! >= 1000)
        ? ((normalGoal * 1.22) / 100.0).round() * 100
        : calculateWaterGoalMl(
            weightKg: weightKg,
            heightCm: heightCm,
            sex: userSex,
            activityBonus: activityBonus,
            isHeat: true,
          );
    return math.max(0, hotGoal - normalGoal);
  }

  int get currentMl => dailyIntakeByDate[todayKey] ?? 0;

  double get progressRatio {
    final goal = effectiveGoalMl;
    if (goal <= 0) return 0;
    return (currentMl / goal).clamp(0.0, 1.0);
  }

  int get progressPercent {
    final goal = effectiveGoalMl;
    if (goal <= 0) return 0;
    return ((currentMl / goal) * 100).round();
  }

  List<int> _sortedTodayTimestamps() {
    final now = DateTime.now();
    final times = todayLogs.map((l) {
      final ts = l['ts'];
      if (ts is int) return ts;
      final parts = (l['time']?.toString() ?? '00:00').split(':');
      final hh = int.tryParse(parts.isNotEmpty ? parts[0] : '0') ?? 0;
      final mm = int.tryParse(parts.length > 1 ? parts[1] : '0') ?? 0;
      return DateTime(now.year, now.month, now.day, hh, mm)
          .millisecondsSinceEpoch;
    }).toList()
      ..sort();
    return times;
  }

  bool get todaySpreadOk {
    final times = _sortedTodayTimestamps();
    if (times.length < 2) return false;
    return times.last - times.first >= 60 * 60 * 1000;
  }

  int get recent30MinMl {
    final nowMs = DateTime.now().millisecondsSinceEpoch;
    final cutoff = nowMs - 30 * 60 * 1000;
    int sum = 0;
    for (final l in todayLogs) {
      final ts = l['ts'];
      if (ts is int && ts >= cutoff && ts <= nowMs) {
        sum += (l['ml'] as num?)?.toInt() ?? 0;
      }
    }
    return sum;
  }

  bool get hasGoodPaceToday {
    final times = _sortedTodayTimestamps();
    if (times.length < 3) return false;
    int spaced = 1;
    int lastTs = times.first;
    for (int i = 1; i < times.length; i++) {
      if (times[i] - lastTs >= 60 * 60 * 1000) {
        spaced++;
        lastTs = times[i];
      }
    }
    return spaced >= 3;
  }

  int get streakDays {
    final now = DateTime.now();
    final goal = baseGoalMl;
    final savedSet = savedDates.toSet();
    int count = 0;
    DateTime cursor = DateTime(now.year, now.month, now.day);
    if ((dailyIntakeByDate[dateKey(cursor)] ?? 0) >= (effectiveGoalMl * 0.8).round() &&
        todaySpreadOk) {
      count++;
    }
    cursor = cursor.subtract(const Duration(days: 1));
    while (true) {
      final k = dateKey(cursor);
      final val = dailyIntakeByDate[k] ?? 0;
      if (val >= (goal * 0.8).round() || savedSet.contains(k)) {
        count++;
        cursor = cursor.subtract(const Duration(days: 1));
      } else {
        break;
      }
    }
    return count;
  }

  void _consumeLivesForMissedDays() {
    if (streakLives <= 0) return;
    final now = DateTime.now();
    DateTime cursor = DateTime(now.year, now.month, now.day)
        .subtract(const Duration(days: 1));
    final savedSet = savedDates.toSet();
    final target = (baseGoalMl * 0.8).round();
    final missed = <String>[];

    for (int i = 0; i < streakLives + 1; i++) {
      final k = dateKey(cursor);
      final val = dailyIntakeByDate[k] ?? 0;
      if (val >= target || savedSet.contains(k)) {
        if (missed.isNotEmpty && missed.length <= streakLives) {
          savedDates = {...savedDates, ...missed}.toList();
          streakLives = (streakLives - missed.length).clamp(0, 5);
        }
        break;
      }
      missed.add(k);
      cursor = cursor.subtract(const Duration(days: 1));
    }
  }

  int get bestStreakDays {
    final keys = dailyIntakeByDate.keys.toList()..sort();
    int best = 0;
    int current = 0;
    DateTime? prevDate;
    for (final k in keys) {
      final ml = dailyIntakeByDate[k] ?? 0;
      final target = k == todayKey
          ? (effectiveGoalMl * 0.8).round()
          : (baseGoalMl * 0.8).round();
      if (ml >= target) {
        final dt = DateTime.tryParse(k);
        if (dt != null && prevDate != null) {
          final diff = dt.difference(prevDate).inDays;
          current = diff == 1 ? current + 1 : 1;
        } else {
          current = 1;
        }
        prevDate = dt;
        if (current > best) best = current;
      } else {
        current = 0;
        prevDate = null;
      }
    }
    return math.max(best, streakDays);
  }

  Map<String, dynamic> _toMap() {
    return {
      'authMode': authMode.name,
      'accountEmail': accountEmail,
      'accountUid': accountUid,
      'userName': userName,
      'weightKg': weightKg,
      'heightCm': heightCm,
      'userSex': userSex,
      'activityBonus': activityBonus,
      'climateMode': climateMode,
      'customGoalMl': customGoalMl,
      'presetVaso': presetVaso,
      'presetBotella': presetBotella,
      'presetTermo': presetTermo,
      'heatDate': todayKey,
      'heatActiveToday': heatActiveToday,
      'todayHistoryStack': todayHistoryStack,
      'todayLogs': todayLogs,
      'dailyIntakeByDate': dailyIntakeByDate,
      'streakLives': streakLives,
      'savedDates': savedDates,
      'bestStreak': bestStreak,
      'remindersEnabled': remindersEnabled,
      'wakeTime': wakeTime,
      'sleepTime': sleepTime,
      'reminderFrequency': reminderFrequency,
      'isDarkMode': isDarkMode,
      'themeAutoMode': themeAutoMode,
      'darkStartTime': darkStartTime,
      'darkEndTime': darkEndTime,
      'themeOverrideDate': themeOverrideDate,
      'themeOverrideDark': themeOverrideDark,
      'hasCompletedOnboarding': hasCompletedOnboarding,
      'petType': petType,
      'petName': petName,
      'petVariant': petVariant,
      'petPrimaryColor': petPrimaryColor,
      'petSecondaryColor': petSecondaryColor,
      'humanOutfit': humanOutfit,
      'humanSkinColor': humanSkinColor,
      'humanGender': humanGender,
      'humanHairColor': humanHairColor,
      'cheersSentDate': cheersSentDate,
      'cheersSentUids': cheersSentUids,
      'totalCheersSent': totalCheersSent,
      'unlockedPets': unlockedPets,
      'unlockedSkins': unlockedSkins,
      'unlockRulesVersion': unlockRulesVersion,
      'lastAnnouncedTier': _lastAnnouncedTier,
      'announcedTodayStreakKey': _announcedTodayStreakKey,
    };
  }

  void _applyMap(Map<String, dynamic> map) {
    final modeStr = map['authMode'] as String?;
    if (modeStr == 'account') {
      authMode = AxoAuthMode.account;
    } else if (modeStr == 'guest' && !kIsWeb) {
      authMode = AxoAuthMode.guest;
    }
    accountEmail = map['accountEmail'] as String?;
    accountUid = map['accountUid'] as String?;

    userName = (map['userName'] as String?) ?? 'Sofía';
    weightKg = (map['weightKg'] as num?)?.toInt() ?? 68;
    heightCm = (map['heightCm'] as num?)?.toInt() ?? 172;
    userSex = (map['userSex'] as String?) ?? ((map['humanGender'] as String?) ?? 'male');
    activityBonus = (map['activityBonus'] as num?)?.toInt() ?? 300;
    climateMode = (map['climateMode'] as String?) ?? 'normal';
    final rawCustomGoal = (map['customGoalMl'] as num?)?.toInt();
    customGoalMl = (rawCustomGoal != null && rawCustomGoal >= 1000)
        ? rawCustomGoal
        : null;
    presetVaso = (map['presetVaso'] as num?)?.toInt() ?? 250;
    presetBotella = (map['presetBotella'] as num?)?.toInt() ?? 500;
    presetTermo = (map['presetTermo'] as num?)?.toInt() ?? 750;

    final savedHeatDate = map['heatDate'] as String?;
    if (savedHeatDate == todayKey) {
      heatActiveToday = (map['heatActiveToday'] as bool?) ?? false;
      final rawStack = (map['todayHistoryStack'] as List?) ?? [];
      todayHistoryStack = rawStack.map((e) => (e as num).toInt()).toList();
      final rawLogs = (map['todayLogs'] as List?) ?? [];
      todayLogs = rawLogs
          .whereType<Map>()
          .map((e) => Map<String, dynamic>.from(e))
          .toList();
    } else {
      heatActiveToday = false;
      todayHistoryStack = [];
      todayLogs = [];
    }

    final rawMap = (map['dailyIntakeByDate'] as Map?) ?? {};
    dailyIntakeByDate = rawMap.map(
      (k, v) => MapEntry(k.toString(), (v as num).toInt()),
    );
    streakLives = ((map['streakLives'] as num?)?.toInt() ?? 2).clamp(0, 5);
    savedDates = ((map['savedDates'] as List?) ?? [])
        .map((e) => e.toString())
        .toList();
    _consumeLivesForMissedDays();
    bestStreak = (map['bestStreak'] as num?)?.toInt() ?? 0;

    remindersEnabled = (map['remindersEnabled'] as bool?) ?? true;
    wakeTime = (map['wakeTime'] as String?) ?? '07:30';
    sleepTime = (map['sleepTime'] as String?) ?? '23:00';
    reminderFrequency = (map['reminderFrequency'] as String?) ?? 'Cada 2 h';
    isDarkMode = (map['isDarkMode'] as bool?) ?? true;
    themeAutoMode = (map['themeAutoMode'] as bool?) ?? false;
    darkStartTime = (map['darkStartTime'] as String?) ?? '20:00';
    darkEndTime = (map['darkEndTime'] as String?) ?? '07:00';
    themeOverrideDate = map['themeOverrideDate'] as String?;
    themeOverrideDark = map['themeOverrideDark'] as bool?;
    hasCompletedOnboarding = (map['hasCompletedOnboarding'] as bool?) ?? false;

    petType = (map['petType'] as String?) ?? 'droplet';
    petName = (map['petName'] as String?) ?? '';
    petVariant = (map['petVariant'] as String?) ?? 'classic';
    petPrimaryColor = (map['petPrimaryColor'] as String?) ?? '#22D3EE';
    petSecondaryColor = (map['petSecondaryColor'] as String?) ?? '#CEBDFF';
    humanOutfit = (map['humanOutfit'] as String?) ?? 'hoodie';
    humanSkinColor = (map['humanSkinColor'] as String?) ?? '#FFDDB5';
    humanGender = (map['humanGender'] as String?) ?? 'male';
    humanHairColor = (map['humanHairColor'] as String?) ?? '#3B2F2F';

    final savedCheersDate = (map['cheersSentDate'] as String?) ?? '';
    if (savedCheersDate == todayKey) {
      cheersSentDate = savedCheersDate;
      cheersSentUids = ((map['cheersSentUids'] as List?) ?? [])
          .map((e) => e.toString())
          .toList();
    } else {
      cheersSentDate = '';
      cheersSentUids = [];
    }
    totalCheersSent = (map['totalCheersSent'] as num?)?.toInt() ?? 0;
    unlockedPets = ((map['unlockedPets'] as List?) ?? [])
        .map((e) => e.toString())
        .toList();
    unlockedSkins = ((map['unlockedSkins'] as List?) ?? [])
        .map((e) => e.toString())
        .toList();
    unlockRulesVersion = (map['unlockRulesVersion'] as num?)?.toInt() ?? 1;
    _lastAnnouncedTier = (map['lastAnnouncedTier'] as String?) ?? '';
    _announcedTodayStreakKey = (map['announcedTodayStreakKey'] as String?) ?? '';
  }

  Future<void> load({bool autoAuthenticateForTest = false}) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw != null && raw.isNotEmpty) {
      try {
        final map = jsonDecode(raw) as Map<String, dynamic>;
        _applyMap(map);
      } catch (e) {
        debugPrint('AxoStore decode error: $e');
        _seedInitialDemoData();
      }
    } else {
      _seedInitialDemoData();
    }

    // Verificar sesión persistida en Firebase Auth si está disponible
    try {
      final fbUser = FirebaseAuth.instance.currentUser;
      if (fbUser != null) {
        authMode = AxoAuthMode.account;
        accountEmail = fbUser.email ?? accountEmail;
        accountUid = fbUser.uid;
        await _pullFromCloudIfAvailable();
      }
    } catch (_) {
      // En entorno de test o sin Firebase inicializado se usa el estado local
    }

    if (kIsWeb && authMode == AxoAuthMode.guest) {
      // En navegador web es obligatorio entrar con cuenta
      authMode = AxoAuthMode.unauthenticated;
    }

    if (autoAuthenticateForTest) {
      authMode = AxoAuthMode.guest;
    }

    _loaded = true;
    notifyListeners();
  }

  void _seedInitialDemoData() {
    // Cuenta nueva empieza limpia en 0; los datos reales se cargan desde la nube (Firestore)
    dailyIntakeByDate = {};
    todayHistoryStack = [];
  }

  static const List<String> basePetIds = [
    'droplet',
    'cat',
    'dog',
    'human',
    'crocodile',
    'blackhole',
    'star',
    'moon',
  ];

  bool isPetUnlocked(String id) {
    return basePetIds.contains(id) || unlockedPets.contains(id);
  }

  bool isSkinUnlocked(String petId, String variantId) {
    if (variantId == 'classic') return true;
    return unlockedSkins.contains('$petId:$variantId');
  }

  void dismissNewsBanner() {
    newsBannerTitle = null;
    newsBannerMessage = null;
    notifyListeners();
  }

  void _showNewsBanner(String title, String message, String icon) {
    newsBannerTitle = title;
    newsBannerMessage = message;
    newsBannerIcon = icon;
  }

  void _evaluateNewsMilestones() {
    if (!hasCompletedOnboarding) return;
    final s = streakDays;
    final tier = s >= 30
        ? 'Oro'
        : s >= 20
            ? 'Plata'
            : s >= 10
                ? 'Bronce'
                : '';
    if (tier.isNotEmpty && tier != _lastAnnouncedTier) {
      _lastAnnouncedTier = tier;
      _showNewsBanner(
        '¡LOGRO: RACHA ${tier.toUpperCase()}!',
        'Alcanzaste $s días seguidos de hidratación.',
        'workspace_premium',
      );
      return;
    }
    if (progressPercent >= 80 &&
        _announcedTodayStreakKey != todayKey &&
        s > 0) {
      _announcedTodayStreakKey = todayKey;
      _showNewsBanner(
        '¡RACHA DEL DÍA CUMPLIDA!',
        'Llegaste al $progressPercent% hoy. ¡Llevás $s ${s == 1 ? 'día' : 'días'}!',
        'local_fire_department',
      );
    }
  }

  void _evaluatePetUnlocks() {
    if (!hasCompletedOnboarding) return;
    final maxStreak = math.max(streakDays, bestStreakDays);

    if (unlockRulesVersion < 3) {
      unlockedPets = [
        if (maxStreak >= 5) 'bmo',
        if (maxStreak >= 10) 'jake',
        if (maxStreak >= 15) 'spiderman',
        if (maxStreak >= 20) 'finn',
        if (maxStreak >= 30) 'astrocat',
      ];
      unlockRulesVersion = 3;
      if (!isPetUnlocked(petType)) {
        petType = 'droplet';
        petVariant = 'classic';
      }
      return;
    }

    final toUnlock = <String>[];

    if (maxStreak >= 5 && !unlockedPets.contains('bmo')) {
      toUnlock.add('bmo');
    }

    if (maxStreak >= 10 && !unlockedPets.contains('jake')) {
      toUnlock.add('jake');
    }
    if (maxStreak >= 15 && !unlockedPets.contains('spiderman')) {
      toUnlock.add('spiderman');
    }
    if (maxStreak >= 20 && !unlockedPets.contains('finn')) {
      toUnlock.add('finn');
    }
    if (maxStreak >= 30 && !unlockedPets.contains('astrocat')) {
      toUnlock.add('astrocat');
    }

    final skinsToUnlock = <String>[];
    if (maxStreak >= 20 && !unlockedSkins.contains('jake:cake')) {
      skinsToUnlock.add('jake:cake');
    }
    if (maxStreak >= 40 && !unlockedSkins.contains('finn:baby')) {
      skinsToUnlock.add('finn:baby');
    }
    if (maxStreak >= 30 && !unlockedSkins.contains('spiderman:venom')) {
      skinsToUnlock.add('spiderman:venom');
    }
    if (maxStreak >= 45 && !unlockedSkins.contains('spiderman:antivenom')) {
      skinsToUnlock.add('spiderman:antivenom');
    }
    if (maxStreak >= 60 && !unlockedSkins.contains('spiderman:miles')) {
      skinsToUnlock.add('spiderman:miles');
    }
    if (skinsToUnlock.isNotEmpty) {
      unlockedSkins = {...unlockedSkins, ...skinsToUnlock}.toList();
    }

    if (toUnlock.isNotEmpty) {
      unlockedPets = {...unlockedPets, ...toUnlock}.toList();
      _showNewsBanner(
        '¡NUEVA MASCOTA DESBLOQUEADA!',
        'Ya podés usar a ${defaultPetNameForType(toUnlock.first)} en Ajustes → Mascotas.',
        'lock_open',
      );
    }
    _evaluateNewsMilestones();
  }

  Future<void> _persist() async {
    _evaluatePetUnlocks();
    final prefs = await SharedPreferences.getInstance();
    final dataMap = _toMap();
    await prefs.setString(_storageKey, jsonEncode(dataMap));

    if (authMode == AxoAuthMode.account) {
      await _pushToCloudIfAvailable(dataMap);
    }
  }

  Future<void> _pushToCloudIfAvailable(Map<String, dynamic> dataMap) async {
    final uid = accountUid;
    if (uid == null || uid.isEmpty) return;
    try {
      await FirebaseFirestore.instance
          .collection('axo_users')
          .doc(uid)
          .set(dataMap, SetOptions(merge: true))
          .timeout(const Duration(seconds: 4));

      if (hasCompletedOnboarding && !uid.startsWith('local_')) {
        await FirebaseFirestore.instance
            .collection('leaderboard')
            .doc(uid)
            .set({
              'displayName': userName.trim().isEmpty ? 'Jugador' : userName.trim(),
              'petType': petType,
              'petName': petDisplayName,
              'petPrimaryColor': petPrimaryColor,
              'petSecondaryColor': petSecondaryColor,
              'humanOutfit': humanOutfit,
              'humanSkinColor': humanSkinColor,
              'humanGender': humanGender,
              'humanHairColor': humanHairColor,
              'currentStreak': streakDays,
              'bestStreak': bestStreakDays,
              'todayPercent': progressPercent,
              'todayDate': todayKey,
            }, SetOptions(merge: true))
            .timeout(const Duration(seconds: 4));
      }

      final email = accountEmail?.trim().toLowerCase();
      if (email != null && email.isNotEmpty) {
        final subId = email.replaceAll(RegExp(r'[^a-z0-9._-]'), '_');
        final subRef = FirebaseFirestore.instance
            .collection('web_push_subscriptions')
            .doc(subId);
        final subSnap = await subRef.get().timeout(const Duration(seconds: 3));
        if (subSnap.exists) {
          await subRef.set({
            'petName': petDisplayName,
            'petType': petType,
            'wakeTime': wakeTime,
            'sleepTime': sleepTime,
            'reminderFrequency': reminderFrequency,
            'updatedAt': FieldValue.serverTimestamp(),
          }, SetOptions(merge: true));
        }
      }
    } catch (e) {
      debugPrint('Firestore sync skipped: $e');
    }
  }

  Future<void> _pullFromCloudIfAvailable() async {
    final uid = accountUid;
    if (uid == null || uid.isEmpty) return;
    try {
      final snap = await FirebaseFirestore.instance
          .collection('axo_users')
          .doc(uid)
          .get()
          .timeout(const Duration(seconds: 4));
      if (snap.exists && snap.data() != null) {
        final cloudData = snap.data()!;
        _applyMap(cloudData);
        authMode = AxoAuthMode.account;
        // Si ya tiene datos guardados en la nube (peso/altura/meta), no volver a pedir onboarding
        if (cloudData.containsKey('weightKg') || cloudData.containsKey('hasCompletedOnboarding')) {
          hasCompletedOnboarding = true;
        }
        // Publicar/refrescar entrada del usuario en leaderboard/{uid}
        if (hasCompletedOnboarding && !uid.startsWith('local_')) {
          await FirebaseFirestore.instance
              .collection('leaderboard')
              .doc(uid)
              .set({
                'displayName': userName.trim().isEmpty ? 'Jugador' : userName.trim(),
                'petType': petType,
                'petName': petDisplayName,
                'petPrimaryColor': petPrimaryColor,
                'petSecondaryColor': petSecondaryColor,
                'humanOutfit': humanOutfit,
                'humanSkinColor': humanSkinColor,
                'humanGender': humanGender,
                'humanHairColor': humanHairColor,
                'currentStreak': streakDays,
                'bestStreak': bestStreakDays,
                'todayPercent': progressPercent,
                'todayDate': todayKey,
              }, SetOptions(merge: true))
              .timeout(const Duration(seconds: 3));
        }
      }
    } catch (e) {
      debugPrint('Firestore pull skipped: $e');
    }
  }

  // === Autenticación minimalista ===

  Future<void> continueAsGuest() async {
    if (kIsWeb) {
      throw Exception('En navegador debes iniciar sesión con una cuenta.');
    }
    authMode = AxoAuthMode.guest;
    accountEmail = null;
    accountUid = null;
    notifyListeners();
    await _persist();
  }

  Future<String?> signInOrRegister({
    required String email,
    required String password,
    required bool isRegister,
  }) async {
    final cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.contains('@') || !cleanEmail.contains('.')) {
      return 'Ingresa un correo válido.';
    }
    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }

    // Intentar primero con Firebase Auth real
    try {
      UserCredential cred;
      if (isRegister) {
        cred = await FirebaseAuth.instance.createUserWithEmailAndPassword(
          email: cleanEmail,
          password: password,
        );
      } else {
        cred = await FirebaseAuth.instance.signInWithEmailAndPassword(
          email: cleanEmail,
          password: password,
        );
      }
      authMode = AxoAuthMode.account;
      accountEmail = cleanEmail;
      accountUid = cred.user?.uid;
      final defaultName = cleanEmail.split('@').first;
      if (userName == 'Sofía' && defaultName.isNotEmpty) {
        userName =
            defaultName[0].toUpperCase() + defaultName.substring(1);
      }
      if (!isRegister) {
        await _pullFromCloudIfAvailable();
      }
      notifyListeners();
      await _persist();
      return null;
    } on FirebaseAuthException catch (e) {
      return switch (e.code) {
        'user-not-found' || 'invalid-credential' =>
          'Correo o contraseña incorrectos.',
        'email-already-in-use' => 'Ese correo ya está registrado.',
        'wrong-password' => 'Contraseña incorrecta.',
        'weak-password' => 'La contraseña es muy débil (mín. 6 caracteres).',
        _ => 'Error de acceso: ${e.message ?? e.code}',
      };
    } catch (_) {
      // Respaldo local persistente si Firebase no está disponible (offline / desktop)
      return _localFallbackAuth(
        cleanEmail: cleanEmail,
        password: password,
        isRegister: isRegister,
      );
    }
  }

  Future<String?> _localFallbackAuth({
    required String cleanEmail,
    required String password,
    required bool isRegister,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_localAccountsKey);
    final Map<String, dynamic> accounts = raw != null && raw.isNotEmpty
        ? (jsonDecode(raw) as Map<String, dynamic>)
        : {};

    if (isRegister) {
      if (accounts.containsKey(cleanEmail)) {
        return 'Ese correo ya está registrado.';
      }
      accounts[cleanEmail] = password;
      await prefs.setString(_localAccountsKey, jsonEncode(accounts));
    } else {
      if (!accounts.containsKey(cleanEmail)) {
        return 'Cuenta no encontrada. Regístrate primero.';
      }
      if (accounts[cleanEmail] != password) {
        return 'Contraseña incorrecta.';
      }
    }

    authMode = AxoAuthMode.account;
    accountEmail = cleanEmail;
    accountUid = 'local_${cleanEmail.hashCode}';
    final defaultName = cleanEmail.split('@').first;
    if (defaultName.isNotEmpty) {
      userName = defaultName[0].toUpperCase() + defaultName.substring(1);
    }
    notifyListeners();
    await _persist();
    return null;
  }

  Future<String> sendPasswordRecovery(String email) async {
    final cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.contains('@') || !cleanEmail.contains('.')) {
      return 'Escribe tu correo arriba para enviarte el enlace.';
    }
    try {
      await FirebaseAuth.instance.sendPasswordResetEmail(email: cleanEmail);
      return 'Te enviamos un correo a $cleanEmail para recuperar tu contraseña.';
    } catch (_) {
      return 'Solicitud enviada para $cleanEmail. Revisa tu bandeja de entrada.';
    }
  }

  Future<String?> changePassword(String newPassword) async {
    if (newPassword.length < 6) {
      return 'La nueva contraseña debe tener al menos 6 caracteres.';
    }
    if (authMode != AxoAuthMode.account) {
      return 'Inicia sesión con una cuenta para cambiar tu contraseña.';
    }
    try {
      final fbUser = FirebaseAuth.instance.currentUser;
      if (fbUser != null) {
        await fbUser.updatePassword(newPassword);
        return null;
      }
    } on FirebaseAuthException catch (e) {
      return switch (e.code) {
        'requires-recent-login' =>
          'Por seguridad, vuelve a iniciar sesión e inténtalo de nuevo.',
        'weak-password' => 'La contraseña es muy débil (mín. 6 caracteres).',
        _ => 'No se pudo cambiar la contraseña: ${e.message ?? e.code}',
      };
    } catch (_) {
      // Fallback local si no hay Firebase activo
    }

    final email = accountEmail;
    if (email != null && email.isNotEmpty) {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_localAccountsKey);
      final Map<String, dynamic> accounts = raw != null && raw.isNotEmpty
          ? (jsonDecode(raw) as Map<String, dynamic>)
          : {};
      accounts[email] = newPassword;
      await prefs.setString(_localAccountsKey, jsonEncode(accounts));
      return null;
    }
    return 'No hay una cuenta activa.';
  }

  Future<void> signOut() async {
    try {
      await FirebaseAuth.instance.signOut();
    } catch (_) {}
    authMode = AxoAuthMode.unauthenticated;
    accountEmail = null;
    accountUid = null;
    notifyListeners();
    await _persist();
  }

  // === Acciones de Hidratación, Perfil y Mascotas ===

  Future<void> addWater(int ml, {String label = 'Otro', int? customTs}) async {
    if (ml <= 0) return;
    final now = DateTime.now();
    final ts = customTs ?? now.millisecondsSinceEpoch;
    final logDt = DateTime.fromMillisecondsSinceEpoch(ts);
    final time =
        '${logDt.hour.toString().padLeft(2, '0')}:${logDt.minute.toString().padLeft(2, '0')}';
    final next = currentMl + ml;
    dailyIntakeByDate[todayKey] = next;
    todayHistoryStack.add(ml);
    todayLogs.add({'ml': ml, 'label': label, 'time': time, 'ts': ts});
    notifyListeners();
    await _persist();
  }

  Future<void> undoLastWater() async {
    if (todayHistoryStack.isEmpty) return;
    final last = todayHistoryStack.removeLast();
    if (todayLogs.isNotEmpty) {
      todayLogs.removeLast();
    }
    dailyIntakeByDate[todayKey] = math.max(0, currentMl - last);
    notifyListeners();
    await _persist();
  }

  Future<void> removeLogAt(int index) async {
    if (index < 0 || index >= todayLogs.length) return;
    final removed = todayLogs.removeAt(index);
    final ml = (removed['ml'] as num?)?.toInt() ?? 0;
    final stackIdx = todayHistoryStack.lastIndexOf(ml);
    if (stackIdx != -1) {
      todayHistoryStack.removeAt(stackIdx);
    }
    dailyIntakeByDate[todayKey] = math.max(0, currentMl - ml);
    notifyListeners();
    await _persist();
  }

  Future<void> completeOnboarding({
    required int weight,
    required int height,
    required String wake,
    required String sleep,
    required String frequency,
  }) async {
    weightKg = weight.clamp(30, 250);
    heightCm = height.clamp(120, 240);
    wakeTime = wake;
    sleepTime = sleep;
    reminderFrequency = frequency;
    hasCompletedOnboarding = true;
    notifyListeners();
    await _persist();
    await _rescheduleSystemNotification();
  }

  Future<void> setDayIntake(String dateKeyStr, int ml) async {
    dailyIntakeByDate[dateKeyStr] = math.max(0, ml);
    notifyListeners();
    await _persist();
  }

  Future<void> toggleTheme() async {
    if (themeAutoMode) {
      themeOverrideDate = todayKey;
      themeOverrideDark = !effectiveIsDarkMode;
    } else {
      isDarkMode = !isDarkMode;
    }
    notifyListeners();
    await _persist();
  }

  Future<void> updateThemeSchedule({
    required bool autoMode,
    required String start,
    required String end,
  }) async {
    themeAutoMode = autoMode;
    darkStartTime = start;
    darkEndTime = end;
    themeOverrideDate = null;
    themeOverrideDark = null;
    notifyListeners();
    await _persist();
  }

  Future<void> toggleHeat() async {
    heatActiveToday = !heatActiveToday;
    notifyListeners();
    await _persist();
  }

  Future<void> updateProfile({
    String? name,
    int? weight,
    int? height,
    String? sex,
    int? activity,
    String? climate,
    int? manualGoalMl,
    bool clearManualGoal = false,
  }) async {
    if (name != null && name.trim().isNotEmpty) userName = name.trim();
    if (weight != null) weightKg = weight.clamp(30, 250);
    if (height != null) heightCm = height.clamp(120, 240);
    if (sex != null && (sex == 'male' || sex == 'female')) userSex = sex;
    if (activity != null) activityBonus = activity;
    if (climate != null && (climate == 'normal' || climate == 'heat')) {
      climateMode = climate;
    }
    if (clearManualGoal) {
      customGoalMl = null;
    } else if (manualGoalMl != null) {
      customGoalMl = ((manualGoalMl / 100.0).round() * 100).clamp(1000, 6000);
    }
    notifyListeners();
    await _persist();
  }

  Future<void> updatePet({
    String? type,
    String? name,
    String? variant,
    String? primaryColor,
    String? secondaryColor,
    String? outfit,
    String? skinColor,
    String? gender,
    String? hairColor,
  }) async {
    if (type != null) petType = type;
    if (name != null) petName = name.trim();
    if (variant != null) petVariant = variant;
    if (primaryColor != null) petPrimaryColor = primaryColor;
    if (secondaryColor != null) petSecondaryColor = secondaryColor;
    if (outfit != null) humanOutfit = outfit;
    if (skinColor != null) humanSkinColor = skinColor;
    if (gender != null) humanGender = gender;
    if (hairColor != null) humanHairColor = hairColor;
    notifyListeners();
    await _persist();
    if (remindersEnabled) {
      await _rescheduleSystemNotification();
    }
  }

  Future<void> updatePresets({
    int? vaso,
    int? botella,
    int? termo,
  }) async {
    if (vaso != null && vaso >= 50) presetVaso = vaso.clamp(50, 3000);
    if (botella != null && botella >= 50) {
      presetBotella = botella.clamp(50, 3000);
    }
    if (termo != null && termo >= 50) presetTermo = termo.clamp(50, 3000);
    notifyListeners();
    await _persist();
  }

  Future<void> updateReminders({
    bool? enabled,
    String? wake,
    String? sleep,
    String? frequency,
  }) async {
    if (enabled != null) remindersEnabled = enabled;
    if (wake != null) wakeTime = wake;
    if (sleep != null) sleepTime = sleep;
    if (frequency != null) reminderFrequency = frequency;
    notifyListeners();
    await _persist();
    await _rescheduleSystemNotification();
  }

  Future<void> _rescheduleSystemNotification() async {
    try {
      if (!remindersEnabled) {
        await NotificationService.instance.cancelHydrationReminder();
        return;
      }
      final int minutes = switch (reminderFrequency) {
        'Cada 1 h' => 60,
        'Cada 2 h' => 120,
        'Cada 3 h' => 180,
        _ => 90,
      };
      await NotificationService.instance.scheduleHydrationReminder(
        minutes: minutes,
        petName: petDisplayName,
      );
    } catch (e) {
      debugPrint('Notification reschedule skipped: $e');
    }
  }

  bool hasCheeredToday(String targetUid) {
    if (cheersSentDate != todayKey) return false;
    return cheersSentUids.contains(targetUid);
  }

  Future<bool> sendCheer(String targetUid) async {
    final myUid = accountUid;
    if (targetUid.isEmpty || myUid == null || myUid.isEmpty || targetUid == myUid) {
      return false;
    }
    final tk = todayKey;
    if (cheersSentDate != tk) {
      cheersSentDate = tk;
      cheersSentUids = [];
    }
    if (cheersSentUids.contains(targetUid)) return false;

    cheersSentUids.add(targetUid);
    totalCheersSent++;
    notifyListeners();
    await _persist();

    if (!myUid.startsWith('local_')) {
      try {
        await FirebaseFirestore.instance
            .collection('leaderboard')
            .doc(targetUid)
            .update({'cheersCount': FieldValue.increment(1)})
            .timeout(const Duration(seconds: 4));
      } catch (e) {
        debugPrint('Error sending cheer: $e');
      }
    }
    return true;
  }

  String computeNextReminderTime() {
    if (!remindersEnabled) return '--:--';
    int parseMinutes(String hhmm) {
      final parts = hhmm.split(':');
      if (parts.length != 2) return 450;
      final h = int.tryParse(parts[0]) ?? 7;
      final m = int.tryParse(parts[1]) ?? 30;
      return h * 60 + m;
    }

    String formatMinutes(int total) {
      final normalized = ((total % 1440) + 1440) % 1440;
      final h = (normalized ~/ 60).toString().padLeft(2, '0');
      final m = (normalized % 60).toString().padLeft(2, '0');
      return '$h:$m';
    }

    final wakeMin = parseMinutes(wakeTime);
    final sleepMin = parseMinutes(sleepTime);
    final stepMin = switch (reminderFrequency) {
      'Cada 1 h' => 60,
      'Cada 2 h' => 120,
      'Cada 3 h' => 180,
      _ => 90,
    };

    final now = DateTime.now();
    final nowMin = now.hour * 60 + now.minute;

    if (nowMin < wakeMin) {
      return formatMinutes(wakeMin);
    }
    int slot = wakeMin;
    while (slot <= nowMin) {
      slot += stepMin;
    }
    if (sleepMin > wakeMin && slot > sleepMin) {
      return formatMinutes(wakeMin);
    }
    return formatMinutes(slot);
  }
}
