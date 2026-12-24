package expo.modules.quranwallpaper

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import kotlin.concurrent.thread

/** Runs hourly and after reboot, app update or clock changes. Works while the app is closed. */
class WallpaperReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val app = context.applicationContext
    if (!Prefs.of(app).getBoolean("enabled", false)) return
    val result = goAsync()
    thread {
      try {
        // Schedule first so a slow or failed render can't break the chain.
        Changer.schedule(app)
        // A reboot can restore an older wallpaper, so redraw then even within the same hour.
        Changer.apply(app, force = intent.action == Intent.ACTION_BOOT_COMPLETED)
      } finally {
        result.finish()
      }
    }
  }
}
