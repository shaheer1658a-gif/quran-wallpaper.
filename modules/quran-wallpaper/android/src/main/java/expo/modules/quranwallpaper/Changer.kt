package expo.modules.quranwallpaper

import android.app.AlarmManager
import android.app.PendingIntent
import android.app.WallpaperManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.os.Build
import android.util.Log
import java.util.TimeZone

const val ACTION_TICK = "expo.modules.quranwallpaper.TICK"

object Changer {
  private fun offset(now: Long) = TimeZone.getDefault().getOffset(now)
  fun currentHour(): Long = System.currentTimeMillis().let { VersePicker.localHour(it, offset(it)) }

  fun currentVerse(context: Context): Verse {
    val p = Prefs.of(context)
    val hour = currentHour()
    val verses = QuranData.wallpaperVerses(context)
    val i = VersePicker.index(hour, p.getLong("startHour", hour), verses.size, p.getBoolean("shuffle", true))
    return verses[i]
  }

  fun currentDua(context: Context): Verse {
    val duas = QuranData.duas(context)
    val shuffle = Prefs.of(context).getBoolean("shuffle", true)
    return duas[VersePicker.index(currentHour(), 0, duas.size, shuffle)]
  }

  /** The text for "verse" or "dua"; null for a plain background. */
  private fun textFor(context: Context, content: String): Verse? = when (content) {
    "verse" -> currentVerse(context)
    "dua" -> currentDua(context)
    else -> null
  }

  fun render(context: Context, lock: Boolean): Bitmap {
    val settings = Prefs.toMap(context)
    val content = settings[if (lock) "lockContent" else "homeContent"] as String
    return Renderer.render(context, textFor(context, content), currentHour(), lock, content == "dua")
  }

  fun enable(context: Context) {
    Prefs.of(context).edit().putBoolean("enabled", true).putLong("startHour", currentHour()).apply()
    apply(context, force = true)
    schedule(context)
  }

  fun disable(context: Context) {
    Prefs.of(context).edit().putBoolean("enabled", false).remove("nextAt").apply()
    alarms(context).cancel(pending(context))
  }

  /** Sets the real wallpaper. Skips the work if this hour was already applied, unless forced. */
  @Synchronized
  fun apply(context: Context, force: Boolean) {
    val p = Prefs.of(context)
    val hour = currentHour()
    if (!force && p.getLong("lastHour", -1) == hour) return
    try {
      val manager = WallpaperManager.getInstance(context)
      check(manager.isWallpaperSupported && manager.isSetWallpaperAllowed) { "This device does not allow changing the wallpaper" }
      val settings = Prefs.toMap(context)
      val lockContent = settings["lockContent"] as String
      // Home and lock screen are drawn and set separately, one bitmap in memory at a time.
      val targets = mutableListOf(false to WallpaperManager.FLAG_SYSTEM)
      if (lockContent != "off") targets.add(true to WallpaperManager.FLAG_LOCK)
      for ((lock, flag) in targets) {
        val bitmap = render(context, lock)
        try {
          manager.setBitmap(bitmap, null, true, flag)
        } finally {
          bitmap.recycle()
        }
      }
      val verse = textFor(context, lockContent)
        ?: textFor(context, settings["homeContent"] as String)
        ?: currentVerse(context)
      val entry = "${System.currentTimeMillis()},${verse.surah}:${verse.ayah}"
      val history = (listOf(entry) + (p.getString("history", "") ?: "").split(";").filter { it.isNotEmpty() }).take(24)
      p.edit().putLong("lastHour", hour).putString("history", history.joinToString(";")).remove("lastError").apply()
    } catch (e: Exception) {
      Log.e("QuranWallpaper", "Could not set wallpaper", e)
      p.edit().putString("lastError", e.message ?: e.javaClass.simpleName).apply()
    }
  }

  private fun alarms(context: Context) = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

  private fun pending(context: Context): PendingIntent = PendingIntent.getBroadcast(
    context, 0, Intent(context, WallpaperReceiver::class.java).setAction(ACTION_TICK),
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
  )

  fun canExact(context: Context) = Build.VERSION.SDK_INT < 31 || alarms(context).canScheduleExactAlarms()

  /**
   * One alarm for the next clock hour. RTC (not RTC_WAKEUP) never wakes a sleeping phone:
   * nobody can see the wallpaper then, and the alarm is delivered when the phone next wakes.
   */
  fun schedule(context: Context) {
    val p = Prefs.of(context)
    if (!p.getBoolean("enabled", false)) return
    val now = System.currentTimeMillis()
    val at = VersePicker.nextHourMs(now, offset(now))
    if (p.getBoolean("exact", false) && canExact(context)) {
      alarms(context).setExactAndAllowWhileIdle(AlarmManager.RTC, at, pending(context))
    } else {
      alarms(context).setWindow(AlarmManager.RTC, at, 10 * 60_000L, pending(context))
    }
    p.edit().putLong("nextAt", at).apply()
  }
}
