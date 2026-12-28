import { useEffect } from 'react'

import type { SaveQueue } from '../api/saveQueue'

export function useSaveOnHide({ flushQuietly }: SaveQueue): void {
  useEffect(() => {
    const saveBeforeHidden = () => {
      if (document.visibilityState === 'hidden') flushQuietly()
    }
    document.addEventListener('visibilitychange', saveBeforeHidden)
    window.addEventListener('pagehide', flushQuietly)
    return () => {
      document.removeEventListener('visibilitychange', saveBeforeHidden)
      window.removeEventListener('pagehide', flushQuietly)
      flushQuietly()
    }
  }, [flushQuietly])
}
