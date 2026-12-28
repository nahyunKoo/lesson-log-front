import { ListFallback } from '../../components/common/ListFallback'
import { TextbookList } from '../../components/textbook/TextbookList'
import { useGroupList } from '../useGroupList'
import { useTextbooks } from '../useTextbooks'

export function TextbookListTab() {
  const groupList = useGroupList()
  const textbookList = useTextbooks()
  const { groups } = groupList
  const { textbooks } = textbookList

  if (groups && textbooks) return <TextbookList textbooks={textbooks} groups={groups} />

  return (
    <ListFallback
      errorMessage="교재 목록을 불러오지 못했어요."
      isError={groupList.isError || textbookList.isError}
      onRetry={() => {
        groupList.reload()
        textbookList.reload()
      }}
    />
  )
}
