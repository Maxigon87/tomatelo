import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

enum AxoMood { thirsty, steady, radiant }

class PetCatalogItem {
  final String id;
  final String label;
  final String defaultHex;

  const PetCatalogItem({
    required this.id,
    required this.label,
    required this.defaultHex,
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
];

class AxoPixelSprite extends StatefulWidget {
  final AxoMood mood;
  final String petType;
  final String primaryHex;
  final String secondaryHex;
  final String humanOutfit;
  final String humanSkinHex;
  final double size;
  final bool animate;

  const AxoPixelSprite({
    super.key,
    required this.mood,
    this.petType = 'droplet',
    this.primaryHex = '#22D3EE',
    this.secondaryHex = '#CEBDFF',
    this.humanOutfit = 'hoodie',
    this.humanSkinHex = '#FFDDB5',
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
        ),
      ),
    );

    if (!widget.animate) return paintBox;

    return AnimatedBuilder(
      animation: _idleCtrl,
      builder: (context, child) {
        // Bobbing pixelado en escalones discretos estilo 8-bit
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
  final Color primaryColor;
  final Color secondaryColor;
  final String humanOutfit;
  final Color skinColor;

  _AxoMultiPetPainter({
    required this.mood,
    required this.petType,
    required this.primaryColor,
    required this.secondaryColor,
    required this.humanOutfit,
    required this.skinColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final double u = size.width / 16.0;

    final Color base = mood == AxoMood.thirsty
        ? Color.lerp(primaryColor, const Color(0xFF64748B), 0.35)!
        : primaryColor;
    final Color light = AxoColors.lighten(base, 0.20);
    final Color dark = AxoColors.darken(base, 0.24);
    final Color accent = secondaryColor;
    const Color eye = Color(0xFF0A0E13);
    const Color white = Color(0xFFF8FAFC);

    void px(int x, int y, int w, int h, Color fill) {
      final paint = Paint()
        ..color = fill
        ..isAntiAlias = false;
      canvas.drawRect(
        Rect.fromLTWH(x * u, y * u, w * u + 0.25, h * u + 0.25),
        paint,
      );
    }

    void drawSparklesIfRadiant() {
      if (mood == AxoMood.radiant) {
        px(1, 2, 1, 1, AxoColors.secondary);
        px(14, 2, 1, 1, AxoColors.primary);
        px(14, 5, 1, 1, AxoColors.tertiary);
      } else if (mood == AxoMood.thirsty) {
        // Gota de sudor pixelada
        px(14, 3, 1, 2, AxoColors.tertiary);
      }
    }

    void drawFace({
      required int leftEyeX,
      required int rightEyeX,
      required int eyeY,
      required int mouthY,
      Color faceColor = eye,
    }) {
      if (mood == AxoMood.thirsty) {
        px(leftEyeX, eyeY, 2, 1, faceColor);
        px(rightEyeX - 1, eyeY, 2, 1, faceColor);
        px((leftEyeX + rightEyeX) ~/ 2, mouthY + 1, 2, 1, faceColor);
      } else if (mood == AxoMood.radiant) {
        px(leftEyeX, eyeY, 1, 1, faceColor);
        px(leftEyeX + 1, eyeY - 1, 1, 1, faceColor);
        px(rightEyeX - 1, eyeY - 1, 1, 1, faceColor);
        px(rightEyeX, eyeY, 1, 1, faceColor);
        px(leftEyeX + 1, mouthY, math.max(2, rightEyeX - leftEyeX - 1), 1, faceColor);
      } else {
        px(leftEyeX, eyeY, 1, 2, faceColor);
        px(rightEyeX, eyeY, 1, 2, faceColor);
        px((leftEyeX + rightEyeX) ~/ 2, mouthY, 2, 1, faceColor);
      }
    }

    switch (petType) {
      case 'cat':
        // Orejas puntiagudas
        px(3, 2, 2, 2, dark);
        px(4, 3, 1, 1, accent);
        px(11, 2, 2, 2, dark);
        px(11, 3, 1, 1, accent);
        // Cabeza y cuerpo
        px(3, 4, 10, 8, base);
        px(4, 3, 8, 1, base);
        px(4, 12, 8, 2, dark);
        // Collar personalizable
        px(4, 12, 8, 1, accent);
        px(7, 13, 2, 1, AxoColors.tertiary);
        // Bigotes
        px(1, 8, 2, 1, light);
        px(13, 8, 2, 1, light);
        // Nariz rosada
        px(7, 8, 2, 1, const Color(0xFFFB7185));
        drawFace(leftEyeX: 5, rightEyeX: 10, eyeY: 6, mouthY: 10);
        drawSparklesIfRadiant();
        break;

      case 'dog':
        // Orejas caídas a los lados
        px(2, 4, 2, 5, dark);
        px(12, 4, 2, 5, dark);
        // Cabeza
        px(4, 3, 8, 9, base);
        px(5, 2, 6, 1, light);
        // Hocico claro
        px(6, 8, 4, 3, light);
        px(7, 8, 2, 1, eye);
        // Lengüita si está feliz
        if (mood != AxoMood.thirsty) {
          px(7, 11, 2, 2, const Color(0xFFFB7185));
        }
        // Collar
        px(4, 12, 8, 1, accent);
        px(4, 13, 3, 2, dark);
        px(9, 13, 3, 2, dark);
        drawFace(leftEyeX: 5, rightEyeX: 10, eyeY: 6, mouthY: 10);
        drawSparklesIfRadiant();
        break;

      case 'human':
        // Cabello / Gorra (usa secondaryColor para gorra/pelo o detalle)
        px(5, 1, 6, 2, dark);
        px(4, 2, 8, 2, dark);
        // Rostro (skinColor)
        px(5, 4, 6, 4, skinColor);
        // Ojos y boca
        if (mood == AxoMood.thirsty) {
          px(6, 5, 1, 1, eye);
          px(9, 5, 1, 1, eye);
          px(7, 7, 2, 1, eye);
        } else if (mood == AxoMood.radiant) {
          px(6, 5, 1, 1, eye);
          px(9, 5, 1, 1, eye);
          px(6, 7, 4, 1, eye);
        } else {
          px(6, 5, 1, 1, eye);
          px(9, 5, 1, 1, eye);
          px(7, 7, 2, 1, const Color(0xFFB45309));
        }
        // Torso / Ropa editable (base = color prenda superior, accent = pantalón/detalle)
        if (humanOutfit == 'armor') {
          // Armadura estilo Minecraft (hombreras + peto brillante)
          px(3, 8, 10, 4, base);
          px(3, 8, 2, 2, light);
          px(11, 8, 2, 2, light);
          px(6, 9, 4, 2, accent);
        } else if (humanOutfit == 'hoodie') {
          // Buzo con capucha y cordones
          px(4, 8, 8, 4, base);
          px(3, 8, 1, 3, dark);
          px(12, 8, 1, 3, dark);
          px(6, 8, 1, 2, white);
          px(9, 8, 1, 2, white);
        } else {
          // Remera clásica + brazos de piel
          px(4, 8, 8, 4, base);
          px(3, 8, 1, 3, skinColor);
          px(12, 8, 1, 3, skinColor);
        }
        // Pantalón (secondaryColor) y zapatos
        px(5, 12, 6, 2, accent);
        px(5, 14, 2, 1, eye);
        px(9, 14, 2, 1, eye);
        drawSparklesIfRadiant();
        break;

      case 'crocodile':
        // Cresta dorsal
        px(5, 2, 2, 1, dark);
        px(8, 2, 2, 1, dark);
        // Cabeza y mandíbula ancha
        px(4, 3, 7, 4, base);
        px(3, 7, 11, 4, base);
        px(4, 11, 9, 3, light);
        // Dientes blancos pixelados
        px(5, 10, 1, 1, white);
        px(8, 10, 1, 1, white);
        px(11, 10, 1, 1, white);
        // Ojos saltones arriba
        px(5, 4, 2, 2, white);
        px(9, 4, 2, 2, white);
        px(6, 5, 1, 1, eye);
        px(10, 5, 1, 1, eye);
        // Fosas nasales en el hocico
        px(12, 7, 1, 1, dark);
        if (mood == AxoMood.radiant) {
          px(6, 12, 5, 1, dark);
        }
        drawSparklesIfRadiant();
        break;

      case 'blackhole':
        // Anillo de acreción inclinado en pixel art
        px(1, 8, 14, 2, base);
        px(2, 7, 12, 1, light);
        px(3, 10, 10, 1, accent);
        // Halo superior e inferior
        px(5, 3, 6, 1, dark);
        px(5, 12, 6, 1, dark);
        // Horizonte de sucesos negro puro en el centro
        px(4, 4, 8, 8, const Color(0xFF05070A));
        px(5, 3, 6, 10, const Color(0xFF05070A));
        // Borde brillante interno
        px(4, 5, 1, 6, base);
        px(11, 5, 1, 6, base);
        px(5, 4, 6, 1, light);
        px(5, 11, 6, 1, accent);
        // Ojitos luminosos dentro del vacío
        drawFace(
          leftEyeX: 6,
          rightEyeX: 9,
          eyeY: 7,
          mouthY: 9,
          faceColor: light,
        );
        drawSparklesIfRadiant();
        break;

      case 'star':
        // Estrella pixel art de 5 puntas
        px(7, 1, 2, 2, light);
        px(6, 3, 4, 2, base);
        px(2, 5, 12, 3, base);
        px(3, 5, 3, 1, light);
        px(4, 8, 8, 3, base);
        px(3, 11, 3, 2, dark);
        px(10, 11, 3, 2, dark);
        px(2, 13, 2, 1, dark);
        px(12, 13, 2, 1, dark);
        // Mejillas
        px(4, 8, 1, 1, accent);
        px(11, 8, 1, 1, accent);
        drawFace(leftEyeX: 6, rightEyeX: 9, eyeY: 6, mouthY: 9);
        drawSparklesIfRadiant();
        break;

      case 'moon':
        // Luna creciente / llena estilizada con cráteres pixel
        px(5, 2, 6, 1, light);
        px(3, 3, 9, 2, base);
        px(2, 5, 10, 6, base);
        px(3, 11, 9, 2, base);
        px(5, 13, 6, 1, dark);
        // Recorte interior suave o cráteres
        px(4, 4, 2, 2, light);
        px(9, 10, 2, 2, dark);
        px(3, 9, 1, 1, accent);
        px(10, 8, 1, 1, accent);
        drawFace(leftEyeX: 5, rightEyeX: 9, eyeY: 6, mouthY: 9);
        drawSparklesIfRadiant();
        break;

      case 'droplet':
      default:
        // Gotita Axo original con colores personalizables
        px(7, 1, 2, 1, dark);
        px(6, 2, 4, 1, base);
        px(5, 3, 6, 2, base);
        px(4, 5, 8, 2, base);
        px(3, 7, 10, 5, base);
        px(4, 12, 8, 2, base);
        px(5, 14, 6, 1, dark);
        // Aletas laterales (secondaryColor)
        px(2, 8, 1, 2, accent);
        px(13, 8, 1, 2, accent);
        // Brillo especular
        px(5, 5, 1, 2, light);
        px(6, 4, 1, 1, light);
        drawFace(leftEyeX: 5, rightEyeX: 10, eyeY: 8, mouthY: 10);
        drawSparklesIfRadiant();
        break;
    }
  }

  @override
  bool shouldRepaint(covariant _AxoMultiPetPainter oldDelegate) {
    return oldDelegate.mood != mood ||
        oldDelegate.petType != petType ||
        oldDelegate.primaryColor != primaryColor ||
        oldDelegate.secondaryColor != secondaryColor ||
        oldDelegate.humanOutfit != humanOutfit ||
        oldDelegate.skinColor != skinColor;
  }
}
