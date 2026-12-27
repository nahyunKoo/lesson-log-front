import { useEffect, useRef, useState } from 'react'

const TOAST_MS = 2500

export function useToast() {
  const [message, setMessage] = useState<string | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const showToast = (nextMessage: string) => {
    setMessage(nextMessage)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setMessage(null), TOAST_MS)
  }

  return { message, showToast }
}
