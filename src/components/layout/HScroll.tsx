import type { ReactNode, UIEvent } from 'react'

interface HScrollProps {
  children: ReactNode
  className?: string
  /** 현재 페이지(카드 인덱스) 안내 같은, 스크롤 위치를 따라가는 용도. */
  onScroll?: (event: UIEvent<HTMLDivElement>) => void
}

// design-spec.md 5-0/5-3: 오늘 카드 가로 스크롤(스냅, 스크롤바 숨김). 자식에
// flex-shrink:0을 여기서 전부 강제한다 — 안 붙이면 세로 공간이 모자랄 때 카드 줄이
// 납작해져 버튼이 잘리는 문제가 생긴다고 명세에 명시돼 있다.
function HScroll({ children, className = '', onScroll }: HScrollProps) {
  return (
    <div
      onScroll={onScroll}
      className={`lg-noscrollbar flex snap-x snap-mandatory gap-lg-section overflow-x-auto [&>*]:shrink-0 [&>*]:snap-start ${className}`}
    >
      {children}
    </div>
  )
}

export default HScroll
