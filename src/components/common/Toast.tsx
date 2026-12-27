import type { ReactNode } from 'react'

interface ToastProps {
  message: string | null
  action?: ReactNode
}

export function Toast({ message, action }: ToastProps) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-5 bottom-[calc(92px+env(safe-area-inset-bottom))] z-20 flex justify-center"
    >
      {message && (
        <div className="flex items-center gap-1 rounded-ui border border-ui-line bg-white pr-1 pl-4 text-ui-body font-semibold break-keep text-ui-ink shadow-lg">
          <p className="py-3 pr-3">{message}</p>
          {action}
        </div>
      )}
    </div>
  )
}
