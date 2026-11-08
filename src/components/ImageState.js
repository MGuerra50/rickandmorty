import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'

export default function ImageState({ status, name }) {
  const loading = ['queued', 'loading', 'retrying'].includes(status)

  return (
    <View style={styles.container} accessibilityLabel={loading ? `Carregando imagem de ${name}` : `Imagem indisponível de ${name}`}>
      {loading
        ? <ActivityIndicator size="small" color={colors.accent} accessibilityRole="progressbar" />
        : <Text style={styles.initial}>{name?.slice(0, 1) || '?'}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, pointerEvents: 'none' },
  initial: { fontSize: 38, fontWeight: '700', color: colors.muted },
})
