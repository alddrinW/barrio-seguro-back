import 'package:material_ui/material_ui.dart';

import '../models/account_models.dart';

/// Sesión iniciada en memoria. No guarda datos personales en el dispositivo.
class SessionController extends ChangeNotifier {
  UserProfile? _profile;

  UserProfile? get profile => _profile;
  bool get isSignedIn => _profile != null;

  void signIn(UserProfile profile) {
    _profile = profile;
    notifyListeners();
  }

  void update(UserProfile profile) {
    _profile = profile;
    notifyListeners();
  }

  void signOut() {
    _profile = null;
    notifyListeners();
  }
}
