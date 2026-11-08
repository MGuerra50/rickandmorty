import { StyleSheet, Text, View } from 'react-native'
import Button from './Button'
import { borderRadius, colors } from '../theme'
import { formatAirDate } from '../utils/format'

export default function EpisodeCard({ episode, onPress }) {
  return (
    <View style={styles.card}>
      <View style={styles.top}><Text style={styles.code}>{episode.episode}</Text><Text style={styles.count}>{episode.characters.length} personagens</Text></View>
      <Text accessibilityRole="header" style={styles.title}>{episode.name}</Text>
      <Text style={styles.label}>EXIBIÇÃO ORIGINAL</Text>
      <Text style={styles.date}>{formatAirDate(episode.air_date)}</Text>
      <Button secondary title="Ver personagens →" onPress={onPress} accessibilityLabel={`Ver personagens de ${episode.name}`} style={styles.button} />
    </View>
  )
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius, padding: 22 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  code: { backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.line, paddingVertical: 5, paddingHorizontal: 9, borderRadius, fontSize: 11, fontWeight: '800', letterSpacing: 0.8, color: colors.accent },
  count: { fontSize: 11, color: colors.muted },
  title: { fontSize: 21, lineHeight: 27, fontWeight: '700', color: colors.ink, marginTop: 20, marginBottom: 24 },
  label: { fontSize: 9, fontWeight: '700', letterSpacing: 1.2, color: colors.muted, marginTop: 'auto' },
  date: { fontSize: 14, color: colors.text, marginTop: 7 },
  button: { marginTop: 22 },
})
