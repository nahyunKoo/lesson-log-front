import type { ReactNode } from 'react'

interface ScreenHeaderProps {
  /** 왼쪽 뒤로가기 버튼. 메인 화면(수업/일지)은 비워 둠. */
  back?: ReactNode
  /** 오른쪽 칩이나 아이콘 버튼. */
  right?: ReactNode
  title: string
  subtitle?: string
  /** 반이 정해진 하위 화면에서 제목 옆에 쓰는 48px 꽃. */
  flower?: ReactNode
}

// design-spec.md 5-0/5-2: 윗줄(뒤로가기 또는 비움 / 칩·아이콘 버튼) + 큰 제목(44/800)
// + 부제(16/600) + 선택적 꽃.
function ScreenHeader({ back, right, title, subtitle, flower }: ScreenHeaderProps) {
  return (
    <header className="pt-lg-header-top">
      <div className="flex min-h-11 items-center justify-between">
        <div>{back}</div>
        <div>{right}</div>
      </div>
      <div className="mt-lg-header flex items-center gap-3">
        {flower}
        <div>
          <h1 className="text-lg-2xl font-extrabold tracking-tighter text-lg-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-lg-lg font-semibold text-lg-ink-sub">{subtitle}</p>}
        </div>
      </div>
    </header>
  )
}

export default ScreenHeader
