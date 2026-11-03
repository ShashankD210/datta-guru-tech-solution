# iOS Application

Native iOS app built with SwiftUI. The Xcode project is `DattaGuruTechSolution.xcodeproj`.

## Interactive preview

Open `preview/index.html` directly in a browser or serve the repository root with `python3 -m http.server 4181` and visit `http://localhost:4181/mobile-application/ios/preview/`. The preview is a browser prototype, not an IPA or iOS Simulator build.

## Requirements

- macOS with Xcode 15 or newer
- iOS 16 or newer deployment target

## Configure the website URL

Set `DATTA_GURU_BASE_URL` in the app target's Build Settings to the actual live website's HTTPS origin. The value is intentionally empty by default because the Render hostname inferred from this repository currently returns 404. The app shows a configuration message until a valid origin is set.

The URL must serve `/contact.html` and `/api/reviews`.

## Free device security guidance

The app provides steps to review iOS updates and configuration profiles and links to Apple's security guide. iOS does not allow this app to inspect other installed apps or report a whole-device malware-scan result. The Basic, Silver, Gold, and Platinum cards are explicitly labeled proposed future plans and are not available or priced.

The iOS `AppIcon` and in-app `BrandLogo` image sets use the website's `Logo_NavyTile.png` and `Logo_Symbol_Transparent.png`, respectively.

## Build

Open `DattaGuruTechSolution.xcodeproj` in Xcode, select the `DattaGuruTechSolution` scheme, choose an iOS simulator or device, and build/run.

The consultation form is loaded from the website in a restricted `WKWebView` so submissions retain the website's same-origin behavior. External phone and email links open in their corresponding iOS apps.
