import type { ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onClose: () => void
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

// design-spec.md 5-7-1/5-8: 덮개 + 손잡이 + 머리 + 내용 + 하단 바로 이뤄진, 아래에서
// 올라오는 시트. 학생 정보 시트와 일지 쓰기 미리보기 시트가 같은 껍데기를 쓴다.
function Sheet({ open, onClose, header, footer, children }: SheetProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center">
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0"
        style={{
          background: 'rgba(74,58,82,.22)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        }}
      />
      <div
        className="relative flex max-h-[78vh] w-full flex-col rounded-t-lg-sheet pb-[env(safe-area-inset-bottom)]"
        style={{
          background: 'linear-gradient(180deg, #fdf6ef, #f8ebee)',
          boxShadow: '0 -18px 40px -20px rgba(110,60,90,.45)',
        }}
      >
        <div className="flex justify-center pt-2.5">
          <span className="h-[5px] w-10 rounded-full" style={{ background: 'rgba(170,162,179,.45)' }} />
        </div>
        {header && <div className="px-lg-screen-x pt-3">{header}</div>}
        <div className="flex-1 overflow-y-auto px-lg-screen-x py-lg-section">{children}</div>
        {footer && <div className="px-lg-screen-x pb-3">{footer}</div>}
      </div>
    </div>
  )
}

export default Sheet
