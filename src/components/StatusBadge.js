import { StyleSheet, Text, View } from 'react-native'
import { borderRadius, colors } from '../theme'
import { statusLabel } from '../utils/format'

export default function StatusBadge({ status, overlay = false }) {
  const color = status === 'Alive' ? colors.alive : status === 'Dead' ? colors.dead : colors.unknown
  return (
    <View style={[styles.container, overlay && styles.overlay]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color: overlay ? colors.ink : color }]}>{statusLabel(status)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  overlay: { alignSelf: 'flex-start', backgroundColor: 'rgba(4,17,27,0.85)', borderWidth: 1, borderColor: colors.line, paddingVertical: 4, paddingHorizontal: 7, borderRadius },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, fontWeight: '600' },
})
