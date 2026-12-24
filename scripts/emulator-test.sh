#!/usr/bin/env bash
# End-to-end check on an Android emulator that the real wallpaper changes, also with the app closed.
set -euo pipefail
APK="$1"; PKG=com.quranwallpaper.app; OUT=test-output
mkdir -p "$OUT"
diagnose() { # screenshots cannot always be downloaded, so print the useful facts in the log too
  status=$?
  adb exec-out screencap -p > "$OUT/last-screen.png" || true
  adb logcat -d > "$OUT/logcat.txt" || true
  [ "$status" = 0 ] && return 0
  echo "----- text on screen -----"
  adb shell uiautomator dump /sdcard/ui.xml || true
  adb shell cat /sdcard/ui.xml | grep -o 'text="[^"]\+"' || true
  echo "----- app process -----"; adb shell pidof $PKG || echo "not running"
  echo "----- errors -----"
  grep -E "AndroidRuntime|FATAL|ReactNativeJS|QuranWallpaper|ANR in" "$OUT/logcat.txt" | head -80 || true
}
trap diagnose EXIT

fail() { echo "FAIL: $1"; exit 1; }
prefs() { adb shell cat /data/data/$PKG/shared_prefs/quran_wallpaper.xml 2>/dev/null || true; }
changes() { prefs | grep -o '[0-9]\{13\},[0-9]*:[0-9]*' | wc -l; }
image_hash() { adb shell sha256sum /data/system/users/0/wallpaper | cut -d' ' -f1; }

find_text() { # prints the centre of the first element whose text contains $1
  adb shell cat /sdcard/ui.xml 2>/dev/null | python3 -c '
import re,sys
want=sys.argv[1]
for text,a,b,c,d in re.findall(r"text=\"([^\"]*)\"[^>]*?bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"", sys.stdin.read()):
    if want in text:
        print((int(a)+int(c))//2, (int(b)+int(d))//2); break
' "$1"
}

tap_text() { # taps the element whose text contains $1
  for _ in $(seq 40); do
    adb shell rm -f /sdcard/ui.xml
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
    # The slow emulator's own system apps may raise "isn't responding": press Wait and look again.
    if [ -n "$(find_text "isn't responding")" ]; then
      wait_button=$(find_text "Wait")
      [ -n "$wait_button" ] && adb shell input tap $wait_button
      sleep 10
      continue
    fi
    xy=$(find_text "$1")
    if [ -n "$xy" ]; then adb shell input tap $xy; return 0; fi
    adb shell input swipe 500 1600 500 1100 300   # scroll in case it is below the screen edge
    sleep 5
  done
  fail "button '$1' not found"
}

# Waits up to $2 seconds for the number of recorded changes to exceed $1.
wait_for_change() {
  for _ in $(seq $(($2 / 10))); do
    [ "$(changes)" -gt "$1" ] && return 0
    sleep 10
  done
  return 1
}

# Moves the clock to 90 seconds before the next full hour.
near_next_hour() {
  now=$(adb shell date +%s | tr -d '\r')
  adb shell date "@$(( (now / 3600 + 1) * 3600 - 90 ))" >/dev/null
}

adb root && adb wait-for-device
adb shell settings put global auto_time 0
sleep 90   # a freshly booted emulator is slow and can show "isn't responding" dialogs
adb shell settings put global hide_error_dialogs 1
adb install -r "$APK"
adb shell am start -n $PKG/.MainActivity
sleep 20
adb shell pidof $PKG >/dev/null || fail "the app crashed on start"
echo "PASS: app starts"
tap_text "Set as wallpaper"
wait_for_change 0 60 || fail "wallpaper was not set"
echo "PASS: wallpaper set from the app"

adb shell input keyevent KEYCODE_HOME
adb shell am kill $PKG   # closes the app (not "force stop", which cancels alarms)
sleep 5
adb exec-out screencap -p > "$OUT/home-first.png"

near_next_hour
sleep 20
before=$(changes); first=$(image_hash)
adb shell dumpsys alarm | grep "$PKG" >/dev/null || fail "no alarm scheduled"
# The inexact alarm may arrive up to 10 minutes after the hour.
wait_for_change "$before" 780 || fail "no hourly change with the app closed"
[ "$(image_hash)" != "$first" ] || fail "wallpaper image did not change"
adb exec-out screencap -p > "$OUT/home-after-hour.png"
echo "PASS: wallpaper changed on the hour with the app closed"

adb reboot
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = "1" ]; do sleep 5; done
adb root && adb wait-for-device
for _ in $(seq 30); do adb shell dumpsys alarm | grep "$PKG" >/dev/null && break; sleep 10; done
adb shell dumpsys alarm | grep "$PKG" >/dev/null || fail "alarm not restored after reboot"
echo "PASS: hourly alarm restored after reboot"
prefs | tee "$OUT/prefs.xml"
