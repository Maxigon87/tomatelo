import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import '../theme/axo_theme.dart';
import '../widgets/axo_pixel_sprite.dart';
import '../widgets/mc_ui.dart';

class AxoAdminScreen extends StatefulWidget {
  const AxoAdminScreen({super.key});

  @override
  State<AxoAdminScreen> createState() => _AxoAdminScreenState();
}

class _AxoAdminScreenState extends State<AxoAdminScreen> {
  static const _unlockablePets = [
    ('spiderman', 'Spider-Man'),
    ('jake', 'Jake'),
    ('finn', 'Finn'),
    ('astrocat', 'Gato Cósmico'),
    ('bmo', 'BMO'),
  ];

  final _searchCtrl = TextEditingController();
  List<Map<String, dynamic>> _users = [];
  bool _loading = true;
  String _search = '';

  @override
  void initState() {
    super.initState();
    _loadUsers();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadUsers() async {
    try {
      final results = await Future.wait([
        FirebaseFirestore.instance.collection('axo_users').get(),
        FirebaseFirestore.instance.collection('leaderboard').get(),
      ]);
      final usersSnap = results[0];
      final lbSnap = results[1];
      final lbMap = <String, Map<String, dynamic>>{};
      for (final d in lbSnap.docs) {
        lbMap[d.id] = d.data();
      }
      final list = <Map<String, dynamic>>[];
      for (final d in usersSnap.docs) {
        final u = d.data();
        final lb = lbMap[d.id] ?? {};
        list.add({
          'uid': d.id,
          'email': (u['email'] ?? lb['email'] ?? '').toString(),
          'displayName': (u['userName'] ?? lb['displayName'] ?? 'Jugador').toString(),
          'petType': (u['petType'] ?? lb['petType'] ?? 'droplet').toString(),
          'petPrimaryColor': (u['petPrimaryColor'] ?? lb['petPrimaryColor'] ?? '#22D3EE').toString(),
          'petSecondaryColor': (u['petSecondaryColor'] ?? lb['petSecondaryColor'] ?? '#CEBDFF').toString(),
          'streakLives': ((u['streakLives'] as num?)?.toInt() ?? 2).clamp(0, 5),
          'bestStreak': (u['bestStreak'] as num?)?.toInt() ?? (lb['bestStreak'] as num?)?.toInt() ?? 0,
          'currentStreak': (lb['currentStreak'] as num?)?.toInt() ?? 0,
          'unlockedPets': ((u['unlockedPets'] as List?) ?? []).map((e) => e.toString()).toList(),
        });
      }
      if (mounted) {
        setState(() {
          _users = list;
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showSaved() {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        const SnackBar(
          content: Text('✓ Cambios guardados'),
          duration: Duration(seconds: 2),
        ),
      );
  }

  Future<void> _updateLives(Map<String, dynamic> user, int delta) async {
    final cur = user['streakLives'] as int;
    final next = (cur + delta).clamp(0, 5);
    if (next == cur) return;
    setState(() => user['streakLives'] = next);
    await FirebaseFirestore.instance
        .collection('axo_users')
        .doc(user['uid'] as String)
        .update({'streakLives': next});
    _showSaved();
  }

  Future<void> _togglePet(Map<String, dynamic> user, String petId) async {
    final pets = List<String>.from(user['unlockedPets'] as List<String>);
    if (pets.contains(petId)) {
      pets.remove(petId);
    } else {
      pets.add(petId);
    }
    setState(() => user['unlockedPets'] = pets);
    await FirebaseFirestore.instance
        .collection('axo_users')
        .doc(user['uid'] as String)
        .update({'unlockedPets': pets});
    _showSaved();
  }

  @override
  Widget build(BuildContext context) {
    final q = _search.trim().toLowerCase();
    final filtered = q.isEmpty
        ? _users
        : _users.where((u) {
            final name = (u['displayName'] as String).toLowerCase();
            final email = (u['email'] as String).toLowerCase();
            return name.contains(q) || email.contains(q);
          }).toList();

    return Scaffold(
      backgroundColor: AxoColors.background,
      appBar: AppBar(
        backgroundColor: AxoColors.surfaceContainer,
        title: Text(
          'PANEL ADMIN',
          style: AxoColors.pixel(size: 13, color: AxoColors.tertiary),
        ),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              controller: _searchCtrl,
              onChanged: (v) => setState(() => _search = v),
              style: AxoColors.jakarta(size: 13, color: AxoColors.onSurface),
              decoration: InputDecoration(
                hintText: 'Buscar por nombre o email...',
                hintStyle: AxoColors.jakarta(
                  size: 13,
                  color: AxoColors.onSurfaceVariant,
                ),
                filled: true,
                fillColor: AxoColors.surfaceContainerLowest,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.zero,
                  borderSide: BorderSide(color: AxoColors.outlineVariant, width: 2),
                ),
              ),
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(12, 0, 12, 24),
                    itemCount: filtered.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (_, i) {
                      final u = filtered[i];
                      final unlocked = u['unlockedPets'] as List<String>;
                      return McPanel(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                AxoPixelSprite(
                                  mood: AxoMood.steady,
                                  petType: u['petType'] as String,
                                  primaryHex: u['petPrimaryColor'] as String,
                                  secondaryHex: u['petSecondaryColor'] as String,
                                  size: 38,
                                  animate: false,
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        u['displayName'] as String,
                                        style: AxoColors.pixel(
                                          size: 11,
                                          color: AxoColors.onSurface,
                                        ),
                                      ),
                                      Text(
                                        (u['email'] as String).isNotEmpty
                                            ? u['email'] as String
                                            : u['uid'] as String,
                                        style: AxoColors.mono(
                                          size: 10,
                                          color: AxoColors.onSurfaceVariant,
                                        ),
                                      ),
                                      Text(
                                        '🔥 Actual: ${u['currentStreak']}d · 🏆 Máx: ${u['bestStreak']}d',
                                        style: AxoColors.jakarta(
                                          size: 11,
                                          color: AxoColors.primary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  '🛡️ Vidas: ${u['streakLives']} / 5',
                                  style: AxoColors.mono(
                                    size: 12,
                                    color: AxoColors.onSurface,
                                  ),
                                ),
                                Row(
                                  children: [
                                    OutlinedButton(
                                      onPressed: () => _updateLives(u, -1),
                                      child: Text('-1', style: AxoColors.pixel(size: 10, color: AxoColors.error)),
                                    ),
                                    const SizedBox(width: 6),
                                    OutlinedButton(
                                      onPressed: () => _updateLives(u, 1),
                                      child: Text('+1', style: AxoColors.pixel(size: 10, color: AxoColors.primary)),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 6,
                              runSpacing: 6,
                              children: _unlockablePets.map((p) {
                                final isUnlocked = unlocked.contains(p.$1);
                                return ActionChip(
                                  label: Text(
                                    '${isUnlocked ? '🔓' : '🔒'} ${p.$2}',
                                    style: AxoColors.pixel(
                                      size: 8.5,
                                      color: isUnlocked
                                          ? AxoColors.primary
                                          : AxoColors.onSurfaceVariant,
                                    ),
                                  ),
                                  backgroundColor: isUnlocked
                                      ? AxoColors.primary.withValues(alpha: 0.15)
                                      : AxoColors.surfaceContainerLowest,
                                  onPressed: () => _togglePet(u, p.$1),
                                );
                              }).toList(),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
