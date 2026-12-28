import { Button } from '../common/Button'
import { FailureNotice } from '../common/FailureNotice'

interface LessonFooterProps {
  label: string
  isBlocked: boolean
  isPending: boolean
  failure: { message: string; onRetry: () => void } | null
  onPrevious: (() => void) | undefined
  onPrimary: () => void
}

export function LessonFooter({
  label,
  isBlocked,
  isPending,
  failure,
  onPrevious,
  onPrimary,
}: LessonFooterProps) {
  return (
    <>
      {failure && <FailureNotice {...failure} />}
      <div className="flex gap-3">
        {onPrevious && (
          <Button variant="text" onClick={onPrevious}>
            이전
          </Button>
        )}
        <Button
          className="flex-1"
          aria-disabled={isBlocked}
          disabled={isPending}
          onClick={onPrimary}
        >
          {label}
        </Button>
      </div>
    </>
  )
}
