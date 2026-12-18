import java.util.Properties
import java.io.File
import com.android.build.api.artifact.SingleArtifact
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    id("com.google.android.gms.oss-licenses-plugin")
}

android {
    namespace = "com.kododake.aabrowser"
    compileSdk = 37

    // JVM unit tests: android.util.Log etc. return defaults instead of throwing (the Party replay
    // test runs the real song-structure code, which logs).
    testOptions { unitTests.isReturnDefaultValues = true }

    defaultConfig {
        applicationId = "no.espen.bilnett.aa"
        minSdk = 35
        targetSdk = 37
        // One number per commit (2026-12-10): «Oppdater appen» compares it with the newest GitHub release (tools/app-utgivelse.sh).
        versionCode = providers.exec {
            commandLine("git", "rev-list", "--count", "HEAD")
            isIgnoreExitValue = true
        }.standardOutput.asText.map { it.trim().toIntOrNull() ?: 10 }.getOrElse(10)
        versionName = "3.3"

        // Public OAuth client ID only. Use the website's registration for local builds.
        val spotifyId = providers.environmentVariable("VITE_SPOTIFY_CLIENT_ID").orNull
            ?: rootProject.file("web/.env.local").takeIf { it.exists() }?.let { env ->
                Properties().apply { env.inputStream().use { load(it) } }.getProperty("VITE_SPOTIFY_CLIENT_ID")
            }
        val publicId = spotifyId?.trim()?.trim('"', '\'')?.takeIf { it.matches(Regex("[a-zA-Z0-9]{32}")) }.orEmpty()
        buildConfigField("String", "SPOTIFY_CLIENT_ID", "\"$publicId\"")

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        // The YouTube key is NOT built into the app (2026-12-10): searches go through /api/youtube on Espen's server,
        // so the app file can be published on GitHub for «Oppdater appen».
    }

    signingConfigs {
        create("release") {
            val localProps = Properties().apply {
                val file = rootProject.file("local.properties")
                if (file.exists()) load(file.inputStream())
            }

            fun getProp(key: String): String? =
                project.findProperty(key) as? String
                    ?: localProps.getProperty(key)
                    ?: System.getenv(key)

            val storeFilePath = getProp("RELEASE_STORE_FILE") ?: "../release.keystore"
            storeFile = rootProject.file(storeFilePath)

            getProp("RELEASE_STORE_PASSWORD")?.let { storePassword = it }
            getProp("RELEASE_KEY_ALIAS")?.let { keyAlias = it }
            getProp("RELEASE_KEY_PASSWORD")?.let { keyPassword = it }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_21
        targetCompatibility = JavaVersion.VERSION_21
    }


    buildFeatures {
        viewBinding = true
        buildConfig = true
        compose = true
    }

    androidResources {
        generateLocaleConfig = true
    }

    androidComponents {
        onVariants { variant ->
            // «Mine oppsett»: the same editor as the website (web/public/oppsett), copied in at build time
            // so there is only one copy of it. Served to the WebView as assets/oppsett/.
            val presetEditor = tasks.register<PresetEditorAssetsTask>("${variant.name}PresetEditorAssets") {
                source.set(rootProject.layout.projectDirectory.dir("web/public/oppsett"))
            }
            variant.sources.assets?.addGeneratedSourceDirectory(presetEditor, PresetEditorAssetsTask::outputDir)
            val vNameStr = android.defaultConfig.versionName ?: "unknown"
            val appNameStr = "AABrowser"
            val isDebug = variant.buildType == "debug"
            val debugSuffixStr = if (isDebug) "_debug" else ""

            val renameTaskProvider = tasks.register<RenameApkTask>("${variant.name}RenameApk") {
                inputDir.set(variant.artifacts.get(SingleArtifact.APK))
                outputDir.set(layout.buildDirectory.dir("renamedApks/${variant.name}"))

                appName.set(appNameStr)
                versionNameProp.set(vNameStr)
                debugSuffixProp.set(debugSuffixStr)
            }

            afterEvaluate {
                val assembleTaskName = "assemble${variant.name.replaceFirstChar { it.uppercase() }}"
                if (tasks.findByName(assembleTaskName) != null) {
                    tasks.named(assembleTaskName).configure {
                        finalizedBy(renameTaskProvider)
                    }
                }
            }
        }
    }
}

tasks.withType<KotlinJvmCompile>().configureEach {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_21)
    }
}

dependencies {
    implementation(project(":rave-core"))
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.constraintlayout)
    implementation(libs.androidx.webkit)
    implementation(libs.google.material)
    implementation(libs.androidx.car.app)
    implementation(libs.zxing.core)

    val composeBom = platform(libs.androidx.compose.bom)
    implementation(composeBom)
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.extended)
    implementation(libs.androidx.activity.compose)
    debugImplementation(libs.androidx.compose.ui.tooling)

    implementation(libs.okhttp)
    implementation(libs.androidx.media3.exoplayer)
    implementation(libs.androidx.media3.exoplayer.hls)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.google.oss.licenses)
    implementation("com.github.woheller69:FreeDroidWarn:V1.+")

    testImplementation(libs.junit)
    // Real org.json for JVM unit tests (Android's stub returns null; StyleBookTest parses JSON).
    testImplementation("org.json:json:20240303")
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
}

/** Copies the website's layout editor into the app's assets (assets/oppsett/). */
abstract class PresetEditorAssetsTask : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val source: DirectoryProperty

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun run() {
        val out = outputDir.get().asFile
        out.deleteRecursively()
        source.get().asFile.copyRecursively(File(out, "oppsett"), overwrite = true)
    }
}

abstract class RenameApkTask : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val inputDir: DirectoryProperty

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @get:Input
    abstract val appName: Property<String>

    @get:Input
    abstract val versionNameProp: Property<String>

    @get:Input
    abstract val debugSuffixProp: Property<String>

    @TaskAction
    fun run() {
        val inDir = inputDir.get().asFile
        val outDir = outputDir.get().asFile
        if (outDir.exists()) {
            outDir.listFiles()?.forEach { it.deleteRecursively() }
        } else {
            outDir.mkdirs()
        }

        val app = appName.get()
        val vName = versionNameProp.get()
        val debugSuffix = debugSuffixProp.get()

        inDir.listFiles()?.filter { it.extension == "apk" }?.forEach { f ->
            val newName = "${app}-${vName}${debugSuffix}.apk"
            val dest = File(outDir, newName)
            f.copyTo(dest, overwrite = true)
            println("APK Renamed and Copied to: ${dest.absolutePath}")
        }
    }
}