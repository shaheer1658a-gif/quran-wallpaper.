import { useCallback, useEffect, useState } from 'react';
import { AppState, Image, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import Native, { Status } from '../modules/quran-wallpaper';
import { colors, styles } from './theme';
import { Button } from './ui';

const time = (ms: number) => new Date(ms).toLocaleString();

export function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const [status, setStatus] = useState<Status | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      await Native.sync();
      setStatus(await Native.getStatus());
      setPreview(await Native.renderPreview());
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    load();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && load());
    return () => sub.remove();
  }, [load]);

  const toggle = async () => {
    await (status?.enabled ? Native.disable() : Native.enable());
    await load();
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>{status?.reference ?? 'Verse of the hour'}</Text>
      {preview && (
        <Image
          source={{ uri: preview }}
          accessibilityLabel="Preview of this hour's wallpaper"
          style={{ width: width * 0.6, height: width * 0.6 * (Math.max(width, height) / width), alignSelf: 'center', borderRadius: 16 }}
          resizeMode="cover"
        />
      )}
      <Button title={status?.enabled ? 'Turn off hourly wallpaper' : 'Set as wallpaper, change every hour'} onPress={toggle} />
      {(error || status?.error) && <Text style={[styles.text, { color: colors.error }]}>{error || status?.error}</Text>}
      {status?.enabled && (
        <View style={styles.card}>
          <Text style={styles.text}>Next change: about {time(status.nextAt)}</Text>
          <Text style={styles.dim}>Android can delay changes to save battery. A sleeping phone updates when it next wakes.</Text>
          <Text style={styles.text}>Recent changes</Text>
          {status.history
            .split(';')
            .filter(Boolean)
            .slice(0, 8)
            .map((entry) => {
              const [at, ref] = entry.split(',');
              return (
                <Text key={entry} style={styles.dim}>
                  {time(Number(at))}  ·  {ref}
                </Text>
              );
            })}
        </View>
      )}
    </ScrollView>
  );
}
