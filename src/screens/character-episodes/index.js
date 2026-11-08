import { useCallback } from 'react'
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getCharacterById, getEpisodesByIds, getIdFromUrl } from '../../component/api/rick-and-morty'
import EpisodeCard from '../../components/EpisodeCard'
import FeedbackMessage from '../../components/FeedbackMessage'
import useResource from '../../hooks/useResource'
import { layout } from '../../theme'

export default function CharacterEpisodesScreen({ route, navigation }) {
  const { characterId } = route.params
  const loader = useCallback(async (signal) => {
    const character = await getCharacterById(characterId, signal)
    const episodes = await getEpisodesByIds(character.episode.map(getIdFromUrl), signal)
    return { character, episodes: episodes.sort((a, b) => a.id - b.id) }
  }, [characterId])
  const { data, loading, error, retry } = useResource(loader)
  const { width } = useWindowDimensions()
  const columns = width >= 720 ? 2 : 1
  const insets = useSafeAreaInsets()

  return (
    <View style={layout.screen}>
      <FlatList
        key={columns}
        numColumns={columns}
        data={data?.episodes || []}
        keyExtractor={(episode) => String(episode.id)}
        contentContainerStyle={[layout.page, styles.page, { paddingBottom: Math.max(40, insets.bottom + 24) }]}
        columnWrapperStyle={columns > 1 ? styles.columns : undefined}
        ListHeaderComponent={<View style={styles.header}><Text style={layout.eyebrow}>PARTICIPAÇÕES NA SÉRIE</Text><Text accessibilityRole="header" style={[layout.title, styles.title]}>Cada episódio,{'\n'}uma aventura.</Text><Text style={layout.body}>{data ? `${data.episodes.length} episódios com ${data.character.name}.` : 'Os episódios em que este personagem aparece.'}</Text></View>}
        renderItem={({ item }) => <View style={[styles.cell, columns > 1 && styles.half]}><EpisodeCard episode={item} onPress={() => navigation.push('Characters', { source: 'episode', sourceId: item.id })} /></View>}
        ListEmptyComponent={<FeedbackMessage loading={loading} title={loading ? 'Buscando as aventuras…' : error ? 'Não foi possível carregar os episódios' : 'Nenhum episódio cadastrado'} message={error || (!loading ? 'Este personagem ainda não possui participações registradas na API.' : undefined)} onRetry={error ? retry : undefined} />}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  page: { maxWidth: 900, paddingTop: 24 },
  header: { marginBottom: 28, gap: 14 },
  title: { marginTop: 4 },
  columns: { marginHorizontal: -8 },
  cell: { flex: 1, paddingHorizontal: 8, paddingBottom: 16 },
  half: { maxWidth: '50%' },
})
