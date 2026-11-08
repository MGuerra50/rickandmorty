import { useCallback } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getLocation } from '../../component/api/rick-and-morty'
import Button from '../../components/Button'
import FeedbackMessage from '../../components/FeedbackMessage'
import InfoRow from '../../components/InfoRow'
import PortalMark from '../../components/PortalMark'
import useResource from '../../hooks/useResource'
import { borderRadius, colors, layout } from '../../theme'
import { displayValue } from '../../utils/format'

export default function LocationDetailsScreen({ route, navigation }) {
  const { id } = route.params
  const loader = useCallback((signal) => getLocation(id, signal), [id])
  const { data: location, loading, error, retry } = useResource(loader)
  const insets = useSafeAreaInsets()

  if (loading || error) return <View style={layout.screen}><FeedbackMessage loading={loading} title={loading ? 'Explorando o local…' : 'Não foi possível abrir o local'} message={error} onRetry={error ? retry : undefined} /></View>

  return (
    <ScrollView style={layout.screen} contentContainerStyle={[layout.page, styles.page, { paddingBottom: Math.max(40, insets.bottom + 24) }]}>
      <Text style={layout.eyebrow}>COORDENADAS DO MULTIVERSO · #{String(id).padStart(3, '0')}</Text>
      <View style={styles.art}><PortalMark large /><Text style={styles.artLabel}>DESTINO ENCONTRADO</Text></View>
      <Text accessibilityRole="header" style={layout.title}>{location.name}</Text>
      <Text style={styles.description}>Um lugar no universo de Rick & Morty.</Text>
      <View style={styles.info}>
        <InfoRow label="Nome" value={location.name} />
        <InfoRow label="Tipo" value={displayValue(location.type)} />
        <InfoRow label="Dimensão" value={displayValue(location.dimension)} />
      </View>
      <View style={styles.residents}>
        <View style={styles.residentHeader}><Text style={layout.sectionTitle}>Quem vive aqui</Text><Text style={styles.count}>{location.residents.length}</Text></View>
        <Text style={layout.body}>{location.residents.length ? 'Conheça os personagens cuja última localização conhecida é este lugar.' : 'Este local não possui residentes cadastrados na API.'}</Text>
        <Button title="Ver residentes →" onPress={() => navigation.push('Characters', { source: 'location', sourceId: id })} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { maxWidth: 760, paddingTop: 24 },
  art: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft, padding: 32, borderRadius, marginVertical: 28, gap: 22 },
  artLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 2, color: colors.muted },
  description: { ...layout.body, marginTop: 10 },
  info: { marginTop: 18 },
  residents: { marginTop: 32, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, padding: 24, borderRadius, gap: 18 },
  residentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  count: { fontSize: 15, fontWeight: '700', color: colors.accent, backgroundColor: colors.soft, paddingHorizontal: 12, paddingVertical: 6, borderRadius },
})
