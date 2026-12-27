import { useLocation } from 'react-router-dom'

import { LessonFallback } from '../../components/write/LessonFallback'
import { readBackPath } from '../../utils/backPath'
import { LessonEditor } from './LessonEditor'
import { useLesson } from './useLesson'

export function LessonPage() {
  const location = useLocation()
  const { lesson, isError, reload } = useLesson()
  const backTo = readBackPath(location.state)

  if (!lesson) return <LessonFallback isError={isError} backTo={backTo} onRetry={reload} />

  return (
    <LessonEditor
      key={`${lesson.groupId}/${lesson.classDate}`}
      savedLesson={lesson}
      backTo={backTo}
    />
  )
}
