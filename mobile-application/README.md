# Mobile Applications

This directory contains separate native Android and iOS applications for Datta Guru Tech Solution.

- [`android/`](./android/) — Kotlin and Jetpack Compose application.
- [`ios/`](./ios/) — SwiftUI application.
- [`android/preview/`](./android/preview/) — interactive Android-style browser preview.
- [`ios/preview/`](./ios/preview/) — interactive iOS-style browser preview.

The Android launcher/home screen and iOS app icon/home screen use the website's `Logo_NavyTile.png` and `Logo_Symbol_Transparent.png` brand assets.

Both apps provide company information, service details, FAQs, approved client reviews, and an in-app consultation form. The form opens the existing website contact page so submissions keep the website's same-origin protections.

The Security section provides a free, local file safety scanner that calculates a SHA-256 fingerprint and flags selected executable or active-content file types. Android users can also open Google Play and run Play Protect themselves; iOS users get Apple security guidance and steps to review device settings. Neither app scans other installed apps or reports a device-wide scan result. The Basic scanner is available free; Silver, Gold, and Platinum are proposed future plans only and have no prices.

Both apps open with an animated branded splash screen, enlarged logo, and subtle screen transitions. Motion respects the platform's reduced-motion accessibility setting.

Both native projects provide development, preproduction, and production configurations. Configure a separate actual HTTPS website origin for each environment before using its live contact/review features. Hostnames are not guessed or hard-coded. See the [environment setup guide](../deployment/ENVIRONMENTS.md) and each platform README for configuration and build requirements.

The previews can be opened directly in a browser. To serve both from the repository root, run `python3 -m http.server 4181` and open `/mobile-application/android/preview/` or `/mobile-application/ios/preview/`. These are interactive browser prototypes, not installable app packages or substitutes for testing on devices.
