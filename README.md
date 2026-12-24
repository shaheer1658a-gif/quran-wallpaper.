# Quran Wallpaper

Android app (Expo + React Native + a Kotlin module) that sets a new Quran verse as the home-screen wallpaper every hour.

## Get the APK
Push to GitHub, open the **Actions** tab, wait for the run to finish and download `quran-wallpaper-apk`.
With Expo instead: `npx eas-cli@latest build -p android --profile preview`.

## How the hourly change works
- One `AlarmManager` alarm for the next clock hour, rescheduled each time, after reboot, update and clock changes.
- It does not wake a sleeping phone; the change happens when the phone next wakes.
- Default timing can be up to about 10 minutes late, and longer under battery restrictions. "Exact" mode is optional.
- Force-stopping the app stops changes until it is opened again. Some phone makers need battery set to "Unrestricted".

## Content
- Arabic: Uthmani text from `quran-json` 3.1.2 (source QuranEnc.com, package metadata says CC BY 4.0 but its LICENSE file says CC BY-SA 4.0). Open tanween marks are converted to standard Unicode; `scripts/build-data.py` checks all 6236 verses against a King Fahd Complex edition.
- English: Marmaduke Pickthall (Tanzil.net via fawazahmed0/quran-api).
- Recitation: Al-Husary, streamed from everyayah.com on first play, then saved.
- Verses over 600 characters are left out of the wallpaper rotation (they stay in the reader).

## Before publishing
- Set your own AdMob IDs: `ADMOB_APP_ID` and `EXPO_PUBLIC_ADMOB_BANNER_ID` (test ads until then). Configure a consent message in AdMob.
- Choose your final package name in `app.config.js`, sign with your own key, publish a privacy policy.
- Confirm the terms of the text, translation and audio sources for an ad-supported app.
- If you keep "exact" mode, review Google Play's exact-alarm policy.
- Firebase Analytics is not included yet.
