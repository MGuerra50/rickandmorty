import AsyncStorage from '@react-native-async-storage/async-storage'

export const episodeCacheKey = (id) => `/episode/${id}`

const isValidEpisode = (value) =>
  Boolean(value && typeof value === 'object' && Number.isSafeInteger(value.id) && value.id > 0 && typeof value.name === 'string' && Array.isArray(value.characters))

const parseEpisode = (raw) => {
  if (typeof raw !== 'string') return undefined
  try {
    const parsed = JSON.parse(raw)
    return isValidEpisode(parsed) ? parsed : undefined
  } catch {
    return undefined
  }
}

export const getCachedEpisode = async (id) => {
  if (!Number.isSafeInteger(id) || id <= 0) return undefined
  const key = episodeCacheKey(id)
  try {
    const raw = await AsyncStorage.getItem(key)
    if (raw === null) return undefined
    const episode = parseEpisode(raw)
    if (!episode || episode.id !== id) {
      await AsyncStorage.removeItem(key).catch(() => {})
      return undefined
    }
    return episode
  } catch {
    return undefined
  }
}

export const getCachedEpisodes = async (ids) => {
  const cached = new Map()
  const validIds = [...new Set(ids)].filter((id) => Number.isSafeInteger(id) && id > 0)
  if (!validIds.length) return cached

  if (validIds.length === 1) {
    const episode = await getCachedEpisode(validIds[0])
    if (episode) cached.set(validIds[0], episode)
    return cached
  }

  try {
    const entries = await AsyncStorage.multiGet(validIds.map(episodeCacheKey))
    const invalidKeys = []

    for (let index = 0; index < entries.length; index += 1) {
      const [key, raw] = entries[index]
      if (raw === null || raw === undefined) continue
      const episode = parseEpisode(raw)
      if (episode && episode.id === validIds[index]) cached.set(validIds[index], episode)
      else invalidKeys.push(key)
    }

    if (invalidKeys.length) await AsyncStorage.multiRemove(invalidKeys).catch(() => {})
  } catch {}

  return cached
}

export const setCachedEpisode = async (episode) => {
  if (!isValidEpisode(episode)) return
  try {
    await AsyncStorage.setItem(episodeCacheKey(episode.id), JSON.stringify(episode))
  } catch {}
}

export const setCachedEpisodes = async (episodes) => {
  const pairs = []
  const seen = new Set()

  for (const episode of episodes) {
    if (!isValidEpisode(episode) || seen.has(episode.id)) continue
    seen.add(episode.id)
    pairs.push([episodeCacheKey(episode.id), JSON.stringify(episode)])
  }

  if (!pairs.length) return
  try {
    if (pairs.length === 1) await AsyncStorage.setItem(pairs[0][0], pairs[0][1])
    else await AsyncStorage.multiSet(pairs)
  } catch {}
}
