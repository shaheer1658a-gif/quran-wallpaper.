package expo.modules.quranwallpaper

import android.content.Context
import android.content.SharedPreferences

val BACKGROUNDS = listOf("emerald", "night", "maroon", "teal", "charcoal")

object Prefs {
  fun of(context: Context): SharedPreferences =
    context.getSharedPreferences("quran_wallpaper", Context.MODE_PRIVATE)

  fun toMap(context: Context): Map<String, Any> {
    val p = of(context)
    return mapOf(
      "background" to (p.getString("background", "rotate") ?: "rotate"),
      "position" to (p.getString("position", "center") ?: "center"),
      "textScale" to p.getFloat("textScale", 1f).toDouble(),
      "showTranslation" to p.getBoolean("showTranslation", true),
      "shuffle" to p.getBoolean("shuffle", true),
      "lockScreen" to p.getBoolean("lockScreen", false),
      "exact" to p.getBoolean("exact", false)
    )
  }

  /** Saves only known keys with valid values. */
  fun save(context: Context, values: Map<String, Any?>) {
    val e = of(context).edit()
    (values["background"] as? String)?.takeIf { it == "rotate" || it in BACKGROUNDS }?.let { e.putString("background", it) }
    (values["position"] as? String)?.takeIf { it in listOf("top", "center", "bottom") }?.let { e.putString("position", it) }
    (values["textScale"] as? Number)?.let { e.putFloat("textScale", it.toFloat().coerceIn(0.8f, 1.3f)) }
    for (key in listOf("showTranslation", "shuffle", "lockScreen", "exact")) {
      (values[key] as? Boolean)?.let { e.putBoolean(key, it) }
    }
    e.apply()
  }
}
