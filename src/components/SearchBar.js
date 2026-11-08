import { StyleSheet, TextInput, View } from 'react-native'
import Button from './Button'
import { borderRadius, colors } from '../theme'

export default function SearchBar({ value, onChangeText, onSubmit, style }) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.icon}><View style={styles.lens} /><View style={styles.handle} /></View>
      <TextInput
        accessibilityLabel="Nome do personagem"
        placeholder="Busque pelo nome do personagem..."
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
      />
      <Button title="Buscar" onPress={onSubmit} style={styles.button} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius, padding: 4, gap: 6 },
  input: { flex: 1, minWidth: 0, minHeight: 36, paddingHorizontal: 8, paddingVertical: 8, fontSize: 13, color: colors.ink },
  button: { minHeight: 36, paddingHorizontal: 14, paddingVertical: 8 },
  icon: { width: 17, height: 17, marginLeft: 10 },
  lens: { width: 11, height: 11, borderRadius: 8, borderWidth: 1.5, borderColor: colors.muted },
  handle: { position: 'absolute', width: 7, height: 1.5, backgroundColor: colors.muted, transform: [{ rotate: '45deg' }], left: 9, top: 12 },
})
