# Android Application

Native Android app built with Kotlin and Jetpack Compose.

## Interactive preview

Open `preview/index.html` directly in a browser or serve the repository root with `python3 -m http.server 4181` and visit `http://localhost:4181/mobile-application/android/preview/`. The preview is a browser prototype, not an APK or emulator build.

## Requirements

- Android Studio with Android SDK Platform 35
- JDK 17 or newer
- Gradle 8.9 (Android Studio can provision the compatible Gradle version)

## Environments and website URL

Android product flavors are `development`, `preproduction`, and `production`. Development and preproduction use separate application IDs so they can be installed alongside production. Copy `local.properties.example` to `local.properties`, set your local Android SDK path, and provide each environment's actual HTTPS website origin:

```properties
apiBaseUrlDevelopment=https://your-development-host.example
apiBaseUrlPreproduction=https://your-preproduction-host.example
apiBaseUrlProduction=https://your-production-host.example
```

The hostnames are deliberately not guessed or hard-coded. The production domain must be confirmed and resolve before release. Local native builds also require HTTPS origins (for example, a trusted development tunnel); the website itself can run locally over HTTP.

Build a selected environment using Android Studio or Gradle:

```sh
gradle :app:assembleDevelopmentDebug
gradle :app:assemblePreproductionDebug
gradle :app:assembleProductionRelease
```

Equivalent Gradle properties can be passed as `-PapiBaseUrlDevelopment=https://...`, `-PapiBaseUrlPreproduction=https://...`, and `-PapiBaseUrlProduction=https://...`. A missing URL leaves the app buildable but the contact/reviews screens explain which environment needs configuration. `local.properties` is ignored by Git. Never commit signing keys or passwords.

## Free file safety scanner and device security check

The app can let a user choose one file and calculate its SHA-256 fingerprint, with basic warnings for executable or active-content file types. This local check is not a malware verdict and does not inspect every installed app.

The app links users to Google Play Store and explains how to open **Profile → Play Protect → Scan**. Google Play Protect is a free Google system feature; this app cannot start a scan or read its result, and does not inspect other installed apps. Basic single-file checks, Silver batch checks with session history, and Gold report export are available locally. Platinum provides organization-readiness guidance and a priority-support request link; centralized reporting and device policy enforcement require an agreed backend and device-management service.

The Android adaptive and legacy launcher icons use the website's `Logo_NavyTile.png`; the home screen shows `Logo_Symbol_Transparent.png`.

## Build

Open this folder in Android Studio and sync the Gradle project, or run:

```sh
gradle :app:assembleDevelopmentDebug
```

The development APK is written under `app/build/outputs/apk/development/debug/`. Do not distribute a production APK until it is signed with the company-controlled release key and installation-tested.
