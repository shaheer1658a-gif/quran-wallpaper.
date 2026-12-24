import { useEffect, useState } from 'react';
import { BackHandler, FlatList, Pressable, Text, View } from 'react-native';
import Native, { Ayah, Surah } from '../modules/quran-wallpaper';
import { Banner } from './ads';
import { useRecitation } from './audio';
import { colors, styles } from './theme';
import { Button } from './ui';

export function QuranScreen() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [open, setOpen] = useState<Surah | null>(null);

  useEffect(() => {
    Native.getSurahs().then(setSurahs);
  }, []);

  if (open) return <Reader surah={open} basmala={surahs.length > 0} onBack={() => setOpen(null)} />;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={surahs}
        keyExtractor={(s) => String(s.number)}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" style={styles.card} onPress={() => setOpen(item)}>
            <Text style={styles.text}>
              {item.number}. {item.name} · {item.arabicName}
            </Text>
            <Text style={styles.dim}>
              {item.meaning} · {item.ayahCount} verses
            </Text>
          </Pressable>
        )}
      />
      <Banner />
    </View>
  );
}

// No ads on the reading screen.
function Reader({ surah, basmala, onBack }: { surah: Surah; basmala: boolean; onBack: () => void }) {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [header, setHeader] = useState('');
  const audio = useRecitation(surah.number, surah.ayahCount);

  useEffect(() => {
    Native.getSurah(surah.number).then(setAyahs);
    // Surah 1 contains the basmala as verse 1 and surah 9 has none.
    if (basmala && surah.number !== 1 && surah.number !== 9) Native.getSurah(1).then((a) => setHeader(a[0].arabic));
    const sub = BackHandler.addEventListener('hardwareBackPress', () => (onBack(), true));
    return () => sub.remove();
  }, [surah.number]);

  return (
    <FlatList
      data={ayahs}
      keyExtractor={(a) => String(a.ayah)}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Button title="Back to surahs" onPress={onBack} />
          <Text style={styles.title}>
            {surah.number}. {surah.name}
          </Text>
          {audio.current === null ? (
            <Button title="Play surah (Al-Husary)" onPress={() => audio.play(1)} />
          ) : (
            <Button title={`Stop (verse ${audio.current})`} onPress={audio.stop} />
          )}
          {audio.error && <Text style={[styles.text, { color: colors.error }]}>{audio.error}</Text>}
          {header !== '' && <Text style={[styles.arabic, { textAlign: 'center' }]}>{header}</Text>}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Plays this verse"
          style={[styles.card, audio.current === item.ayah && { borderWidth: 1, borderColor: colors.gold }]}
          onPress={() => audio.play(item.ayah)}>
          <Text style={styles.arabic}>{item.arabic}</Text>
          <Text style={styles.text}>{item.english}</Text>
          <Text style={styles.dim}>
            {surah.name} {surah.number}:{item.ayah} · tap to listen
          </Text>
        </Pressable>
      )}
    />
  );
}
