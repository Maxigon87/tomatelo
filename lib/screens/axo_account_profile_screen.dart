import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';

class AxoAccountProfileScreen extends StatefulWidget {
  final AxoStore store;
  final VoidCallback onBack;

  const AxoAccountProfileScreen({
    super.key,
    required this.store,
    required this.onBack,
  });

  @override
  State<AxoAccountProfileScreen> createState() =>
      _AxoAccountProfileScreenState();
}

class _AxoAccountProfileScreenState extends State<AxoAccountProfileScreen> {
  late final TextEditingController _nameCtrl;

  String? _nameFeedback;
  String? _recoverFeedback;
  bool _sendingRecover = false;

  late String _themeAutoMode;
  late String _darkStart;
  late String _darkEnd;
  String? _themeFeedback;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.store.userName);
    _themeAutoMode = widget.store.themeAutoMode ? 'auto' : 'manual';
    _darkStart = widget.store.darkStartTime;
    _darkEnd = widget.store.darkEndTime;
  }

  Future<void> _pickDarkTime(bool isStart) async {
    final parts = (isStart ? _darkStart : _darkEnd).split(':');
    final initial = TimeOfDay(
      hour: int.tryParse(parts[0]) ?? (isStart ? 20 : 7),
      minute: int.tryParse(parts[1]) ?? 0,
    );
    final picked = await showTimePicker(
      context: context,
      initialTime: initial,
      builder: (context, child) => MediaQuery(
        data: MediaQuery.of(context).copyWith(alwaysUse24HourFormat: true),
        child: child!,
      ),
    );
    if (picked != null) {
      final fmt =
          '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}';
      setState(() {
        if (isStart) {
          _darkStart = fmt;
        } else {
          _darkEnd = fmt;
        }
        _themeFeedback = null;
      });
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  Future<void> _saveName() async {
    final trimmed = _nameCtrl.text.trim();
    if (trimmed.isEmpty) {
      setState(() => _nameFeedback = 'Escribe un nombre válido.');
      return;
    }
    await widget.store.updateProfile(name: trimmed);
    if (!mounted) return;
    setState(() => _nameFeedback = 'Nombre actualizado.');
  }

  Future<void> _sendResetEmail() async {
    final email = widget.store.accountEmail ?? '';
    setState(() {
      _sendingRecover = true;
      _recoverFeedback = null;
    });
    final msg = await widget.store.sendPasswordRecovery(email);
    if (!mounted) return;
    setState(() {
      _sendingRecover = false;
      _recoverFeedback = msg;
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final isAccount = store.authMode == AxoAuthMode.account;

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 118),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  McButton(
                    onTap: widget.onBack,
                    padding: const EdgeInsets.all(10),
                    child: const Icon(
                      Icons.arrow_back_rounded,
                      color: AxoColors.onSurface,
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Perfil',
                          style: AxoColors.pixel(
                            size: 19,
                            color: AxoColors.onSurface,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          'Tu nombre, contraseña y sesión',
                          style: AxoColors.jakarta(
                            size: 12,
                            weight: FontWeight.w500,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 22),

              // Nombre visible en el inicio
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Nombre en el inicio',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _nameCtrl,
                      style: AxoColors.jakarta(
                        size: 14,
                        weight: FontWeight.w600,
                      ),
                      decoration: const InputDecoration(
                        isDense: true,
                        hintText: 'Tu nombre',
                        filled: true,
                        fillColor: AxoColors.surfaceContainerLowest,
                        contentPadding: EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 12,
                        ),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.zero,
                          borderSide: BorderSide(
                            color: AxoColors.outlineVariant,
                            width: 2,
                          ),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.zero,
                          borderSide:
                              BorderSide(color: AxoColors.primary, width: 2),
                        ),
                      ),
                    ),
                    if (_nameFeedback != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        _nameFeedback!,
                        style: AxoColors.jakarta(
                          size: 12,
                          color: _nameFeedback == 'Nombre actualizado.'
                              ? AxoColors.success
                              : AxoColors.error,
                        ),
                      ),
                    ],
                    const SizedBox(height: 12),
                    McButton(
                      selected: true,
                      onTap: _saveName,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        'GUARDAR NOMBRE',
                        textAlign: TextAlign.center,
                        style: AxoColors.pixel(
                          size: 11,
                          color: AxoColors.onPrimaryContainer,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Modo oscuro: Automático o Manual
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Modo oscuro',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _themeAutoMode == 'auto'
                          ? 'Automático según horario (el botón de Inicio dura hasta mañana)'
                          : 'Manual: solo cambia cuando tocas el botón',
                      style: AxoColors.jakarta(
                        size: 12,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: McButton(
                            selected: _themeAutoMode == 'manual',
                            onTap: () => setState(() {
                              _themeAutoMode = 'manual';
                              _themeFeedback = null;
                            }),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Manual',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: _themeAutoMode == 'manual'
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: McButton(
                            selected: _themeAutoMode == 'auto',
                            onTap: () => setState(() {
                              _themeAutoMode = 'auto';
                              _themeFeedback = null;
                            }),
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            child: Text(
                              'Automático',
                              textAlign: TextAlign.center,
                              style: AxoColors.pixel(
                                size: 10,
                                color: _themeAutoMode == 'auto'
                                    ? AxoColors.onPrimaryContainer
                                    : AxoColors.onSurfaceVariant,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    if (_themeAutoMode == 'auto') ...[
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: McButton(
                              baseColor: AxoColors.surfaceContainerLowest,
                              onTap: () => _pickDarkTime(true),
                              padding: const EdgeInsets.symmetric(vertical: 10),
                              child: Column(
                                children: [
                                  Text(
                                    'Desde',
                                    style: AxoColors.jakarta(
                                      size: 11,
                                      color: AxoColors.onSurfaceVariant,
                                    ),
                                  ),
                                  Text(_darkStart, style: AxoColors.mono(size: 14)),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: McButton(
                              baseColor: AxoColors.surfaceContainerLowest,
                              onTap: () => _pickDarkTime(false),
                              padding: const EdgeInsets.symmetric(vertical: 10),
                              child: Column(
                                children: [
                                  Text(
                                    'Hasta',
                                    style: AxoColors.jakarta(
                                      size: 11,
                                      color: AxoColors.onSurfaceVariant,
                                    ),
                                  ),
                                  Text(_darkEnd, style: AxoColors.mono(size: 14)),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                    if (_themeFeedback != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        _themeFeedback!,
                        style: AxoColors.jakarta(
                          size: 12,
                          color: AxoColors.success,
                        ),
                      ),
                    ],
                    const SizedBox(height: 12),
                    McButton(
                      selected: true,
                      onTap: () async {
                        await widget.store.updateThemeSchedule(
                          autoMode: _themeAutoMode == 'auto',
                          start: _darkStart,
                          end: _darkEnd,
                        );
                        if (!mounted) return;
                        setState(() => _themeFeedback = 'Horario guardado.');
                      },
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        'GUARDAR APARIENCIA',
                        textAlign: TextAlign.center,
                        style: AxoColors.pixel(
                          size: 10,
                          color: AxoColors.onPrimaryContainer,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // ¿Olvidaste tu contraseña?
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      '¿Olvidaste tu contraseña?',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      isAccount
                          ? 'Te enviaremos un enlace a ${store.accountEmail ?? ''} para cambiarla.'
                          : 'Disponible solo si iniciaste con una cuenta.',
                      style: AxoColors.jakarta(
                        size: 12,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    if (_recoverFeedback != null) ...[
                      const SizedBox(height: 10),
                      Text(
                        _recoverFeedback!,
                        style: AxoColors.jakarta(
                          size: 12,
                          color: AxoColors.primary,
                        ),
                      ),
                    ],
                    const SizedBox(height: 14),
                    McButton(
                      baseColor: AxoColors.secondaryContainer,
                      onTap: (isAccount && !_sendingRecover)
                          ? _sendResetEmail
                          : null,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        _sendingRecover
                            ? 'ENVIANDO CORREO...'
                            : 'ENVIAR MAIL DE RECUPERACIÓN',
                        textAlign: TextAlign.center,
                        style: AxoColors.pixel(
                          size: 10,
                          color: AxoColors.onSecondaryContainer,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Salir de la sesión (con la paleta de la app, sin rojo)
              McPanel(
                fillColor: AxoColors.surfaceContainerLow,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        Icon(
                          isAccount
                              ? Icons.verified_user_outlined
                              : Icons.phone_android_rounded,
                          size: 18,
                          color: AxoColors.primary,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isAccount
                                    ? (store.accountEmail ?? 'Cuenta activa')
                                    : 'Modo invitado (guardado en teléfono)',
                                style: AxoColors.jakarta(
                                  size: 13,
                                  weight: FontWeight.w600,
                                ),
                              ),
                              Text(
                                isAccount
                                    ? 'Sesión iniciada permanentemente'
                                    : 'Puedes iniciar con cuenta al salir',
                                style: AxoColors.jakarta(
                                  size: 11,
                                  color: AxoColors.onSurfaceVariant,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    McButton(
                      baseColor: AxoColors.surfaceContainerHigh,
                      onTap: store.signOut,
                      padding: const EdgeInsets.symmetric(vertical: 11),
                      child: Text(
                        isAccount
                            ? 'SALIR DE LA SESIÓN'
                            : 'IR A INICIAR SESIÓN',
                        textAlign: TextAlign.center,
                        style: AxoColors.pixel(
                          size: 11,
                          color: AxoColors.secondary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
