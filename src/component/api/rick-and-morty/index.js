import { getCachedEpisode, getCachedEpisodes, setCachedEpisodes } from '../../../utils/episodeCache'
import { apiQueue, cancellation, pauseRequests } from '../../../utils/requestQueue'

const baseURL = 'https://rickandmortyapi.com/api/'
const timeout = 15000
const cacheDuration = 5 * 60 * 1000
const cache = new Map()
const pending = new Map()

const normalizeUrl = (path) => (path.startsWith(baseURL) ? path : `${baseURL}${path.replace(/^\/+/, '')}`)

const getEpisodeIdFromUrl = (url) => {
  const match = typeof url === 'string' ? url.match(/^https:\/\/rickandmortyapi\.com\/api\/episode\/(\d+)\/?$/) : null
  const id = match ? Number(match[1]) : null
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const isEpisodeUrl = (url) => typeof url === 'string' && url.startsWith(`${baseURL}episode/`)

class ApiError extends Error {
  constructor(message, status, retryAfter = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryAfter = retryAfter
  }
}

const readCache = (url) => {
  const entry = cache.get(url)
  if (!entry) return undefined
  if (entry.expiresAt <= Date.now()) {
    cache.delete(url)
    return undefined
  }
  return entry.data
}

const storeResponse = async (url, data) => {
  if (isEpisodeUrl(url)) {
    const records = Array.isArray(data) ? data : data?.results || [data]
    await setCachedEpisodes(records)
    return
  }
  const expiresAt = Date.now() + cacheDuration
  cache.set(url, { data, expiresAt })
  const records = Array.isArray(data) ? data : data.results || [data]
  for (const record of records) {
    if (record.url?.startsWith(baseURL)) cache.set(record.url, { data: record, expiresAt })
  }
  while (cache.size > 1000) cache.delete(cache.keys().next().value)
}

const retryDelay = (value) => {
  if (!value) return 0
  const seconds = Number(value)
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000)
  const date = Date.parse(value)
  return Number.isNaN(date) ? 0 : Math.max(0, date - Date.now())
}

const fetchResponse = async (url, signal, emptyOn404) => {
  if (signal?.aborted) throw cancellation()
  const controller = new AbortController()
  const cancel = () => controller.abort()
  let timedOut = false
  signal?.addEventListener('abort', cancel, { once: true })

  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeout)

  try {
    const response = await fetch(url, { signal: controller.signal })

    if (response.status === 404 && emptyOn404) {
      return { results: [], info: { count: 0, pages: 0, next: null, prev: null } }
    }

    if (!response.ok) {
      throw new ApiError(
        response.status === 429
          ? 'A API recebeu muitas consultas. Aguarde alguns instantes e tente novamente.'
          : response.status === 404
            ? 'Este registro não foi encontrado.'
            : 'Não foi possível consultar a API. Tente novamente.',
        response.status,
        retryDelay(response.headers.get('Retry-After'))
      )
    }

    return await response.json()
  } catch (error) {
    if (signal?.aborted) throw cancellation()
    if (timedOut) throw new ApiError('A consulta demorou demais. Tente novamente.', 408)
    if (error instanceof ApiError) throw error
    throw new ApiError('Não foi possível acessar a API agora. O serviço ou a conexão pode estar temporariamente indisponível.')
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', cancel)
  }
}

const fetchWithRetry = async (url, signal, emptyOn404) => {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await apiQueue.run(() => fetchResponse(url, signal, emptyOn404), signal)
    } catch (error) {
      if (signal.aborted) throw cancellation()
      const retryable = !error.status || error.status === 429 || error.status >= 500
      const delay = Math.max(error.retryAfter || 0, 1500 * 2 ** attempt)
      if (error.status === 429) pauseRequests(delay)
      if (!retryable || attempt >= 2) throw error
      if (error.status !== 429) pauseRequests(delay)
    }
  }
}

const subscribe = (entry, signal) => new Promise((resolve, reject) => {
  entry.subscribers += 1
  let finished = false
  const finish = (callback, value) => {
    if (finished) return
    finished = true
    signal?.removeEventListener('abort', cancel)
    entry.subscribers -= 1
    if (!entry.subscribers && !entry.settled) entry.controller.abort()
    callback(value)
  }
  const cancel = () => finish(reject, cancellation())
  signal?.addEventListener('abort', cancel, { once: true })
  entry.promise.then((data) => finish(resolve, data), (error) => finish(reject, error))
  if (signal?.aborted) cancel()
})

const request = async (path, { signal, emptyOn404 = false } = {}) => {
  if (signal?.aborted) throw cancellation()
  const url = normalizeUrl(path)
  const episodeId = getEpisodeIdFromUrl(url)
  if (episodeId !== null) {
    const cachedEpisode = await getCachedEpisode(episodeId)
    if (signal?.aborted) throw cancellation()
    if (cachedEpisode !== undefined) return cachedEpisode
  } else if (!isEpisodeUrl(url)) {
    const cached = readCache(url)
    if (cached !== undefined) return cached
  }

  let entry = pending.get(url)
  if (!entry || entry.controller.signal.aborted) {
    entry = { controller: new AbortController(), subscribers: 0, settled: false }
    entry.promise = fetchWithRetry(url, entry.controller.signal, emptyOn404)
      .then(async (data) => {
        await storeResponse(url, data)
        return data
      })
      .finally(() => {
        entry.settled = true
        if (pending.get(url) === entry) pending.delete(url)
      })
    pending.set(url, entry)
  }
  return subscribe(entry, signal)
}

export const getIdFromUrl = (url) => {
  const match = typeof url === 'string' ? url.match(/\/(\d+)\/?$/) : null
  const id = match ? Number(match[1]) : null
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const getMultiple = async (resource, ids, signal) => {
  if (signal?.aborted) throw cancellation()
  const uniqueIds = [...new Set(ids)].filter((id) => Number.isSafeInteger(id) && id > 0)
  const records = resource === 'episode' ? await getCachedEpisodes(uniqueIds) : new Map()
  if (signal?.aborted) throw cancellation()
  const missing = []
  for (const id of uniqueIds) {
    if (records.has(id)) continue
    const cached = resource === 'episode' ? undefined : readCache(`${baseURL}${resource}/${id}`)
    if (cached) records.set(id, cached)
    else missing.push(id)
  }

  for (let offset = 0; offset < missing.length; offset += 20) {
    if (signal?.aborted) throw cancellation()
    const batch = missing.slice(offset, offset + 20)
    const response = await request(`${resource}/${batch.join(',')}`, { signal })
    for (const record of Array.isArray(response) ? response : [response]) records.set(record.id, record)
  }

  if (signal?.aborted) throw cancellation()
  return uniqueIds.map((id) => records.get(id)).filter(Boolean)
}

export const getCharacter = ({ name = '', status = '', page = 1, signal } = {}) =>
  request(`character/?name=${encodeURIComponent(name)}&page=${page}${status ? `&status=${encodeURIComponent(status)}` : ''}`, { signal, emptyOn404: true })

export const getNextCharacterPage = (url, signal) => {
  if (!url?.startsWith(`${baseURL}character`)) throw new ApiError('Não foi possível carregar a próxima página.')
  return request(url, { signal })
}

export const getCharacterById = (id, signal) => request(`character/${id}`, { signal })
export const getLocation = (id, signal) => request(`location/${id}`, { signal })
export const getEpisode = (id, signal) => request(`episode/${id}`, { signal })
export const getCharactersByIds = (ids, signal) => getMultiple('character', ids, signal)
export const getEpisodesByIds = (ids, signal) => getMultiple('episode', ids, signal)
