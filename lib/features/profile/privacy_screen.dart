import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show LudogameCard, LudogameInfoBanner, LudogameSectionTitle, PageShell;
import '../game_board/board_view.dart' show navy;

/// Privacy & data notice (FR-048).
///
/// Everything stated here is what the app actually does today. Where a
/// policy is still a proposal — retention periods, age rules, the exact
/// deletion scope — the screen says so instead of inventing a policy:
/// those items are G-PRIVACY and need the owner's signoff before the live
/// deletion flow is deployed. Shown before an account is created
/// (AccountScreen) and from Profile and Settings, i.e. before the relevant
/// collection happens.
class PrivacyScreen extends StatelessWidget {
  const PrivacyScreen({super.key});
  @override
  Widget build(BuildContext context) => PageShell(
    title: 'Privacy & Data',
    child: SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const LudogameInfoBanner(
            'Proposed notice — the privacy, age and retention policy (G-PRIVACY) '
            'is not yet signed by the owner. What is listed as stored below is '
            'what the app actually stores today.',
          ),
          const SizedBox(height: 20),
          _section(
            'What we store',
            const [
              'Your email and password, to sign you in. Your password is never shown to anyone, including staff.',
              'Your username and, only if you choose one, a profile photo (JPEG, PNG or WebP, up to 2 MB). Without a photo, other players see your initials.',
              'Your match records: the frozen ruleset version and the accepted order of dice and moves, so a finished match can be checked later.',
              'Reports you file, and reports naming you, with the match and the reason given — only for safety review by authorized staff.',
              'Your settings (sound, music, vibration, reduced motion, microphone) on this device only.',
            ],
          ),
          _section(
            'What we never store',
            const [
              'Voice recordings. Voice in online rooms is live audio only; muting or denying the microphone never blocks dice or tokens.',
              'Your precise location.',
              'Advertising identifiers. Ads are non-personalized test ads; no earnings are reported because no ad provider feed is connected.',
            ],
          ),
          _section(
            'Who can see it',
            const [
              'Only you can see your email and settings.',
              'Players in your rooms see your username (or initials) and your color. Nobody outside a room sees your matches.',
              'Authorized staff see reports and the public/safety fields needed to review them — never your password, keys or auth tokens.',
            ],
          ),
          _section(
            'Deleting your account & data',
            const [
              'From My Profile → Delete account & data. Deletion removes your profile, your photo and your room memberships, then removes the account itself.',
              'Match records and safety reports may be kept in anonymized form while a case is open — the exact retention period is proposed, not yet approved (G-PRIVACY).',
              'Deleting on this device also clears the saved match on this phone.',
            ],
          ),
          _section(
            'Age',
            const [
              'The game does not ask for your age and does not collect it. An age policy has not been approved yet (G-PRIVACY); this notice will be updated when it is.',
            ],
          ),
          _section(
            'Ads',
            const [
              'Ads only ever appear after you leave a finished match, at most once per two matches and five minutes. Ads never change dice, moves or results, and there is nothing to buy in the game.',
            ],
          ),
        ],
      ),
    ),
  );

  static Widget _section(String title, List<String> points) => Padding(
    padding: const EdgeInsets.only(bottom: 20),
    child: LudogameCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          LudogameSectionTitle(title),
          const SizedBox(height: 12),
          for (final point in points) ...[
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('•  ', style: TextStyle(color: navy)),
                Expanded(
                  child: Text(
                    point,
                    style: const TextStyle(
                      fontSize: 15,
                      height: 1.45,
                      color: navy,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
          ],
        ],
      ),
    ),
  );
}
