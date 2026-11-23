# Local development services

This repository contains development source, not deployed services. No cloud
project, credential, paid resource, billing activation or production database is
created by these files. Offline play does not require any service configuration.

## Flutter tools on D:

Use the approved **OD-01 Flutter 3.50.0 / Dart 3.14.0** toolchain and run
`./tool/dev.ps1 analyze`, `./tool/dev.ps1 test` and
`./tool/dev.ps1 build apk --debug` from the mobile root. The wrapper validates
the exact SDK version and scopes
TEMP/TMP, PUB_CACHE, GRADLE_USER_HOME and Flutter's Windows APPDATA settings to
`build/dev-cache`. It selects `D:\LudoProject\android-sdk-local`, a project SDK
overlay containing the required NDK/platform and links to existing SDK tools.
It does not relocate the global Gradle cache or copy the existing signing key.
Flutter/Dart is pinned to approved OD-01; Gradle, AGP, Kotlin and dependency
versions were not changed to work around the build issue.

## Development Supabase configuration

The Flutter client accepts `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` through
`--dart-define` arguments. HTTPS is required outside localhost, 127.0.0.1 and
Android emulator host alias 10.0.2.2. Never provide a service-role or secret key
to Flutter. Sign-in remains unavailable without configuration; guest play works.

SQL migrations live under `supabase/migrations`. Edge source is under
`supabase/functions`: profile, private-room/game authority, timers, match
communication/voice-token issuance, public profiles and Admin operations.
Apply/serve them only against an explicitly selected disposable development
instance. No migration or function has been applied to a cloud database by this
work.

Edge runtime secrets are `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and for the
separate timer worker `INTERNAL_JOB_TOKEN` (at least 32 characters). The
communication function additionally needs `LIVEKIT_URL`, `LIVEKIT_API_KEY` and
`LIVEKIT_API_SECRET` for a development LiveKit instance. Use `wss://` remotely;
plain `ws://` is accepted only for localhost/emulator development. LiveKit grants
expire after two minutes and are scoped to one match, microphone publishing and
optional audio subscription. Camera, data publication and room-admin grants are
not issued to players. The app keeps microphone and speaker off until the player
turns them on; Android requests audio permission only when the mic is enabled.

Set secrets through the local runtime's environment; never source them from
client requests, commit them or put them in command arguments. Configure the
scheduler to call the timer worker frequently enough for the 30-second action
deadlines. No scheduler has been activated. Without it, a served room endpoint
alone is not a working timeout system. Normal player JWTs cannot invoke the timer
worker.

Android password recovery callback: `com.example.ludo_mobile://login-callback/`.
The development Auth redirect allow-list must explicitly permit this URI. The
application/package name remains a development identifier, not a release brand.

Advertising uses Google's official test app/ad IDs in non-release builds only.
The cap is enforced locally: one post-result ad after an explicit result exit,
no more than once in two completed matches and no more than once per five
minutes. Production ad inventory remains disabled pending separate privacy, age
and retention approvals.

The separate web Admin console can be previewed locally with
`node admin/server.mjs` (default `http://127.0.0.1:4040`). It reads only
`SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, uses an HttpOnly local session
cookie, and requires an authenticated account with an approved staff role. Its
unconfigured state is intentionally usable without credentials. This server
binds to loopback and is not a production hosting command. Moderator and Owner
Admin permissions are checked by the Edge function for every operation. The
console exposes no gameplay mutation. Chat restriction/suspension actions stay
unavailable until the approved duration/appeal policy is supplied.

## Single-source gameplay and photo validation

With TEMP/TMP/PUB_CACHE set by the D: development environment:

```text
dart compile js -O2 --no-source-maps tool/compile_rules.dart -o supabase/functions/_shared/engine.js
dart run tool/rules_fixtures.dart
dart compile js -O2 --no-source-maps tool/compile_photos.dart -o supabase/functions/_shared/photos.js
dart run tool/photo_fixtures.dart
```

Rebuild the generated authority whenever its pure Dart inputs change. Server
rolls use rejection-sampled cryptographic randomness, never client dice. Accepted
actions have authenticated seat ownership, expected version and an idempotency
key. PostgreSQL commits version/state/deadline/receipt atomically. Game admins
must never be given a dice, token, capture-flag or winner mutation operation.

Photos are content-validated JPEG/PNG/WebP up to 2 MiB. Client processing creates
a preview; the server independently repeats sanitization. Orientation is baked
before all metadata is discarded. A bounded decode rejects excessive allocations.
The server stores a sanitized private original and a 256px square thumbnail in
private buckets. New/replaced photos remain pending approval; only approved
thumbnails get short-lived signed URLs. Removal revokes the stored reference and
requests deletion of both objects. Missing/unavailable photos use initials.

## Local checks

`server/package.json` pins PGlite for PostgreSQL/RLS tests and Deno for Edge checks.
Node/npm caches also belong on D:. No Docker daemon is required for these tests.

```text
cd server
npm test
cd ..
server/node_modules/deno/deno.exe check supabase/functions/profile/index.ts supabase/functions/room/index.ts supabase/functions/timers/index.ts supabase/functions/communication/index.ts supabase/functions/admin/index.ts
server/node_modules/deno/deno.exe test --allow-env supabase/functions/test/security_test.ts
```

Set DENO_DIR to `build/dev-cache/deno`. Edge security tests mock fetch and have no
network permission. PGlite runs the actual SQL against local PostgreSQL with
Supabase auth/storage interface fixtures. These checks do not prove live Auth,
Storage, Realtime, scheduler operation, multi-device concurrency or reconnects.
Those require a configured development Supabase stack and real client testing.

## Still pending

Local source and automated checks cover the approved chat, block/report, audio-only
LiveKit token, test-ad cap and Admin console behavior. They have not been connected
to a real Supabase/LiveKit account, verified on Android/iOS hardware or deployed.
The app is not fully complete. Production privacy, age, retention/deletion and
moderation-duration/appeal policies remain launch gates. No production launch or
paid resources are authorized.
