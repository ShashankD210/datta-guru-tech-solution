# Mobile Applications

This directory contains separate native Android and iOS applications for Datta Guru Tech Solution.

- [`android/`](./android/) — Kotlin and Jetpack Compose application.
- [`ios/`](./ios/) — SwiftUI application.
- [`android/preview/`](./android/preview/) — interactive Android-style browser preview.
- [`ios/preview/`](./ios/preview/) — interactive iOS-style browser preview.

The Android launcher/home screen and iOS app icon/home screen use the website's `Logo_NavyTile.png` and `Logo_Symbol_Transparent.png` brand assets.

Both apps provide company information, service details, FAQs, approved client reviews, and an in-app consultation form. The form opens the existing website contact page so submissions keep the website's same-origin protections.

The Security section provides a local file safety scanner that calculates SHA-256 fingerprints and flags selected executable or active-content file types. Basic single-file checks, Silver batch checks with session history, and Gold report export are available locally in the Android and iOS apps. Android users can also open Google Play and run Play Protect themselves; iOS users get Apple security guidance and steps to review device settings. Neither app scans other installed apps or reports a device-wide scan result. Platinum provides organization-readiness guidance and a priority-support request link; centralized reporting and device policy enforcement require an agreed backend and device-management service.

The canonical tier contract is stored in [`MOBILE_SECURITY_FEATURES.json`](./MOBILE_SECURITY_FEATURES.json). Keep Android and iOS behavior aligned with this file when adding future security features.

Both apps open with an animated branded splash screen, enlarged logo, and subtle screen transitions. Motion respects the platform's reduced-motion accessibility setting.

Both native projects provide development, preproduction, and production configurations. Configure a separate actual HTTPS website origin for each environment before using its live contact/review features. Hostnames are not guessed or hard-coded. See the [environment setup guide](../deployment/ENVIRONMENTS.md) and each platform README for configuration and build requirements.

The previews can be opened directly in a browser. To serve both from the repository root, run `python3 -m http.server 4181` and open `/mobile-application/android/preview/` or `/mobile-application/ios/preview/`. These are interactive browser prototypes, not installable app packages or substitutes for testing on devices.
