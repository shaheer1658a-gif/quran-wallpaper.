import { Pressable, Text, View } from 'react-native';
import { styles } from './theme';

export function Button({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export function Choices<T extends string | number | boolean>(props: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.text}>{props.label}</Text>
      <View style={styles.row}>
        {props.options.map(([v, name]) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityState={{ selected: v === props.value }}
            style={[styles.chip, v === props.value && styles.chipOn]}
            onPress={() => props.onChange(v)}>
            <Text style={v === props.value ? styles.buttonText : styles.text}>{name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
