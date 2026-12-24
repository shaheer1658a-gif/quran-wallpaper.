import { StyleSheet } from 'react-native';

export const colors = { bg: '#0b1f1b', card: '#12302a', gold: '#d4af5a', text: '#f2efe6', dim: '#9db3ac', error: '#ff9b8a' };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, gap: 8 },
  title: { color: colors.gold, fontSize: 20, fontWeight: '700' },
  text: { color: colors.text, fontSize: 16, lineHeight: 24 },
  dim: { color: colors.dim, fontSize: 13, lineHeight: 19 },
  arabic: { color: colors.text, fontFamily: 'AmiriQuran', fontSize: 28, lineHeight: 62, textAlign: 'right', writingDirection: 'rtl' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  button: { backgroundColor: colors.gold, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center' },
  buttonText: { color: '#1b1503', fontWeight: '700', fontSize: 15 },
  chip: { borderWidth: 1, borderColor: colors.dim, borderRadius: 20, paddingVertical: 7, paddingHorizontal: 14 },
  chipOn: { backgroundColor: colors.gold, borderColor: colors.gold },
});
