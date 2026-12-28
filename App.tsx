import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Banner, startAds } from './src/ads';
import { DuaScreen } from './src/DuaScreen';
import { QiblaScreen } from './src/QiblaScreen';
import { HomeScreen } from './src/HomeScreen';
import { QuranScreen } from './src/QuranScreen';
import { SettingsScreen } from './src/SettingsScreen';
import { colors, styles } from './src/theme';

const tabs = ['Wallpaper', 'Duas', 'Qibla', 'Quran', 'Settings'] as const;

export default function App() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Wallpaper');
  const [fontsLoaded] = useFonts({ AmiriQuran: require('./assets/fonts/AmiriQuran.ttf') });

  useEffect(() => {
    startAds();
  }, []);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="light" />
        <View style={{ flex: 1 }}>
          {tab === 'Wallpaper' && <HomeScreen />}
          {tab === 'Duas' && <DuaScreen />}
          {tab === 'Qibla' && <QiblaScreen />}
          {tab === 'Quran' && <QuranScreen />}
          {tab === 'Settings' && <SettingsScreen />}
        </View>
        {(tab === 'Wallpaper' || tab === 'Settings') && <Banner />}
        <View style={{ flexDirection: 'row', backgroundColor: colors.card }}>
          {tabs.map((t) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: t === tab }}
              style={{ flex: 1, padding: 14, alignItems: 'center' }}
              onPress={() => setTab(t)}>
              <Text style={{ color: t === tab ? colors.gold : colors.dim, fontWeight: '700' }}>{t}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
