import { Button } from '../common/Button'
import { LinkButton } from '../common/LinkButton'
import { StateMessage } from '../common/StateMessage'

interface GroupListFallbackProps {
  isError: boolean
  isEmpty: boolean
  onRetry: () => void
}

export function GroupListFallback({ isError, isEmpty, onRetry }: GroupListFallbackProps) {
  if (isError) {
    return (
      <StateMessage message="반 목록을 불러오지 못했어요.">
        <Button variant="text" onClick={onRetry}>
          다시 시도
        </Button>
      </StateMessage>
    )
  }
  if (!isEmpty) return <StateMessage message="불러오는 중" />
  return (
    <StateMessage message="아직 만든 반이 없어요.">
      <LinkButton to="/group/new">신규 반 추가</LinkButton>
    </StateMessage>
  )
}
