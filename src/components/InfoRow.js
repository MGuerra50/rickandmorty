import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'
import { dismissWebFocus } from '../utils/focus'

export default function InfoRow({ label, value, onPress, divider = true }) {
  const content = (
    <>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, onPress && styles.link]}>{value}</Text>
      </View>
      {onPress && <Text style={styles.arrow}>↗</Text>}
    </>
  )

  return onPress
    ? <Pressable accessibilityRole="button" accessibilityLabel={`Ver ${label.toLowerCase()}: ${value}`} onPress={(event) => { dismissWebFocus(); onPress(event) }} style={({ pressed }) => [styles.row, divider && styles.divider, pressed && styles.pressed]}>{content}</Pressable>
    : <View style={[styles.row, divider && styles.divider]}>{content}</View>
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 18 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  content: { flex: 1, gap: 7 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase', color: colors.muted },
  value: { fontSize: 16, lineHeight: 23, fontWeight: '500', color: colors.ink },
  link: { textDecorationLine: 'underline', color: colors.accent },
  arrow: { fontSize: 22, color: colors.accent },
  pressed: { opacity: 0.65 },
})
