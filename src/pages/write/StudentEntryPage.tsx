import { Navigate, useParams } from 'react-router-dom'

import { LessonFallback } from '../../components/write/LessonFallback'
import { StudentEntry } from './StudentEntry'
import { useLesson } from './useLesson'

export function StudentEntryPage() {
  const { studentId } = useParams<{ studentId: string }>()
  const { lesson, ...form } = useLesson()

  if (!lesson) return <LessonFallback isError={form.isError} onRetry={form.reload} />

  const student = lesson.students.find(({ id }) => id === studentId)
  if (!student) return <Navigate to={form.lessonPath} replace />

  return <StudentEntry key={student.id} lesson={lesson} savedStudent={student} {...form} />
}
