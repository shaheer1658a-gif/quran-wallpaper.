import { useCallback, useEffect, useState } from 'react';
import { AppState, ScrollView, Text, View } from 'react-native';
import { AdsConsent } from 'react-native-google-mobile-ads';
import Native, { Settings } from '../modules/quran-wallpaper';
import { styles } from './theme';
import { Button, Choices } from './ui';

export function SettingsScreen() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [canExact, setCanExact] = useState(true);

  const load = useCallback(async () => {
    setSettings(await Native.getSettings());
    setCanExact((await Native.getStatus()).canExact);
  }, []);

  useEffect(() => {
    load();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && load());
    return () => sub.remove();
  }, [load]);

  if (!settings) return null;

  const set = async (values: Partial<Settings>) => {
    setSettings({ ...settings, ...values });
    await Native.setSettings(values);
  };
  const yesNo: [boolean, string][] = [[true, 'On'], [false, 'Off']];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Choices label="Lock screen shows" value={settings.lockContent} onChange={(lockContent) => set({ lockContent })}
        options={[['dua', 'Dua'], ['verse', 'Verse'], ['plain', 'Background only'], ['off', 'Leave unchanged']]} />
      <Choices label="Home screen shows" value={settings.homeContent} onChange={(homeContent) => set({ homeContent })}
        options={[['plain', 'Background only'], ['verse', 'Verse'], ['dua', 'Dua']]} />
      <Choices label="Background" value={settings.background} onChange={(background) => set({ background })}
        options={[['rotate', 'Change hourly'], ['emerald', 'Emerald arch'], ['night', 'Night'], ['maroon', 'Maroon'], ['teal', 'Teal arch'], ['charcoal', 'Charcoal']]} />
      <Choices label="Text position" value={settings.position} onChange={(position) => set({ position })}
        options={[['top', 'Top'], ['center', 'Center'], ['bottom', 'Bottom']]} />
      <Choices label="Text size" value={Math.round(settings.textScale * 100)} onChange={(v) => set({ textScale: v / 100 })}
        options={[[85, 'Small'], [100, 'Normal'], [120, 'Large']]} />
      <Choices label="English translation (Pickthall)" value={settings.showTranslation} options={yesNo}
        onChange={(showTranslation) => set({ showTranslation })} />
      <Choices label="Verse order" value={settings.shuffle} onChange={(shuffle) => set({ shuffle })}
        options={[[true, 'Mixed'], [false, 'In order']]} />
      <Choices label="Exact hourly timing (uses a little more battery)" value={settings.exact} options={yesNo}
        onChange={(exact) => set({ exact })} />
      {settings.exact && !canExact && (
        <Button title="Allow alarms in system settings" onPress={() => Native.openExactAlarmSettings()} />
      )}
      <View style={styles.card}>
        <Text style={styles.text}>Changes arriving late?</Text>
        <Text style={styles.dim}>Some phones stop background apps. Set this app to unrestricted in battery settings.</Text>
        <Button title="Open battery settings" onPress={() => Native.openBatterySettings()} />
      </View>
      <Button title="Ad privacy choices" onPress={() => AdsConsent.showPrivacyOptionsForm().catch(() => {})} />
      <Text style={styles.dim}>
        The Qibla direction is worked out on your phone from your location.
        {'\n\n'}Very long verses are left out of the wallpaper so text stays readable. All verses are in the Quran tab.
        {'\n\n'}Arabic text: Uthmani script via QuranEnc.com (quran-json), cross-checked with a King Fahd Complex edition.
        English: Marmaduke Pickthall, via Tanzil.net. Recitation: Mahmoud Khalil Al-Husary via EveryAyah.com.
        Font: Amiri Quran (SIL Open Font License).
      </Text>
    </ScrollView>
  );
}
