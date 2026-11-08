import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import Button from './Button'
import PortalMark from './PortalMark'
import { colors } from '../theme'

export default function FeedbackMessage({ loading = false, title, message, onRetry, compact = false }) {
  return (
    <View accessibilityLiveRegion="polite" style={[styles.container, compact && styles.compact]}>
      {loading ? <ActivityIndicator size="large" color={colors.accent} /> : !compact && <PortalMark />}
      {title && <Text style={styles.title}>{title}</Text>}
      {message && <Text style={styles.message}>{message}</Text>}
      {onRetry && <Button title="Tentar novamente" onPress={onRetry} secondary style={styles.retry} />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 48, gap: 14 },
  compact: { paddingVertical: 18 },
  title: { fontSize: 18, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  message: { fontSize: 14, lineHeight: 22, color: colors.muted, textAlign: 'center', maxWidth: 430 },
  retry: { marginTop: 4 },
})
