import 'dart:async';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';
import 'package:tomatelo/widgets/pixel_water_splash.dart';

class LeaderboardEntry {
  final String uid;
  final String displayName;
  final String petType;
  final String petName;
  final String petPrimaryColor;
  final String petSecondaryColor;
  final String humanOutfit;
  final String humanSkinColor;
  final String humanGender;
  final String humanHairColor;
  final int currentStreak;
  final int bestStreak;
  final int todayPercent;
  final int cheersCount;
  final int rank;
  final bool isSelf;

  const LeaderboardEntry({
    required this.uid,
    required this.displayName,
    required this.petType,
    required this.petName,
    required this.petPrimaryColor,
    required this.petSecondaryColor,
    required this.humanOutfit,
    required this.humanSkinColor,
    required this.humanGender,
    required this.humanHairColor,
    required this.currentStreak,
    required this.bestStreak,
    required this.todayPercent,
    required this.cheersCount,
    this.rank = 1,
    this.isSelf = false,
  });

  LeaderboardEntry copyWith({
    int? rank,
    bool? isSelf,
    int? cheersCount,
    String? displayName,
    String? petType,
    String? petName,
    String? petPrimaryColor,
    String? petSecondaryColor,
    String? humanOutfit,
    String? humanSkinColor,
    String? humanGender,
    String? humanHairColor,
    int? currentStreak,
    int? bestStreak,
    int? todayPercent,
  }) {
    return LeaderboardEntry(
      uid: uid,
      displayName: displayName ?? this.displayName,
      petType: petType ?? this.petType,
      petName: petName ?? this.petName,
      petPrimaryColor: petPrimaryColor ?? this.petPrimaryColor,
      petSecondaryColor: petSecondaryColor ?? this.petSecondaryColor,
      humanOutfit: humanOutfit ?? this.humanOutfit,
      humanSkinColor: humanSkinColor ?? this.humanSkinColor,
      humanGender: humanGender ?? this.humanGender,
      humanHairColor: humanHairColor ?? this.humanHairColor,
      currentStreak: currentStreak ?? this.currentStreak,
      bestStreak: bestStreak ?? this.bestStreak,
      todayPercent: todayPercent ?? this.todayPercent,
      cheersCount: cheersCount ?? this.cheersCount,
      rank: rank ?? this.rank,
      isSelf: isSelf ?? this.isSelf,
    );
  }
}

class AxoRankingScreen extends StatefulWidget {
  final AxoStore store;

  const AxoRankingScreen({super.key, required this.store});

  @override
  State<AxoRankingScreen> createState() => _AxoRankingScreenState();
}

class _AxoRankingScreenState extends State<AxoRankingScreen> {
  StreamSubscription<QuerySnapshot<Map<String, dynamic>>>? _sub;
  List<LeaderboardEntry> _remoteEntries = [];
  bool _loading = true;
  String? _flashingCheerUid;
  int _moodTick = 0;
  Timer? _moodTimer;

  @override
  void initState() {
    super.initState();
    _subscribeLeaderboard();
    _moodTimer = Timer.periodic(const Duration(milliseconds: 2600), (_) {
      if (mounted) setState(() => _moodTick = (_moodTick + 1) % 3);
    });
  }

  AxoMood _loopMood(int rank) {
    const moods = [AxoMood.radiant, AxoMood.steady, AxoMood.thirsty];
    return moods[(_moodTick + rank) % 3];
  }

  void _subscribeLeaderboard() {
    final s = widget.store;
    final canQueryCloud = s.authMode == AxoAuthMode.account &&
        s.accountUid != null &&
        !s.accountUid!.startsWith('local_');

    if (!canQueryCloud) {
      _loading = false;
      return;
    }

    try {
      _sub = FirebaseFirestore.instance
          .collection('leaderboard')
          .orderBy('bestStreak', descending: true)
          .limit(100)
          .snapshots()
          .listen(
        (snap) {
          final tk = widget.store.todayKey;
          final items = snap.docs.map((doc) {
            final raw = doc.data();
            final isToday = (raw['todayDate'] as String?) == tk;
            return LeaderboardEntry(
              uid: doc.id,
              displayName: (raw['displayName'] as String?) ?? 'Jugador',
              petType: (raw['petType'] as String?) ?? 'droplet',
              petName: (raw['petName'] as String?) ?? 'Axo',
              petPrimaryColor:
                  (raw['petPrimaryColor'] as String?) ?? '#22D3EE',
              petSecondaryColor:
                  (raw['petSecondaryColor'] as String?) ?? '#CEBDFF',
              humanOutfit: (raw['humanOutfit'] as String?) ?? 'hoodie',
              humanSkinColor:
                  (raw['humanSkinColor'] as String?) ?? '#FFDDB5',
              humanGender: (raw['humanGender'] as String?) ?? 'male',
              humanHairColor:
                  (raw['humanHairColor'] as String?) ?? '#3B2F2F',
              currentStreak: (raw['currentStreak'] as num?)?.toInt() ?? 0,
              bestStreak: (raw['bestStreak'] as num?)?.toInt() ?? 0,
              todayPercent: isToday
                  ? ((raw['todayPercent'] as num?)?.toInt() ?? 0)
                  : 0,
              cheersCount: (raw['cheersCount'] as num?)?.toInt() ?? 0,
            );
          }).toList();

          if (mounted) {
            setState(() {
              _remoteEntries = items;
              _loading = false;
            });
          }
        },
        onError: (_) {
          if (mounted) setState(() => _loading = false);
        },
      );
    } catch (_) {
      _loading = false;
    }
  }

  @override
  void dispose() {
    _moodTimer?.cancel();
    _sub?.cancel();
    super.dispose();
  }

  List<LeaderboardEntry> _buildRankedList() {
    final s = widget.store;
    final myUid = s.accountUid ?? 'guest_self';
    final list = List<LeaderboardEntry>.from(_remoteEntries);

    final selfEntry = LeaderboardEntry(
      uid: myUid,
      displayName: s.userName.trim().isEmpty ? 'Jugador' : s.userName.trim(),
      petType: s.petType,
      petName: s.petDisplayName,
      petPrimaryColor: s.petPrimaryColor,
      petSecondaryColor: s.petSecondaryColor,
      humanOutfit: s.humanOutfit,
      humanSkinColor: s.humanSkinColor,
      humanGender: s.humanGender,
      humanHairColor: s.humanHairColor,
      currentStreak: s.streakDays,
      bestStreak: s.bestStreakDays,
      todayPercent: s.progressPercent,
      cheersCount: 0,
      isSelf: true,
    );

    final idx = list.indexWhere((e) => e.uid == myUid);
    if (idx >= 0) {
      list[idx] = selfEntry.copyWith(cheersCount: list[idx].cheersCount);
    } else {
      list.add(selfEntry);
    }

    list.sort((a, b) {
      if (b.bestStreak != a.bestStreak) {
        return b.bestStreak.compareTo(a.bestStreak);
      }
      if (b.currentStreak != a.currentStreak) {
        return b.currentStreak.compareTo(a.currentStreak);
      }
      if (b.todayPercent != a.todayPercent) {
        return b.todayPercent.compareTo(a.todayPercent);
      }
      return a.displayName.compareTo(b.displayName);
    });

    return List.generate(
      list.length,
      (i) => list[i].copyWith(
        rank: i + 1,
        isSelf: list[i].uid == myUid,
      ),
    );
  }

  (Color bg, Color fg, Color border) _streakColors(int days) {
    if (days >= 30) {
      return (
        const Color(0xFFB45309),
        const Color(0xFFFEF08A),
        const Color(0xFFFDE047),
      );
    } else if (days >= 20) {
      return (
        const Color(0xFF475569),
        const Color(0xFFF8FAFC),
        const Color(0xFFE2E8F0),
      );
    } else if (days >= 10) {
      return (
        const Color(0xFF92400E),
        const Color(0xFFFDE68A),
        const Color(0xFFF59E0B),
      );
    }
    return (
      AxoColors.secondaryContainer,
      AxoColors.onSecondaryContainer,
      AxoColors.secondary,
    );
  }

  Future<void> _handleCheer(BuildContext btnCtx, LeaderboardEntry target) async {
    HapticFeedback.mediumImpact();
    PixelWaterSplash.trigger(btnCtx);
    setState(() => _flashingCheerUid = target.uid);
    Future.delayed(const Duration(milliseconds: 850), () {
      if (mounted && _flashingCheerUid == target.uid) {
        setState(() => _flashingCheerUid = null);
      }
    });
    await widget.store.sendCheer(target.uid);
  }

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final ranked = _buildRankedList();
    final top1 = ranked.isNotEmpty ? ranked[0] : null;
    final top2 = ranked.length > 1 ? ranked[1] : null;
    final top3 = ranked.length > 2 ? ranked[2] : null;

    final selfIdx = ranked.indexWhere((u) => u.isSelf);
    final selfUser = selfIdx >= 0 ? ranked[selfIdx] : null;
    final showStickySelf = selfUser != null && selfUser.rank > 10;

    return Stack(
      children: [
        SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(20, 20, 20, showStickySelf ? 190 : 118),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Header
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Ranking',
                              style: AxoColors.pixel(
                                size: 19,
                                color: AxoColors.onSurface,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              'Clasificación de rachas (80%+ diario)',
                              style: AxoColors.jakarta(
                                size: 12,
                                weight: FontWeight.w500,
                                color: AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          AxoThemeToggleButton(
                            isDarkMode: store.effectiveIsDarkMode,
                            onToggle: store.toggleTheme,
                          ),
                          const SizedBox(width: 8),
                          AxoStreakBadge(days: store.streakDays),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),

                  if (store.authMode == AxoAuthMode.guest) ...[
                    McPanel(
                      padding: const EdgeInsets.all(12),
                      fillColor: AxoColors.surfaceContainerLow,
                      child: Text(
                        'Estás en modo invitado. Inicia sesión en Ajustes → Perfil para competir en vivo con otros jugadores.',
                        style: AxoColors.jakarta(
                          size: 12,
                          color: AxoColors.onSurfaceVariant,
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],

                  // Podio Top 3 (#2 Plata | #1 Oro | #3 Bronce)
                  McPanel(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                'PODIO TOP 3',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: AxoColors.pixel(
                                  size: 10.5,
                                  color: AxoColors.tertiary,
                                ),
                              ),
                            ),
                            const SizedBox(width: 6),
                            Flexible(
                              child: Text(
                                'Desempate: % hoy',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                textAlign: TextAlign.right,
                                style: AxoColors.jakarta(
                                  size: 10.5,
                                  color: AxoColors.onSurfaceVariant,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Expanded(child: _buildPodiumSlot(top2, 2)),
                            const SizedBox(width: 8),
                            Expanded(child: _buildPodiumSlot(top1, 1)),
                            const SizedBox(width: 8),
                            Expanded(child: _buildPodiumSlot(top3, 3)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),

                  // Tabla general
                  McPanel(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                'Tabla (${ranked.length})',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: AxoColors.pixel(size: 11),
                              ),
                            ),
                            const SizedBox(width: 6),
                            Flexible(
                              child: Text(
                                '💧 = ¡Salud!',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                textAlign: TextAlign.right,
                                style: AxoColors.jakarta(
                                  size: 10.5,
                                  color: AxoColors.onSurfaceVariant,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        if (_loading && ranked.length <= 1)
                          Padding(
                            padding: const EdgeInsets.symmetric(vertical: 20),
                            child: Text(
                              'CARGANDO RANKING...',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 11,
                                color: AxoColors.primary,
                              ),
                            ),
                          )
                        else
                          ...ranked
                              .take(50)
                              .map((u) => Padding(
                                    padding: const EdgeInsets.only(bottom: 8),
                                    child: _buildUserRow(u),
                                  )),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),

        // Barra fija inferior si el usuario actual quedó fuera del Top 10
        if (showStickySelf)
          Positioned(
            left: 16,
            right: 16,
            bottom: 84,
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: McPanel(
                  padding: const EdgeInsets.all(8),
                  highlightBorder: AxoColors.primary,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Padding(
                        padding: const EdgeInsets.only(left: 4, bottom: 4),
                        child: Text(
                          'TU POSICIÓN ACTUAL',
                          style: AxoColors.pixel(
                            size: 9,
                            color: AxoColors.primary,
                          ),
                        ),
                      ),
                      _buildUserRow(selfUser),
                    ],
                  ),
                ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildPodiumSlot(LeaderboardEntry? user, int place) {
    final double pedestalH = place == 1 ? 62 : (place == 2 ? 46 : 38);
    final Color medalBorder = place == 1
        ? const Color(0xFFFACC15)
        : (place == 2 ? const Color(0xFFCBD5E1) : const Color(0xFFF59E0B));
    final Color pedestalBg = place == 1
        ? const Color(0x55B45309)
        : (place == 2 ? const Color(0x55475569) : const Color(0x5592400E));

    if (user == null) {
      return Opacity(
        opacity: 0.45,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 46,
              height: 46,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: AxoColors.surfaceContainerLowest,
                border: Border.all(color: AxoColors.outlineVariant, width: 2),
              ),
              child: Text(
                '?',
                style: AxoColors.pixel(size: 11, color: AxoColors.outline),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              'Libre',
              style: AxoColors.pixel(size: 9, color: AxoColors.outline),
            ),
            const SizedBox(height: 6),
            Container(
              height: pedestalH,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: AxoColors.surfaceContainerLow,
                border: Border.all(color: AxoColors.outlineVariant, width: 2),
              ),
              child: Text(
                '#$place',
                style: AxoColors.pixel(size: 11, color: AxoColors.outline),
              ),
            ),
          ],
        ),
      );
    }

    final pill = _streakColors(user.bestStreak);

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        CustomPaint(
          size: const Size(20, 14),
          painter: _PixelCrownPainter(rank: place),
        ),
        const SizedBox(height: 4),
        Container(
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(
            color: AxoColors.surfaceContainerLowest,
            border: Border.all(
              color: user.isSelf ? AxoColors.primary : medalBorder,
              width: 2,
            ),
          ),
          child: AxoPixelSprite(
            mood: _loopMood(user.rank),
            petType: user.petType,
            primaryHex: user.petPrimaryColor,
            secondaryHex: user.petSecondaryColor,
            humanOutfit: user.humanOutfit,
            humanSkinHex: user.humanSkinColor,
            humanGender: user.humanGender,
            humanHairHex: user.humanHairColor,
            size: 42,
            animate: true,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          '${user.displayName}${user.isSelf ? ' (Tú)' : ''}',
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: AxoColors.pixel(size: 9, color: AxoColors.onSurface),
        ),
        Text(
          '${user.petName} · ${user.todayPercent}%',
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: AxoColors.jakarta(
            size: 10,
            color: AxoColors.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 4),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
          decoration: BoxDecoration(
            color: pill.$1,
            border: Border.all(color: pill.$3, width: 1.5),
          ),
          child: Text(
            '🔥 ${user.bestStreak}d',
            style: AxoColors.pixel(size: 8.5, color: pill.$2),
          ),
        ),
        const SizedBox(height: 5),
        Container(
          height: pedestalH,
          width: double.infinity,
          decoration: BoxDecoration(
            color: pedestalBg,
            border: Border.all(color: medalBorder, width: 2),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                '#$place',
                style: AxoColors.pixel(size: 11, color: medalBorder),
              ),
              if (user.cheersCount > 0)
                Text(
                  '💧 ${user.cheersCount}',
                  style: AxoColors.mono(size: 9, color: AxoColors.primary),
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildUserRow(LeaderboardEntry user) {
    final pill = _streakColors(user.bestStreak);
    final hasCheered = widget.store.hasCheeredToday(user.uid);
    final isFlashing = _flashingCheerUid == user.uid;

    Color rankBg = AxoColors.surfaceContainerLowest;
    Color rankFg = AxoColors.onSurfaceVariant;
    Color rankBorder = AxoColors.outlineVariant;
    if (user.rank == 1) {
      rankBg = const Color(0xFFB45309);
      rankFg = const Color(0xFFFEF08A);
      rankBorder = const Color(0xFFFDE047);
    } else if (user.rank == 2) {
      rankBg = const Color(0xFF475569);
      rankFg = const Color(0xFFF8FAFC);
      rankBorder = const Color(0xFFE2E8F0);
    } else if (user.rank == 3) {
      rankBg = const Color(0xFF92400E);
      rankFg = const Color(0xFFFDE68A);
      rankBorder = const Color(0xFFF59E0B);
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
      decoration: BoxDecoration(
        color: user.isSelf
            ? AxoColors.primaryContainer.withValues(alpha: 0.14)
            : AxoColors.surfaceContainerLow,
        border: Border.all(
          color: user.isSelf ? AxoColors.primary : AxoColors.outlineVariant,
          width: user.isSelf ? 2 : 1.5,
        ),
      ),
      child: Row(
        children: [
          Container(
            constraints: const BoxConstraints(minWidth: 30),
            padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 4),
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: rankBg,
              border: Border.all(color: rankBorder, width: 1.5),
            ),
            child: Text(
              '#${user.rank}',
              style: AxoColors.pixel(size: 9.5, color: rankFg),
            ),
          ),
          const SizedBox(width: 8),
          Container(
            padding: const EdgeInsets.all(2),
            decoration: BoxDecoration(
              color: AxoColors.surfaceContainerLowest,
              border: Border.all(color: AxoColors.outlineVariant, width: 1.5),
            ),
            child: AxoPixelSprite(
              mood: _loopMood(user.rank),
              petType: user.petType,
              primaryHex: user.petPrimaryColor,
              secondaryHex: user.petSecondaryColor,
              humanOutfit: user.humanOutfit,
              humanSkinHex: user.humanSkinColor,
              humanGender: user.humanGender,
              humanHairHex: user.humanHairColor,
              size: 34,
              animate: false,
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        user.displayName,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AxoColors.pixel(
                          size: 10.5,
                          color: AxoColors.onSurface,
                        ),
                      ),
                    ),
                    if (user.isSelf) ...[
                      const SizedBox(width: 5),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 4,
                          vertical: 1,
                        ),
                        decoration: BoxDecoration(
                          color: AxoColors.secondaryContainer,
                          border: Border.all(
                            color: AxoColors.secondary,
                            width: 1,
                          ),
                        ),
                        child: Text(
                          'TÚ',
                          style: AxoColors.pixel(
                            size: 8,
                            color: AxoColors.onSecondaryContainer,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
                const SizedBox(height: 2),
                Text(
                  '${user.petName} • Hoy ${user.todayPercent}%',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AxoColors.jakarta(
                    size: 11,
                    color: AxoColors.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 6),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
            decoration: BoxDecoration(
              color: pill.$1,
              border: Border.all(color: pill.$3, width: 1.5),
            ),
            child: Text(
              '🔥 ${user.bestStreak}d',
              style: AxoColors.pixel(size: 9.5, color: pill.$2),
            ),
          ),
          const SizedBox(width: 6),
          if (user.isSelf)
            Container(
              constraints: const BoxConstraints(minWidth: 42),
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 5),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: AxoColors.surfaceContainerLowest,
                border: Border.all(color: AxoColors.outlineVariant, width: 1.5),
              ),
              child: Text(
                '💧 ${user.cheersCount}',
                style: AxoColors.mono(size: 10, color: AxoColors.primary),
              ),
            )
          else
            Builder(
              builder: (btnCtx) => McButton(
                selected: isFlashing,
                onTap: hasCheered ? null : () => _handleCheer(btnCtx, user),
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 5),
                child: Text(
                  hasCheered ? '💧 ${user.cheersCount > 0 ? user.cheersCount : 1}' : '💧 +1',
                  style: AxoColors.pixel(
                    size: 8.5,
                    color: isFlashing
                        ? AxoColors.onPrimaryContainer
                        : (hasCheered ? AxoColors.primary : AxoColors.onSurface),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _PixelCrownPainter extends CustomPainter {
  final int rank;

  _PixelCrownPainter({required this.rank});

  @override
  void paint(Canvas canvas, Size size) {
    final u = size.width / 16.0;
    final Color mainCol = rank == 1
        ? const Color(0xFFFACC15)
        : (rank == 2 ? const Color(0xFFCBD5E1) : const Color(0xFFF59E0B));
    final Color lightCol = rank == 1
        ? const Color(0xFFFEF08A)
        : (rank == 2 ? const Color(0xFFF8FAFC) : const Color(0xFFFDE68A));
    final Color darkCol = rank == 1
        ? const Color(0xFFB45309)
        : (rank == 2 ? const Color(0xFF475569) : const Color(0xFF92400E));
    final Color gemCol = rank == 1
        ? const Color(0xFF22D3EE)
        : (rank == 2 ? const Color(0xFF38BDF8) : const Color(0xFFFB923C));

    void px(int x, int y, int w, int h, Color c) {
      final p = Paint()
        ..color = c
        ..isAntiAlias = false;
      canvas.drawRect(Rect.fromLTWH(x * u, y * u, w * u + 0.2, h * u + 0.2), p);
    }

    px(1, 2, 2, 7, const Color(0xFF0A0E13));
    px(7, 1, 2, 8, const Color(0xFF0A0E13));
    px(13, 2, 2, 7, const Color(0xFF0A0E13));
    px(1, 4, 14, 7, const Color(0xFF0A0E13));

    px(2, 3, 2, 5, mainCol);
    px(7, 2, 2, 6, lightCol);
    px(12, 3, 2, 5, mainCol);
    px(2, 5, 12, 4, mainCol);
    px(2, 9, 12, 1, darkCol);
    px(7, 6, 2, 2, gemCol);
  }

  @override
  bool shouldRepaint(covariant _PixelCrownPainter oldDelegate) =>
      oldDelegate.rank != rank;
}
