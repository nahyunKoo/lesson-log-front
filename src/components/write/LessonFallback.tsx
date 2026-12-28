import type { BackTarget } from '../../utils/backPath'
import { Button } from '../common/Button'
import { StateMessage } from '../common/StateMessage'
import { AppScreen } from '../layout/AppScreen'

interface LessonFallbackProps {
  isError: boolean
  backTo: BackTarget
  onRetry: () => void
}

export function LessonFallback({ isError, backTo, onRetry }: LessonFallbackProps) {
  return (
    <AppScreen title="수업 기록" backTo={backTo}>
      {isError ? (
        <StateMessage message="수업 기록을 불러오지 못했어요.">
          <Button variant="text" onClick={onRetry}>
            다시 시도
          </Button>
        </StateMessage>
      ) : (
        <StateMessage message="불러오는 중" />
      )}
    </AppScreen>
  )
}
