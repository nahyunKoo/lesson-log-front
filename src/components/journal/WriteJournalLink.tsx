import { Link } from 'react-router-dom'
import type { MouseEvent } from 'react'

interface WriteJournalLinkProps {
  to: string
  /** 카드 전체가 클릭 가능한 곳(TodayCard)에서 바깥 클릭으로 전파되지 않게
   *  막는 용도. 기본 쓰임(일지 탭 등)에서는 필요 없다. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

// export: 꽃병 영역의 선택한 반 정보(가운데 정렬 버전)도 같은 연필 아이콘을 쓴다.
export function PencilIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg
      className="nudge h-[18px] w-[18px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

// design-spec.md 5-3/5-4 (12-a): 수업 탭 오늘 카드(bud)와 일지 탭 작성 전
// 카드가 함께 쓰는 "일지 쓰기" 줄. 전체 폭, 위 구분선 + 여백 14, 배경 없음.
function WriteJournalLink({ to, onClick }: WriteJournalLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center justify-between pt-3.5"
      style={{ borderTop: '1px solid var(--color-lg-divider-card)' }}
    >
      <span className="flex items-center gap-1.5" style={{ color: 'var(--color-lg-accent)' }}>
        <PencilIcon />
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
        <ArrowIcon />
      </span>
    </Link>
  )
}

export default WriteJournalLink
