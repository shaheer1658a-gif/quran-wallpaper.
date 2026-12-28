import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { qiblaBearing, turnAngle } from './qibla';
import { colors, styles } from './theme';
import { Button } from './ui';

export function QiblaScreen() {
  const [bearing, setBearing] = useState<number | null>(null);
  const [heading, setHeading] = useState<{ degrees: number; accuracy: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let watch: Location.LocationSubscription | undefined;
    (async () => {
      setError(null);
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return setError('Location permission is needed to find the Qibla direction.');
      const position =
        (await Location.getLastKnownPositionAsync()) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      if (!active) return;
      setBearing(qiblaBearing(position.coords.latitude, position.coords.longitude));
      const subscription = await Location.watchHeadingAsync((h) => {
        const degrees = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
        setHeading({ degrees, accuracy: h.accuracy });
      });
      // The screen may have closed while the compass was starting.
      if (active) watch = subscription;
      else subscription.remove();
    })().catch(() => active && setError('Could not read your location. Turn location on and try again.'));
    return () => {
      active = false;
      watch?.remove();
    };
  }, [attempt]);

  const turn = bearing !== null && heading ? turnAngle(bearing, heading.degrees) : null;
  const aligned = turn !== null && Math.abs(turn) <= 5;

  return (
    <ScrollView contentContainerStyle={[styles.content, { alignItems: 'center' }]}>
      <Text style={styles.title}>Qibla finder</Text>
      {error && <Text style={[styles.text, { color: colors.error }]}>{error}</Text>}
      {error && <Button title="Try again" onPress={() => setAttempt(attempt + 1)} />}
      <View
        accessibilityLabel={turn === null ? 'Compass starting' : `Turn ${Math.round(turn)} degrees to face the Qibla`}
        style={{ width: 260, height: 260, borderRadius: 130, borderWidth: 4, borderColor: aligned ? '#62d28f' : colors.gold, alignItems: 'center', justifyContent: 'center' }}>
        {turn !== null && (
          <View style={{ alignItems: 'center', transform: [{ rotate: `${turn}deg` }] }}>
            <Text style={{ fontSize: 30 }}>🕋</Text>
            <Text style={{ color: aligned ? '#62d28f' : colors.gold, fontSize: 110, lineHeight: 130 }}>↑</Text>
            <View style={{ height: 30 }} />
          </View>
        )}
      </View>
      <Text style={styles.text}>
        {turn === null ? 'Finding direction…' : aligned ? 'You are facing the Qibla' : `Turn ${turn > 0 ? 'right' : 'left'} ${Math.abs(Math.round(turn))}°`}
      </Text>
      {bearing !== null && <Text style={styles.dim}>Qibla is {Math.round(bearing)}° from true north</Text>}
      <Text style={[styles.dim, { textAlign: 'center' }]}>
        Hold the phone flat, away from metal and magnets.
        {heading && heading.accuracy < 2 ? ' Compass accuracy is low: move the phone in a figure 8.' : ''}
      </Text>
    </ScrollView>
  );
}
