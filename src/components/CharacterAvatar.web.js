import { StyleSheet, View } from 'react-native'
import useQueuedImage from '../hooks/useQueuedImage'
import { borderRadius, colors } from '../theme'
import ImageState from './ImageState'

export default function CharacterAvatar({ character, style, enabled = true, variant = 'portrait' }) {
  const { source, status } = useQueuedImage(character.image, enabled)

  return (
    <View style={[styles.frame, variant === 'card' ? styles.card : styles.portrait, style]}>
      {source && <img key={`${source.uri}:${source.attempt}`} src={source.uri} alt={`Retrato de ${character.name}`} onLoad={source.onLoad} onError={source.onError} draggable={false} decoding="async" style={{ ...imageStyle, opacity: status === 'loaded' ? 1 : 0 }} />}
      {status !== 'loaded' && <ImageState status={status} name={character.name} />}
    </View>
  )
}

const imageStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', display: 'block' }

const styles = StyleSheet.create({
  frame: { borderRadius, backgroundColor: colors.surface, overflow: 'hidden' },
  portrait: { width: 88, aspectRatio: 1 },
  card: { ...StyleSheet.absoluteFillObject },
})
