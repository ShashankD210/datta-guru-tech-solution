# Mobile Applications

This directory contains separate native Android and iOS applications for Datta Guru Tech Solution.

- [`android/`](./android/) — Kotlin and Jetpack Compose application.
- [`ios/`](./ios/) — SwiftUI application.
- [`android/preview/`](./android/preview/) — interactive Android-style browser preview.
- [`ios/preview/`](./ios/preview/) — interactive iOS-style browser preview.

The Android launcher/home screen and iOS app icon/home screen use the website's `Logo_NavyTile.png` and `Logo_Symbol_Transparent.png` brand assets.

Both apps provide company information, service details, FAQs, approved client reviews, and an in-app consultation form. The form opens the existing website contact page so submissions keep the website's same-origin protections.

The Security section provides free, platform-specific guidance: Android users can open Google Play and run Play Protect themselves; iOS users get Apple security guidance and steps to review device settings. Neither app scans other installed apps or reports a device-wide scan result. Basic, Silver, Gold, and Platinum are proposed future plans only; they are not available and have no prices.

Both apps open with an animated branded splash screen, enlarged logo, and subtle screen transitions. Motion respects the platform's reduced-motion accessibility setting.

Configure the actual production website's HTTPS origin before building either app. The Render hostname inferred from the repository's service name currently returns 404, so no default website URL is embedded. See each platform README for configuration and build requirements.

The previews can be opened directly in a browser. To serve both from the repository root, run `python3 -m http.server 4181` and open `/mobile-application/android/preview/` or `/mobile-application/ios/preview/`. These are interactive browser prototypes, not installable app packages or substitutes for testing on devices.
