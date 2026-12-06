# Profile: mobile-native
kind: mobile

Covers native iOS (Swift, SwiftUI/UIKit), native Android (Kotlin, Jetpack Compose/Views) and Flutter (Dart).
Project.md overrides any default. Shared mobile rules (device verification, permissions, store/OTA release) live in
`references/platform-verification.md` and `references/release.md`; React Native has its own profile.

## Architecture
- One presentation pattern per app as the repo uses (MVVM / MVI / TCA / Bloc / Riverpod / Provider): views are
  state-in → UI-out; side effects in the view model / bloc / reducer, never in the view.
- Data: repository layer owns network + cache; DTO → domain mapping there; offline and retry behavior explicit.
- Navigation typed (NavigationStack / Coordinator, Navigation-Compose type-safe routes, go_router); deep links
  registered and validated (Universal Links / App Links / custom scheme).
- Concurrency: Swift structured concurrency with `@MainActor` UI; Kotlin coroutines with lifecycle-aware scopes;
  Dart `async` with no work on the UI isolate that blocks frames.
- Secure storage: Keychain / EncryptedSharedPreferences / Keystore / flutter_secure_storage for tokens.
- Permissions requested in context with rationale and a denied-state UI; Info.plist usage strings and
  AndroidManifest entries kept in sync with actual use.
- Lists lazy (List/LazyColumn/ListView.builder) with stable ids; images sized and cached.
- Theming via the design system (asset catalogs / MaterialTheme / ThemeData tokens); dark mode; dynamic type /
  font scale; RTL via layout direction, never hard-coded left/right.

## Commands (defaults if project.md is silent)
iOS: `swiftlint`, `xcodebuild build|test -scheme <S> -destination 'platform=iOS Simulator,name=<device>'`.
Android: `./gradlew ktlintCheck detekt`, `./gradlew assembleDebug testDebugUnitTest`, `connectedAndroidTest`.
Flutter: `dart format`, `flutter analyze`, `flutter test`, `flutter test integration_test`.
E2E (any): `maestro test <flow>` if the repo has flows.

## Verification
Device verification protocol in `references/platform-verification.md` §mobile: iOS Simulator tools when the session
has them, ARTEMIS / adb / Maestro for Android, at least one small and one large device, light/dark, LTR/RTL, font
scale 1.0 and max. No device or simulator → the device-dependent rows are `unmeasured`, stated at the gate.

## Release
Build number + version bump, changelog, signing, TestFlight / Play internal track, staged rollout, crash monitoring
watch after release. See `references/release.md`.

## Structure checklist
- [ ] View has no side effects; logic in view model / bloc / reducer with unit tests
- [ ] Repository owns network + cache; mapping outside the UI
- [ ] Typed navigation; deep links registered and validated
- [ ] Main-thread / UI-isolate safety; lifecycle-scoped async work
- [ ] Secure storage for credentials; no secrets in the binary
- [ ] Permissions in context, denied state handled, manifests in sync
- [ ] Lazy lists with stable ids
- [ ] Tokens only; dark mode; dynamic type; RTL-safe
- [ ] Accessibility labels/traits on every control; targets ≥44pt/48dp
- [ ] Tests per screen state (snapshot/compose/widget tests) and per view-model branch
