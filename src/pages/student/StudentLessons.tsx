import { useQuery } from '@tanstack/react-query'

import { fetchStudentLessons } from '../../api/students'
import { ListFallback } from '../../components/common/ListFallback'
import { StateMessage } from '../../components/common/StateMessage'
import { StudentLessonRow } from '../../components/student/StudentLessonRow'

interface StudentLessonsProps {
  studentId: string
}

export function StudentLessons({ studentId }: StudentLessonsProps) {
  const { data, isError, refetch } = useQuery({
    queryKey: ['students', studentId, 'lessons'],
    queryFn: () => fetchStudentLessons(studentId),
    gcTime: 0,
  })

  if (!data) {
    return (
      <ListFallback
        errorMessage="수업 기록을 불러오지 못했어요."
        isError={isError}
        onRetry={() => void refetch()}
      />
    )
  }
  if (data.length === 0) return <StateMessage message="아직 수업 기록이 없어요." />

  return (
    <ul>
      {data.map((lesson) => (
        <StudentLessonRow key={`${lesson.groupId}-${lesson.classDate}`} lesson={lesson} />
      ))}
    </ul>
  )
}
