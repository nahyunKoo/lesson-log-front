import { Button } from './Button'

interface FailureNoticeProps {
  message: string
  onRetry: () => void
}

export function FailureNotice({ message, onRetry }: FailureNoticeProps) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-2 border-t border-ui-line pl-1 text-ui-body text-ui-danger"
    >
      {message}
      <Button variant="text" className="shrink-0" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  )
}
