#!/usr/bin/env bash
# Opens the app on an emulator and photographs each screen. A missing button skips that step only.
APK="$1"; PKG=com.quranwallpaper.app; mkdir -p shots

dump() {
  adb shell rm -f /sdcard/ui.xml
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb shell cat /sdcard/ui.xml 2>/dev/null
}
find_text() { # $1 = xml, $2 = text, $3 = "exact" or empty
  printf '%s' "$1" | python3 -c '
import re,sys
want,exact=sys.argv[1],sys.argv[2]=="exact"
for text,a,b,c,d in re.findall(r"text=\"([^\"]*)\"[^>]*?bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"", sys.stdin.read()):
    if (text==want) if exact else (want in text):
        print((int(a)+int(c))//2, (int(b)+int(d))//2); break
' "$2" "$3"
}
dismiss() { # press Wait on "isn't responding" dialogs
  for _ in 1 2 3 4 5 6; do
    xml=$(dump)
    [ -z "$(find_text "$xml" "isn't responding")" ] && return 0
    adb shell input tap $(find_text "$xml" "Wait"); sleep 10
  done
}
tap() {
  for _ in $(seq 8); do
    dismiss
    xy=$(find_text "$(dump)" "$1" "$2")
    if [ -n "$xy" ]; then adb shell input tap $xy; sleep 8; return 0; fi
    sleep 5
  done
  echo "not found: $1"
}
shot() { dismiss; adb exec-out screencap -p > "shots/$1.png"; echo "saved $1"; }

sleep 90
adb shell settings put global hide_error_dialogs 1
adb install -r "$APK"
adb shell am start -n $PKG/.MainActivity
sleep 25
shot 1-wallpaper-tab
tap "Set as wallpaper"
sleep 15
shot 2-after-turning-on
adb shell input keyevent KEYCODE_HOME; sleep 10
shot 3-home-screen
adb shell am start -n $PKG/.MainActivity; sleep 10
tap "Quran" exact
shot 4-surah-list
tap "1. "
shot 5-reading
tap "Settings" exact
shot 6-settings
