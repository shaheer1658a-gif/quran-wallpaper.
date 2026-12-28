package expo.modules.quranwallpaper

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

private fun Verse.toMap() = mapOf(
  "arabic" to arabic, "english" to english, "reference" to "$surahName $surah:$ayah"
)

class QuranWallpaperModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("QuranWallpaper")

    AsyncFunction("getSurahs") { QuranData.surahList(context) }
    AsyncFunction("getSurah") { number: Int -> QuranData.surah(context, number) }
    AsyncFunction("getDuas") { QuranData.duas(context).map { it.toMap() } }
    AsyncFunction("getSettings") { Prefs.toMap(context) }

    AsyncFunction("setSettings") { values: Map<String, Any?> ->
      Prefs.save(context, values)
      if (Prefs.of(context).getBoolean("enabled", false)) {
        Changer.apply(context, force = true)
        Changer.schedule(context)
      }
    }

    AsyncFunction("enable") { Changer.enable(context) }
    AsyncFunction("disable") { Changer.disable(context) }

    /** Called when the app opens: catches up if the system delayed or dropped an alarm. */
    AsyncFunction("sync") {
      if (Prefs.of(context).getBoolean("enabled", false)) {
        Changer.apply(context, force = false)
        Changer.schedule(context)
      }
    }

    AsyncFunction("getStatus") {
      val p = Prefs.of(context)
      val verse = Changer.currentVerse(context)
      mapOf(
        "enabled" to p.getBoolean("enabled", false),
        "nextAt" to p.getLong("nextAt", 0).toDouble(),
        "error" to p.getString("lastError", null),
        "history" to (p.getString("history", "") ?: ""),
        "canExact" to Changer.canExact(context),
        "dua" to Changer.currentDua(context).toMap(),
        "reference" to "${verse.surahName} ${verse.surah}:${verse.ayah}"
      )
    }

    AsyncFunction("renderPreview") { screen: String ->
      val dir = File(context.cacheDir, "preview").apply { mkdirs() }
      dir.listFiles()?.filter { it.name.startsWith(screen) }?.forEach { it.delete() }
      val file = File(dir, "$screen-${System.currentTimeMillis()}.jpg")
      val bitmap = Changer.render(context, screen == "lock")
      file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.JPEG, 85, it) }
      bitmap.recycle()
      Uri.fromFile(file).toString()
    }

    AsyncFunction("openExactAlarmSettings") {
      if (Build.VERSION.SDK_INT >= 31) {
        context.startActivity(
          Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${context.packageName}"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        )
      }
    }

    AsyncFunction("openBatterySettings") {
      context.startActivity(
        Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      )
    }
  }
}
