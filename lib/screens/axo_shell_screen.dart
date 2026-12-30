import 'package:flutter/material.dart';
import 'package:tomatelo/screens/axo_account_profile_screen.dart';
import 'package:tomatelo/screens/axo_auth_screen.dart';
import 'package:tomatelo/screens/axo_onboarding_screen.dart';
import 'package:tomatelo/screens/axo_historial_screen.dart';
import 'package:tomatelo/screens/axo_inicio_screen.dart';
import 'package:tomatelo/screens/axo_perfil_screen.dart';
import 'package:tomatelo/screens/axo_pets_screen.dart';
import 'package:tomatelo/screens/axo_ranking_screen.dart';
import 'package:tomatelo/screens/axo_recordatorios_screen.dart';
import 'package:tomatelo/screens/axo_water_calc_screen.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';

enum _SettingsPage { menu, pets, waterCalc, reminders, profile }

class AxoShellScreen extends StatefulWidget {
  final AxoStore store;

  const AxoShellScreen({super.key, required this.store});

  @override
  State<AxoShellScreen> createState() => _AxoShellScreenState();
}

class _AxoShellScreenState extends State<AxoShellScreen> {
  int _tabIndex = 0; // 0 = Inicio, 1 = Historial, 2 = Ajustes
  int _slideDirection = 1; // 1 = derecha a izquierda, -1 = izquierda a derecha
  _SettingsPage _settingsPage = _SettingsPage.menu;

  void _selectTab(int idx) {
    if (idx == _tabIndex && _settingsPage == _SettingsPage.menu) return;
    setState(() {
      _slideDirection = idx >= _tabIndex ? 1 : -1;
      _tabIndex = idx;
      _settingsPage = _SettingsPage.menu;
    });
  }

  void _openSettingsPage(_SettingsPage page) {
    setState(() {
      _slideDirection = 1;
      _settingsPage = page;
    });
  }

  void _backToSettingsMenu() {
    setState(() {
      _slideDirection = -1;
      _settingsPage = _SettingsPage.menu;
    });
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        if (!widget.store.isAuthenticated) {
          return AxoAuthScreen(store: widget.store);
        }

        if (!widget.store.hasCompletedOnboarding) {
          return AxoOnboardingScreen(store: widget.store);
        }

        Widget activeBody;
        if (_tabIndex == 0) {
          activeBody = AxoInicioScreen(store: widget.store);
        } else if (_tabIndex == 1) {
          activeBody = AxoHistorialScreen(store: widget.store);
        } else if (_tabIndex == 2) {
          activeBody = AxoRankingScreen(store: widget.store);
        } else {
          switch (_settingsPage) {
            case _SettingsPage.pets:
              activeBody = AxoPetsScreen(
                store: widget.store,
                onBack: _backToSettingsMenu,
              );
              break;
            case _SettingsPage.waterCalc:
              activeBody = AxoWaterCalcScreen(
                store: widget.store,
                onBack: _backToSettingsMenu,
              );
              break;
            case _SettingsPage.reminders:
              activeBody = AxoRecordatoriosScreen(
                store: widget.store,
                onBack: _backToSettingsMenu,
              );
              break;
            case _SettingsPage.profile:
              activeBody = AxoAccountProfileScreen(
                store: widget.store,
                onBack: _backToSettingsMenu,
              );
              break;
            case _SettingsPage.menu:
              activeBody = AxoPerfilScreen(
                store: widget.store,
                onOpenPets: () => _openSettingsPage(_SettingsPage.pets),
                onOpenWaterCalc: () =>
                    _openSettingsPage(_SettingsPage.waterCalc),
                onOpenReminders: () =>
                    _openSettingsPage(_SettingsPage.reminders),
                onOpenProfile: () => _openSettingsPage(_SettingsPage.profile),
              );
              break;
          }
        }

        final pageKey = ValueKey<String>('$_tabIndex-${_settingsPage.name}');

        return Scaffold(
          backgroundColor: AxoColors.surface,
          body: SafeArea(
            child: Stack(
              children: [
                Positioned.fill(
                  child: AnimatedSwitcher(
                    duration: const Duration(milliseconds: 300),
                    switchInCurve: Curves.easeOutBack,
                    switchOutCurve: Curves.easeInCubic,
                    transitionBuilder: (child, animation) {
                      final isIncoming = child.key == pageKey;
                      final offsetTween = Tween<Offset>(
                        begin: Offset(
                          isIncoming
                              ? 0.14 * _slideDirection
                              : -0.14 * _slideDirection,
                          0.02,
                        ),
                        end: Offset.zero,
                      );
                      final scaleTween = Tween<double>(
                        begin: 0.96,
                        end: 1.0,
                      );
                      return FadeTransition(
                        opacity: animation,
                        child: SlideTransition(
                          position: offsetTween.animate(animation),
                          child: ScaleTransition(
                            scale: scaleTween.animate(animation),
                            child: child,
                          ),
                        ),
                      );
                    },
                    child: KeyedSubtree(
                      key: pageKey,
                      child: activeBody,
                    ),
                  ),
                ),
                Positioned(
                  left: 16,
                  right: 16,
                  bottom: 14,
                  child: Center(
                    child: AxoBottomNav(
                      activeIndex: _tabIndex,
                      onSelect: _selectTab,
                    ),
                  ),
                ),
                if (widget.store.newsBannerTitle != null)
                  Positioned(
                    top: 14,
                    left: 16,
                    right: 16,
                    child: Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 380),
                        child: GestureDetector(
                          onTap: widget.store.dismissNewsBanner,
                          child: McPanel(
                            padding: const EdgeInsets.all(12),
                            highlightBorder: AxoColors.tertiary,
                            child: Row(
                              children: [
                                Icon(
                                  widget.store.newsBannerIcon == 'workspace_premium'
                                      ? Icons.workspace_premium_rounded
                                      : widget.store.newsBannerIcon == 'local_fire_department'
                                          ? Icons.local_fire_department_rounded
                                          : widget.store.newsBannerIcon == 'lock_open'
                                              ? Icons.lock_open_rounded
                                              : Icons.campaign_rounded,
                                  color: AxoColors.tertiary,
                                  size: 20,
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Text(
                                        widget.store.newsBannerTitle!,
                                        style: AxoColors.pixel(
                                          size: 9.5,
                                          color: AxoColors.tertiary,
                                        ),
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        widget.store.newsBannerMessage ?? '',
                                        style: AxoColors.jakarta(
                                          size: 11.5,
                                          color: AxoColors.onSurface,
                                        ),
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
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}
