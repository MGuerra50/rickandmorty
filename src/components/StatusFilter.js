import { useRef, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { borderRadius, colors } from '../theme'
import { dismissWebFocus } from '../utils/focus'

const options = [
  { value: '', label: 'Todos os status', color: colors.accent },
  { value: 'alive', label: 'Vivos', color: colors.alive },
  { value: 'dead', label: 'Mortos', color: colors.dead },
  { value: 'unknown', label: 'Desconhecidos', color: colors.unknown },
]

export default function StatusFilter({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ left: 16, top: 100, width: 200 })
  const trigger = useRef(null)
  const { width, height } = useWindowDimensions()
  const selected = options.find((option) => option.value === value) || options[0]

  const show = () => {
    dismissWebFocus()
    trigger.current?.measureInWindow((x, y, buttonWidth, buttonHeight) => {
      const menuWidth = Math.min(Math.max(buttonWidth, 208), width - 32)
      const menuHeight = 208
      setPosition({
        left: Math.max(16, Math.min(x, width - menuWidth - 16)),
        top: y + buttonHeight + menuHeight + 8 > height ? Math.max(16, y - menuHeight - 8) : y + buttonHeight + 8,
        width: menuWidth,
      })
      setOpen(true)
    })
  }

  const close = () => {
    dismissWebFocus()
    setOpen(false)
    setTimeout(() => trigger.current?.focus?.(), 0)
  }

  return (
    <>
      <Pressable ref={trigger} accessibilityRole="button" accessibilityLabel={`Filtrar personagens por status: ${selected.label}`} accessibilityState={{ expanded: open }} onPress={show} style={({ hovered, pressed }) => [styles.trigger, (hovered || pressed || open) && styles.active]}>
        <View style={[styles.dot, { backgroundColor: selected.color }]} />
        <Text style={styles.triggerText}>{selected.label}</Text>
        <View style={[styles.chevron, open && styles.chevronOpen]} />
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={close}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar opções de status" onPress={close} style={styles.backdrop} />
        <View accessibilityViewIsModal accessibilityRole="radiogroup" accessibilityLabel="Status do personagem" style={[styles.menu, position]}>
          <Text style={styles.menuTitle}>STATUS DO PERSONAGEM</Text>
          {options.map((option) => (
            <Pressable key={option.value || 'all'} accessibilityRole="radio" accessibilityState={{ checked: value === option.value }} onPress={() => { onChange(option.value); close() }} style={({ pressed, hovered }) => [styles.option, value === option.value && styles.selected, (pressed || hovered) && styles.highlighted]}>
              <View style={[styles.dot, { backgroundColor: option.color }]} />
              <Text style={styles.optionText}>{option.label}</Text>
              {value === option.value && <Text style={styles.check}>✓</Text>}
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  trigger: { minHeight: 42, minWidth: 180, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 9, borderRadius, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  active: { borderColor: colors.accent },
  triggerText: { flex: 1, color: colors.ink, fontSize: 13, fontWeight: '600' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  chevron: { width: 7, height: 7, borderRightWidth: 1.5, borderBottomWidth: 1.5, borderColor: colors.accent, transform: [{ rotate: '45deg' }], marginLeft: 8, marginTop: -3 },
  chevronOpen: { transform: [{ rotate: '225deg' }], marginTop: 3 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  menu: { position: 'absolute', padding: 6, borderRadius, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  menuTitle: { fontSize: 9, letterSpacing: 1, fontWeight: '700', color: colors.muted, paddingHorizontal: 9, paddingTop: 8, paddingBottom: 10 },
  option: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 10, borderRadius },
  selected: { backgroundColor: colors.soft },
  highlighted: { backgroundColor: '#12384B' },
  optionText: { flex: 1, color: colors.ink, fontSize: 13 },
  check: { color: colors.accent, fontSize: 14, fontWeight: '700' },
})
