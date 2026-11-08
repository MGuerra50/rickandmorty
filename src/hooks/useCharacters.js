import { useEffect, useRef, useState } from 'react'
import { getCharacter, getCharactersByIds, getEpisode, getIdFromUrl, getLocation, getNextCharacterPage } from '../component/api/rick-and-morty'

export default function useCharacters(source, sourceId, status = '') {
  const [characters, setCharacters] = useState([])
  const [pageInfo, setPageInfo] = useState(null)
  const [contextName, setContextName] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [moreError, setMoreError] = useState(null)
  const [query, setQuery] = useState('')
  const [revision, setRevision] = useState(0)
  const activeController = useRef(null)
  const moreController = useRef(null)
  const activeStatus = source === 'all' ? status : ''

  useEffect(() => {
    const controller = new AbortController()
    activeController.current = controller
    moreController.current?.abort()
    moreController.current = null
    setLoading(true)
    setLoadingMore(false)
    setError(null)
    setMoreError(null)
    setCharacters([])
    setPageInfo(null)
    setContextName('')

    const load = async () => {
      if (source === 'all') return getCharacter({ name: query, status: activeStatus, signal: controller.signal })

      const resource = source === 'location'
        ? await getLocation(sourceId, controller.signal)
        : await getEpisode(sourceId, controller.signal)
      const urls = source === 'location' ? resource.residents : resource.characters
      const results = await getCharactersByIds(urls.map(getIdFromUrl), controller.signal)
      return { results, info: { count: results.length, next: null }, contextName: resource.name }
    }

    load()
      .then((data) => {
        if (controller.signal.aborted) return
        setCharacters(data.results)
        setPageInfo(data.info)
        setContextName(data.contextName || '')
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => {
      controller.abort()
      moreController.current?.abort()
    }
  }, [source, sourceId, query, revision, activeStatus])

  const search = (name) => {
    moreController.current?.abort()
    setQuery(name.trim())
    setRevision((value) => value + 1)
  }

  const loadMore = async () => {
    if (loading || moreController.current || !pageInfo?.next) return
    const controller = new AbortController()
    const parent = activeController.current
    moreController.current = controller
    setLoadingMore(true)
    setMoreError(null)

    try {
      const data = await getNextCharacterPage(pageInfo.next, controller.signal)
      if (controller.signal.aborted || parent?.signal.aborted) return
      setCharacters((current) => {
        const ids = new Set(current.map((character) => character.id))
        return [...current, ...data.results.filter((character) => !ids.has(character.id))]
      })
      setPageInfo(data.info)
    } catch (failure) {
      if (!controller.signal.aborted && !parent?.signal.aborted) setMoreError(failure.message)
    } finally {
      if (moreController.current === controller) {
        moreController.current = null
        if (!parent?.signal.aborted) setLoadingMore(false)
      }
    }
  }

  return {
    characters, pageInfo, contextName, loading, loadingMore, error, moreError, query,
    search, loadMore, retry: () => setRevision((value) => value + 1),
  }
}
