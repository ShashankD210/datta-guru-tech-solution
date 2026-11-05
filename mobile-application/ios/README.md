# iOS Application

Native iOS app built with SwiftUI. The Xcode project is `DattaGuruTechSolution.xcodeproj`.

## Interactive preview

Open `preview/index.html` directly in a browser or serve the repository root with `python3 -m http.server 4181` and visit `http://localhost:4181/mobile-application/ios/preview/`. The preview is a browser prototype, not an IPA or iOS Simulator build.

## Requirements

- macOS with Xcode 15 or newer
- iOS 16 or newer deployment target

## Environments and website URL

Xcode configurations map to environments: `Debug` is development, `Preproduction` is staging, and `Release` is production. The development and preproduction configurations use separate bundle identifiers so both can be installed alongside production.

Copy the `Configuration` settings into a local `Local.xcconfig` file (ignored by Git) or pass URL build settings to Xcode. Configure `DATTA_GURU_BASE_URL_DEVELOPMENT`, `DATTA_GURU_BASE_URL_PREPRODUCTION`, and `DATTA_GURU_BASE_URL_PRODUCTION` with the actual HTTPS origins. The hostnames are deliberately not guessed or hard-coded. The production domain must be confirmed and resolve before release. A missing URL leaves the app buildable and shows a configuration message in the contact screen.

Build a selected environment from Xcode or with `xcodebuild -project DattaGuruTechSolution.xcodeproj -scheme DattaGuruTechSolution -configuration Preproduction -sdk iphonesimulator build`. The production release still requires Apple signing and distribution configuration; never commit signing certificates or passwords.

## Free file safety scanner and device security guidance

The app can let a user choose one file and calculate its SHA-256 fingerprint, with basic warnings for executable or active-content file types. This local check is not a malware verdict and does not inspect every installed app.

The app provides steps to review iOS updates and configuration profiles and links to Apple's security guide. iOS does not allow this app to inspect other installed apps or report a whole-device malware-scan result. Basic single-file checks, Silver batch checks with session history, and Gold report export are available locally. Platinum provides organization-readiness guidance and a priority-support request link; centralized reporting and device policy enforcement require an agreed backend and device-management service.

The iOS `AppIcon` and in-app `BrandLogo` image sets use the website's `Logo_NavyTile.png` and `Logo_Symbol_Transparent.png`, respectively.

## Build

Open `DattaGuruTechSolution.xcodeproj` in Xcode, select the `DattaGuruTechSolution` scheme, choose an iOS simulator or device, and build/run.

The consultation form is loaded from the website in a restricted `WKWebView` so submissions retain the website's same-origin behavior. External phone and email links open in their corresponding iOS apps.
