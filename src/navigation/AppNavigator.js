import { DarkTheme, NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StyleSheet, Text, View } from 'react-native'
import MainCharsScreen from '../screens/main-chars'
import CharacterDetailsScreen from '../screens/character-details'
import LocationDetailsScreen from '../screens/location-details'
import CharacterEpisodesScreen from '../screens/character-episodes'
import { colors } from '../theme'

const Stack = createNativeStackNavigator()
const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background, card: colors.background, text: colors.ink, primary: colors.accent, border: colors.line },
}

function Brand() {
  return (
    <View style={styles.brand}>
      <View><Text style={styles.name}>RICK & MORTY</Text><Text style={styles.subtitle}>GUIA DE REFERÊNCIA</Text></View>
    </View>
  )
}

export default function AppNavigator() {
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator initialRouteName="Characters" screenOptions={{ headerTintColor: colors.ink, headerStyle: { backgroundColor: colors.background }, headerShadowVisible: false, headerTitleStyle: { fontSize: 16, fontWeight: '700' }, headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="Characters" component={MainCharsScreen} options={({ route }) => ({ title: route.params?.source === 'location' ? 'Residentes' : 'Personagens', headerShown: Boolean(route.params?.source), headerTitle: route.params?.source ? undefined : () => <Brand /> })} />
        <Stack.Screen name="CharacterDetails" component={CharacterDetailsScreen} options={{ title: 'Detalhes do personagem' }} />
        <Stack.Screen name="LocationDetails" component={LocationDetailsScreen} options={{ title: 'Detalhes do local' }} />
        <Stack.Screen name="CharacterEpisodes" component={CharacterEpisodesScreen} options={{ title: 'Episódios do personagem' }} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: 14, fontWeight: '800', letterSpacing: 1.3, color: colors.ink },
  subtitle: { marginTop: 3, fontSize: 8, fontWeight: '700', letterSpacing: 1.6, color: colors.muted },
})
