import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'

import { ArrowRightIcon, PencilIcon } from '../common/icons'

interface WriteJournalLinkProps {
  to: string
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

export function WriteJournalLink({ to, onClick }: WriteJournalLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center justify-between pt-3.5"
      style={{ borderTop: '1px solid var(--color-lg-divider-card)' }}
    >
      <span className="flex items-center gap-1.5" style={{ color: 'var(--color-lg-accent)' }}>
        <PencilIcon className="h-4 w-4 shrink-0" />
        <span
          className="text-lg-md font-bold text-lg-ink"
          style={{
            background:
              'linear-gradient(transparent 62%, var(--color-lg-highlight) 62%, var(--color-lg-highlight) 92%, transparent 92%)',
            padding: '0 2px',
          }}
        >
          일지 쓰기
        </span>
      </span>
      <span style={{ color: 'var(--color-lg-accent)' }}>
        <ArrowRightIcon className="nudge h-[18px] w-[18px] shrink-0" />
      </span>
    </Link>
  )
}
