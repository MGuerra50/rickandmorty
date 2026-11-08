import { Image, StyleSheet, View } from 'react-native'
import useQueuedImage from '../hooks/useQueuedImage'
import { borderRadius, colors } from '../theme'
import ImageState from './ImageState'

export default function CharacterAvatar({ character, style, enabled = true, variant = 'portrait' }) {
  const { source, status } = useQueuedImage(character.image, enabled)

  return (
    <View style={[styles.frame, variant === 'card' ? styles.card : styles.portrait, style]}>
      {source && <Image key={`${source.uri}:${source.attempt}`} accessibilityLabel={`Retrato de ${character.name}`} source={{ uri: source.uri, cache: 'force-cache' }} resizeMode="contain" onLoad={source.onLoad} onError={source.onError} style={[styles.image, { opacity: status === 'loaded' ? 1 : 0 }]} />}
      {status !== 'loaded' && <ImageState status={status} name={character.name} />}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { borderRadius, backgroundColor: colors.surface, overflow: 'hidden' },
  portrait: { width: 88, aspectRatio: 1 },
  card: { ...StyleSheet.absoluteFillObject },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
})
