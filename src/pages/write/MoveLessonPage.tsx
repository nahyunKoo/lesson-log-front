import { useLocation } from 'react-router-dom'

import { LessonFallback } from '../../components/write/LessonFallback'
import { readBack } from '../../utils/backPath'
import { MoveLessonForm } from './MoveLessonForm'
import { useLesson } from './useLesson'

export function MoveLessonPage() {
  const location = useLocation()
  const { lesson, isError, reload } = useLesson()
  const backTo = readBack(location.state)

  if (!lesson) return <LessonFallback isError={isError} backTo={backTo} onRetry={reload} />

  return <MoveLessonForm lesson={lesson} backTo={backTo} />
}
