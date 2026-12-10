import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';

import 'package:shared_preferences/shared_preferences.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:tomatelo/models/user_data.dart';

class StorageService {
  static const String _nameKey = 'name';
  static const String _weightKey = 'weight';
  static const String _heightKey = 'height';
  static const String _reminderMinutesKey = 'reminderMinutes';
  static const String _dailyGoalKey = 'dailyGoal';
  static const String _glassesTodayKey = 'glassesToday';
  static const String _glassesYesterdayKey = 'glassesYesterday';
  static const String _lastDrinkAtKey = 'lastDrinkAt';
  static const String _lastResetKey = 'lastReset';
  static const String _weeklyDataKey = 'weeklyData';
  static const String _nutritionTodayKey = 'nutritionToday';
  static const String _nutritionGoalsKey = 'nutritionGoals';
  static const String _nutritionYesterdayKey = 'nutritionYesterday';
  static const String _nutritionWeeklyKey = 'nutritionWeekly';
  static const String _movementGoalKey = 'movementGoal';
  static const String _movementMinutesTodayKey = 'movementMinutesToday';
  static const String _movementStepsTodayKey = 'movementStepsToday';
  static const String _movementYesterdayKey = 'movementYesterday';
  static const String _movementWeeklyKey = 'movementWeekly';
  static const String _movementHistoryKey = 'movementHistory';
  static const String _healthConnectLinkedKey = 'healthConnectLinked';
  static const String _dailyHistoryKey = 'dailyHistory';
  static const String _weekStartKey = 'weekStart';
  static const String _livesKey = 'lives';
  static const String _streakKey = 'streak';
  static const String _lastStreakDateKey = 'lastStreakDate';
  static const String _consumedFoodsTodayKey = 'consumedFoodsToday';
  static const String _consumedFoodsYesterdayKey = 'consumedFoodsYesterday';
  static const String _initialGiftGivenKey = 'initialGiftGiven';
  static const String _themeModeKey = 'themeMode';
  static const String _lastAwardedWeekKey = 'lastAwardedWeek';
  static const String _drinkTimestampsKey = 'drinkTimestamps';

  DocumentReference? get _userDoc {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) return null;
    return FirebaseFirestore.instance.collection('users').doc(user.uid);
  }

  Stream<DocumentSnapshot>? getUserStream() {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) return null;
    return FirebaseFirestore.instance.collection('users').doc(user.uid).snapshots();
  }

  Future<void> _syncToFirestore(String key, dynamic value) async {
    try {
      final doc = _userDoc;
      if (doc != null) {
        await doc.set({key: value}, SetOptions(merge: true));
      }
    } catch (e) {
      debugPrint('Error syncing $key to Firestore: $e');
    }
  }

  Future<void> syncFromFirestore() async {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) return;
    try {
      final doc = await FirebaseFirestore.instance.collection('users').doc(user.uid).get();
      if (!doc.exists) return;
      final data = doc.data();
      if (data == null) return;

      final prefs = await SharedPreferences.getInstance();

      if (data.containsKey(_nameKey)) {
        await prefs.setString(_nameKey, data[_nameKey] as String);
      }
      if (data.containsKey(_weightKey)) {
        await prefs.setDouble(_weightKey, (data[_weightKey] as num).toDouble());
      }
      if (data.containsKey(_heightKey)) {
        await prefs.setDouble(_heightKey, (data[_heightKey] as num).toDouble());
      }
      if (data.containsKey(_reminderMinutesKey)) {
        await prefs.setInt(_reminderMinutesKey, data[_reminderMinutesKey] as int);
      }
      if (data.containsKey(_dailyGoalKey)) {
        await prefs.setInt(_dailyGoalKey, data[_dailyGoalKey] as int);
      }
      if (data.containsKey(_glassesTodayKey)) {
        await prefs.setInt(_glassesTodayKey, data[_glassesTodayKey] as int);
      }
      if (data.containsKey(_glassesYesterdayKey)) {
        await prefs.setInt(_glassesYesterdayKey, data[_glassesYesterdayKey] as int);
      }
      if (data.containsKey(_lastDrinkAtKey)) {
        await prefs.setString(_lastDrinkAtKey, data[_lastDrinkAtKey] as String);
      }
      if (data.containsKey(_lastResetKey)) {
        await prefs.setString(_lastResetKey, data[_lastResetKey] as String);
      }

      if (data.containsKey(_weeklyDataKey)) {
        final list = List<int>.from((data[_weeklyDataKey] as List).map((e) => e as int));
        await prefs.setStringList(_weeklyDataKey, list.map((e) => e.toString()).toList());
      }
      if (data.containsKey(_nutritionTodayKey)) {
        final map = Map<String, int>.from(data[_nutritionTodayKey] as Map);
        await prefs.setString(_nutritionTodayKey, jsonEncode(map));
      }
      if (data.containsKey(_nutritionGoalsKey)) {
        final map = Map<String, int>.from(data[_nutritionGoalsKey] as Map);
        await prefs.setString(_nutritionGoalsKey, jsonEncode(map));
      }
      if (data.containsKey(_nutritionYesterdayKey)) {
        final map = Map<String, int>.from(data[_nutritionYesterdayKey] as Map);
        await prefs.setString(_nutritionYesterdayKey, jsonEncode(map));
      }
      if (data.containsKey(_nutritionWeeklyKey)) {
        final list = List<int>.from((data[_nutritionWeeklyKey] as List).map((e) => e as int));
        await prefs.setStringList(_nutritionWeeklyKey, list.map((e) => e.toString()).toList());
      }
      if (data.containsKey(_movementGoalKey)) {
        await prefs.setInt(_movementGoalKey, data[_movementGoalKey] as int);
      }
      if (data.containsKey(_movementMinutesTodayKey)) {
        await prefs.setInt(_movementMinutesTodayKey, data[_movementMinutesTodayKey] as int);
      }
      if (data.containsKey(_movementStepsTodayKey)) {
        await prefs.setInt(_movementStepsTodayKey, data[_movementStepsTodayKey] as int);
      }
      if (data.containsKey(_movementYesterdayKey)) {
        await prefs.setInt(_movementYesterdayKey, data[_movementYesterdayKey] as int);
      }
      if (data.containsKey(_movementWeeklyKey)) {
        final list = List<int>.from((data[_movementWeeklyKey] as List).map((e) => e as int));
        await prefs.setStringList(_movementWeeklyKey, list.map((e) => e.toString()).toList());
      }
      if (data.containsKey(_movementHistoryKey)) {
        final list = List<String>.from(data[_movementHistoryKey] as List);
        await prefs.setStringList(_movementHistoryKey, list);
      }
      if (data.containsKey(_dailyHistoryKey)) {
        final map = Map<String, int>.from(
          (data[_dailyHistoryKey] as Map).map(
            (k, v) => MapEntry(k.toString(), (v as num).toInt()),
          ),
        );
        await prefs.setString(_dailyHistoryKey, jsonEncode(map));
      }
      if (data.containsKey(_weekStartKey)) {
        await prefs.setString(_weekStartKey, data[_weekStartKey] as String);
      }
      if (data.containsKey(_livesKey)) {
        await prefs.setInt(_livesKey, (data[_livesKey] as num).toInt());
      }
      if (data.containsKey(_streakKey)) {
        await prefs.setInt(_streakKey, (data[_streakKey] as num).toInt());
      }
      if (data.containsKey(_lastStreakDateKey)) {
        await prefs.setString(_lastStreakDateKey, data[_lastStreakDateKey] as String);
      }
      if (data.containsKey(_consumedFoodsTodayKey)) {
        await prefs.setString(_consumedFoodsTodayKey, jsonEncode(data[_consumedFoodsTodayKey]));
      }
      if (data.containsKey(_consumedFoodsYesterdayKey)) {
        await prefs.setString(_consumedFoodsYesterdayKey, jsonEncode(data[_consumedFoodsYesterdayKey]));
      }
      if (data.containsKey(_initialGiftGivenKey)) {
        await prefs.setBool(_initialGiftGivenKey, data[_initialGiftGivenKey] as bool);
      }
      if (data.containsKey(_themeModeKey)) {
        await prefs.setString(_themeModeKey, data[_themeModeKey] as String);
      }
      if (data.containsKey(_lastAwardedWeekKey)) {
        await prefs.setString(_lastAwardedWeekKey, data[_lastAwardedWeekKey] as String);
      }
      if (data.containsKey(_healthConnectLinkedKey)) {
        await prefs.setBool(_healthConnectLinkedKey, data[_healthConnectLinkedKey] as bool);
      }
    } catch (e) {
      debugPrint('Error syncing from Firestore: $e');
    }
  }

  Future<void> saveLives(int lives) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_livesKey, lives);
    await _syncToFirestore(_livesKey, lives);
  }

  Future<int> getLives() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_livesKey) ?? 3;
  }

  Future<void> saveStreak(int streak) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_streakKey, streak);
    await _syncToFirestore(_streakKey, streak);
  }

  Future<int> getStreak() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_streakKey) ?? 0;
  }

  Future<void> saveLastStreakDate(String date) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_lastStreakDateKey, date);
    await _syncToFirestore(_lastStreakDateKey, date);
  }

  Future<String?> getLastStreakDate() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_lastStreakDateKey);
  }

  Future<void> saveConsumedFoodsToday(List<Map<String, dynamic>> foods) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_consumedFoodsTodayKey, jsonEncode(foods));
    await _syncToFirestore(_consumedFoodsTodayKey, foods);
  }

  Future<List<Map<String, dynamic>>> getConsumedFoodsToday() async {
    final prefs = await SharedPreferences.getInstance();
    final str = prefs.getString(_consumedFoodsTodayKey);
    if (str == null || str.isEmpty) return [];
    try {
      final list = jsonDecode(str) as List<dynamic>;
      return list.map((e) => Map<String, dynamic>.from(e as Map)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> saveConsumedFoodsYesterday(List<Map<String, dynamic>> foods) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_consumedFoodsYesterdayKey, jsonEncode(foods));
    await _syncToFirestore(_consumedFoodsYesterdayKey, foods);
  }

  Future<List<Map<String, dynamic>>> getConsumedFoodsYesterday() async {
    final prefs = await SharedPreferences.getInstance();
    final str = prefs.getString(_consumedFoodsYesterdayKey);
    if (str == null || str.isEmpty) return [];
    try {
      final list = jsonDecode(str) as List<dynamic>;
      final now = DateTime.now();
      final yesterdayDate = DateTime(now.year, now.month, now.day).subtract(const Duration(days: 1));

      final result = <Map<String, dynamic>>[];
      for (final item in list) {
        final map = Map<String, dynamic>.from(item as Map);
        final tsStr = map['timestamp']?.toString();
        if (tsStr != null) {
          final ts = DateTime.tryParse(tsStr);
          if (ts != null) {
            final itemDate = DateTime(ts.year, ts.month, ts.day);
            if (itemDate != yesterdayDate) {
              continue; // Exclude items logged on days other than yesterday
            }
          }
        }
        result.add(map);
      }
      return result;
    } catch (_) {
      return [];
    }
  }

  Future<bool> hasGivenInitialGift() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_initialGiftGivenKey) ?? false;
  }

  Future<void> setInitialGiftGiven() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_initialGiftGivenKey, true);
    await _syncToFirestore(_initialGiftGivenKey, true);
  }

  Future<void> saveThemeMode(String mode) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_themeModeKey, mode);
    await _syncToFirestore(_themeModeKey, mode);
  }

  Future<String> getThemeMode() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_themeModeKey) ?? 'dark';
  }

  Future<void> saveLastAwardedWeek(String week) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_lastAwardedWeekKey, week);
    await _syncToFirestore(_lastAwardedWeekKey, week);
  }

  Future<String?> getLastAwardedWeek() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_lastAwardedWeekKey);
  }

  Future<void> saveDailyHistory(Map<String, int> history) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_dailyHistoryKey, jsonEncode(history));
    await _syncToFirestore(_dailyHistoryKey, history);
  }

  Future<Map<String, int>> getDailyHistory() async {
    final prefs = await SharedPreferences.getInstance();
    final value = prefs.getString(_dailyHistoryKey);
    if (value == null || value.isEmpty) return {};
    try {
      final decoded = jsonDecode(value);
      if (decoded is Map) {
        return decoded.map((k, v) => MapEntry(k.toString(), (v as num).toInt()));
      }
    } catch (_) {}
    return {};
  }

  Future<void> saveWeekStart(String weekStart) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_weekStartKey, weekStart);
    await _syncToFirestore(_weekStartKey, weekStart);
  }

  Future<String?> getWeekStart() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_weekStartKey);
  }

  Future<void> saveDrinkTimestamps(List<String> timestamps) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_drinkTimestampsKey, timestamps);
    await _syncToFirestore(_drinkTimestampsKey, timestamps);
  }

  Future<List<String>> getDrinkTimestamps() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList(_drinkTimestampsKey) ?? [];
  }

  Future<void> saveNutritionToday(Map<String, int> habits) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_nutritionTodayKey, jsonEncode(habits));
    await _syncToFirestore(_nutritionTodayKey, habits);
  }

  Future<Map<String, int>> getNutritionToday() async {
    final prefs = await SharedPreferences.getInstance();
    return _decodeNutritionMap(prefs.getString(_nutritionTodayKey));
  }

  Future<void> saveNutritionGoals(Map<String, int> goals) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_nutritionGoalsKey, jsonEncode(goals));
    await _syncToFirestore(_nutritionGoalsKey, goals);
  }

  Future<Map<String, int>> getNutritionGoals() async {
    final prefs = await SharedPreferences.getInstance();
    return _decodeNutritionMap(prefs.getString(_nutritionGoalsKey));
  }

  Future<void> saveNutritionYesterday(Map<String, int> habits) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_nutritionYesterdayKey, jsonEncode(habits));
    await _syncToFirestore(_nutritionYesterdayKey, habits);
  }

  Future<Map<String, int>> getNutritionYesterday() async {
    final prefs = await SharedPreferences.getInstance();
    return _decodeNutritionMap(prefs.getString(_nutritionYesterdayKey));
  }

  Future<void> saveNutritionWeeklyData(List<int> weeklyData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(
      _nutritionWeeklyKey,
      weeklyData.map((e) => e.toString()).toList(),
    );
    await _syncToFirestore(_nutritionWeeklyKey, weeklyData);
  }

  Future<List<int>> getNutritionWeeklyData() async {
    final prefs = await SharedPreferences.getInstance();
    final weeklyData = prefs.getStringList(_nutritionWeeklyKey);
    if (weeklyData != null) {
      return weeklyData.map((e) => int.tryParse(e) ?? 0).toList();
    }
    return List.filled(7, 0);
  }

  Map<String, int> _decodeNutritionMap(String? value) {
    if (value == null || value.isEmpty) {
      return {};
    }

    final decoded = jsonDecode(value);
    if (decoded is! Map<String, dynamic>) {
      return {};
    }

    return decoded.map((key, value) {
      final parsed = value is int ? value : int.tryParse(value.toString()) ?? 0;
      return MapEntry(key, parsed);
    });
  }

  Future<void> saveWeeklyData(List<int> weeklyData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(
      _weeklyDataKey,
      weeklyData.map((e) => e.toString()).toList(),
    );
    await _syncToFirestore(_weeklyDataKey, weeklyData);
  }

  Future<List<int>> getWeeklyData() async {
    final prefs = await SharedPreferences.getInstance();
    final weeklyData = prefs.getStringList(_weeklyDataKey);
    if (weeklyData != null) {
      return weeklyData.map((e) => int.parse(e)).toList();
    }
    return List.filled(7, 0);
  }

  Future<void> saveUserData(UserData userData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_nameKey, userData.name);
    await prefs.setDouble(_weightKey, userData.weight);
    await prefs.setDouble(_heightKey, userData.height);
    await prefs.setInt(_reminderMinutesKey, userData.reminderMinutes);

    await _syncToFirestore(_nameKey, userData.name);
    await _syncToFirestore(_weightKey, userData.weight);
    await _syncToFirestore(_heightKey, userData.height);
    await _syncToFirestore(_reminderMinutesKey, userData.reminderMinutes);
  }

  Future<UserData?> getUserData() async {
    final prefs = await SharedPreferences.getInstance();
    final weight = prefs.getDouble(_weightKey);
    final height = prefs.getDouble(_heightKey);

    if (weight != null && height != null) {
      return UserData(
        name: prefs.getString(_nameKey) ?? '',
        weight: weight,
        height: height,
        reminderMinutes: prefs.getInt(_reminderMinutesKey) ?? 60,
      );
    }
    return null;
  }

  Future<void> saveDailyGoal(int dailyGoal) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_dailyGoalKey, dailyGoal);
    await _syncToFirestore(_dailyGoalKey, dailyGoal);
  }

  Future<int> getDailyGoal() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_dailyGoalKey) ?? 0;
  }

  Future<void> saveReminderMinutes(int minutes) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_reminderMinutesKey, minutes);
    await _syncToFirestore(_reminderMinutesKey, minutes);
  }

  Future<int> getReminderMinutes() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_reminderMinutesKey) ?? 60;
  }

  Future<void> saveGlassesToday(int glasses) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_glassesTodayKey, glasses);
    await _syncToFirestore(_glassesTodayKey, glasses);
  }

  Future<int> getGlassesToday() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_glassesTodayKey) ?? 0;
  }

  Future<void> saveGlassesYesterday(int glasses) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_glassesYesterdayKey, glasses);
    await _syncToFirestore(_glassesYesterdayKey, glasses);
  }

  Future<int> getGlassesYesterday() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_glassesYesterdayKey) ?? 0;
  }

  Future<void> saveLastDrinkAt(DateTime date) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_lastDrinkAtKey, date.toIso8601String());
    await _syncToFirestore(_lastDrinkAtKey, date.toIso8601String());
  }

  Future<DateTime?> getLastDrinkAt() async {
    final prefs = await SharedPreferences.getInstance();
    final value = prefs.getString(_lastDrinkAtKey);
    if (value == null) {
      return null;
    }
    return DateTime.tryParse(value);
  }

  Future<void> clearLastDrinkAt() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_lastDrinkAtKey);
    try {
      final doc = _userDoc;
      if (doc != null) {
        await doc.update({_lastDrinkAtKey: FieldValue.delete()});
      }
    } catch (e) {
      debugPrint('Error deleting lastDrinkAt on Firestore: $e');
    }
  }

  Future<void> saveLastReset(DateTime date) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_lastResetKey, date.toIso8601String());
    await _syncToFirestore(_lastResetKey, date.toIso8601String());
  }

  Future<DateTime?> getLastReset() async {
    final prefs = await SharedPreferences.getInstance();
    final dateString = prefs.getString(_lastResetKey);
    if (dateString != null) {
      return DateTime.parse(dateString);
    }
    return null;
  }

  Future<void> saveMovementGoal(int minutes) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_movementGoalKey, minutes);
    await _syncToFirestore(_movementGoalKey, minutes);
  }

  Future<int> getMovementGoal() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_movementGoalKey) ?? 30; // Default 30 mins
  }

  Future<void> saveMovementMinutes(int minutes) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_movementMinutesTodayKey, minutes);
    await _syncToFirestore(_movementMinutesTodayKey, minutes);
  }

  Future<int> getMovementMinutes() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_movementMinutesTodayKey) ?? 0;
  }

  Future<void> saveMovementSteps(int steps) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_movementStepsTodayKey, steps);
    await _syncToFirestore(_movementStepsTodayKey, steps);
  }

  Future<int> getMovementSteps() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_movementStepsTodayKey) ?? 0;
  }

  Future<void> saveMovementYesterday(int minutes) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_movementYesterdayKey, minutes);
    await _syncToFirestore(_movementYesterdayKey, minutes);
  }

  Future<int> getMovementYesterday() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_movementYesterdayKey) ?? 0;
  }

  Future<void> saveMovementWeeklyData(List<int> weeklyData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(
      _movementWeeklyKey,
      weeklyData.map((e) => e.toString()).toList(),
    );
    await _syncToFirestore(_movementWeeklyKey, weeklyData);
  }

  Future<List<int>> getMovementWeeklyData() async {
    final prefs = await SharedPreferences.getInstance();
    final weeklyData = prefs.getStringList(_movementWeeklyKey);
    if (weeklyData != null) {
      return weeklyData.map((e) => int.tryParse(e) ?? 0).toList();
    }
    return List.filled(7, 0);
  }

  Future<void> saveMovementHistory(List<String> dates) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_movementHistoryKey, dates);
    await _syncToFirestore(_movementHistoryKey, dates);
  }

  Future<List<String>> getMovementHistory() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList(_movementHistoryKey) ?? [];
  }

  Future<void> saveHealthConnectLinked(bool linked) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_healthConnectLinkedKey, linked);
    await _syncToFirestore(_healthConnectLinkedKey, linked);
  }

  Future<bool> isHealthConnectLinked() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_healthConnectLinkedKey) ?? false;
  }

  Future<void> saveMinimalFoods(String dateKey, List<String> foods) async {
    final prefs = await SharedPreferences.getInstance();
    final key = 'minimal_foods_$dateKey';
    await prefs.setStringList(key, foods);
    await _syncToFirestore(key, foods);
  }

  Future<List<String>> getMinimalFoods(String dateKey) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList('minimal_foods_$dateKey') ?? [];
  }

  Future<void> saveMinimalCreatine(String dateKey, bool taken) async {
    final prefs = await SharedPreferences.getInstance();
    final key = 'minimal_creatine_$dateKey';
    await prefs.setBool(key, taken);
    await _syncToFirestore(key, taken);
  }

  Future<bool> getMinimalCreatine(String dateKey) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool('minimal_creatine_$dateKey') ?? false;
  }

  Future<void> clearAll() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }
}
