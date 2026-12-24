package expo.modules.quranwallpaper

/** Pure verse-of-the-hour logic (no Android imports, so it can be tested on any JVM). */
object VersePicker {
  /** Verses longer than this (Arabic + English characters) are unreadable on a wallpaper. */
  const val MAX_CHARS = 600
  private const val STEP = 2503L // prime, so the shuffle visits every verse before repeating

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
