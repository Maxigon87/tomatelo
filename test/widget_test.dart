import 'dart:ui';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:tomatelo/main.dart';
import 'package:tomatelo/services/axo_store.dart';

void main() {
  testWidgets('Axo app renders Auth, 4 tabs and Settings category screens', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(390, 884);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(() {
      tester.view.resetPhysicalSize();
      tester.view.resetDevicePixelRatio();
    });

    SharedPreferences.setMockInitialValues({});
    final store = AxoStore();
    await store.load();

    await tester.pumpWidget(TomateloApp(store: store));
    await tester.pump(const Duration(milliseconds: 200));

    expect(find.text('AXO HIDRATACIÓN'), findsOneWidget);
    await tester.tap(find.text('INICIAR COMO INVITADO'));
    await tester.pump(const Duration(milliseconds: 450));

    // Completa los 4 pasos del Onboarding inicial
    expect(find.text('¿Cuánto pesas?'), findsOneWidget);
    await tester.tap(find.text('SIGUIENTE'));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('¿Cuál es tu altura?'), findsOneWidget);
    await tester.tap(find.text('SIGUIENTE'));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('Horarios de sueño'), findsOneWidget);
    await tester.tap(find.text('SIGUIENTE'));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('¿Cada cuánto te avisamos?'), findsOneWidget);
    await tester.tap(find.text('¡EMPEZAR!'));
    await tester.pump(const Duration(milliseconds: 450));

    expect(find.text('¡Hola, Sofía!'), findsOneWidget);
    await tester.tap(find.text('+250 ml'));
    await tester.pump(const Duration(milliseconds: 700));
    expect(store.currentMl, 250);

    await tester.tap(find.text('Historial'));
    await tester.pump(const Duration(milliseconds: 450));
    expect(find.text('Tu progreso'), findsOneWidget);

    await tester.tap(find.text('Ranking'));
    await tester.pump(const Duration(milliseconds: 450));
    expect(find.text('PODIO TOP 3'), findsOneWidget);

    await tester.tap(find.text('Ajustes'));
    await tester.pump(const Duration(milliseconds: 450));
    expect(find.text('Configuración'), findsOneWidget);
    expect(find.text('MASCOTAS'), findsOneWidget);
    expect(find.text('CALCULAR AGUA'), findsOneWidget);
    expect(find.text('RECORDATORIOS'), findsOneWidget);
    expect(find.text('PERFIL'), findsOneWidget);

    await tester.tap(find.text('MASCOTAS'));
    await tester.pump(const Duration(milliseconds: 450));
    expect(find.text('Elige y personaliza tu única mascota activa'), findsOneWidget);

    await tester.tap(find.text('Gato'));
    await tester.pump(const Duration(milliseconds: 200));
    expect(store.petType, 'droplet'); // Aún no guardado
    await tester.ensureVisible(find.text('GUARDAR CAMBIOS'));
    await tester.tap(find.text('GUARDAR CAMBIOS'));
    await tester.pump(const Duration(milliseconds: 200));
    expect(store.petType, 'cat');
  });

  test('Calibrated water calculation matches reference table and 100ml rounding', () {
    // Mujer (57.5 kg, 1.60 m) — Normal: 1.7 L | 1.8 L | 2.0 L
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 57.5,
        heightCm: 160,
        sex: 'female',
        activityBonus: 0,
        isHeat: false,
      ),
      1700,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 57.5,
        heightCm: 160,
        sex: 'female',
        activityBonus: 300,
        isHeat: false,
      ),
      1800,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 57.5,
        heightCm: 160,
        sex: 'female',
        activityBonus: 600,
        isHeat: false,
      ),
      2000,
    );

    // Mujer (57.5 kg, 1.60 m) — Verano/calor: 2.1 L | 2.3 L | 2.5 L
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 57.5,
        heightCm: 160,
        sex: 'female',
        activityBonus: 0,
        isHeat: true,
      ),
      2100,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 57.5,
        heightCm: 160,
        sex: 'female',
        activityBonus: 300,
        isHeat: true,
      ),
      2300,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 57.5,
        heightCm: 160,
        sex: 'female',
        activityBonus: 600,
        isHeat: true,
      ),
      2500,
    );

    // Hombre (70 kg, 1.72 m) — Normal: 2.0 L | 2.2 L | 2.4 L
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 70,
        heightCm: 172,
        sex: 'male',
        activityBonus: 0,
        isHeat: false,
      ),
      2000,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 70,
        heightCm: 172,
        sex: 'male',
        activityBonus: 300,
        isHeat: false,
      ),
      2200,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 70,
        heightCm: 172,
        sex: 'male',
        activityBonus: 600,
        isHeat: false,
      ),
      2400,
    );

    // Hombre (70 kg, 1.72 m) — Verano/calor: 2.5 L | 2.7 L | 2.9 L
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 70,
        heightCm: 172,
        sex: 'male',
        activityBonus: 0,
        isHeat: true,
      ),
      2500,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 70,
        heightCm: 172,
        sex: 'male',
        activityBonus: 300,
        isHeat: true,
      ),
      2700,
    );
    expect(
      AxoStore.calculateWaterGoalMl(
        weightKg: 70,
        heightCm: 172,
        sex: 'male',
        activityBonus: 600,
        isHeat: true,
      ),
      2900,
    );
  });
}
