import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  floatingActionBarClassName,
  primaryActionButtonClassName,
} from '../../components/common/detailActionStyles'
import StudentJournalEntry from '../../components/write/StudentJournalEntry'
import StudentTabs from '../../components/write/StudentTabs'
import { deleteDraft, getDraft, saveDraft } from '../../storage/draftStorage'
import { getGroup, getGroups } from '../../storage/groupStorage'
import { addJournal, getJournal, updateJournal } from '../../storage/journalStorage'
import type { Group, Student } from '../../types/group'
import type {
  FormattedJournal,
  Journal,
  JournalStudentEntry,
  StudentJournalEntryDraft,
} from '../../types/journal'
import { formatJournal } from '../../utils/formatJournal'
import { generateId } from '../../utils/generateId'
import { inputClassName } from '../../utils/inputStyles'
import { createEmptyHomeworkEntries } from '../../utils/journalOptions'
import { parseDateParam } from '../../utils/weekRange'

function createInitialDraft(student: Student): StudentJournalEntryDraft {
  return {
    studentId: student.id,
    homeworkStatus: 'done',
    progressUnit: '',
    homeworkByBook: createEmptyHomeworkEntries(student),
    hasPrintHomework: false,
  }
}

function WritePage() {
  const { groupId } = useParams<{ groupId: string }>()
  const [searchParams] = useSearchParams()
  const journalId = searchParams.get('journalId')
  // Remount the whole form whenever the selected group or the journal being
  // edited changes, so every piece of per-group state (entries, note, draft,
  // tabs) starts fresh instead of leaking from the previous selection.
  return (
    <WriteForm key={`${groupId ?? 'none'}-${journalId ?? 'new'}`} groupId={groupId} />
  )
}

interface WriteFormProps {
  groupId?: string
}

function WriteForm({ groupId }: WriteFormProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const journalId = searchParams.get('journalId')
  // Present only when editing an existing journal (via "일지 수정"), as
  // opposed to writing a brand new one.
  const [editingJournal] = useState(() => (journalId ? getJournal(journalId) : undefined))
  // The date the journal is FOR (the lesson date) — distinct from the actual
  // current date. When editing, this stays the journal's original lesson
  // date; otherwise it comes from the calendar the user picked it on, or
  // falls back to today.
  const [targetDate] = useState(() =>
    editingJournal
      ? new Date(editingJournal.createdAt)
      : (parseDateParam(searchParams.get('date')) ?? new Date()),
  )
  const [allGroups] = useState(() => getGroups())
  const [group] = useState(() => (groupId ? getGroup(groupId) : undefined))
  const [entries, setEntries] = useState<StudentJournalEntryDraft[]>(() => {
    if (!group) return []

    if (editingJournal) {
      return group.students.map((student) => {
        const existingEntry = editingJournal.entries.find(
          (entry) => entry.studentId === student.id,
        )
        if (!existingEntry) return createInitialDraft(student)
        return { ...existingEntry, hasPrintHomework: existingEntry.hasPrintHomework ?? false }
      })
    }

    const savedDraft = groupId ? getDraft(groupId) : null
    return group.students.map((student) => {
      const savedEntry = savedDraft?.entries.find((entry) => entry.studentId === student.id)
      if (!savedEntry) return createInitialDraft(student)
      return { ...savedEntry, hasPrintHomework: savedEntry.hasPrintHomework ?? false }
    })
  })
  const [note, setNote] = useState(() => {
    if (editingJournal) return editingJournal.note
    return groupId ? (getDraft(groupId)?.note ?? '') : ''
  })
  const [preview, setPreview] = useState<FormattedJournal | null>(null)
  const [selectedStudentId, setSelectedStudentId] = useState(() => group?.students[0]?.id ?? '')
  const [missingProgressNames, setMissingProgressNames] = useState<string[]>([])

  useEffect(() => {
    if (!groupId) return
    saveDraft({ groupId, entries, note })
  }, [groupId, entries, note])

  const handleSelectGroup = (nextGroupId: string) => {
    if (!nextGroupId || nextGroupId === groupId) return
    navigate(`/write/${nextGroupId}${location.search}`, { replace: true })
  }

  const handleChangeEntry = (updated: StudentJournalEntryDraft) => {
    setEntries((prev) =>
      prev.map((entry) => (entry.studentId === updated.studentId ? updated : entry)),
    )
    setPreview(null)
    setMissingProgressNames([])
  }

  const handlePreview = () => {
    if (!group) return

    const journalEntries: JournalStudentEntry[] = group.students.map((student, index) => ({
      student,
      draft: entries[index],
    }))

    const missingNames = journalEntries
      .filter(({ draft }) => draft.homeworkStatus !== 'absent' && draft.progressUnit.trim() === '')
      .map(({ student }) => student.name)

    if (missingNames.length > 0) {
      setMissingProgressNames(missingNames)
      setPreview(null)
      return
    }

    setMissingProgressNames([])
    setPreview(formatJournal(group.name, journalEntries, note, targetDate))
  }

  const handleSave = () => {
    if (!preview || !group) return

    const now = new Date().toISOString()

    if (editingJournal) {
      const updated: Journal = {
        ...editingJournal,
        groupId: group.id,
        groupName: group.name,
        title: preview.title,
        content: preview.body,
        entries,
        note,
        updatedAt: now,
      }

      try {
        updateJournal(updated)
        if (groupId) deleteDraft(groupId)
        navigate(`/journal/${updated.id}`)
      } catch {
        // saving failed — stay on this page with the draft and preview intact so the user can retry
      }
      return
    }

    const journal: Journal = {
      id: generateId(),
      createdAt: targetDate.toISOString(),
      updatedAt: now,
      groupId: group.id,
      groupName: group.name,
      title: preview.title,
      content: preview.body,
      entries,
      note,
    }

    try {
      addJournal(journal)
      if (groupId) deleteDraft(groupId)
      navigate(`/journal/${journal.id}`)
    } catch {
      // saving failed — stay on this page with the draft and preview intact so the user can retry
    }
  }

  const selectedStudent = group?.students.find((student) => student.id === selectedStudentId)
  const selectedDraft = entries.find((entry) => entry.studentId === selectedStudentId)

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center px-2 py-3">
        <button
          type="button"
          onClick={() =>
            navigate(editingJournal ? `/journal/${editingJournal.id}` : '/journal')
          }
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-heading"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <main className="flex flex-col gap-6 px-4 pb-32">
        <div>
          <p className="mb-1.5 text-footnote text-foreground-secondary">그룹</p>
          <select
            value={groupId ?? ''}
            onChange={(event) => handleSelectGroup(event.target.value)}
            disabled={Boolean(editingJournal)}
            className={inputClassName}
          >
            <option value="" disabled>
              그룹을 선택하세요
            </option>
            {allGroups.map((groupOption: Group) => (
              <option key={groupOption.id} value={groupOption.id}>
                {groupOption.name}
              </option>
            ))}
          </select>
        </div>

        {!group ? (
          groupId ? (
            <p className="text-body text-foreground-secondary">그룹을 찾을 수 없습니다.</p>
          ) : (
            <p className="text-body text-foreground-secondary">
              위에서 그룹을 선택하면 학생 정보를 불러옵니다.
            </p>
          )
        ) : (
          <>
            <p className="text-subhead text-foreground-secondary">{group.students.length}명</p>

            <StudentTabs
              students={group.students}
              selectedStudentId={selectedStudentId}
              onSelect={setSelectedStudentId}
            />

            {selectedStudent && selectedDraft && (
              <StudentJournalEntry
                student={selectedStudent}
                draft={selectedDraft}
                onChange={handleChangeEntry}
              />
            )}

            <div className="flex flex-col gap-3 rounded-card border border-divider bg-surface px-4 py-4">
              <p className="text-headline font-semibold text-heading">기타사항</p>
              <textarea
                value={note}
                onChange={(event) => {
                  setNote(event.target.value)
                  setPreview(null)
                }}
                placeholder="예: 다음 주 화요일 휴강"
                rows={3}
                className={`${inputClassName} resize-none`}
              />
            </div>

            {missingProgressNames.length > 0 && (
              <div className="flex flex-col gap-2 rounded-card border border-divider bg-surface px-4 py-4">
                <p className="text-headline font-semibold text-heading">진도 입력이 필요합니다</p>
                {missingProgressNames.map((name) => (
                  <p key={name} className="text-body text-foreground-secondary">
                    {name} 학생의 진도를 입력해주세요.
                  </p>
                ))}
              </div>
            )}

            {preview && (
              <div className="flex flex-col gap-3 rounded-card border border-divider bg-surface px-4 py-4">
                <div className="flex items-center justify-between">
                  <p className="text-headline font-semibold text-heading">미리보기</p>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="text-footnote font-medium text-foreground-secondary"
                  >
                    닫기
                  </button>
                </div>

                <div>
                  <p className="mb-1.5 text-footnote text-foreground-secondary">제목</p>
                  <p className="text-body text-heading">{preview.title}</p>
                </div>

                <div>
                  <p className="mb-1.5 text-footnote text-foreground-secondary">본문</p>
                  <pre className="whitespace-pre-wrap break-words rounded-control bg-surface-input px-4 py-3 font-sans text-body text-heading">
                    {preview.body}
                  </pre>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {group && (
        <div className={floatingActionBarClassName}>
          <button
            type="button"
            onClick={preview ? handleSave : handlePreview}
            className={`${primaryActionButtonClassName} w-full`}
          >
            {preview ? '일지 저장' : '미리보기'}
          </button>
        </div>
      )}
    </div>
  )
}

export default WritePage
