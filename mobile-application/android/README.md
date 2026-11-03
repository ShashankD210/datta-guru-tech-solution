# Android Application

Native Android app built with Kotlin and Jetpack Compose.

## Interactive preview

Open `preview/index.html` directly in a browser or serve the repository root with `python3 -m http.server 4181` and visit `http://localhost:4181/mobile-application/android/preview/`. The preview is a browser prototype, not an APK or emulator build.

## Requirements

- Android Studio with Android SDK Platform 35
- JDK 17 or newer
- Gradle 8.9 (Android Studio can provision the compatible Gradle version)

## Configure the website URL

Set `apiBaseUrl` to the actual live website's HTTPS origin. It is intentionally not hard-coded because the Render hostname inferred from this repository currently returns 404. Add the URL to Android Studio's `local.properties`:

```properties
apiBaseUrl=https://your-live-site.example
```

Or pass it as a Gradle property:

```sh
gradle -PapiBaseUrl=https://your-live-site.example :app:assembleDebug
```

The origin must use HTTPS and serve the website's `/contact.html` page and `/api/reviews` endpoint. `local.properties` is ignored by Git.

## Free device security check

The app links users to Google Play Store and explains how to open **Profile → Play Protect → Scan**. Google Play Protect is a free Google system feature; this app cannot start a scan or read its result, and does not inspect other installed apps. The Basic, Silver, Gold, and Platinum cards are explicitly labeled proposed future plans and are not available or priced.

The Android adaptive and legacy launcher icons use the website's `Logo_NavyTile.png`; the home screen shows `Logo_Symbol_Transparent.png`.

## Build

Open this folder in Android Studio and sync the Gradle project, or run:

```sh
gradle :app:assembleDebug
```

The debug APK is written to `app/build/outputs/apk/debug/`.
