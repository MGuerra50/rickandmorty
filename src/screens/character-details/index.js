import { useCallback } from 'react'
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getCharacterById, getIdFromUrl } from '../../component/api/rick-and-morty'
import Button from '../../components/Button'
import CharacterAvatar from '../../components/CharacterAvatar'
import FeedbackMessage from '../../components/FeedbackMessage'
import InfoRow from '../../components/InfoRow'
import StatusBadge from '../../components/StatusBadge'
import useResource from '../../hooks/useResource'
import { borderRadius, colors, layout } from '../../theme'
import { displayValue, genderLabel, speciesLabel } from '../../utils/format'

export default function CharacterDetailsScreen({ route, navigation }) {
  const { id } = route.params
  const loader = useCallback((signal) => getCharacterById(id, signal), [id])
  const { data: character, loading, error, retry } = useResource(loader)
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  if (loading || error) return <View style={layout.screen}><FeedbackMessage loading={loading} title={loading ? 'Conhecendo o personagem…' : 'Não foi possível abrir o personagem'} message={error} onRetry={error ? retry : undefined} /></View>

  const originId = getIdFromUrl(character.origin?.url)
  const locationId = getIdFromUrl(character.location?.url)

  return (
    <ScrollView style={layout.screen} contentContainerStyle={[layout.page, styles.page, { paddingBottom: Math.max(40, insets.bottom + 24) }]}>
      <Text style={layout.eyebrow}>ARQUIVO DE PERSONAGEM · #{String(character.id).padStart(3, '0')}</Text>
      <View style={[styles.top, width >= 720 && styles.wide]}>
        <View style={[styles.portraitPanel, width >= 720 && styles.widePortrait]}>
          <CharacterAvatar character={character} style={styles.portrait} />
          <View style={styles.portraitCaption}><StatusBadge status={character.status} /></View>
        </View>
        <View style={styles.details}>
          <Text accessibilityRole="header" style={layout.title}>{character.name}</Text>
          <Text style={styles.subtitle}>{speciesLabel(character.species)} · {genderLabel(character.gender)}</Text>
          <InfoRow label="Espécie" value={speciesLabel(character.species)} divider={false} />
          <InfoRow label="Tipo / subespécie" value={displayValue(character.type)} divider={false} />
          <InfoRow label="Gênero" value={genderLabel(character.gender)} divider={false} />
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={layout.sectionTitle}>De onde veio. Onde está.</Text>
        <InfoRow label="Origem" value={displayValue(character.origin?.name)} divider={false} onPress={originId ? () => navigation.push('LocationDetails', { id: originId }) : undefined} />
        <InfoRow label="Última localização conhecida" value={displayValue(character.location?.name)} divider={false} onPress={locationId ? () => navigation.push('LocationDetails', { id: locationId }) : undefined} />
      </View>
      <View style={styles.episodes}>
        <View style={styles.episodeCopy}><Text style={layout.sectionTitle}>A história continua</Text><Text style={layout.body}>{character.episode.length} {character.episode.length === 1 ? 'episódio com este personagem.' : 'episódios com este personagem.'}</Text></View>
        <Button title="Ver episódios →" onPress={() => navigation.push('CharacterEpisodes', { characterId: id })} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { maxWidth: 900, paddingTop: 24 },
  top: { marginTop: 24, gap: 28 },
  wide: { flexDirection: 'row', gap: 36 },
  portraitPanel: { padding: 12, backgroundColor: 'transparent', borderRadius },
  widePortrait: { width: 280, alignSelf: 'flex-start' },
  portrait: { width: '100%', aspectRatio: 1, borderRadius, backgroundColor: 'transparent' },
  portraitCaption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, paddingBottom: 4, paddingHorizontal: 3 },
  details: { flex: 1 },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 10, marginBottom: 12 },
  section: { marginTop: 36 },
  episodes: { backgroundColor: 'transparent', borderRadius, padding: 24, marginTop: 32, gap: 20, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  episodeCopy: { gap: 7, flexShrink: 1 },
})
