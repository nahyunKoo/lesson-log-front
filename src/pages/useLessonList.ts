import { useQuery } from '@tanstack/react-query'

import { type DateRange, fetchLessons } from '../api/lessons'
import { lessonSaveQueue } from '../api/saveQueue'

export function useLessonList({ from, to }: DateRange) {
  const { data, isError, refetch } = useQuery({
    queryKey: ['lessons', from, to],
    queryFn: async () => {
      await lessonSaveQueue.flush()
      return fetchLessons({ from, to })
    },
    gcTime: 0,
  })

  return { lessons: data, isError, reload: () => void refetch() }
}
