package expo.modules.quranwallpaper

import android.content.Context
import android.graphics.*
import android.os.Build
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextPaint
import android.view.WindowManager

object Renderer {
  private fun screenSize(context: Context): Point {
    val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    val size = if (Build.VERSION.SDK_INT >= 30) {
      val b = wm.maximumWindowMetrics.bounds
      Point(b.width(), b.height())
    } else {
      Point().also { @Suppress("DEPRECATION") wm.defaultDisplay.getRealSize(it) }
    }
    // Always portrait, even if an alarm fires while the phone is rotated.
    return Point(minOf(size.x, size.y), maxOf(size.x, size.y))
  }

  private fun layout(text: String, paint: TextPaint, width: Int, rtl: Boolean, spacing: Float): StaticLayout =
    StaticLayout.Builder.obtain(text, 0, text.length, paint, width)
      .setAlignment(Layout.Alignment.ALIGN_CENTER)
      .setTextDirection(if (rtl) TextDirectionHeuristics.RTL else TextDirectionHeuristics.LTR)
      .setLineSpacing(0f, spacing)
      .setIncludePad(true)
      .build()

  fun render(context: Context, verse: Verse, hour: Long): Bitmap {
    val settings = Prefs.toMap(context)
    val size = screenSize(context)
    val bg = (settings["background"] as String).let {
      if (it == "rotate") BACKGROUNDS[Math.floorMod(hour, BACKGROUNDS.size.toLong()).toInt()] else it
    }
    val bitmap = Bitmap.createBitmap(size.x, size.y, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)

    val source = context.assets.open("bg/$bg.jpg").use { BitmapFactory.decodeStream(it) }
    val scale = maxOf(size.x.toFloat() / source.width, size.y.toFloat() / source.height)
    val dx = (size.x - source.width * scale) / 2
    val dy = (size.y - source.height * scale) / 2
    canvas.drawBitmap(source, null, RectF(dx, dy, dx + source.width * scale, dy + source.height * scale),
      Paint(Paint.FILTER_BITMAP_FLAG))
    source.recycle()

    // Home screens zoom the wallpaper (about 15% on Pixel) and put icons over its lower part,
    // so the text stays in a narrower area in the upper-middle of the picture.
    val textWidth = (size.x * 0.73f).toInt()
    val top = size.y * 0.22f
    val bottom = size.y * 0.60f
    val arabicFont = Typeface.createFromAsset(context.assets, "AmiriQuran.ttf")
    val showEnglish = settings["showTranslation"] as Boolean
    val reference = "${verse.surahName} ${verse.surah}:${verse.ayah}"

    var factor = (settings["textScale"] as Double).toFloat()
    var blocks: List<StaticLayout>
    var gap: Float
    var height: Float
    // Shrink the type until the whole verse fits; text is never cut.
    while (true) {
      val unit = size.x / 1080f * factor
      val arabic = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { typeface = arabicFont; color = Color.WHITE; textSize = 64 * unit }
      val english = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(236, 232, 220); textSize = 38 * unit }
      val small = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(226, 194, 122); textSize = 32 * unit }
      blocks = listOfNotNull(
        layout(verse.arabic, arabic, textWidth, true, 1.0f),
        if (showEnglish) layout(verse.english, english, textWidth, false, 1.15f) else null,
        layout(reference, small, textWidth, false, 1f)
      )
      gap = 36 * unit
      height = blocks.sumOf { it.height }.toFloat() + gap * (blocks.size - 1)
      if (height <= bottom - top || factor <= 0.35f) break
      factor *= 0.93f
    }

    var y = when (settings["position"] as String) {
      "top" -> top
      "bottom" -> bottom - height
      else -> top + (bottom - top - height) / 2
    }.coerceAtLeast(top)

    val pad = size.x * 0.04f
    val card = RectF((size.x - textWidth) / 2f - pad, y - pad, (size.x + textWidth) / 2f + pad, y + height + pad)
    canvas.drawRoundRect(card, pad, pad, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.argb(110, 0, 0, 0) })

    for (block in blocks) {
      canvas.save()
      canvas.translate((size.x - textWidth) / 2f, y)
      block.draw(canvas)
      canvas.restore()
      y += block.height + gap
    }
    return bitmap
  }
}
