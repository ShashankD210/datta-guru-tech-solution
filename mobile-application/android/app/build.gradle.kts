plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val localProperties = java.util.Properties().apply {
    rootProject.file("local.properties").takeIf { it.isFile }?.inputStream()?.use { load(it) }
}
fun apiBaseUrlFor(environment: String): String {
    val propertyName = "apiBaseUrl${environment.replaceFirstChar { it.uppercase() }}"
    val apiBaseUrl = providers.gradleProperty(propertyName).orNull
        ?: localProperties.getProperty(propertyName)
        ?: ""
    if (apiBaseUrl.isEmpty()) return ""

    val parsedApiBaseUrl = runCatching { java.net.URI(apiBaseUrl) }.getOrNull()
    require(
        parsedApiBaseUrl?.scheme == "https" &&
            parsedApiBaseUrl.host != null &&
            (parsedApiBaseUrl.path.isNullOrEmpty() || parsedApiBaseUrl.path == "/") &&
            parsedApiBaseUrl.rawQuery == null &&
            parsedApiBaseUrl.rawFragment == null
    ) { "$propertyName must be an HTTPS origin without a path, query, or fragment." }
    return apiBaseUrl.replace("\\", "\\\\").replace("\"", "\\\"")
}

android {
    namespace = "in.dattaguru.techsolution"
    compileSdk = 35

    defaultConfig {
        applicationId = "in.dattaguru.techsolution"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    flavorDimensions += "environment"
    productFlavors {
        create("development") {
            dimension = "environment"
            applicationIdSuffix = ".development"
            versionNameSuffix = "-development"
            buildConfigField("String", "APP_ENV", "\"development\"")
            buildConfigField("String", "API_BASE_URL", "\"${apiBaseUrlFor("Development")}\"")
        }
        create("preproduction") {
            dimension = "environment"
            applicationIdSuffix = ".preproduction"
            versionNameSuffix = "-preproduction"
            buildConfigField("String", "APP_ENV", "\"preproduction\"")
            buildConfigField("String", "API_BASE_URL", "\"${apiBaseUrlFor("Preproduction")}\"")
        }
        create("production") {
            dimension = "environment"
            buildConfigField("String", "APP_ENV", "\"production\"")
            buildConfigField("String", "API_BASE_URL", "\"${apiBaseUrlFor("Production")}\"")
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.12.01")
    implementation(composeBom)

    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.compose.animation:animation")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
