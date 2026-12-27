import { useQuery } from '@tanstack/react-query'
import { useParams, useSearchParams } from 'react-router-dom'

import { fetchLesson } from '../../api/lessons'
import { lessonSaveQueue } from '../../api/saveQueue'
import { suggestHomework } from '../../utils/homeworkPlan'
import { parseDateParam, toDateParam } from '../../utils/weekRange'

export function useLesson() {
  const { groupId = '' } = useParams<{ groupId: string }>()
  const [searchParams] = useSearchParams()
  const classDate = toDateParam(parseDateParam(searchParams.get('date')) ?? new Date())

  const { data, isError, refetch } = useQuery({
    queryKey: ['lesson', groupId, classDate],
    queryFn: async () => {
      // 아직 안 보낸 저장이 있을 때 먼저 읽으면 방금 쓴 내용이 예전 값으로 돌아간다.
      await lessonSaveQueue.flush()
      return suggestHomework(await fetchLesson({ groupId, classDate }))
    },
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  return { lesson: data, isError, reload: () => void refetch() }
}
