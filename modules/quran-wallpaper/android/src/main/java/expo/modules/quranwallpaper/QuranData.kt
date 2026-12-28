package expo.modules.quranwallpaper

import android.content.Context
import org.json.JSONArray

data class Verse(val surah: Int, val ayah: Int, val surahName: String, val arabic: String, val english: String)

/** Reads the bundled Quran. The text is never altered or truncated. */
object QuranData {
  private var cache: JSONArray? = null

  @Synchronized
  private fun surahs(context: Context): JSONArray = cache ?: JSONArray(
    context.assets.open("quran.json").bufferedReader().use { it.readText() }
  ).also { cache = it }

  fun surahList(context: Context): List<Map<String, Any>> {
    val all = surahs(context)
    return (0 until all.length()).map {
      val s = all.getJSONObject(it)
      mapOf(
        "number" to s.getInt("n"), "name" to s.getString("name"),
        "arabicName" to s.getString("arabicName"), "meaning" to s.getString("meaning"),
        "ayahCount" to s.getJSONArray("ayahs").length()
      )
    }
  }

  fun surah(context: Context, number: Int): List<Map<String, Any>> {
    require(number in 1..114) { "Surah number must be 1-114" }
    val ayahs = surahs(context).getJSONObject(number - 1).getJSONArray("ayahs")
    return (0 until ayahs.length()).map {
      val a = ayahs.getJSONArray(it)
      mapOf("ayah" to it + 1, "arabic" to a.getString(0), "english" to a.getString(1))
    }
  }

  fun duas(context: Context): List<Verse> = VersePicker.DUAS.map { (surah, ayah) ->
    val s = surahs(context).getJSONObject(surah - 1)
    val a = s.getJSONArray("ayahs").getJSONArray(ayah - 1)
    Verse(surah, ayah, s.getString("name"), a.getString(0), a.getString(1))
  }

  private var short: List<Verse>? = null

  @Synchronized
  fun wallpaperVerses(context: Context): List<Verse> = short ?: buildList {
    val all = surahs(context)
    for (i in 0 until all.length()) {
      val s = all.getJSONObject(i)
      val ayahs = s.getJSONArray("ayahs")
      for (j in 0 until ayahs.length()) {
        val a = ayahs.getJSONArray(j)
        if (a.getString(0).length + a.getString(1).length <= VersePicker.MAX_CHARS) {
          add(Verse(s.getInt("n"), j + 1, s.getString("name"), a.getString(0), a.getString(1)))
        }
      }
    }
  }.also { short = it }
}
