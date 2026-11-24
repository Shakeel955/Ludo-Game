import 'package:flutter/foundation.dart';
import 'package:image_picker/image_picker.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show
        PageShell,
        LudogameCard,
        LudogameErrorBanner,
        LudogameSectionTitle,
        LudogameSuccessBanner;
import '../game_board/board_view.dart' show gold, navy;
import '../../services/account_gateway.dart';
import '../../services/profile_gateway.dart';
import '../../services/profile_photo.dart';
import 'privacy_screen.dart';

typedef PhotoPicker = Future<Uint8List?> Function();

Future<Uint8List?> pickProfilePhoto() async {
  final file = await ImagePicker().pickImage(source: ImageSource.gallery);
  if (file == null) return null;
  if (await file.length() > ProfilePhotos.maxBytes) {
    throw const FormatException('Choose a photo up to 2 MB.');
  }
  return file.readAsBytes();
}

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({
    super.key,
    required this.profiles,
    this.pickPhoto = pickProfilePhoto,
    this.onSaved,
    this.accounts,
    this.onDeleted,
  });
  final ProfileGateway profiles;
  final PhotoPicker pickPhoto;
  final ValueChanged<PlayerProfile>? onSaved;

  /// FR-045: account deletion needs the account gateway. When null, the
  /// delete section is hidden (e.g. a guest profile preview).
  final AccountGateway? accounts;
  final VoidCallback? onDeleted;
  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final username = TextEditingController();
  final form = GlobalKey<FormState>();
  PlayerProfile? profile;
  ProfilePhoto? photo;
  bool loading = true, busy = false, removePhoto = false;
  String? message;
  @override
  void initState() {
    super.initState();
    load();
  }

  @override
  void dispose() {
    username.dispose();
    super.dispose();
  }

  Future<void> load() async {
    setState(() {
      loading = true;
      message = null;
    });
    try {
      final result = await widget.profiles.load();
      if (!mounted) return;
      setState(() {
        profile = result;
        username.text = result.username;
      });
      widget.onSaved?.call(result);
    } catch (_) {
      if (mounted) {
        setState(() => message = 'Could not load your profile. Please retry.');
      }
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  Future<void> choosePhoto() async {
    if (busy) return;
    setState(() {
      busy = true;
      message = null;
    });
    try {
      final bytes = await widget.pickPhoto();
      if (bytes == null) return;
      final result = await compute(ProfilePhotos.prepare, bytes);
      if (mounted) {
        setState(() {
          photo = result;
          removePhoto = false;
        });
      }
    } on FormatException catch (error) {
      if (mounted) setState(() => message = error.message);
    } catch (_) {
      if (mounted) {
        setState(
          () =>
              message = 'Could not process this photo. Please choose another.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> save() async {
    if (busy || !form.currentState!.validate()) return;
    setState(() {
      busy = true;
      message = null;
    });
    try {
      final result = await widget.profiles.save(
        username.text,
        photo: photo,
        removePhoto: removePhoto,
      );
      if (!mounted) return;
      setState(() {
        profile = result;
        photo = null;
        removePhoto = false;
        username.text = result.username;
        message = result.photoPending
            ? 'Profile saved. Your photo is awaiting approval; initials remain visible.'
            : 'Profile saved.';
      });
      widget.onSaved?.call(result);
    } catch (_) {
      if (mounted) {
        setState(
          () => message = 'Could not save your profile. Your changes are still here; please retry.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  /// FR-045: two-step delete. The dialog lists exactly what is removed;
  /// the second tap confirms. The live deletion runs in the `account`
  /// edge function (source only until G-PRIVACY is signed and it is
  /// deployed); a failure leaves the account untouched.
  Future<void> _deleteAccount() async {
    final accounts = widget.accounts;
    if (accounts == null || busy) return;
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete account & data?'),
        content: const Text(
          'This permanently deletes your account, your username and profile '
          'photo, and your room memberships, and clears the saved match on '
          'this phone. Match records and safety reports may be kept in '
          'anonymized form while a case is open. This cannot be undone.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Keep My Account'),
          ),
          FilledButton(
            key: const ValueKey('confirm-delete-account'),
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Delete My Account'),
          ),
        ],
      ),
    );
    if (confirmed != true || !mounted) return;
    setState(() {
      busy = true;
      message = null;
    });
    try {
      await accounts.deleteAccount();
      widget.onDeleted?.call();
    } catch (_) {
      if (mounted) {
        setState(
          () => message =
              'Account deletion is unavailable right now. Your account was not deleted; please try again later.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: 'My Profile',
    child: loading
        ? const Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                CircularProgressIndicator(),
                SizedBox(height: 16),
                Text('Loading your profile…'),
              ],
            ),
          )
        : SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: profile == null
                ? LudogameCard(
                    child: Column(
                      children: [
                        const Icon(
                          Icons.person_off_outlined,
                          color: navy,
                          size: 40,
                        ),
                        const SizedBox(height: 12),
                        Text(
                          message ?? 'Profile unavailable.',
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 16),
                        FilledButton.icon(
                          onPressed: load,
                          icon: const Icon(Icons.refresh),
                          label: const Text('Retry'),
                        ),
                      ],
                    ),
                  )
                : Form(
                    key: form,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const LudogameSectionTitle(
                          'Photo',
                          icon: Icons.photo_camera_outlined,
                        ),
                        const SizedBox(height: 12),
                        Center(
                          child: Semantics(
                            label: photo == null
                                ? 'Avatar initials fallback'
                                : 'Square photo preview',
                            child: Container(
                              padding: const EdgeInsets.all(4),
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                border: Border.all(color: gold, width: 3),
                              ),
                              child: ClipOval(
                                child: SizedBox.square(
                                  dimension: 96,
                                  child: photo != null
                                      ? Image.memory(
                                          photo!.thumbnail,
                                          fit: BoxFit.cover,
                                        )
                                      : !removePhoto &&
                                            profile!.avatarUrl != null
                                      ? Image.network(
                                          profile!.avatarUrl!,
                                          fit: BoxFit.cover,
                                          errorBuilder: (_, _, _) =>
                                              _initials(),
                                        )
                                      : _initials(),
                                ),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                        const Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.info_outline, size: 16, color: navy),
                            SizedBox(width: 6),
                            Flexible(
                              child: Text(
                                'Photo optional • JPEG, PNG or WebP • Up to 2 MB',
                                textAlign: TextAlign.center,
                                style: TextStyle(fontSize: 14),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        OutlinedButton.icon(
                          onPressed: busy ? null : choosePhoto,
                          icon: const Icon(Icons.photo_camera_outlined),
                          label: const Text('Change Photo'),
                        ),
                        if (photo != null ||
                            profile!.avatarUrl != null ||
                            profile!.photoPending)
                          TextButton.icon(
                            onPressed: busy
                                ? null
                                : () => setState(() {
                                    photo = null;
                                    removePhoto = true;
                                  }),
                            icon: const Icon(Icons.delete_outline),
                            label: const Text('Remove Photo'),
                          ),
                        const SizedBox(height: 20),
                        const LudogameSectionTitle(
                          'Username',
                          icon: Icons.person_outline,
                        ),
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: username,
                          key: const ValueKey('profile-username'),
                          decoration: const InputDecoration(
                            labelText: 'Username',
                            prefixIcon: Icon(Icons.person_outline),
                          ),
                          validator: validateUsername,
                          enabled: !busy,
                        ),
                        const SizedBox(height: 24),
                        if (message != null)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 16),
                            child: message!.startsWith('Profile saved')
                                ? LudogameSuccessBanner(message!)
                                : LudogameErrorBanner(message!),
                          ),
                        FilledButton(
                          onPressed: busy ? null : save,
                          child: Text(busy ? 'Please wait…' : 'Save Changes'),
                        ),
                        const SizedBox(height: 24),
                        const LudogameSectionTitle(
                          'Privacy & Data',
                          icon: Icons.privacy_tip_outlined,
                        ),
                        const SizedBox(height: 12),
                        OutlinedButton.icon(
                          onPressed: () => Navigator.push(
                            context,
                            MaterialPageRoute<void>(
                              builder: (_) => const PrivacyScreen(),
                            ),
                          ),
                          icon: const Icon(Icons.privacy_tip_outlined),
                          label: const Text('Privacy Notice'),
                        ),
                        if (widget.accounts != null) ...[
                          const SizedBox(height: 12),
                          OutlinedButton.icon(
                            key: const ValueKey('delete-account'),
                            onPressed: busy ? null : _deleteAccount,
                            icon: const Icon(Icons.delete_forever_outlined),
                            label: const Text('Delete Account & Data'),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: const Color(0xFFB3261E),
                              side: const BorderSide(
                                color: Color(0xFFB3261E),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
          ),
  );

  Widget _initials() {
    final parts =
        (username.text.trim().isEmpty ? 'Player' : username.text.trim()).split(
          RegExp(r'\s+'),
        );
    final initials = parts
        .take(2)
        .map((part) => String.fromCharCode(part.runes.first))
        .join()
        .toUpperCase();
    return CircleAvatar(
      child: Text(initials, style: const TextStyle(fontSize: 30)),
    );
  }
}
