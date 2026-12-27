import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { deleteDraft, getDraft, saveDraft } from '../../storage/draftStorage'
import { getGroup } from '../../storage/groupStorage'
import { addJournal, getJournal, updateJournal } from '../../storage/journalStorage'
import { setJustBloomed } from '../../storage/justBloomed'
import type { FormattedJournal, StudentJournalEntryDraft } from '../../types/journal'
import { formatJournal } from '../../utils/formatJournal'
import { generateId } from '../../utils/generateId'
import { getJournalClassDate } from '../../utils/journalDate'
import { isEntryWritten, restoreEntries } from '../../utils/journalEntries'
import { parseDateParam, toDateParam } from '../../utils/weekRange'

export function useWriteForm(groupId: string | undefined) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const journalId = searchParams.get('journalId')

  const [group] = useState(() => (groupId ? getGroup(groupId) : undefined))
  const [editingJournal] = useState(() => (journalId ? getJournal(journalId) : undefined))
  const [classDate] = useState(() =>
    editingJournal
      ? getJournalClassDate(editingJournal)
      : (parseDateParam(searchParams.get('date')) ?? new Date()),
  )
  const [initialForm] = useState(() => editingJournal ?? (groupId ? getDraft(groupId) : null))
  const [entries, setEntries] = useState(() =>
    group ? restoreEntries(group.students, initialForm?.entries) : [],
  )
  const [note, setNote] = useState(initialForm?.note ?? '')
  const [selectedStudentId, setSelectedStudentId] = useState(group?.students[0]?.id ?? '')
  const [preview, setPreview] = useState<FormattedJournal | null>(null)
  const [missingProgressNames, setMissingProgressNames] = useState<string[]>([])

  useEffect(() => {
    if (!groupId) return
    saveDraft({ groupId, entries, note })
  }, [groupId, entries, note])

  const changeEntry = (updated: StudentJournalEntryDraft) => {
    setEntries((prev) =>
      prev.map((entry) => (entry.studentId === updated.studentId ? updated : entry)),
    )
    setPreview(null)
    setMissingProgressNames([])
  }

  const changeNote = (nextNote: string) => {
    setNote(nextNote)
    setPreview(null)
  }

  const openPreview = () => {
    if (!group) return

    const studentEntries = group.students.map((student, index) => ({
      student,
      draft: entries[index],
    }))
    const missingNames = studentEntries
      .filter(({ draft }) => !isEntryWritten(draft))
      .map(({ student }) => student.name)

    setMissingProgressNames(missingNames)
    setPreview(
      missingNames.length > 0 ? null : formatJournal(group.name, studentEntries, note, classDate),
    )
  }

  const saveJournal = () => {
    if (!preview || !group) return

    const written = {
      updatedAt: new Date().toISOString(),
      groupId: group.id,
      groupName: group.name,
      title: preview.title,
      content: preview.body,
      entries,
      note,
    }

    try {
      if (editingJournal) {
        updateJournal({ ...editingJournal, ...written })
        deleteDraft(group.id)
        navigate(`/journal/${editingJournal.id}`)
        return
      }

      const id = generateId()
      const classDateParam = toDateParam(classDate)
      addJournal({ id, createdAt: classDate.toISOString(), classDate: classDateParam, ...written })
      deleteDraft(group.id)
      setJustBloomed(group.id, classDateParam)
      navigate(`/journal/${id}`)
    } catch {
      // 저장 실패를 알리는 화면이 아직 없다. 쓰던 내용과 미리보기는 그대로 남는다.
    }
  }

  return {
    group,
    editingJournal,
    classDate,
    entries,
    note,
    selectedStudentId,
    preview,
    missingProgressNames,
    selectStudent: setSelectedStudentId,
    changeEntry,
    changeNote,
    openPreview,
    closePreview: () => setPreview(null),
    saveJournal,
  }
}
