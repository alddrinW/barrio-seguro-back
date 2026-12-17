import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/fake/fake_auth_repository.dart';
import '../../data/repositories/auth_repository.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ACC 09 · Revisa tu correo.
class CheckEmailScreen extends StatefulWidget {
  final String email;

  const CheckEmailScreen({super.key, required this.email});

  @override
  State<CheckEmailScreen> createState() => _CheckEmailScreenState();
}

class _CheckEmailScreenState extends State<CheckEmailScreen> {
  bool _resending = false;

  Future<void> _resend() async {
    setState(() => _resending = true);
    final messenger = ScaffoldMessenger.of(context);
    String message;
    try {
      await AppScope.of(context).auth.requestPasswordReset(widget.email);
      message = 'Enviamos un enlace nuevo. El anterior ya no sirve.';
    } on NetworkException {
      message = 'No pudimos conectar. Inténtalo de nuevo.';
    }
    if (!mounted) return;
    setState(() => _resending = false);
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      topBar: const BsTopBar(),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.email),
        eyebrow: 'Enlace solicitado',
        title: 'Revisa tu correo',
        message: 'Si existe una cuenta con ese correo, recibirás un enlace para crear una nueva contraseña.',
        extra: const BsNoteCard(
          title: '¿No lo encuentras?',
          message: 'Revisa la carpeta de spam y comprueba que escribiste bien tu correo.',
        ),
      ),
      actions: [
        // Solo en desarrollo: simula abrir el enlace recibido por correo.
        if (kDebugMode)
          BsButton.text(
            label: 'Abrir enlace del correo (demo)',
            icon: Icons.open_in_new_rounded,
            onPressed: () =>
                AppNavigator.toNewPassword(context, DemoAccount.resetToken),
          ),
        BsButton.outline(
          label: 'Reenviar enlace',
          loading: _resending,
          onPressed: _resend,
        ),
        BsButton.text(
          label: 'Cambiar correo',
          onPressed: () => Navigator.of(context).maybePop(),
        ),
        BsButton.text(
          label: 'Volver a iniciar sesión',
          onPressed: () => AppNavigator.toLoginFresh(context),
        ),
      ],
    );
  }
}
