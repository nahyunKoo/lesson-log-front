type Save = () => Promise<void>

const SAVE_DELAY_MS = 500

export interface SaveQueue {
  add: (key: string, save: Save) => void
  flush: () => Promise<void>
  flushQuietly: () => void
  subscribe: (listener: () => void) => () => void
  getHasFailed: () => boolean
}

export function createSaveQueue(delay = SAVE_DELAY_MS): SaveQueue {
  const waiting = new Map<string, Save>()
  const listeners = new Set<() => void>()
  let hasFailed = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let running: Promise<void> = Promise.resolve()

  const setHasFailed = (next: boolean) => {
    if (hasFailed === next) return
    hasFailed = next
    listeners.forEach((listener) => listener())
  }

  const saveWaiting = async () => {
    for (const [key, save] of [...waiting]) {
      waiting.delete(key)
      try {
        await save()
      } catch (error) {
        // 실패한 사이에 새로 쓴 내용이 있으면 그것이 최신이라 덮지 않는다.
        if (!waiting.has(key)) waiting.set(key, save)
        setHasFailed(true)
        throw error
      }
    }
    setHasFailed(false)
  }

  const flush = (): Promise<void> => {
    clearTimeout(timer)
    const next = running.then(saveWaiting)
    running = next.catch(() => undefined)
    return next
  }

  const flushQuietly = () => {
    flush().catch(() => undefined)
  }

  return {
    add(key: string, save: Save) {
      waiting.set(key, save)
      clearTimeout(timer)
      timer = setTimeout(flushQuietly, delay)
    },
    flush,
    flushQuietly,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getHasFailed: () => hasFailed,
  }
}

export const lessonSaveQueue = createSaveQueue()
