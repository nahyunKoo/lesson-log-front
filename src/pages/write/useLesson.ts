import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'

import { completeLesson, fetchLesson, saveLessonEntry, saveLessonNote } from '../../api/lessons'
import { lessonSaveQueue } from '../../api/saveQueue'
import type { Lesson, LessonEntry } from '../../types/lesson'
import { parseDateParam, toDateParam } from '../../utils/weekRange'

export function useLesson() {
  const { groupId = '' } = useParams<{ groupId: string }>()
  const [searchParams] = useSearchParams()
  const classDate = toDateParam(parseDateParam(searchParams.get('date')) ?? new Date())
  const lessonKey = { groupId, classDate }
  const queryKey = ['lessons', groupId, classDate]

  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey,
    queryFn: async () => {
      // 아직 안 보낸 저장이 있을 때 먼저 읽으면 방금 쓴 내용이 예전 값으로 돌아간다.
      await lessonSaveQueue.flush()
      return fetchLesson(lessonKey)
    },
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const completion = useMutation({
    mutationFn: async () => {
      await lessonSaveQueue.flush()
      return completeLesson(lessonKey)
    },
  })
  const hasSaveFailed = useSyncExternalStore(
    lessonSaveQueue.subscribe,
    lessonSaveQueue.getHasFailed,
  )

  const changeLesson = (update: (lesson: Lesson) => Lesson) => {
    void queryClient.cancelQueries({ queryKey })
    queryClient.setQueryData<Lesson>(queryKey, (lesson) => lesson && update(lesson))
  }

  const changeEntry = (entry: LessonEntry) => {
    changeLesson((lesson) => ({
      ...lesson,
      hasUnfinishedChanges: lesson.journalId !== null,
      students: lesson.students.map((student) =>
        student.id === entry.studentId ? { ...student, entry, isSaved: true } : student,
      ),
    }))
    lessonSaveQueue.add([...queryKey, entry.studentId].join('/'), () =>
      saveLessonEntry(lessonKey, entry),
    )
  }

  const changeNote = (note: string) => {
    changeLesson((lesson) => ({
      ...lesson,
      note,
      hasUnfinishedChanges: lesson.journalId !== null,
    }))
    lessonSaveQueue.add([...queryKey, 'note'].join('/'), () => saveLessonNote(lessonKey, note))
  }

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
    lesson: query.data,
    isError: query.isError,
    reload: () => void query.refetch(),
    completion,
    hasSaveFailed,
    retrySave: lessonSaveQueue.flushQuietly,
    changeEntry,
    changeNote,
    getStudentPath: (studentId: string) => `/write/${groupId}/${studentId}?date=${classDate}`,
    lessonPath: `/write/${groupId}?date=${classDate}`,
  }
}
