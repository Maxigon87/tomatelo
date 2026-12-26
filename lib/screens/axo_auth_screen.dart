import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:tomatelo/services/axo_store.dart';
import 'package:tomatelo/theme/axo_theme.dart';
import 'package:tomatelo/widgets/axo_common_widgets.dart';
import 'package:tomatelo/widgets/axo_pixel_sprite.dart';

class AxoAuthScreen extends StatefulWidget {
  final AxoStore store;

  const AxoAuthScreen({super.key, required this.store});

  @override
  State<AxoAuthScreen> createState() => _AxoAuthScreenState();
}

class _AxoAuthScreenState extends State<AxoAuthScreen> {
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _isRegister = false;
  bool _obscurePassword = true;
  bool _loading = false;
  String? _feedbackMessage;
  bool _isSuccessFeedback = false;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  Future<void> _submitAccount() async {
    setState(() {
      _loading = true;
      _feedbackMessage = null;
    });
    final err = await widget.store.signInOrRegister(
      email: _emailCtrl.text,
      password: _passCtrl.text,
      isRegister: _isRegister,
    );
    if (!mounted) return;
    setState(() {
      _loading = false;
      _isSuccessFeedback = false;
      _feedbackMessage = err;
    });
  }

  Future<void> _recoverPassword() async {
    setState(() => _loading = true);
    final msg = await widget.store.sendPasswordRecovery(_emailCtrl.text);
    if (!mounted) return;
    setState(() {
      _loading = false;
      _isSuccessFeedback = _emailCtrl.text.contains('@');
      _feedbackMessage = msg;
    });
  }

  Future<void> _enterAsGuest() async {
    await widget.store.continueAsGuest();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AxoColors.background,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 390),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Center(
                    child: AxoPixelSprite(
                      mood: AxoMood.radiant,
                      petType: widget.store.petType,
                      primaryHex: widget.store.petPrimaryColor,
                      secondaryHex: widget.store.petSecondaryColor,
                      humanOutfit: widget.store.humanOutfit,
                      humanSkinHex: widget.store.humanSkinColor,
                      size: 84,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'AXO HIDRATACIÓN',
                    textAlign: TextAlign.center,
                    style: AxoColors.pixel(
                      size: 20,
                      color: AxoColors.primary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    kIsWeb
                        ? 'Inicia con tu cuenta para guardar tu progreso'
                        : 'Tu sesión queda guardada automáticamente',
                    textAlign: TextAlign.center,
                    style: AxoColors.jakarta(
                      size: 12,
                      color: AxoColors.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: 22),

                  McPanel(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: McButton(
                                selected: !_isRegister,
                                onTap: () => setState(() {
                                  _isRegister = false;
                                  _feedbackMessage = null;
                                }),
                                padding: const EdgeInsets.symmetric(vertical: 8),
                                child: Text(
                                  'Entrar',
                                  textAlign: TextAlign.center,
                                  style: AxoColors.pixel(
                                    size: 11,
                                    color: !_isRegister
                                        ? AxoColors.onPrimaryContainer
                                        : AxoColors.onSurfaceVariant,
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: McButton(
                                selected: _isRegister,
                                onTap: () => setState(() {
                                  _isRegister = true;
                                  _feedbackMessage = null;
                                }),
                                padding: const EdgeInsets.symmetric(vertical: 8),
                                child: Text(
                                  'Crear cuenta',
                                  textAlign: TextAlign.center,
                                  style: AxoColors.pixel(
                                    size: 11,
                                    color: _isRegister
                                        ? AxoColors.onPrimaryContainer
                                        : AxoColors.onSurfaceVariant,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),

                        Text(
                          'Correo electrónico',
                          style: AxoColors.jakarta(
                            size: 12,
                            weight: FontWeight.w600,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                        const SizedBox(height: 6),
                        _McTextField(
                          controller: _emailCtrl,
                          hintText: 'tu@correo.com',
                          keyboardType: TextInputType.emailAddress,
                        ),
                        const SizedBox(height: 12),

                        Text(
                          'Contraseña',
                          style: AxoColors.jakarta(
                            size: 12,
                            weight: FontWeight.w600,
                            color: AxoColors.onSurfaceVariant,
                          ),
                        ),
                        const SizedBox(height: 6),
                        _McTextField(
                          controller: _passCtrl,
                          hintText: '••••••',
                          obscureText: _obscurePassword,
                          suffixIcon: IconButton(
                            onPressed: () => setState(
                              () => _obscurePassword = !_obscurePassword,
                            ),
                            tooltip: _obscurePassword
                                ? 'Mostrar contraseña'
                                : 'Ocultar contraseña',
                            icon: Icon(
                              _obscurePassword
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined,
                              size: 18,
                              color: AxoColors.onSurfaceVariant,
                            ),
                          ),
                        ),

                        if (_feedbackMessage != null) ...[
                          const SizedBox(height: 12),
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: AxoColors.surfaceContainerLow,
                              border: Border.all(
                                color: _isSuccessFeedback
                                    ? AxoColors.success
                                    : AxoColors.error,
                                width: 1.5,
                              ),
                            ),
                            child: Text(
                              _feedbackMessage!,
                              style: AxoColors.jakarta(
                                size: 12,
                                color: _isSuccessFeedback
                                    ? AxoColors.success
                                    : AxoColors.error,
                              ),
                            ),
                          ),
                        ],

                        const SizedBox(height: 16),
                        McButton(
                          selected: true,
                          onTap: _loading ? null : _submitAccount,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          child: Text(
                            _loading
                                ? 'CARGANDO...'
                                : (_isRegister
                                    ? 'REGISTRAR CUENTA'
                                    : 'INICIAR CON CUENTA'),
                            textAlign: TextAlign.center,
                            style: AxoColors.pixel(
                              size: 12,
                              color: AxoColors.onPrimaryContainer,
                            ),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Center(
                          child: TextButton(
                            onPressed: _loading ? null : _recoverPassword,
                            child: Text(
                              'Recuperar contraseña',
                              style: AxoColors.jakarta(
                                size: 12,
                                weight: FontWeight.w600,
                                color: AxoColors.secondary,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // En Android / Nativo permitimos modo Invitado (guarda en el teléfono)
                  if (!kIsWeb) ...[
                    const SizedBox(height: 14),
                    McButton(
                      onTap: _loading ? null : _enterAsGuest,
                      baseColor: AxoColors.surfaceContainer,
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(
                            Icons.phone_android_rounded,
                            size: 16,
                            color: AxoColors.onSurfaceVariant,
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'INICIAR COMO INVITADO',
                            style: AxoColors.pixel(
                              size: 11,
                              color: AxoColors.onSurface,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Modo invitado: los datos se guardan en tu teléfono.',
                      textAlign: TextAlign.center,
                      style: AxoColors.jakarta(
                        size: 11,
                        color: AxoColors.outline,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _McTextField extends StatelessWidget {
  final TextEditingController controller;
  final String hintText;
  final bool obscureText;
  final TextInputType? keyboardType;
  final Widget? suffixIcon;

  const _McTextField({
    required this.controller,
    required this.hintText,
    this.obscureText = false,
    this.keyboardType,
    this.suffixIcon,
  });

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      obscureText: obscureText,
      keyboardType: keyboardType,
      style: AxoColors.mono(size: 14),
      decoration: InputDecoration(
        isDense: true,
        hintText: hintText,
        hintStyle: AxoColors.mono(
          size: 13,
          color: AxoColors.outline,
        ),
        suffixIcon: suffixIcon,
        suffixIconConstraints: const BoxConstraints(
          minWidth: 40,
          minHeight: 40,
        ),
        filled: true,
        fillColor: AxoColors.surfaceContainerLowest,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 12,
        ),
        enabledBorder: const OutlineInputBorder(
          borderRadius: BorderRadius.zero,
          borderSide: BorderSide(color: AxoColors.outlineVariant, width: 2),
        ),
        focusedBorder: const OutlineInputBorder(
          borderRadius: BorderRadius.zero,
          borderSide: BorderSide(color: AxoColors.primary, width: 2),
        ),
      ),
    );
  }
}

