import { useCallback, useEffect, useState } from 'react'

export default function useResource(loader) {
  const [revision, setRevision] = useState(0)
  const [state, setState] = useState({ data: null, loading: true, error: null })

  useEffect(() => {
    const controller = new AbortController()
    setState({ data: null, loading: true, error: null })

    Promise.resolve()
      .then(() => loader(controller.signal))
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, loading: false, error: error.message })
      })

    return () => controller.abort()
  }, [loader, revision])

  const retry = useCallback(() => setRevision((value) => value + 1), [])
  return { ...state, retry }
}
