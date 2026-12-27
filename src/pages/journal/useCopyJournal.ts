import { useEffect, useRef, useState } from 'react'

import type { Journal } from '../../types/journal'
import { copyToClipboard } from '../../utils/clipboard'

const STATUS_DURATION_MS = 1500

type CopyField = 'title' | 'content'

interface CopyStatus {
  field: CopyField
  ok: boolean
}

export function useCopyJournal(journal: Journal) {
  const [status, setStatus] = useState<CopyStatus | null>(null)
  const timeoutRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  const copy = async (field: CopyField) => {
    const ok = await copyToClipboard(journal[field])

    setStatus({ field, ok })
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setStatus(null), STATUS_DURATION_MS)
  }

  const getLabel = (field: CopyField, defaultLabel: string): string => {
    if (status?.field !== field) return defaultLabel
    return status.ok ? '복사됐어요' : '복사 실패'
  }

  return { copy, getLabel }
}
