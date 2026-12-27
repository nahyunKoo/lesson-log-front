import { useNavigate } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { AppScreen } from '../../components/layout/AppScreen'
import { ClassNoteField } from '../../components/write/ClassNoteField'
import { LessonFallback } from '../../components/write/LessonFallback'
import { StudentRow } from '../../components/write/StudentRow'
import { setJustBloomed } from '../../storage/justBloomed'
import type { Lesson } from '../../types/lesson'
import { findNextUnfinished, isFinished } from '../../utils/lessonEntry'
import { formatFullDateWithWeekday, parseDateParam } from '../../utils/weekRange'
import { useLesson } from './useLesson'

function getSubtitle({ classDate, students }: Lesson): string {
  const date = parseDateParam(classDate)
  const count = `${students.length}명 중 ${students.filter(isFinished).length}명 씀`
  return date ? `${formatFullDateWithWeekday(date)} · ${count}` : count
}

export function LessonPage() {
  const navigate = useNavigate()
  const { lesson, completion, ...form } = useLesson()

  if (!lesson) return <LessonFallback isError={form.isError} onRetry={form.reload} />

  const nextStudent = findNextUnfinished(lesson.students)
  const isUpToDate = lesson.journalId !== null && !lesson.hasUnfinishedChanges

  const handleComplete = () => {
    completion.mutate(undefined, {
      onSuccess: ({ journalId }) => {
        if (!lesson.journalId) setJustBloomed(lesson.groupId, lesson.classDate)
        navigate(`/journal/${journalId}`)
      },
    })
  }

  const renderPrimaryAction = () => {
    if (lesson.students.length === 0) return null
    if (nextStudent) {
      const hasStarted = lesson.students.some(({ isSaved }) => isSaved)
      return (
        <LinkButton to={form.getStudentPath(nextStudent.id)}>
          {hasStarted ? '이어서 쓰기' : '쓰기 시작'}
        </LinkButton>
      )
    }
    if (isUpToDate)
      return <LinkButton to={`/journal/${lesson.journalId}`}>업무일지 보기</LinkButton>
    return (
      <Button disabled={completion.isPending} onClick={handleComplete}>
        {lesson.journalId ? '고친 내용 저장' : '수업 마치기'}
      </Button>
    )
  }

  return (
    <AppScreen
      title={lesson.groupName}
      subtitle={getSubtitle(lesson)}
      backTo="/journal"
      footer={
        <>
          {form.hasSaveFailed && (
            <FailureNotice message="저장하지 못했어요." onRetry={form.retrySave} />
          )}
          {completion.isError && !form.hasSaveFailed && (
            <FailureNotice message="수업을 마치지 못했어요." onRetry={handleComplete} />
          )}
          {renderPrimaryAction()}
        </>
      }
    >
      {lesson.students.length === 0 ? (
        <StateMessage message="아직 학생이 없어요.">
          <LinkButton to={`/group/${lesson.groupId}/edit`}>학생 추가</LinkButton>
        </StateMessage>
      ) : (
        <ul>
          {lesson.students.map((student) => (
            <StudentRow key={student.id} student={student} to={form.getStudentPath(student.id)} />
          ))}
        </ul>
      )}

      <ClassNoteField key={lesson.classDate} savedNote={lesson.note} onChange={form.changeNote} />
    </AppScreen>
  )
}
