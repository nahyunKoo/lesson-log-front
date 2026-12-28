import { useLocation } from 'react-router-dom'

import { EmptyLesson } from '../../components/write/EmptyLesson'
import { LessonFallback } from '../../components/write/LessonFallback'
import { readBack } from '../../utils/backPath'
import { LessonEditor } from './LessonEditor'
import { useLesson } from './useLesson'

export function LessonPage() {
  const location = useLocation()
  const { lesson, isError, reload } = useLesson()
  const backTo = readBack(location.state)

  if (!lesson) return <LessonFallback isError={isError} backTo={backTo} onRetry={reload} />
  if (lesson.students.length === 0) return <EmptyLesson lesson={lesson} backTo={backTo} />

  return (
    <LessonEditor
      key={`${lesson.groupId}/${lesson.classDate}`}
      savedLesson={lesson}
      backTo={backTo}
    />
  )
}
