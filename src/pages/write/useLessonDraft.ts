import { useMutation } from '@tanstack/react-query'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { completeLesson, saveLessonEntry, saveLessonNote } from '../../api/lessons'
import { lessonSaveQueue } from '../../api/saveQueue'
import type { Lesson, LessonEntry } from '../../types/lesson'
import { needsCheck } from '../../utils/lessonEntry'

export function useLessonDraft(savedLesson: Lesson) {
  const [lesson, setLesson] = useState(savedLesson)
  const { groupId, classDate } = lesson
  const lessonKey = { groupId, classDate }

  const hasSaveFailed = useSyncExternalStore(
    lessonSaveQueue.subscribe,
    lessonSaveQueue.getHasFailed,
  )

  const changeEntries = (entries: LessonEntry[]) => {
    if (entries.length === 0) return
    const entryById = new Map(entries.map((entry) => [entry.studentId, entry]))

    setLesson((current) => ({
      ...current,
      hasUnfinishedChanges: current.journalId !== null,
      students: current.students.map((student) => {
        const entry = entryById.get(student.id)
        return entry ? { ...student, entry, isSaved: true } : student
      }),
    }))
    entries.forEach((entry) => {
      lessonSaveQueue.add([groupId, classDate, entry.studentId].join('/'), () =>
        saveLessonEntry(lessonKey, entry),
      )
    })
  }

  const changeNote = (note: string) => {
    setLesson((current) => ({
      ...current,
      note,
      hasUnfinishedChanges: current.journalId !== null,
    }))
    lessonSaveQueue.add([groupId, classDate, 'note'].join('/'), () =>
      saveLessonNote(lessonKey, note),
    )
  }

  // 손대지 않은 학생도 일지에 나오려면 제안한 내용 그대로 한 번은 저장해야 한다.
  const saveUntouched = () => {
    const untouched = lesson.students.filter((student) => !student.isSaved && !needsCheck(student))
    changeEntries(untouched.map(({ entry }) => entry))
  }

  const completion = useMutation({
    mutationFn: async () => {
      saveUntouched()
      await lessonSaveQueue.flush()
      return completeLesson(lessonKey)
    },
  })

  useEffect(() => {
    const saveBeforeHidden = () => {
      if (document.visibilityState === 'hidden') lessonSaveQueue.flushQuietly()
    }
    document.addEventListener('visibilitychange', saveBeforeHidden)
    window.addEventListener('pagehide', lessonSaveQueue.flushQuietly)
    return () => {
      document.removeEventListener('visibilitychange', saveBeforeHidden)
      window.removeEventListener('pagehide', lessonSaveQueue.flushQuietly)
      lessonSaveQueue.flushQuietly()
    }
  }, [])

  return {
    lesson,
    changeEntries,
    changeNote,
    saveUntouched,
    completion,
    hasSaveFailed,
    retrySave: lessonSaveQueue.flushQuietly,
  }
}
