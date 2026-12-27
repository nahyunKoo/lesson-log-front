import type { ReactNode } from 'react'

interface StateMessageProps {
  message: string
  children?: ReactNode
}

export function StateMessage({ message, children }: StateMessageProps) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-center">
      <p className="text-balance text-ui-body text-ui-ink-sub">{message}</p>
      {children}
    </div>
  )
}
