# ludo_mobile

Flutter Ludo application. The repository contains the approved offline game,
same-phone play, AI, private-room/server-authority source, account/profile flow,
match communications, test-ad gating and a separate local Admin console. No
public product name has been approved.

Use the configured Flutter and Dart installation. Do not upgrade it for routine
development.

```powershell
flutter pub get
flutter run
```

Choose **Play as Guest** to play without a configured backend. Same Phone offers
the approved Individual and four-human Sathi modes; the computer option uses the
approved Easy, Medium and Hard tiers. Online accounts, rooms and Admin require a
separately configured development Supabase stack and, for voice, a development
LiveKit service.

```powershell
flutter analyze
flutter test
flutter build apk --debug
```

See [approved owner decisions](docs/APPROVED_DECISIONS.md), the
[development service setup](docs/LOCAL_SERVICES.md), and the
[implementation coverage and verification status](docs/IMPLEMENTATION_COVERAGE_2026-11-21.md).
Local source and automated tests do not mean cloud services are live or that the
whole game is release-ready.
