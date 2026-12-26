import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class AxoPerfilScreen extends StatelessWidget {
  final AxoStore store;
  final VoidCallback onOpenPets;
  final VoidCallback onOpenWaterCalc;
  final VoidCallback onOpenReminders;
  final VoidCallback onOpenProfile;

  const AxoPerfilScreen({
    super.key,
    required this.store,
    required this.onOpenPets,
    required this.onOpenWaterCalc,
    required this.onOpenReminders,
    required this.onOpenProfile,
  });

  @override
  Widget build(BuildContext context) {
    final reminderSubtitle = store.remindersEnabled
        ? '${store.wakeTime} – ${store.sleepTime} · ${store.reminderFrequency}'
        : 'Desactivados';

    final goalLiters = (store.baseGoalMl / 1000).toStringAsFixed(1);

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Configuración',
                    style: AxoColors.pixel(
                      size: 19,
                      color: AxoColors.onSurface,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    'Elige una categoría para personalizar tu app',
                    style: AxoColors.jakarta(
                      size: 12,
                      weight: FontWeight.w500,
                      color: AxoColors.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 22),

              // Categoría 1: MASCOTAS
              _SettingsCategoryButton(
                title: 'MASCOTAS',
                subtitle:
                    'Mascota activa: ${store.petDisplayName} · Nombre, colores y ropa',
                accentColor: AxoColors.primary,
                leading: AxoPixelSprite(
                  mood: AxoMood.steady,
                  petType: store.petType,
                  primaryHex: store.petPrimaryColor,
                  secondaryHex: store.petSecondaryColor,
                  humanOutfit: store.humanOutfit,
                  humanSkinHex: store.humanSkinColor,
                  size: 32,
                  animate: false,
                ),
                onTap: onOpenPets,
              ),
              const SizedBox(height: 14),

              // Categoría 2: CALCULAR AGUA
              _SettingsCategoryButton(
                title: 'CALCULAR AGUA',
                subtitle:
                    'Meta: $goalLiters L · Vaso ${store.presetVaso} / Botella ${store.presetBotella} / Termo ${store.presetTermo} ml',
                accentColor: AxoColors.primaryContainer,
                leading: const Icon(
                  Icons.calculate_outlined,
                  size: 24,
                  color: AxoColors.primary,
                ),
                onTap: onOpenWaterCalc,
              ),
              const SizedBox(height: 14),

              // Categoría 3: RECORDATORIOS
              _SettingsCategoryButton(
                title: 'RECORDATORIOS',
                subtitle: reminderSubtitle,
                accentColor: AxoColors.secondary,
                leading: const Icon(
                  Icons.notifications_active_outlined,
                  size: 22,
                  color: AxoColors.secondary,
                ),
                onTap: onOpenReminders,
              ),
              const SizedBox(height: 14),

              // Categoría 4: PERFIL
              _SettingsCategoryButton(
                title: 'PERFIL',
                subtitle: store.authMode == AxoAuthMode.account
                    ? '${store.userName} · ${store.accountEmail ?? 'Cuenta'}'
                    : '${store.userName} · Modo invitado',
                accentColor: AxoColors.tertiary,
                leading: const Icon(
                  Icons.person_outline_rounded,
                  size: 24,
                  color: AxoColors.tertiary,
                ),
                onTap: onOpenProfile,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SettingsCategoryButton extends StatelessWidget {
  final String title;
  final String subtitle;
  final Color accentColor;
  final Widget leading;
  final VoidCallback onTap;

  const _SettingsCategoryButton({
    required this.title,
    required this.subtitle,
    required this.accentColor,
    required this.leading,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return McButton(
      baseColor: AxoColors.surfaceContainer,
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
      onTap: onTap,
      child: Row(
        children: [
          Container(
            width: 46,
            height: 46,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: AxoColors.surfaceContainerLowest,
              border: Border.all(
                color: accentColor.withValues(alpha: 0.75),
                width: 2,
              ),
            ),
            child: leading,
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AxoColors.pixel(
                    size: 13,
                    color: AxoColors.onSurface,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  subtitle,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: AxoColors.jakarta(
                    size: 12,
                    weight: FontWeight.w500,
                    color: AxoColors.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          const Icon(
            Icons.chevron_right_rounded,
            color: AxoColors.onSurfaceVariant,
          ),
        ],
      ),
    );
  }
}
