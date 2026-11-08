export const cancellation = () => {
  const error = new Error('Consulta cancelada.')
  error.name = 'AbortError'
  return error
}

export const wait = (milliseconds, signal) => new Promise((resolve, reject) => {
  if (signal?.aborted) return reject(cancellation())
  const finish = () => {
    signal?.removeEventListener('abort', cancel)
    resolve()
  }
  const timer = setTimeout(finish, milliseconds)
  const cancel = () => {
    clearTimeout(timer)
    signal.removeEventListener('abort', cancel)
    reject(cancellation())
  }
  signal?.addEventListener('abort', cancel, { once: true })
})

const createQueue = (concurrency, interval) => {
  const pending = []
  let active = 0
  let nextStart = 0
  let pausedUntil = 0
  let timer = null

  const drain = () => {
    clearTimeout(timer)
    timer = null
    if (!pending.length || active >= concurrency) return

    const delay = Math.max(nextStart, pausedUntil) - Date.now()
    if (delay > 0) {
      timer = setTimeout(drain, delay)
      return
    }

    const entry = pending.shift()
    entry.signal?.removeEventListener('abort', entry.cancel)
    if (entry.signal?.aborted) {
      entry.reject(cancellation())
      drain()
      return
    }

    active += 1
    nextStart = Date.now() + interval
    Promise.resolve()
      .then(entry.task)
      .then(entry.resolve, entry.reject)
      .finally(() => {
        active -= 1
        drain()
      })
    drain()
  }

  return {
    run: (task, signal) => new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(cancellation())
      const entry = { task, signal, resolve, reject }
      entry.cancel = () => {
        const index = pending.indexOf(entry)
        if (index !== -1) pending.splice(index, 1)
        signal.removeEventListener('abort', entry.cancel)
        reject(cancellation())
        drain()
      }
      signal?.addEventListener('abort', entry.cancel, { once: true })
      pending.push(entry)
      drain()
    }),
    pause: (milliseconds) => {
      pausedUntil = Math.max(pausedUntil, Date.now() + milliseconds)
      drain()
    },
  }
}

const requestRateMultiplier = 0.8

export const apiQueue = createQueue(2, 350 / requestRateMultiplier)
export const imageQueue = createQueue(2, 400 / requestRateMultiplier)

export const pauseRequests = (milliseconds) => {
  apiQueue.pause(milliseconds)
  imageQueue.pause(milliseconds)
}
