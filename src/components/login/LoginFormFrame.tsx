import type { ReactNode } from 'react'

import { Button } from '../common/Button'

interface LoginFormFrameProps {
  submitLabel: string
  switchLabel: string
  error: string | null
  isReady: boolean
  children: ReactNode
  onSubmit: () => void
  onSwitch: () => void
}

export function LoginFormFrame({
  submitLabel,
  switchLabel,
  error,
  isReady,
  children,
  onSubmit,
  onSwitch,
}: LoginFormFrameProps) {
  return (
    <form
      className="flex flex-col gap-3.5"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      {children}
      <p role="alert" className="text-ui-body text-ui-danger empty:hidden">
        {error}
      </p>
      <div className="mt-1.5 flex flex-col gap-2">
        <Button type="submit" disabled={!isReady}>
          {submitLabel}
        </Button>
        <Button variant="text" onClick={onSwitch}>
          {switchLabel}
        </Button>
      </div>
    </form>
  )
}
