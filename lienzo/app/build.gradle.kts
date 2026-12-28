plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.androidcode.lienzo"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.androidcode.lienzo"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

/* La web de Lienzo (lienzo/web) es la única fuente de verdad.
 * Antes de compilar se copia a assets/www para empaquetarla en el APK. */
val syncWeb = tasks.register<Copy>("syncWeb") {
    from(rootProject.file("web"))
    into(layout.projectDirectory.dir("src/main/assets/www"))
}
tasks.configureEach {
    if (name == "preBuild") {
        dependsOn(syncWeb)
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-ktx:1.9.2")
    implementation("androidx.webkit:webkit:1.11.0")
}
