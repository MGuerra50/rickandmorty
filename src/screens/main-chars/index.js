import { useRef, useState } from 'react'
import { FlatList, Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useIsFocused } from '@react-navigation/native'
import Button from '../../components/Button'
import CharacterCard from '../../components/CharacterCard'
import FeedbackMessage from '../../components/FeedbackMessage'
import SearchBar from '../../components/SearchBar'
import StatusFilter from '../../components/StatusFilter'
import useCharacters from '../../hooks/useCharacters'
import { borderRadius, colors, layout } from '../../theme'
import { normalizeText } from '../../utils/format'

export default function MainCharsScreen({ navigation, route }) {
  const source = route.params?.source || 'all'
  const sourceId = route.params?.sourceId
  const [statusFilter, setStatusFilter] = useState('')
  const data = useCharacters(source, sourceId, statusFilter)
  const [name, setName] = useState('')
  const [relatedFilter, setRelatedFilter] = useState('')
  const list = useRef(null)
  const isFocused = useIsFocused()
  const [visibleIds, setVisibleIds] = useState(() => new Set())
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 1 }).current
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    setVisibleIds(new Set(viewableItems.filter((entry) => entry.isViewable).map((entry) => entry.item.id)))
  }).current
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const columns = width >= 1050 ? 3 : width >= 720 ? 2 : 1
  const characters = source === 'all' ? data.characters : data.characters.filter((character) =>
    normalizeText(character.name).includes(normalizeText(relatedFilter)) &&
    (!statusFilter || character.status.toLowerCase() === statusFilter)
  )

  const submit = () => {
    Keyboard.dismiss()
    if (source === 'all') data.search(name)
    else setRelatedFilter(name.trim())
    list.current?.scrollToOffset({ offset: 0, animated: false })
  }

  const clearSearch = () => {
    setName('')
    setStatusFilter('')
    if (source === 'all') data.search('')
    else setRelatedFilter('')
  }

  const selectStatus = (value) => {
    setStatusFilter(value)
    list.current?.scrollToOffset({ offset: 0, animated: false })
  }

  const appliedQuery = source === 'all' ? data.query : relatedFilter
  const title = source === 'all' ? 'Todo personagem\ntem uma história.' : source === 'location' ? 'Quem vive por aqui?' : 'Quem aparece\nneste episódio?'

  const header = (
    <View>
      {source === 'all' && <View style={styles.topbar}>
        <View style={styles.brand}>
          <Text style={styles.brandName}>Rick & Morty</Text>
          {width >= 1050 && <><View style={styles.brandDivider} /><Text style={styles.brandSubtitle}>Guia da Série</Text></>}
        </View>
        <View style={[styles.headerSearch, width < 720 && styles.mobileSearch]}><SearchBar value={name} onChangeText={setName} onSubmit={submit} /></View>
        {width >= 1050 && <View style={styles.currentSection}><Text style={styles.currentSectionText}>Personagens</Text><View style={styles.activeSectionLine} /></View>}
      </View>}
      <View style={[styles.hero, width < 720 && styles.mobileHero]}>
        <View style={styles.heroText}>
          <View style={styles.tag}><Text style={styles.tagText}>{source === 'location' ? 'HABITANTES DO MULTIVERSO' : source === 'episode' ? 'ELENCO DO EPISÓDIO' : 'GUIA DE PERSONAGENS'}</Text></View>
          <Text accessibilityRole="header" style={[styles.title, width < 400 && styles.smallTitle]}>{title}</Text>
          <Text style={styles.description}>{source === 'all' ? 'Explore personagens, descubra suas origens e revisite os episódios da série.' : data.contextName || (source === 'location' ? 'Personagens residentes do local selecionado.' : 'Personagens do episódio selecionado.')}</Text>
        </View>
      </View>
      {source !== 'all' && <SearchBar value={name} onChangeText={setName} onSubmit={submit} style={styles.relatedSearch} />}
      <View style={styles.listHeading}>
        <View style={styles.headingGroup}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{source === 'location' ? 'Residentes' : 'Personagens'}</Text>
          {!data.loading && !data.error && <Text accessibilityLiveRegion="polite" style={styles.count}>{source === 'all' ? `${data.pageInfo?.count || 0} encontrados` : `${characters.length} de ${data.characters.length}`}</Text>}
        </View>
        <View style={styles.filters}>
          {(!!appliedQuery || !!statusFilter) && <Button title="Limpar filtros" secondary onPress={clearSearch} style={styles.clearButton} />}
          <StatusFilter value={statusFilter} onChange={selectStatus} />
        </View>
      </View>
      {source !== 'all' && <Text style={styles.contextHint}>A busca considera apenas os personagens desta lista.</Text>}
    </View>
  )

  const footer = (
    <View style={styles.footer}>
      {!!data.moreError && <FeedbackMessage compact title="Não foi possível carregar mais" message={data.moreError} />}
      {!data.loading && !data.error && !!data.pageInfo?.next && <Button secondary title={data.loadingMore ? 'Carregando personagens' : data.moreError ? 'Tentar carregar mais' : '↓  Carregar mais personagens'} loading={data.loadingMore} onPress={data.loadMore} style={styles.loadMore} />}
      {!data.loading && !data.error && characters.length > 0 && <Text style={styles.progress}>{source === 'all' ? `Mostrando ${data.characters.length} de ${data.pageInfo?.count || 0} personagens` : `Mostrando ${characters.length} de ${data.characters.length} personagens desta lista`}</Text>}
      <View style={styles.endNote}><Text style={styles.endText}>RICK & MORTY — GUIA DA SÉRIE</Text></View>
    </View>
  )

  return (
    <View style={layout.screen}>
      <FlatList
        ref={list}
        key={columns}
        numColumns={columns}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={5}
        data={data.loading || data.error ? [] : characters}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[layout.page, styles.listContent, { paddingTop: source === 'all' ? Math.max(20, insets.top + 12) : 12, paddingBottom: Math.max(32, insets.bottom + 16) }]}
        columnWrapperStyle={columns > 1 ? styles.columns : undefined}
        ListHeaderComponent={header}
        renderItem={({ item }) => <View style={[styles.cell, columns > 1 && { maxWidth: `${100 / columns}%`, paddingHorizontal: 8 }]}><CharacterCard character={item} imageEnabled={isFocused && visibleIds.has(item.id)} onPress={() => navigation.push('CharacterDetails', { id: item.id })} /></View>}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        ListEmptyComponent={data.loading
          ? <FeedbackMessage loading title="Abrindo o portal…" message="Consultando os personagens da série." />
          : data.error
            ? <FeedbackMessage title="O portal está indisponível" message={data.error} onRetry={data.retry} />
            : <FeedbackMessage title="Nenhum personagem por aqui" message={appliedQuery || statusFilter ? 'Tente ajustar o nome ou o status selecionado, ou limpe os filtros.' : source === 'location' ? 'Este local não possui residentes cadastrados.' : 'Não há personagens cadastrados nesta lista.'} />}
        ListFooterComponent={footer}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 24 },
  topbar: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 24, borderBottomWidth: 1, borderBottomColor: colors.line, paddingBottom: 20 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandName: { fontSize: 17, fontWeight: '700', color: colors.ink },
  brandDivider: { height: 18, width: 1, backgroundColor: colors.line, marginHorizontal: 4 },
  brandSubtitle: { color: colors.text, fontSize: 12 },
  headerSearch: { flex: 1, maxWidth: 470, minWidth: 220 },
  mobileSearch: { flex: 0, width: '100%', maxWidth: '100%', minWidth: 0 },
  currentSection: { marginLeft: 'auto', alignSelf: 'stretch', justifyContent: 'center', paddingHorizontal: 8 },
  currentSectionText: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  activeSectionLine: { position: 'absolute', height: 2, backgroundColor: colors.accent, left: 8, right: 8, bottom: -20 },
  hero: { minHeight: 320, justifyContent: 'center', backgroundColor: colors.background, marginBottom: 28 },
  mobileHero: { minHeight: 320, marginBottom: 18 },
  heroText: { paddingVertical: 44, maxWidth: 560, zIndex: 1 },
  tag: { borderLeftWidth: 3, borderLeftColor: colors.accent, paddingLeft: 10, marginBottom: 20 },
  tagText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.3, color: colors.text },
  title: { fontSize: 44, lineHeight: 50, fontWeight: '800', letterSpacing: -1.2, color: colors.ink },
  smallTitle: { fontSize: 33, lineHeight: 40 },
  description: { fontSize: 15, lineHeight: 23, color: colors.text, marginTop: 16, maxWidth: 470 },
  relatedSearch: { marginBottom: 26 },
  listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 18, marginBottom: 22, flexWrap: 'wrap' },
  sectionTitle: { fontSize: 27, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 },
  headingGroup: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  count: { fontSize: 11, color: colors.text, backgroundColor: colors.soft, paddingHorizontal: 10, paddingVertical: 6, borderRadius },
  filters: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  clearButton: { minHeight: 40, paddingVertical: 9, paddingHorizontal: 12 },
  contextHint: { fontSize: 12, lineHeight: 19, color: colors.muted, marginBottom: 18 },
  columns: { marginHorizontal: -8 },
  cell: { flex: 1, paddingBottom: 16 },
  footer: { alignItems: 'center', paddingTop: 28 },
  loadMore: { minWidth: 286, minHeight: 52, borderColor: colors.accent, backgroundColor: colors.surface },
  progress: { marginTop: 18, fontSize: 12, color: colors.muted, textAlign: 'center' },
  endNote: { alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 38, marginTop: 42, width: '100%' },
  endText: { fontSize: 9, fontWeight: '700', letterSpacing: 2.6, color: colors.muted },
})
