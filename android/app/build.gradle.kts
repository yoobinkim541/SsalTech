import java.util.Properties

plugins {
    id("com.android.application")
}

// 웹 앱 주소. 에뮬레이터에서 로컬 서버로 시험할 때: ./gradlew assembleDirectDebug -PbaseUrl=http://10.0.2.2:3917
val baseUrl = (findProperty("baseUrl") as String?) ?: "https://dorm.ybkim.pe.kr"

// 서명 키는 저장소 밖에 둔다: keystore.properties (storeFile, storePassword, keyAlias, keyPassword)
val keystoreProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "kr.pe.ybkim.ssaltech"
    compileSdk = 36

    defaultConfig {
        applicationId = "kr.pe.ybkim.ssaltech"
        minSdk = 26
        targetSdk = 36
        versionCode = (findProperty("versionCode") as String?)?.toInt() ?: 11
        versionName = (findProperty("versionName") as String?) ?: "1.2.7"
        buildConfigField("String", "BASE_URL", "\"$baseUrl\"")
        manifestPlaceholders["cleartext"] = baseUrl.startsWith("http://").toString()
    }

    // direct: 웹에서 내려받는 APK. 앱 안 업데이트(Updater)와 USE_EXACT_ALARM 을 쓴다.
    // play: Play 스토어용 AAB. 업데이트는 Play 가 맡고, 정확한 알람은 사용자가 허용하는 SCHEDULE_EXACT_ALARM 만 쓴다
    //       (Play 정책: 스토어 밖 자체 업데이트 금지, USE_EXACT_ALARM 은 알람·캘린더 앱 전용).
    flavorDimensions += "store"
    productFlavors {
        create("direct") { dimension = "store" }
        create("play") { dimension = "store" }
    }

    signingConfigs {
        if (keystoreProps.isNotEmpty()) {
            create("release") {
                storeFile = file(keystoreProps.getProperty("storeFile"))
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (keystoreProps.isNotEmpty()) signingConfig = signingConfigs.getByName("release")
        }
        debug {
            if (keystoreProps.isNotEmpty()) signingConfig = signingConfigs.getByName("release")
        }
    }
    buildFeatures {
        buildConfig = true
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
