import { useCallback, useEffect, useState } from 'react'
import { cancellation, imageQueue, wait } from '../utils/requestQueue'
import { forgetLoadedImage, getLoadedImage, rememberLoadedImage } from '../utils/imageCache'

export default function useQueuedImage(uri, enabled = true) {
  const [source, setSource] = useState(() => getLoadedImage(uri) || null)
  const [status, setStatus] = useState(() => getLoadedImage(uri) ? 'loaded' : uri && enabled ? 'queued' : 'idle')
  const [revision, setRevision] = useState(0)

  const reloadImage = useCallback(() => {
    forgetLoadedImage(uri)
    setSource(null)
    setStatus('queued')
    setRevision((value) => value + 1)
  }, [uri])

  useEffect(() => {
    const cached = getLoadedImage(uri)
    if (cached) {
      setSource(cached)
      setStatus('loaded')
      return
    }

    setSource(null)
    setStatus(uri && enabled ? 'queued' : 'idle')
    if (!uri || !enabled) return
    const controller = new AbortController()
    const { signal } = controller

    const load = async () => {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          await imageQueue.run(() => new Promise((resolve, reject) => {
            if (signal.aborted) return reject(cancellation())
            const available = getLoadedImage(uri)
            if (available) {
              setSource(available)
              setStatus('loaded')
              resolve()
              return
            }
            let settled = false
            const finish = (error) => {
              if (settled) return
              settled = true
              clearTimeout(timer)
              signal.removeEventListener('abort', cancel)
              if (error) reject(error)
              else resolve()
            }
            const cancel = () => finish(cancellation())
            const timer = setTimeout(() => finish(new Error('A imagem demorou para carregar.')), 10000)
            signal.addEventListener('abort', cancel, { once: true })
            setStatus('loading')
            setSource({
              uri,
              attempt,
              onLoad: () => {
                rememberLoadedImage(uri, attempt)
                if (!signal.aborted) setStatus('loaded')
                finish()
              },
              onError: () => finish(new Error('Não foi possível carregar a imagem.')),
            })
          }), signal)
          if (!signal.aborted) setStatus('loaded')
          return
        } catch (error) {
          if (signal.aborted) return
          setSource(null)
          if (attempt === 2) {
            setStatus('error')
            return
          }
          setStatus('retrying')
          const delay = 1500 * 2 ** attempt
          imageQueue.pause(delay)
          await wait(delay, signal)
        }
      }
    }

    load().catch(() => {
      if (!signal.aborted) {
        setSource(null)
        setStatus('error')
      }
    })
    return () => controller.abort()
  }, [uri, enabled, revision])

  const matchingSource = source?.uri === uri ? source : null
  const loaded = Boolean(matchingSource && status === 'loaded')
  let displayStatus = status
  if (loaded) displayStatus = 'loaded'
  else if (!uri || !enabled) displayStatus = 'idle'
  else if (status === 'loaded') displayStatus = 'queued'

  return {
    source: loaded ? { ...matchingSource, onError: reloadImage } : enabled ? matchingSource : null,
    status: displayStatus,
  }
}
