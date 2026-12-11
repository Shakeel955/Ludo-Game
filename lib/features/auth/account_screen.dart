import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show
        PageShell,
        LudogameErrorBanner,
        LudogameInfoBanner,
        LudogameSectionTitle,
        LudogameSuccessBanner;
import '../game_board/board_view.dart' show gold, ivory, navy;
import '../../services/account_gateway.dart';
import '../profile/privacy_screen.dart';

enum AccountForm { signIn, register, reset, updatePassword }

class AccountScreen extends StatefulWidget {
  const AccountScreen({
    super.key,
    required this.accounts,
    this.initial = AccountForm.signIn,
    this.successRoute = '/modes',
  });
  final AccountGateway accounts;
  final AccountForm initial;
  final String successRoute;
  @override
  State<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends State<AccountScreen> {
  final email = TextEditingController(), password = TextEditingController();
  final form = GlobalKey<FormState>();
  late AccountForm current = widget.initial;
  bool busy = false;
  bool showPassword = false;

  /// FR-048: registration requires reading the privacy notice first.
  bool privacyAccepted = false;
  String? message;
  bool needsConfirmation = false;
  StreamSubscription<bool>? _authChanges;

  @override
  void initState() {
    super.initState();
    // Confirming the email opens a new browser tab that signs in there;
    // the session reaches this tab too, so leave the form by itself.
    _authChanges = widget.accounts.changes.listen((recovery) {
      if (!mounted || recovery || busy) return;
      if (current == AccountForm.updatePassword) return;
      if (widget.accounts.userId == null) return;
      Navigator.pushReplacementNamed(context, widget.successRoute);
    });
  }

  @override
  void dispose() {
    _authChanges?.cancel();
    email.dispose();
    password.dispose();
    super.dispose();
  }

  String get subtitle => switch (current) {
    AccountForm.signIn => 'Sign in to play online with friends.',
    AccountForm.register => 'Create an account to play online.',
    AccountForm.reset => 'We will send you a reset link.',
    AccountForm.updatePassword => 'Choose a new password for your account.',
  };
  String get title => switch (current) {
    AccountForm.signIn => 'Sign In',
    AccountForm.register => 'Create Account',
    AccountForm.reset => 'Reset Password',
    AccountForm.updatePassword => 'New Password',
  };
  Future<void> submit() async {
    if (busy || !widget.accounts.configured || !form.currentState!.validate()) {
      return;
    }
    if (current == AccountForm.register && !privacyAccepted) {
      setState(
        () => message = 'Please read the privacy notice and accept it first.',
      );
      return;
    }
    setState(() {
      busy = true;
      message = null;
      needsConfirmation = false;
    });
    try {
      switch (current) {
        case AccountForm.signIn:
          await widget.accounts.signIn(email.text, password.text);
        case AccountForm.register:
          await widget.accounts.register(email.text, password.text);
        case AccountForm.reset:
          await widget.accounts.resetPassword(email.text);
        case AccountForm.updatePassword:
          await widget.accounts.updatePassword(password.text);
      }
      if (!mounted) return;
      if (current == AccountForm.reset) {
        setState(
          () => message =
              'If eligible, a reset link has been sent to your email.',
        );
      } else if (widget.accounts.userId == null) {
        // Account created but not confirmed: move to Sign In with the
        // email kept, so the player can sign in right after confirming.
        setState(() {
          current = AccountForm.signIn;
          password.clear();
          message =
              'Check your email to confirm your account, then sign in here.';
        });
      } else {
        Navigator.pushReplacementNamed(context, widget.successRoute);
      }
    } on AccountError catch (e) {
      if (mounted) {
        setState(() {
          message = e.message;
          needsConfirmation = e.needsConfirmation;
        });
      }
    } catch (_) {
      // Unknown failures never leak provider details to the player.
      if (mounted) {
        setState(
          () => message =
              'Could not complete this request. Check your details or try again.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> resend() async {
    if (busy) return;
    setState(() => busy = true);
    try {
      await widget.accounts.resendConfirmation(email.text);
      if (mounted) {
        setState(() {
          needsConfirmation = false;
          message = 'Check your email: we sent a new confirmation link.';
        });
      }
    } on AccountError catch (e) {
      if (mounted) setState(() => message = e.message);
    } catch (_) {
      if (mounted) {
        setState(() => message = 'Could not send the email. Try again later.');
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: title,
    child: SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Form(
        key: form,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: navy,
                  shape: BoxShape.circle,
                  border: Border.all(color: gold, width: 3),
                ),
                child: const Icon(Icons.person_outline, color: ivory, size: 36),
              ),
            ),
            const SizedBox(height: 16),
            LudogameSectionTitle(title, icon: Icons.lock_outline),
            const SizedBox(height: 8),
            Text(
              subtitle,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 15, color: navy),
            ),
            const SizedBox(height: 20),
            if (!widget.accounts.configured)
              const Padding(
                padding: EdgeInsets.only(bottom: 20),
                child: LudogameInfoBanner(
                  'Sign in is unavailable right now. Offline play is available.',
                ),
              ),
            if (current != AccountForm.updatePassword)
              TextFormField(
                controller: email,
                key: const ValueKey('account-email'),
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                decoration: const InputDecoration(labelText: 'Email'),
                validator: (value) =>
                    value != null &&
                        RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
                            .hasMatch(value.trim())
                    ? null
                    : 'Enter a valid email.',
              ),
            if (current != AccountForm.reset) ...[
              const SizedBox(height: 18),
              TextFormField(
                controller: password,
                key: const ValueKey('account-password'),
                enableSuggestions: false,
                autocorrect: false,
                autofillHints: [
                  current == AccountForm.signIn
                      ? AutofillHints.password
                      : AutofillHints.newPassword,
                ],
                decoration: InputDecoration(
                  labelText: 'Password',
                  suffixIcon: IconButton(
                    onPressed: () =>
                        setState(() => showPassword = !showPassword),
                    tooltip: showPassword ? 'Hide password' : 'Show password',
                    icon: Icon(
                      showPassword
                          ? Icons.visibility_off_outlined
                          : Icons.visibility_outlined,
                    ),
                  ),
                ),
                obscureText: !showPassword,
                validator: (value) => value != null && value.length >= 6
                    ? null
                    : 'Use at least 6 characters.',
              ),
            ],
            const SizedBox(height: 24),
            if (current == AccountForm.register) ...[
              Row(
                children: [
                  Checkbox(
                    key: const ValueKey('account-privacy'),
                    value: privacyAccepted,
                    onChanged: busy
                        ? null
                        : (value) => setState(
                            () => privacyAccepted = value ?? false,
                          ),
                  ),
                  Expanded(
                    child: GestureDetector(
                      onTap: busy
                          ? null
                          : () => setState(
                              () => privacyAccepted = !privacyAccepted,
                            ),
                      child: const Text(
                        'I have read the privacy notice.',
                        style: TextStyle(fontSize: 15, color: navy),
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () => Navigator.push(
                      context,
                      MaterialPageRoute<void>(
                        builder: (_) => const PrivacyScreen(),
                      ),
                    ),
                    child: const Text('Privacy Notice'),
                  ),
                ],
              ),
              const SizedBox(height: 8),
            ],
            if (message != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child:
                    message!.startsWith('If eligible') ||
                        message!.startsWith('Check your email')
                    ? LudogameSuccessBanner(message!)
                    : LudogameErrorBanner(message!),
              ),
            if (needsConfirmation && current == AccountForm.signIn)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: OutlinedButton.icon(
                  key: const ValueKey('account-resend'),
                  onPressed: busy ? null : resend,
                  icon: const Icon(Icons.mark_email_unread_outlined),
                  label: const Text('Resend confirmation email'),
                ),
              ),
            FilledButton(
              onPressed: busy || !widget.accounts.configured ? null : submit,
              child: Text(busy ? 'Please wait…' : title),
            ),
            if (current == AccountForm.signIn) ...[
              Row(
                children: [
                  Expanded(
                    child: TextButton(
                      onPressed: busy
                          ? null
                          : () => setState(() {
                              current = AccountForm.register;
                              message = null;
                              needsConfirmation = false;
                            }),
                      child: const Text('Create Account'),
                    ),
                  ),
                  Expanded(
                    child: TextButton(
                      onPressed: busy
                          ? null
                          : () => setState(() {
                              current = AccountForm.reset;
                              message = null;
                              needsConfirmation = false;
                            }),
                      child: const Text('Forgot Password?'),
                    ),
                  ),
                ],
              ),
            ] else if (current != AccountForm.updatePassword)
              TextButton(
                onPressed: busy
                    ? null
                    : () => setState(() {
                        current = AccountForm.signIn;
                        message = null;
                        needsConfirmation = false;
                      }),
                child: const Text('Back to Sign In'),
              ),
          ],
        ),
      ),
    ),
  );
}
