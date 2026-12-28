package expo.modules.quranwallpaper

/** Pure verse-of-the-hour logic (no Android imports, so it can be tested on any JVM). */
object VersePicker {
  /** Verses longer than this (Arabic + English characters) are unreadable on a wallpaper. */
  const val MAX_CHARS = 600
  private const val STEP = 2503L // prime, so the shuffle visits every verse before repeating

  /** Supplications from the Quran itself (surah to ayah), shown as full verses. */
  val DUAS: List<Pair<Int, Int>> = listOf(
    2 to 127, 2 to 128, 2 to 201, 2 to 250, 3 to 8, 3 to 9, 3 to 16, 3 to 53, 3 to 147, 3 to 193, 3 to 194,
    7 to 23, 7 to 47, 7 to 126, 10 to 85, 11 to 47, 14 to 40, 14 to 41, 17 to 80, 18 to 10, 20 to 114,
    21 to 83, 21 to 87, 21 to 89, 23 to 29, 23 to 97, 23 to 118, 25 to 65, 25 to 74, 26 to 83, 27 to 19,
    28 to 16, 28 to 24, 59 to 10, 60 to 5, 71 to 28
  )

  private fun gcd(a: Long, b: Long): Long = if (b == 0L) a else gcd(b, a % b)

  fun index(hour: Long, startHour: Long, count: Int, shuffle: Boolean): Int {
    require(count > 0)
    val n = count.toLong()
    if (!shuffle) return Math.floorMod(hour - startHour, n).toInt()
    val step = if (gcd(STEP, n) == 1L) STEP else 1L
    return Math.floorMod(Math.floorMod(hour, n) * step + 17, n).toInt()
  }

  /** Hours since 1970 in local time, so the verse changes on the local clock hour. */
  fun localHour(nowMs: Long, offsetMs: Int): Long = Math.floorDiv(nowMs + offsetMs, 3_600_000L)

  fun nextHourMs(nowMs: Long, offsetMs: Int): Long =
    (localHour(nowMs, offsetMs) + 1) * 3_600_000L - offsetMs
}
