import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { TextField } from '../../components/common/TextField'
import { AppScreen } from '../../components/layout/AppScreen'
import { CopyToStudentsDialog } from '../../components/write/CopyToStudentsDialog'
import { HomeworkFields } from '../../components/write/HomeworkFields'
import { PreviousHomework } from '../../components/write/PreviousHomework'
import type { Lesson, LessonEntry, LessonStudent } from '../../types/lesson'
import {
  copyContent,
  findNextUnfinished,
  getEntryStatus,
  toggleAbsent,
} from '../../utils/lessonEntry'

interface StudentEntryProps {
  lesson: Lesson
  savedStudent: LessonStudent
  hasSaveFailed: boolean
  retrySave: () => void
  changeEntry: (entry: LessonEntry) => void
  getStudentPath: (studentId: string) => string
  lessonPath: string
}

export function StudentEntry({
  lesson,
  savedStudent,
  hasSaveFailed,
  retrySave,
  changeEntry,
  getStudentPath,
  lessonPath,
}: StudentEntryProps) {
  const navigate = useNavigate()
  // 조회 데이터를 입력칸에 바로 묶으면 갱신이 늦어 빠르게 친 글자가 사라진다.
  const [entry, setEntry] = useState(savedStudent.entry)
  const [isCopying, setIsCopying] = useState(false)

  const student = { ...savedStudent, entry }
  const isAbsent = entry.previousResult === 'absent'
  const hasPreviousHomework = Boolean(
    savedStudent.previous?.homework.length || entry.previousResult,
  )
  const position = lesson.students.findIndex(({ id }) => id === student.id) + 1
  const nextStudent = findNextUnfinished(lesson.students, student.id)
  const copyCandidates = lesson.students.filter(
    (other) => other.id !== student.id && getEntryStatus(other) === 'empty',
  )

  const handleChange = (changed: LessonEntry) => {
    setEntry(changed)
    changeEntry(changed)
  }

  const handleNext = () => {
    if (!savedStudent.isSaved) changeEntry(entry)
    navigate(nextStudent ? getStudentPath(nextStudent.id) : lessonPath, { replace: true })
  }

  const handleCopy = (studentIds: string[]) => {
    copyCandidates
      .filter(({ id }) => studentIds.includes(id))
      .forEach((target) => changeEntry(copyContent(entry, target.entry)))
    setIsCopying(false)
  }

  return (
    <AppScreen
      title={student.name}
      subtitle={`${lesson.groupName} · ${lesson.students.length}명 중 ${position}번째`}
      backTo={lessonPath}
      action={
        <Button variant="text" onClick={() => handleChange(toggleAbsent(entry))}>
          {isAbsent ? '결석 취소' : '결석'}
        </Button>
      }
      footer={
        <>
          {hasSaveFailed && <FailureNotice message="저장하지 못했어요." onRetry={retrySave} />}
          <Button onClick={handleNext}>{nextStudent ? '다음 학생' : '명단 보기'}</Button>
        </>
      }
    >
      {isAbsent ? (
        <p className="py-16 text-center text-ui-body text-ui-ink-sub">결석으로 적었어요.</p>
      ) : (
        <div className="flex flex-col gap-7">
          {hasPreviousHomework && (
            <PreviousHomework
              student={student}
              onChange={(previousResult) => handleChange({ ...entry, previousResult })}
            />
          )}
          <TextField
            label="오늘 진도"
            value={entry.progress}
            onChange={(event) => handleChange({ ...entry, progress: event.target.value })}
          />
          <HomeworkFields
            student={student}
            onChange={handleChange}
            onCopy={() => setIsCopying(true)}
          />
        </div>
      )}

      {isCopying && (
        <CopyToStudentsDialog
          candidates={copyCandidates}
          onCopy={handleCopy}
          onClose={() => setIsCopying(false)}
        />
      )}
    </AppScreen>
  )
}
