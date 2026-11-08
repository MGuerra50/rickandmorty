import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import CharacterAvatar from './CharacterAvatar'
import StatusBadge from './StatusBadge'
import { borderRadius, colors } from '../theme'
import { speciesLabel } from '../utils/format'
import { dismissWebFocus } from '../utils/focus'

export default function CharacterCard({ character, onPress, imageEnabled = true }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalhes de ${character.name}`} onPress={(event) => { dismissWebFocus(); onPress(event) }} style={({ pressed, hovered }) => [styles.card, (pressed || hovered) && styles.active]}>
      <CharacterAvatar character={character} enabled={imageEnabled} variant="card" />
      <LinearGradient colors={['rgba(4,17,27,0)', 'rgba(4,17,27,0.16)', 'rgba(4,17,27,0.98)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFillObject} />
      <View style={styles.info}>
        <StatusBadge status={character.status} overlay />
        <Text style={styles.name} numberOfLines={2}>{character.name}</Text>
        <Text style={styles.species} numberOfLines={1}>{speciesLabel(character.species)}</Text>
      </View>
      <Text style={styles.arrow} accessibilityElementsHidden>↗</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { height: 248, borderRadius, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: 'hidden', justifyContent: 'flex-end' },
  active: { borderColor: colors.accent },
  info: { padding: 16, gap: 7, minHeight: 106, justifyContent: 'flex-end' },
  name: { fontSize: 19, lineHeight: 23, fontWeight: '700', color: colors.ink },
  species: { fontSize: 13, lineHeight: 18, color: colors.text },
  arrow: { position: 'absolute', right: 12, top: 12, fontSize: 18, color: colors.ink, backgroundColor: 'rgba(4,17,27,0.65)', paddingHorizontal: 7, paddingVertical: 2, borderRadius },
})
