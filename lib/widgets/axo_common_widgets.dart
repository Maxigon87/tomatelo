import 'package:flutter/material.dart';
import 'package:tomatelo/theme/axo_theme.dart';

/// Panel biselado estilo inventario/menú de Minecraft con los colores Stitch
class McPanel extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color fillColor;
  final Color? highlightBorder;

  const McPanel({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(18),
    this.fillColor = AxoColors.surfaceContainer,
    this.highlightBorder,
  });

  @override
  Widget build(BuildContext context) {
    final topHighlight = highlightBorder ??
        Colors.white.withValues(alpha: 0.14);
    final bottomShadow = Colors.black.withValues(alpha: 0.55);

    return Container(
      decoration: BoxDecoration(
        color: fillColor,
        border: Border.all(color: AxoColors.surfaceDim, width: 2.5),
        boxShadow: const [
          BoxShadow(
            color: Color(0x99000000),
            offset: Offset(0, 4),
            blurRadius: 0,
          ),
        ],
      ),
      child: Container(
        padding: padding,
        decoration: BoxDecoration(
          border: Border(
            top: BorderSide(color: topHighlight, width: 2),
            left: BorderSide(color: topHighlight, width: 2),
            right: BorderSide(color: bottomShadow, width: 2),
            bottom: BorderSide(color: bottomShadow, width: 2),
          ),
        ),
        child: child,
      ),
    );
  }
}

/// Botón táctil estilo Minecraft con desplazamiento 3D al presionar
class McButton extends StatefulWidget {
  final Widget child;
  final VoidCallback? onTap;
  final Color baseColor;
  final EdgeInsetsGeometry padding;
  final bool selected;

  const McButton({
    super.key,
    required this.child,
    this.onTap,
    this.baseColor = AxoColors.surfaceContainerHigh,
    this.padding = const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
    this.selected = false,
  });

  @override
  State<McButton> createState() => _McButtonState();
}

class _McButtonState extends State<McButton> {
  bool _pressed = false;

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onTap != null;
    final fill = widget.selected
        ? AxoColors.primaryContainer
        : widget.baseColor;
    final topEdge = AxoColors.lighten(fill, 0.18);
    final bottomEdge = AxoColors.darken(fill, 0.22);

    return GestureDetector(
      onTapDown: enabled ? (_) => setState(() => _pressed = true) : null,
      onTapUp: enabled
          ? (_) {
              setState(() => _pressed = false);
              widget.onTap?.call();
            }
          : null,
      onTapCancel: enabled ? () => setState(() => _pressed = false) : null,
      behavior: HitTestBehavior.opaque,
      child: Opacity(
        opacity: enabled ? 1.0 : 0.45,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 70),
          transform: Matrix4.translationValues(0, _pressed ? 2.5 : 0, 0),
          decoration: BoxDecoration(
            color: fill,
            border: Border.all(
              color: widget.selected
                  ? AxoColors.primary
                  : AxoColors.surfaceDim,
              width: 2,
            ),
            boxShadow: _pressed
                ? const []
                : const [
                    BoxShadow(
                      color: Color(0xAA05070A),
                      offset: Offset(0, 3),
                      blurRadius: 0,
                    ),
                  ],
          ),
          child: Container(
            padding: widget.padding,
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(
                  color: _pressed ? bottomEdge : topEdge,
                  width: 2,
                ),
                left: BorderSide(
                  color: _pressed ? bottomEdge : topEdge,
                  width: 2,
                ),
                right: BorderSide(
                  color: _pressed ? topEdge : bottomEdge,
                  width: 2,
                ),
                bottom: BorderSide(
                  color: _pressed ? topEdge : bottomEdge,
                  width: 2,
                ),
              ),
            ),
            child: widget.child,
          ),
        ),
      ),
    );
  }
}

class AxoThemeToggleButton extends StatelessWidget {
  final bool isDarkMode;
  final VoidCallback onToggle;

  const AxoThemeToggleButton({
    super.key,
    required this.isDarkMode,
    required this.onToggle,
  });

  @override
  Widget build(BuildContext context) {
    return McButton(
      onTap: onToggle,
      baseColor: AxoColors.surfaceContainerHigh,
      padding: const EdgeInsets.all(6),
      child: Icon(
        isDarkMode ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
        size: 16,
        color: isDarkMode ? AxoColors.tertiary : AxoColors.secondary,
      ),
    );
  }
}

class AxoStreakBadge extends StatelessWidget {
  final int days;
  final VoidCallback? onTap;

  const AxoStreakBadge({super.key, required this.days, this.onTap});

  @override
  Widget build(BuildContext context) {
    Color bg = AxoColors.secondaryContainer;
    Color fg = AxoColors.onSecondaryContainer;
    Color borderCol = AxoColors.surfaceDim;

    if (days >= 30) {
      bg = const Color(0xFFB45309);
      fg = const Color(0xFFFEF08A);
      borderCol = const Color(0xFFFDE047);
    } else if (days >= 20) {
      bg = const Color(0xFF475569);
      fg = const Color(0xFFF8FAFC);
      borderCol = const Color(0xFFE2E8F0);
    } else if (days >= 10) {
      bg = const Color(0xFF92400E);
      fg = const Color(0xFFFDE68A);
      borderCol = const Color(0xFFF59E0B);
    }

    return GestureDetector(
      onTap: onTap,
      child: Container(
        decoration: BoxDecoration(
          color: bg,
          border: Border.all(color: borderCol, width: 2),
          boxShadow: const [
            BoxShadow(
              color: Color(0x99000000),
              offset: Offset(0, 2),
              blurRadius: 0,
            ),
          ],
        ),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          decoration: BoxDecoration(
            border: Border(
              top: BorderSide(color: fg.withValues(alpha: 0.45), width: 2),
              left: BorderSide(color: fg.withValues(alpha: 0.45), width: 2),
              right: const BorderSide(color: Color(0x66000000), width: 2),
              bottom: const BorderSide(color: Color(0x66000000), width: 2),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.local_fire_department_rounded,
                size: 16,
                color: fg,
              ),
              const SizedBox(width: 5),
              Text(
                '$days ${days == 1 ? 'DÍA' : 'DÍAS'}',
                style: AxoColors.pixel(
                  size: 11,
                  color: fg,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Interruptor palanca estilo bloque pixelado de Minecraft
class AxoSwitch extends StatelessWidget {
  final bool value;
  final VoidCallback onChanged;

  const AxoSwitch({
    super.key,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onChanged,
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 130),
        curve: Curves.easeOut,
        width: 50,
        height: 28,
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          color: value
              ? AxoColors.primaryContainer
              : AxoColors.surfaceContainerLowest,
          border: Border.all(
            color: value ? AxoColors.primary : AxoColors.outlineVariant,
            width: 2,
          ),
        ),
        alignment: value ? Alignment.centerRight : Alignment.centerLeft,
        child: Container(
          width: 18,
          height: 18,
          decoration: BoxDecoration(
            color: value
                ? AxoColors.onPrimaryContainer
                : AxoColors.onSurfaceVariant,
            border: Border.all(color: AxoColors.surfaceDim, width: 1.5),
          ),
        ),
      ),
    );
  }
}

/// Barra inferior estilo Hotbar de Minecraft (4 pestañas: Inicio, Historial, Ranking, Ajustes)
class AxoBottomNav extends StatelessWidget {
  final int activeIndex; // 0 = Inicio, 1 = Historial, 2 = Ranking, 3 = Ajustes
  final ValueChanged<int> onSelect;

  const AxoBottomNav({
    super.key,
    required this.activeIndex,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: const BoxConstraints(maxWidth: 382),
      padding: const EdgeInsets.all(5),
      decoration: BoxDecoration(
        color: AxoColors.surfaceContainerHigh,
        border: Border.all(color: AxoColors.surfaceDim, width: 3),
        boxShadow: const [
          BoxShadow(
            color: Color(0xBB000000),
            offset: Offset(0, 4),
            blurRadius: 0,
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: _HotbarSlot(
              icon: Icons.water_drop_rounded,
              label: 'Inicio',
              isSelected: activeIndex == 0,
              onTap: () => onSelect(0),
            ),
          ),
          const SizedBox(width: 4),
          Expanded(
            child: _HotbarSlot(
              icon: Icons.bar_chart_rounded,
              label: 'Historial',
              isSelected: activeIndex == 1,
              onTap: () => onSelect(1),
            ),
          ),
          const SizedBox(width: 4),
          Expanded(
            child: _HotbarSlot(
              icon: Icons.emoji_events_rounded,
              label: 'Ranking',
              isSelected: activeIndex == 2,
              onTap: () => onSelect(2),
            ),
          ),
          const SizedBox(width: 4),
          Expanded(
            child: _HotbarSlot(
              icon: Icons.tune_rounded,
              label: 'Ajustes',
              isSelected: activeIndex == 3,
              onTap: () => onSelect(3),
            ),
          ),
        ],
      ),
    );
  }
}

class _HotbarSlot extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _HotbarSlot({
    required this.icon,
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 140),
        padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 6),
        decoration: BoxDecoration(
          color: isSelected
              ? AxoColors.primaryContainer.withValues(alpha: 0.20)
              : AxoColors.surfaceContainerLow,
          border: Border.all(
            color: isSelected ? AxoColors.primary : AxoColors.outlineVariant,
            width: isSelected ? 2.5 : 1.5,
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 19,
              color: isSelected
                  ? AxoColors.primary
                  : AxoColors.onSurfaceVariant,
            ),
            const SizedBox(height: 2),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AxoColors.pixel(
                size: 9,
                color: isSelected
                    ? AxoColors.primary
                    : AxoColors.onSurfaceVariant,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
