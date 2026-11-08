import { StyleSheet, View } from 'react-native'
import { colors } from '../theme'

export default function PortalMark({ large = false }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.outer, large && styles.large]}>
      <View style={styles.middle}><View style={styles.inner}><View style={styles.core} /></View></View>
    </View>
  )
}

const styles = StyleSheet.create({
  outer: { width: 30, height: 30, borderRadius: 20, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.background, padding: 3, transform: [{ rotate: '-20deg' }] },
  large: { width: 112, height: 128, borderRadius: 70, padding: 10 },
  middle: { flex: 1, borderRadius: 80, borderWidth: 1, borderColor: colors.accent, padding: 3 },
  inner: { flex: 1, borderRadius: 60, borderWidth: 1, borderColor: colors.accent, padding: 2 },
  core: { flex: 1, borderRadius: 40, backgroundColor: colors.soft },
})
