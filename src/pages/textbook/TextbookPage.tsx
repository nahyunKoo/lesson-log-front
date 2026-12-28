import { useParams } from 'react-router-dom'

import { LinkButton } from '../../components/common/LinkButton'
import { ListFallback } from '../../components/common/ListFallback'
import { StateMessage } from '../../components/common/StateMessage'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { TEXTBOOK_LIST } from '../../utils/backPath'
import { useTextbooks } from '../useTextbooks'
import { TextbookForm } from './TextbookForm'

export function TextbookPage() {
  const { id } = useParams<{ id: string }>()
  const { textbooks, isError, reload } = useTextbooks()
  const textbook = textbooks?.find((item) => item.id === id)

  if (textbooks && (textbook || !id)) {
    return <TextbookForm textbook={textbook} textbooks={textbooks} />
  }

  return (
    <SceneScreen title="교재" backTo={TEXTBOOK_LIST}>
      {textbooks ? (
        <StateMessage message="교재를 찾을 수 없어요.">
          <LinkButton to={TEXTBOOK_LIST.path}>교재 목록으로</LinkButton>
        </StateMessage>
      ) : (
        <ListFallback errorMessage="교재를 불러오지 못했어요." isError={isError} onRetry={reload} />
      )}
    </SceneScreen>
  )
}
