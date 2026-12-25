import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface BottomBarProps {
  children: ReactNode
  className?: string
}

// design-spec.md 5-0/5-5: 하위 화면의 하단 버튼 바. 메인 화면 하단 탭과 같은 글라스
// 바 모양(알약 사이 4)이고, 바 뒤로 배경이 비치지 않게 아래쪽에 옅은 그라데이션을 깐다.
function BottomBar({ children, className = '' }: BottomBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-20 pb-[calc(16px+env(safe-area-inset-bottom))] pt-6"
      style={{ background: 'linear-gradient(180deg, rgba(246,230,238,0), rgba(246,230,238,.85) 40%)' }}
    >
      <div className={`lg-float mx-lg-screen-x flex items-center gap-1 rounded-full p-1 ${className}`}>
        {children}
      </div>
    </div>
  )
}

export default BottomBar

type BottomBarButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

/** 주 행동: 흰 알약(.lg-solidpill), 높이 52, 15/700 글자. */
export function BottomBarPrimaryButton({ className = '', children, ...rest }: BottomBarButtonProps) {
  return (
    <button
      type="button"
      className={`lg-solidpill h-[52px] flex-1 rounded-full text-lg-md font-bold text-lg-ink ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

interface BottomBarSecondaryButtonProps extends BottomBarButtonProps {
  /** "danger"면 삭제 버튼처럼 글자색이 --color-lg-danger가 된다. */
  tone?: 'default' | 'danger'
}

/** 보조 행동: 배경 없는 글자, 높이 52, 15/700. */
export function BottomBarSecondaryButton({
  className = '',
  children,
  tone = 'default',
  ...rest
}: BottomBarSecondaryButtonProps) {
  return (
    <button
      type="button"
      className={`h-[52px] flex-1 rounded-full text-lg-md font-bold ${
        tone === 'danger' ? 'text-lg-danger' : 'text-lg-ink-faint'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
