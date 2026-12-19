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
  final _newPassCtrl = TextEditingController();
  final _confirmPassCtrl = TextEditingController();

  String? _nameFeedback;
  String? _passFeedback;
  bool _passOk = false;
  bool _savingPass = false;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.store.userName);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _newPassCtrl.dispose();
    _confirmPassCtrl.dispose();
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

  Future<void> _savePassword() async {
    final p1 = _newPassCtrl.text;
    final p2 = _confirmPassCtrl.text;
    if (p1.length < 6) {
      setState(() {
        _passOk = false;
        _passFeedback = 'Mínimo 6 caracteres.';
      });
      return;
    }
    if (p1 != p2) {
      setState(() {
        _passOk = false;
        _passFeedback = 'Las contraseñas no coinciden.';
      });
      return;
    }
    setState(() {
      _savingPass = true;
      _passFeedback = null;
    });
    final err = await widget.store.changePassword(p1);
    if (!mounted) return;
    setState(() {
      _savingPass = false;
      if (err == null) {
        _passOk = true;
        _passFeedback = 'Contraseña actualizada.';
        _newPassCtrl.clear();
        _confirmPassCtrl.clear();
      } else {
        _passOk = false;
        _passFeedback = err;
      }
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

              // Cambiar contraseña
              McPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Cambiar contraseña',
                      style: AxoColors.pixel(size: 13),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      isAccount
                          ? 'Cuenta: ${store.accountEmail ?? ''}'
                          : 'Disponible solo si iniciaste con cuenta',
                      style: AxoColors.jakarta(
                        size: 12,
                        color: AxoColors.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _newPassCtrl,
                      enabled: isAccount,
                      obscureText: true,
                      style: AxoColors.mono(size: 14),
                      decoration: const InputDecoration(
                        isDense: true,
                        hintText: 'Nueva contraseña',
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
                    const SizedBox(height: 10),
                    TextField(
                      controller: _confirmPassCtrl,
                      enabled: isAccount,
                      obscureText: true,
                      style: AxoColors.mono(size: 14),
                      decoration: const InputDecoration(
                        isDense: true,
                        hintText: 'Confirmar contraseña',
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
                    if (_passFeedback != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        _passFeedback!,
                        style: AxoColors.jakarta(
                          size: 12,
                          color: _passOk ? AxoColors.success : AxoColors.error,
                        ),
                      ),
                    ],
                    const SizedBox(height: 12),
                    McButton(
                      onTap: (isAccount && !_savingPass) ? _savePassword : null,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        _savingPass ? 'ACTUALIZANDO...' : 'ACTUALIZAR CLAVE',
                        textAlign: TextAlign.center,
                        style: AxoColors.pixel(
                          size: 11,
                          color: AxoColors.onSurface,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),

              // Salir de la sesión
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
                      baseColor: const Color(0xFF4C1D24),
                      onTap: store.signOut,
                      padding: const EdgeInsets.symmetric(vertical: 11),
                      child: Text(
                        isAccount ? 'SALIR DE LA SESIÓN' : 'IR A INICIAR SESIÓN',
                        textAlign: TextAlign.center,
                        style: AxoColors.pixel(
                          size: 11,
                          color: AxoColors.error,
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

