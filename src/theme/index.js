import { StyleSheet } from 'react-native'

export const colors = {
  background: '#04111B',
  surface: '#0A1D2B',
  ink: '#F1F6FB',
  text: '#D5E3EE',
  muted: '#9DB2C4',
  line: '#21465B',
  accent: '#12B8FF',
  primary: '#007CB8',
  onAccent: '#FFFFFF',
  soft: '#102A3C',
  alive: '#62DE8C',
  dead: '#FF6B78',
  unknown: '#A0B4C3',
}

export const borderRadius = 7

export const layout = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { width: '100%', maxWidth: 1180, alignSelf: 'center', padding: 24, paddingBottom: 40 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 2, color: colors.muted },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  body: { fontSize: 15, lineHeight: 23, color: colors.muted },
  sectionTitle: { fontSize: 21, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
})
