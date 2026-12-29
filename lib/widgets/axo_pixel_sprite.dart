import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

enum AxoMood { thirsty, steady, radiant }

class PetCatalogItem {
  final String id;
  final String label;
  final String defaultHex;
  final String? unlockHint;

  const PetCatalogItem({
    required this.id,
    required this.label,
    required this.defaultHex,
    this.unlockHint,
  });
}

const List<PetCatalogItem> kAxoPetCatalog = [
  PetCatalogItem(id: 'droplet', label: 'Gotita', defaultHex: '#22D3EE'),
  PetCatalogItem(id: 'cat', label: 'Gato', defaultHex: '#FFB957'),
  PetCatalogItem(id: 'dog', label: 'Perro', defaultHex: '#D97706'),
  PetCatalogItem(id: 'human', label: 'Humano', defaultHex: '#22D3EE'),
  PetCatalogItem(id: 'crocodile', label: 'Cocodrilo', defaultHex: '#4ADE80'),
  PetCatalogItem(id: 'blackhole', label: 'Agujero Negro', defaultHex: '#A855F7'),
  PetCatalogItem(id: 'star', label: 'Estrella', defaultHex: '#FBBF24'),
  PetCatalogItem(id: 'moon', label: 'Luna', defaultHex: '#CEBDFF'),
  PetCatalogItem(
    id: 'bmo',
    label: 'BMO',
    defaultHex: '#55B8A6',
    unlockHint: 'Racha de 5 días',
  ),
  PetCatalogItem(
    id: 'spiderman',
    label: 'Spider-Man',
    defaultHex: '#EF4444',
    unlockHint: 'Racha de 15 días',
  ),
  PetCatalogItem(
    id: 'jake',
    label: 'Jake',
    defaultHex: '#FACC15',
    unlockHint: 'Racha de 10 días',
  ),
  PetCatalogItem(
    id: 'finn',
    label: 'Finn',
    defaultHex: '#38BDF8',
    unlockHint: 'Racha de 20 días',
  ),
  PetCatalogItem(
    id: 'astrocat',
    label: 'Gato Cósmico',
    defaultHex: '#4C1D95',
    unlockHint: 'Racha de 30 días',
  ),
];

class AxoPixelSprite extends StatefulWidget {
  final AxoMood mood;
  final String petType;
  final String petVariant;
  final String primaryHex;
  final String secondaryHex;
  final String humanOutfit;
  final String humanSkinHex;
  final String humanGender;
  final String humanHairHex;
  final bool underwater;
  final double size;
  final bool animate;

  const AxoPixelSprite({
    super.key,
    required this.mood,
    this.petType = 'droplet',
    this.petVariant = 'classic',
    this.primaryHex = '#22D3EE',
    this.secondaryHex = '#CEBDFF',
    this.humanOutfit = 'hoodie',
    this.humanSkinHex = '#FFDDB5',
    this.humanGender = 'male',
    this.humanHairHex = '#3B2F2F',
    this.underwater = false,
    this.size = 80,
    this.animate = true,
  });

  @override
  State<AxoPixelSprite> createState() => _AxoPixelSpriteState();
}

class _AxoPixelSpriteState extends State<AxoPixelSprite>
    with SingleTickerProviderStateMixin {
  late final AnimationController _idleCtrl;

  @override
  void initState() {
    super.initState();
    _idleCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    );
    if (widget.animate) {
      _idleCtrl.repeat(reverse: true);
    }
  }

  @override
  void didUpdateWidget(covariant AxoPixelSprite oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.animate && !_idleCtrl.isAnimating) {
      _idleCtrl.repeat(reverse: true);
    } else if (!widget.animate && _idleCtrl.isAnimating) {
      _idleCtrl.stop();
    }
  }

  @override
  void dispose() {
    _idleCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final paintBox = SizedBox(
      width: widget.size,
      height: widget.size,
      child: CustomPaint(
        painter: _AxoMultiPetPainter(
          mood: widget.mood,
          petType: widget.petType,
          petVariant: widget.petVariant,
          primaryColor: AxoColors.fromHex(widget.primaryHex),
          secondaryColor: AxoColors.fromHex(
            widget.secondaryHex,
            AxoColors.secondary,
          ),
          humanOutfit: widget.humanOutfit,
          skinColor: AxoColors.fromHex(
            widget.humanSkinHex,
            const Color(0xFFFFDDB5),
          ),
          humanGender: widget.humanGender,
          hairColor: AxoColors.fromHex(
            widget.humanHairHex,
            const Color(0xFF3B2F2F),
          ),
          underwater: widget.underwater,
        ),
      ),
    );

    if (!widget.animate) return paintBox;

    return AnimatedBuilder(
      animation: _idleCtrl,
      builder: (context, child) {
        final step = (_idleCtrl.value * 3).floor();
        final dy = (step - 1) * 1.8;
        return Transform.translate(
          offset: Offset(0, dy),
          child: child,
        );
      },
      child: paintBox,
    );
  }
}

class _AxoMultiPetPainter extends CustomPainter {
  final AxoMood mood;
  final String petType;
  final String petVariant;
  final Color primaryColor;
  final Color secondaryColor;
  final String humanOutfit;
  final Color skinColor;
  final String humanGender;
  final Color hairColor;
  final bool underwater;

  _AxoMultiPetPainter({
    required this.mood,
    required this.petType,
    required this.petVariant,
    required this.primaryColor,
    required this.secondaryColor,
    required this.humanOutfit,
    required this.skinColor,
    required this.humanGender,
    required this.hairColor,
    required this.underwater,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final double u = size.width / 32.0;

    final Color base = mood == AxoMood.thirsty
        ? Color.lerp(primaryColor, const Color(0xFF64748B), 0.35)!
        : primaryColor;
    final Color light = AxoColors.lighten(base, 0.22);
    final Color dark = AxoColors.darken(base, 0.24);
    final Color outline = AxoColors.darken(base, 0.42);
    final Color accent = secondaryColor;
    final Color accentDark = AxoColors.darken(accent, 0.22);
    const Color eye = Color(0xFF0A0E13);
    const Color white = Color(0xFFF8FAFC);

    void px(int x, int y, int w, int h, Color fill) {
      final paint = Paint()
        ..color = fill
        ..isAntiAlias = false;
      canvas.drawRect(
        Rect.fromLTWH(x * u, y * u, w * u + 0.2, h * u + 0.2),
        paint,
      );
    }

    void drawSparkles() {
      if (mood == AxoMood.radiant) {
        px(2, 4, 1, 3, AxoColors.secondary);
        px(1, 5, 3, 1, AxoColors.secondary);
        px(28, 3, 1, 3, AxoColors.primary);
        px(27, 4, 3, 1, AxoColors.primary);
        px(28, 10, 2, 2, AxoColors.tertiary);
      } else if (mood == AxoMood.thirsty) {
        px(27, 6, 2, 3, AxoColors.tertiary);
        px(27, 9, 2, 1, const Color(0xFFB45309));
      }
    }

    void drawCuteEyesAndMouth({
      required int lx,
      required int rx,
      required int ey,
      required int my,
      Color faceCol = eye,
    }) {
      if (mood == AxoMood.thirsty) {
        px(lx, ey + 1, 3, 1, faceCol);
        px(rx - 1, ey + 1, 3, 1, faceCol);
        px((lx + rx) ~/ 2, my + 1, 4, 1, faceCol);
      } else if (mood == AxoMood.radiant) {
        // Ojos felices ^ ^
        px(lx, ey + 1, 1, 1, faceCol);
        px(lx + 1, ey, 2, 1, faceCol);
        px(lx + 3, ey + 1, 1, 1, faceCol);
        px(rx - 1, ey + 1, 1, 1, faceCol);
        px(rx, ey, 2, 1, faceCol);
        px(rx + 2, ey + 1, 1, 1, faceCol);
        // Sonrisa
        px(lx + 2, my, math.max(4, rx - lx - 1), 1, faceCol);
        px(lx + 3, my + 1, math.max(2, rx - lx - 3), 1, faceCol);
      } else {
        // Ojos 2x3 con brillo blanco 1x1
        px(lx, ey, 2, 3, faceCol);
        px(lx, ey, 1, 1, white);
        px(rx, ey, 2, 3, faceCol);
        px(rx, ey, 1, 1, white);
        px((lx + rx) ~/ 2, my, 4, 1, faceCol);
      }
    }

    switch (petType) {
      case 'cat':
        // Contorno orejas + cabeza
        px(5, 4, 3, 4, outline);
        px(24, 4, 3, 4, outline);
        px(6, 5, 2, 3, dark);
        px(24, 5, 2, 3, dark);
        px(7, 6, 2, 2, accent);
        px(23, 6, 2, 2, accent);
        // Cabeza 32x32 con contorno y sombreado
        px(6, 7, 20, 17, outline);
        px(7, 8, 18, 15, base);
        px(8, 8, 16, 3, light);
        px(7, 20, 18, 3, dark);
        // Collar y cascabel
        px(8, 23, 16, 2, accent);
        px(14, 24, 4, 2, AxoColors.tertiary);
        // Patitas y cola
        px(8, 25, 5, 3, dark);
        px(19, 25, 5, 3, dark);
        px(25, 20, 3, 5, outline);
        px(26, 21, 2, 3, base);
        // Bigotes finos 1px
        px(2, 15, 4, 1, light);
        px(2, 17, 4, 1, light);
        px(26, 15, 4, 1, light);
        px(26, 17, 4, 1, light);
        // Naricita
        px(15, 16, 2, 2, const Color(0xFFFB7185));
        drawCuteEyesAndMouth(lx: 10, rx: 20, ey: 12, my: 19);
        drawSparkles();
        break;

      case 'dog':
        // Orejas caídas con contorno
        px(4, 8, 4, 11, outline);
        px(5, 9, 2, 9, dark);
        px(24, 8, 4, 11, outline);
        px(25, 9, 2, 9, dark);
        // Cabeza
        px(7, 5, 18, 19, outline);
        px(8, 6, 16, 17, base);
        px(10, 6, 12, 3, light);
        // Hocico claro
        px(11, 15, 10, 6, light);
        px(14, 15, 4, 2, eye);
        if (mood != AxoMood.thirsty) {
          px(14, 21, 4, 3, const Color(0xFFFB7185));
        }
        // Collar y patitas
        px(8, 24, 16, 2, accent);
        px(8, 26, 5, 3, dark);
        px(19, 26, 5, 3, dark);
        drawCuteEyesAndMouth(lx: 10, rx: 20, ey: 11, my: 19);
        drawSparkles();
        break;

      case 'human':
        final activeHair = humanGender == 'female' ? hairColor : dark;
        // Contorno cabeza
        px(9, 2, 14, 14, outline);
        px(10, 3, 12, 4, activeHair);
        if (humanGender == 'female') {
          px(7, 6, 3, 11, activeHair);
          px(22, 6, 3, 11, activeHair);
        }
        // Rostro
        px(10, 7, 12, 9, skinColor);
        // Ojos con brillo
        px(12, 10, 2, 2, eye);
        px(12, 10, 1, 1, white);
        px(18, 10, 2, 2, eye);
        px(18, 10, 1, 1, white);
        if (mood == AxoMood.radiant) {
          px(13, 14, 6, 1, eye);
        } else {
          px(14, 14, 4, 1, mood == AxoMood.thirsty ? eye : const Color(0xFFB45309));
        }
        // Torso / Ropa
        px(7, 16, 18, 9, outline);
        if (humanOutfit == 'armor') {
          px(8, 17, 16, 7, base);
          px(7, 17, 3, 3, light);
          px(22, 17, 3, 3, light);
          px(12, 19, 8, 3, accent);
        } else if (humanOutfit == 'hoodie') {
          px(8, 17, 16, 7, base);
          px(6, 17, 2, 6, dark);
          px(24, 17, 2, 6, dark);
          px(13, 17, 1, 4, white);
          px(18, 17, 1, 4, white);
        } else {
          px(8, 17, 16, 7, base);
          px(6, 17, 2, 6, skinColor);
          px(24, 17, 2, 6, skinColor);
        }
        // Pantalón y zapatos
        px(10, 25, 12, 4, accent);
        px(10, 29, 4, 2, eye);
        px(18, 29, 4, 2, eye);
        drawSparkles();
        break;

      case 'crocodile':
        // Cresta dorsal
        px(9, 4, 3, 2, outline);
        px(15, 4, 3, 2, outline);
        px(10, 5, 2, 1, dark);
        px(16, 5, 2, 1, dark);
        // Cabeza + hocico largo
        px(7, 6, 15, 8, outline);
        px(5, 13, 23, 9, outline);
        px(8, 7, 13, 7, base);
        px(6, 14, 21, 7, base);
        px(8, 21, 18, 5, light);
        // Dientes blancos 1px
        px(9, 20, 2, 2, white);
        px(15, 20, 2, 2, white);
        px(21, 20, 2, 2, white);
        // Ojos saltones
        px(9, 7, 4, 4, white);
        px(17, 7, 4, 4, white);
        px(11, 8, 2, 2, eye);
        px(19, 8, 2, 2, eye);
        // Patitas
        px(8, 26, 4, 3, dark);
        px(19, 26, 4, 3, dark);
        drawSparkles();
        break;

      case 'blackhole':
        // Disco de acreción en 3 tonos
        px(2, 15, 28, 3, base);
        px(4, 13, 24, 2, light);
        px(5, 18, 22, 2, accent);
        px(9, 5, 14, 22, outline);
        px(8, 7, 16, 18, const Color(0xFF05070A));
        px(9, 6, 14, 20, const Color(0xFF05070A));
        // Borde brillante interno
        px(8, 9, 1, 14, base);
        px(23, 9, 1, 14, base);
        px(10, 6, 12, 1, light);
        px(10, 25, 12, 1, accent);
        // Partículas orbitando
        px(3, 9, 2, 2, light);
        px(27, 21, 2, 2, accent);
        drawCuteEyesAndMouth(lx: 11, rx: 19, ey: 13, my: 19, faceCol: light);
        drawSparkles();
        break;

      case 'star':
        // Estrella 5 puntas con contorno y sombreado
        px(14, 2, 4, 4, outline);
        px(15, 3, 2, 3, light);
        px(12, 6, 8, 4, base);
        px(4, 10, 24, 6, base);
        px(6, 10, 6, 2, light);
        px(8, 16, 16, 6, base);
        px(6, 22, 6, 4, dark);
        px(20, 22, 6, 4, dark);
        px(4, 26, 4, 2, outline);
        px(24, 26, 4, 2, outline);
        px(8, 16, 2, 2, accent);
        px(22, 16, 2, 2, accent);
        drawCuteEyesAndMouth(lx: 11, rx: 19, ey: 12, my: 18);
        drawSparkles();
        break;

      case 'moon':
        // Luna con contorno, cráteres suaves y estrellitas
        px(9, 3, 14, 2, outline);
        px(6, 5, 20, 4, outline);
        px(4, 9, 24, 14, outline);
        px(6, 23, 20, 4, outline);
        px(9, 27, 14, 2, outline);
        px(10, 4, 12, 24, base);
        px(7, 6, 18, 20, base);
        px(5, 10, 22, 12, base);
        // Brillo y cráteres
        px(8, 7, 5, 3, light);
        px(19, 20, 4, 4, dark);
        px(7, 18, 3, 3, accentDark);
        px(21, 9, 2, 2, accent);
        drawCuteEyesAndMouth(lx: 10, rx: 19, ey: 12, my: 18);
        drawSparkles();
        break;

      case 'spiderman':
        final isVenom = petVariant == 'venom';
        final isAntiVenom = petVariant == 'antivenom';
        final isMiles = petVariant == 'miles';
        final suitMain = isVenom || isMiles
            ? const Color(0xFF111827)
            : (isAntiVenom ? const Color(0xFFF8FAFC) : const Color(0xFFEF4444));
        final suitMainDark = isVenom || isMiles
            ? const Color(0xFF030712)
            : (isAntiVenom ? const Color(0xFFCBD5E1) : const Color(0xFFB91C1C));
        final suitSec = isVenom || isMiles
            ? const Color(0xFF1F2937)
            : (isAntiVenom ? const Color(0xFFE2E8F0) : const Color(0xFF1D4ED8));
        final webCol = isMiles
            ? const Color(0xFFEF4444)
            : (isAntiVenom ? const Color(0xFF64748B) : const Color(0xFF7F1D1D));
        final eyeFill = isAntiVenom ? eye : white;
        final spiderCol = isVenom ? white : (isMiles ? const Color(0xFFEF4444) : eye);

        px(8, 2, 16, 13, eye);
        px(9, 3, 14, 11, suitMain);
        px(9, 12, 14, 2, suitMainDark);
        px(15, 3, 2, 5, webCol);
        px(9, 6, 14, 1, webCol);
        px(10, 7, 5, 4, eye);
        px(17, 7, 5, 4, eye);
        px(11, 8, 3, 2, eyeFill);
        px(18, 8, 3, 2, eyeFill);
        px(8, 15, 16, 10, eye);
        px(9, 16, 14, 8, suitSec);
        px(12, 16, 8, 7, suitMain);
        px(15, 18, 2, 3, spiderCol);
        px(5, 16, 3, 8, suitSec);
        px(5, 20, 3, 4, isMiles ? const Color(0xFFEF4444) : suitMain);
        px(24, 16, 3, 8, suitSec);
        px(24, 20, 3, 4, isMiles ? const Color(0xFFEF4444) : suitMain);
        px(10, 25, 5, 5, suitSec);
        px(10, 27, 5, 3, isMiles ? const Color(0xFFEF4444) : suitMain);
        px(17, 25, 5, 5, suitSec);
        px(17, 27, 5, 3, isMiles ? const Color(0xFFEF4444) : suitMain);
        drawSparkles();
        break;

      case 'jake':
        final isCake = petVariant == 'cake';
        final jakeGold = isCake ? const Color(0xFFF8FAFC) : const Color(0xFFFBBF24);
        final jakeDark = isCake ? const Color(0xFFFB923C) : const Color(0xFFD97706);
        if (isCake) {
          px(6, 2, 4, 5, eye);
          px(7, 3, 2, 3, const Color(0xFFFB923C));
          px(22, 2, 4, 5, eye);
          px(23, 3, 2, 3, const Color(0xFFB45309));
        }
        px(7, 5, 18, 20, eye);
        px(8, 6, 16, 18, jakeGold);
        if (isCake) {
          px(8, 7, 5, 4, const Color(0xFFFB923C));
          px(19, 15, 5, 5, const Color(0xFFB45309));
        }
        // Ojos icónicos de Jake: blancos arriba, negros abajo/costado
        px(8, 8, 6, 6, const Color(0xFF1F2937));
        px(18, 8, 6, 6, const Color(0xFF1F2937));
        px(8, 8, 4, 4, white);
        px(18, 8, 4, 4, white);
        // Papada dorada oscura y nariz ovalada
        px(11, 13, 10, 6, jakeDark);
        px(13, 14, 6, 3, jakeGold);
        px(14, 14, 4, 3, const Color(0xFF1F2937));
        // Bracitos y patitas finas
        px(4, 17, 3, 6, jakeGold);
        px(25, 17, 3, 6, jakeGold);
        px(10, 25, 4, 5, jakeGold);
        px(18, 25, 4, 5, jakeGold);
        drawSparkles();
        break;

      case 'finn':
        final isBaby = petVariant == 'baby';
        const finnTee = Color(0xFF38BDF8);
        const finnPack = Color(0xFF22C55E);
        const finnShort = Color(0xFF1E3A8A);
        if (isBaby) {
          px(10, 5, 3, 3, white);
          px(19, 5, 3, 3, white);
          px(9, 7, 14, 10, eye);
          px(10, 8, 12, 8, white);
          px(11, 9, 10, 6, const Color(0xFFFFDDB5));
          px(11, 13, 2, 1, const Color(0xFFFB7185));
          px(19, 13, 2, 1, const Color(0xFFFB7185));
          px(13, 11, 1, 1, eye);
          px(18, 11, 1, 1, eye);
          px(15, 13, 2, 1, eye);
          px(10, 17, 12, 5, const Color(0xFFFFDDB5));
          px(10, 22, 12, 3, white);
          px(10, 22, 12, 1, const Color(0xFFCBD5E1));
          px(8, 18, 2, 4, const Color(0xFFFFDDB5));
          px(22, 18, 2, 4, const Color(0xFFFFDDB5));
          px(11, 25, 3, 4, const Color(0xFFFFDDB5));
          px(18, 25, 3, 4, const Color(0xFFFFDDB5));
          drawSparkles();
          break;
        }
        // Mochila verde
        px(5, 15, 4, 8, finnPack);
        px(23, 15, 4, 8, finnPack);
        // Gorrito blanco con orejitas
        px(8, 2, 4, 4, white);
        px(20, 2, 4, 4, white);
        px(8, 5, 16, 11, eye);
        px(9, 6, 14, 9, white);
        px(11, 8, 10, 6, const Color(0xFFFFDDB5));
        px(13, 10, 1, 1, eye);
        px(18, 10, 1, 1, eye);
        px(14, 12, 4, 1, eye);
        // Remera celeste y short azul oscuro
        px(9, 16, 14, 6, finnTee);
        px(9, 22, 14, 3, finnShort);
        px(6, 17, 3, 6, const Color(0xFFFFDDB5));
        px(23, 17, 3, 6, const Color(0xFFFFDDB5));
        px(10, 25, 4, 3, white);
        px(18, 25, 4, 3, white);
        px(10, 28, 4, 2, eye);
        px(18, 28, 4, 2, eye);
        drawSparkles();
        break;

      case 'astrocat':
        const cosmoDark = Color(0xFF1E1B4B);
        const cosmoMid = Color(0xFF4C1D95);
        const cosmoCyan = Color(0xFF22D3EE);
        px(5, 4, 3, 4, eye);
        px(24, 4, 3, 4, eye);
        px(6, 5, 2, 3, cosmoCyan);
        px(24, 5, 2, 3, cosmoCyan);
        px(6, 7, 20, 17, eye);
        px(7, 8, 18, 15, cosmoMid);
        px(14, 19, 4, 3, cosmoCyan);
        px(8, 24, 5, 3, cosmoDark);
        px(19, 24, 5, 3, cosmoDark);
        drawCuteEyesAndMouth(lx: 10, rx: 20, ey: 12, my: 17, faceCol: cosmoCyan);
        drawSparkles();
        break;

      case 'bmo':
        const bmoBody = Color(0xFF55B8A6);
        const bmoOutline = Color(0xFF133C38);
        const bmoScreen = Color(0xFFD8F3DC);
        px(7, 3, 18, 23, bmoOutline);
        px(8, 4, 16, 21, bmoBody);
        px(10, 6, 12, 9, bmoScreen);
        px(12, 9, 2, 2, bmoOutline);
        px(18, 9, 2, 2, bmoOutline);
        px(14, 11, 4, 1, bmoOutline);
        px(10, 16, 6, 1, bmoOutline);
        px(20, 16, 2, 2, const Color(0xFF3B4CCA));
        px(11, 19, 1, 3, const Color(0xFFFACC15));
        px(10, 20, 3, 1, const Color(0xFFFACC15));
        px(18, 19, 2, 2, const Color(0xFF38BDF8));
        px(21, 19, 2, 2, const Color(0xFF4ADE80));
        px(19, 21, 2, 2, const Color(0xFFE11D48));
        px(10, 23, 2, 1, bmoOutline);
        px(13, 23, 2, 1, bmoOutline);
        px(5, 17, 2, 4, bmoOutline);
        px(25, 17, 2, 4, bmoOutline);
        px(11, 26, 2, 4, bmoOutline);
        px(19, 26, 2, 4, bmoOutline);
        drawSparkles();
        break;

      case 'droplet':
      default:
        // Gotita Axo 32x32 con contorno, sombreado y aletas
        px(14, 2, 4, 2, outline);
        px(12, 4, 8, 3, outline);
        px(10, 7, 12, 4, outline);
        px(8, 11, 16, 4, outline);
        px(6, 15, 20, 9, outline);
        px(8, 24, 16, 4, outline);
        px(11, 28, 10, 2, outline);
        // Relleno base
        px(13, 4, 6, 3, base);
        px(11, 7, 10, 4, base);
        px(9, 11, 14, 4, base);
        px(7, 15, 18, 9, base);
        px(9, 24, 14, 3, base);
        px(11, 27, 10, 1, dark);
        // Aletas laterales
        px(4, 16, 2, 4, accent);
        px(26, 16, 2, 4, accent);
        // Brillo especular
        px(10, 10, 2, 4, light);
        px(12, 8, 2, 2, light);
        px(10, 10, 1, 2, white);
        drawCuteEyesAndMouth(lx: 10, rx: 20, ey: 16, my: 21);
        drawSparkles();
        break;
    }

    if (underwater && petType != 'droplet' && petType != 'crocodile') {
      // Mochila / tubo de oxígeno por detrás
      px(2, 13, 4, 10, const Color(0xFF334155));
      px(3, 14, 2, 8, const Color(0xFF94A3B8));
      px(3, 12, 2, 1, AxoColors.tertiary);
      // Snorkel lateral derecho
      px(24, 7, 2, 11, AxoColors.tertiary);
      px(23, 17, 2, 2, eye);
      // Máscara de buzo + visor cian translúcido
      px(8, 10, 16, 6, const Color(0xFF0F172A));
      px(9, 11, 14, 4, AxoColors.primary.withValues(alpha: 0.45));
      px(10, 11, 3, 1, white.withValues(alpha: 0.85));
    }
  }

  @override
  bool shouldRepaint(covariant _AxoMultiPetPainter oldDelegate) {
    return oldDelegate.mood != mood ||
        oldDelegate.petType != petType ||
        oldDelegate.petVariant != petVariant ||
        oldDelegate.primaryColor != primaryColor ||
        oldDelegate.secondaryColor != secondaryColor ||
        oldDelegate.humanOutfit != humanOutfit ||
        oldDelegate.skinColor != skinColor ||
        oldDelegate.humanGender != humanGender ||
        oldDelegate.hairColor != hairColor ||
        oldDelegate.underwater != underwater;
  }
}
