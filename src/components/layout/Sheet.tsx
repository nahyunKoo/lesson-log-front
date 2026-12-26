import type { ReactNode } from 'react'

interface SheetProps {
  onClose: () => void
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

export function Sheet({ onClose, header, footer, children }: SheetProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center">
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0"
        style={{
          background: 'var(--color-lg-sheet-scrim)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        }}
      />
      <div
        className="relative flex max-h-[78vh] w-full flex-col rounded-t-lg-sheet pb-[env(safe-area-inset-bottom)]"
        style={{
          background: 'var(--lg-sheet-bg)',
          boxShadow: 'var(--lg-sheet-shadow)',
        }}
      >
        <div className="flex justify-center pt-2.5">
          <span
            className="h-[5px] w-10 rounded-full"
            style={{ background: 'var(--color-lg-sheet-handle)' }}
          />
        </div>
        {header && <div className="px-lg-screen-x pt-3">{header}</div>}
        <div className="flex-1 overflow-y-auto px-lg-screen-x py-lg-section">{children}</div>
        {footer && <div className="px-lg-screen-x pb-3">{footer}</div>}
      </div>
    </div>
  )
}
