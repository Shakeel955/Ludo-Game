import 'package:flutter/foundation.dart';
import 'package:image_picker/image_picker.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart' show PageShell;
import '../../services/profile_gateway.dart';
import '../../services/profile_photo.dart';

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
  });
  final ProfileGateway profiles;
  final PhotoPicker pickPhoto;
  final ValueChanged<PlayerProfile>? onSaved;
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

  @override
  Widget build(BuildContext context) => PageShell(
    title: 'My Profile',
    child: loading
        ? const Center(child: CircularProgressIndicator())
        : SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: profile == null
                ? Column(
                    children: [
                      Text(message ?? 'Profile unavailable.'),
                      TextButton(onPressed: load, child: const Text('Retry')),
                    ],
                  )
                : Form(
                    key: form,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Center(
                          child: Semantics(
                            label: photo == null
                                ? 'Avatar initials fallback'
                                : 'Square photo preview',
                            child: ClipOval(
                              child: SizedBox.square(
                                dimension: 96,
                                child: photo != null
                                    ? Image.memory(
                                        photo!.thumbnail,
                                        fit: BoxFit.cover,
                                      )
                                    : !removePhoto && profile!.avatarUrl != null
                                    ? Image.network(
                                        profile!.avatarUrl!,
                                        fit: BoxFit.cover,
                                        errorBuilder: (_, _, _) => _initials(),
                                      )
                                    : _initials(),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 20),
                        const Text(
                          'Photo optional • JPEG, PNG or WebP • Up to 2 MB',
                          textAlign: TextAlign.center,
                        ),
                        TextButton(
                          onPressed: busy ? null : choosePhoto,
                          child: const Text('Change Photo'),
                        ),
                        if (photo != null ||
                            profile!.avatarUrl != null ||
                            profile!.photoPending)
                          TextButton(
                            onPressed: busy
                                ? null
                                : () => setState(() {
                                    photo = null;
                                    removePhoto = true;
                                  }),
                            child: const Text('Remove Photo'),
                          ),
                        const SizedBox(height: 20),
                        TextFormField(
                          controller: username,
                          key: const ValueKey('profile-username'),
                          decoration: const InputDecoration(
                            labelText: 'Username',
                          ),
                          validator: validateUsername,
                          enabled: !busy,
                        ),
                        const SizedBox(height: 24),
                        if (message != null)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 16),
                            child: Semantics(
                              liveRegion: true,
                              child: Text(message!),
                            ),
                          ),
                        FilledButton(
                          onPressed: busy ? null : save,
                          child: Text(busy ? 'Please wait…' : 'Save Changes'),
                        ),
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
