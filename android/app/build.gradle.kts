plugins {
    id("com.android.application")
}

android {
    namespace = "dev.casandra.panel"
    compileSdk = 36

    defaultConfig {
        applicationId = "dev.casandra.panel"
        minSdk = 23 // Android 6.0
        targetSdk = 36
        versionCode = 2
        versionName = "1.0.1"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            // Firmada con la clave de depuración: pensada para instalarse a mano en casa
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    lint {
        checkReleaseBuilds = false
    }
}
