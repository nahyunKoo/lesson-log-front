import { useQuery } from '@tanstack/react-query'

import { fetchPastLessons } from '../../api/lessons'
import { lessonSaveQueue } from '../../api/saveQueue'
import { Button } from '../../components/common/Button'
import { StateMessage } from '../../components/common/StateMessage'
import { PastLessonRow } from '../../components/group/PastLessonRow'
import type { Group } from '../../types/group'
import { getLessonKey } from '../../utils/lessonSummary'

interface PastLessonsProps {
  group: Group
}

export function PastLessons({ group }: PastLessonsProps) {
  const { data, isError, refetch } = useQuery({
    queryKey: ['lessons', 'past', group.id],
    queryFn: async () => {
      await lessonSaveQueue.flush()
      return fetchPastLessons(group.id)
    },
    gcTime: 0,
  })
  const now = new Date()
  const backTo = { path: `/group/${group.id}?tab=past`, label: group.name }

  if (isError) {
    return (
      <StateMessage message="지난 일지를 불러오지 못했어요.">
        <Button variant="text" onClick={() => void refetch()}>
          다시 시도
        </Button>
      </StateMessage>
    )
  }
  if (!data) return <StateMessage message="불러오는 중" />
  if (data.length === 0) return <StateMessage message="아직 쓴 일지가 없어요." />

  return data.map((lesson) => (
    <PastLessonRow key={getLessonKey(lesson)} lesson={lesson} now={now} backTo={backTo} />
  ))
}
