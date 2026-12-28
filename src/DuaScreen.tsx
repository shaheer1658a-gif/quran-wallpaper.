import { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import Native, { Dua } from '../modules/quran-wallpaper';
import { styles } from './theme';

// No ads here: these are prayers.
export function DuaScreen() {
  const [duas, setDuas] = useState<Dua[]>([]);
  useEffect(() => {
    Native.getDuas().then(setDuas);
  }, []);

  return (
    <FlatList
      data={duas}
      keyExtractor={(d) => d.reference}
      contentContainerStyle={styles.content}
      ListHeaderComponent={<Text style={styles.title}>Duas from the Quran</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.arabic}>{item.arabic}</Text>
          <Text style={styles.text}>{item.english}</Text>
          <Text style={styles.dim}>{item.reference}</Text>
        </View>
      )}
    />
  );
}
