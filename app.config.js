// Google's public TEST AdMob app ID is the default. Set ADMOB_APP_ID to your own before publishing.
const admobAppId = process.env.ADMOB_APP_ID || 'ca-app-pub-3940256099942544~3347511713';

module.exports = {
  expo: {
    name: 'Quran Wallpaper',
    slug: 'quran-wallpaper',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    platforms: ['android'],
    android: {
      package: 'com.quranwallpaper.app',
      adaptiveIcon: { backgroundColor: '#06443a', foregroundImage: './assets/android-icon-foreground.png' },
      blockedPermissions: ['android.permission.SYSTEM_ALERT_WINDOW', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
    },
    plugins: [
      ['react-native-google-mobile-ads', { androidAppId: admobAppId }],
      ['expo-audio', { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false }],
      'expo-font',
      // The release code shrinker must keep the database that the ad library (WorkManager) creates by name.
      ['expo-build-properties', { android: { extraProguardRules: '-keep class * extends androidx.room.RoomDatabase { <init>(); }' } }],
    ],
  },
};
