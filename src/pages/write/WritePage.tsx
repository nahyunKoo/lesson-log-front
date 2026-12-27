import { useParams, useSearchParams } from 'react-router-dom'
import { WriteForm } from './WriteForm'

export function WritePage() {
  const { groupId } = useParams<{ groupId: string }>()
  const [searchParams] = useSearchParams()
  const journalId = searchParams.get('journalId')

  // key가 바뀌면 폼을 새로 만든다. 없으면 앞 반에서 쓰던 내용이 다음 반에 섞인다.
  return <WriteForm key={`${groupId ?? 'none'}-${journalId ?? 'new'}`} groupId={groupId} />
}
