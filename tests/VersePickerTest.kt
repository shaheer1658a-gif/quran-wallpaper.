import expo.modules.quranwallpaper.VersePicker

fun main() {
  val n = 5957
  val start = 490_000L
  // Every eligible verse appears once before any repeats, in both orders.
  for (shuffle in listOf(true, false)) {
    val seen = (0 until n).map { VersePicker.index(start + it, start, n, shuffle) }.toSet()
    check(seen.size == n) { "repeat found, shuffle=$shuffle" }
  }
  check(VersePicker.index(start, start, n, false) == 0)
  check(VersePicker.index(start - 1, start, n, false) == n - 1) // clock moved back

  // The next change is on the local clock hour, including half-hour time zones.
  for (offset in listOf(0, 5 * 3_600_000, 19_800_000, -12_600_000)) {
    val now = 1_798_000_000_123L
    val next = VersePicker.nextHourMs(now, offset)
    check(next > now && next - now <= 3_600_000)
    check(Math.floorMod(next + offset, 3_600_000L) == 0L)
    check(VersePicker.localHour(next, offset) == VersePicker.localHour(now, offset) + 1)
  }
  println("VersePicker: all checks passed")
}
