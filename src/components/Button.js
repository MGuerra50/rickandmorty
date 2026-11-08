import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { borderRadius, colors } from '../theme'
import { dismissWebFocus } from '../utils/focus'

export default function Button({ title, onPress, disabled = false, loading = false, secondary = false, style, accessibilityLabel }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={(event) => {
        dismissWebFocus()
        onPress?.(event)
      }}
      style={({ pressed }) => [styles.button, secondary && styles.secondary, (disabled || loading) && styles.disabled, pressed && styles.pressed, style]}
    >
      <View style={styles.content}>
        {loading && <ActivityIndicator size="small" color={secondary ? colors.accent : colors.onAccent} />}
        <Text style={[styles.text, secondary && styles.secondaryText]}>{title}</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: { minHeight: 46, backgroundColor: colors.primary, borderWidth: 1, borderColor: colors.accent, borderRadius, paddingHorizontal: 22, paddingVertical: 13, justifyContent: 'center' },
  secondary: { backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.line },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  text: { fontSize: 14, fontWeight: '700', color: colors.onAccent, textAlign: 'center' },
  secondaryText: { color: colors.ink },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
})
