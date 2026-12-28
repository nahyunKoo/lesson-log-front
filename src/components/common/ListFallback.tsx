import { Button } from './Button'
import { StateMessage } from './StateMessage'

interface ListFallbackProps {
  errorMessage: string
  isError: boolean
  onRetry: () => void
}

export function ListFallback({ errorMessage, isError, onRetry }: ListFallbackProps) {
  if (!isError) return <StateMessage message="불러오는 중" />
  return (
    <StateMessage message={errorMessage}>
      <Button variant="text" onClick={onRetry}>
        다시 시도
      </Button>
    </StateMessage>
  )
}
