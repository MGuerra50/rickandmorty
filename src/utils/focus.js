import { Platform } from 'react-native'

export const dismissWebFocus = () => {
  if (Platform.OS === 'web' && typeof document !== 'undefined') document.activeElement?.blur?.()
}
