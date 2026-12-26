import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Bud } from '../../components/flower/Bud'
import {
  BottomBar,
  BottomBarPrimaryButton,
  BottomBarSecondaryButton,
} from '../../components/layout/BottomBar'
import { Card } from '../../components/layout/Card'
import { Screen } from '../../components/layout/Screen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Section } from '../../components/layout/Section'
import { SegmentedPills } from '../../components/layout/SegmentedPills'
import { Sheet } from '../../components/layout/Sheet'
import { Chip } from '../../components/layout/Chip'
import { StudentJournalEntry } from '../../components/write/StudentJournalEntry'
import { deleteDraft, getDraft, saveDraft } from '../../storage/draftStorage'
import { getGroup, getGroups } from '../../storage/groupStorage'
import { addJournal, getJournal, updateJournal } from '../../storage/journalStorage'
import { setJustBloomed } from '../../storage/justBloomed'
import type { Group, Student } from '../../types/group'
import type {
  FormattedJournal,
  Journal,
  JournalStudentEntry,
  StudentJournalEntryDraft,
} from '../../types/journal'
import { formatJournal } from '../../utils/formatJournal'
import { generateId } from '../../utils/generateId'
import { createEmptyHomeworkEntries } from '../../utils/journalOptions'
import { getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import { parseDateParam, toDateParam } from '../../utils/weekRange'

function createInitialDraft(student: Student): StudentJournalEntryDraft {
  return {
    studentId: student.id,
    homeworkStatus: 'done',
    progressUnit: '',
    homeworkByBook: createEmptyHomeworkEntries(student),
    hasPrintHomework: false,
  }
}

function formatHeaderDate(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

function BackIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 6l-6 6 6 6" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export function WritePage() {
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
  // date (classDate); otherwise it comes from the calendar the user picked
  // it on, or falls back to today.
  const [targetDate] = useState(() =>
    editingJournal
      ? (parseDateParam(editingJournal.classDate) ?? new Date(editingJournal.createdAt))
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
    const classDate = toDateParam(targetDate)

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
      classDate,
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
      setJustBloomed(group.id, classDate)
      navigate(`/journal/${journal.id}`)
    } catch {
      // saving failed — stay on this page with the draft and preview intact so the user can retry
    }
  }

  const selectedStudent = group?.students.find((student) => student.id === selectedStudentId)
  const selectedDraft = entries.find((entry) => entry.studentId === selectedStudentId)
  const studentIndex = group ? group.students.findIndex((s) => s.id === selectedStudentId) : -1
  const nextStudent = group && studentIndex >= 0 ? group.students[studentIndex + 1] : undefined
  const isLastStudent = Boolean(group) && !nextStudent

  const doneCount = entries.filter(
    (entry) => entry.homeworkStatus === 'absent' || entry.progressUnit.trim() !== '',
  ).length

  const color = group?.color ?? 'lav'
  const weekdayLabel = WEEKDAY_FULL_LABEL_BY_VALUE[getWeekdayOf(targetDate)]
  const timeLabel = group?.schedule
    ? `${group.schedule.startTime} – ${group.schedule.endTime}`
    : undefined
  const subtitle = group
    ? `${formatHeaderDate(targetDate)} ${weekdayLabel}${timeLabel ? ` · ${timeLabel}` : ''}`
    : undefined
  const headerTitle = group ? group.name : groupId ? '그룹을 찾을 수 없어요' : '그룹을 선택하세요'

  return (
    <>
      <Screen bottom={group ? 'bar' : 'none'}>
        <div className="rise">
          <ScreenHeader
            back={
              <button
                type="button"
                onClick={() => navigate(editingJournal ? `/journal/${editingJournal.id}` : '/journal')}
                aria-label="뒤로가기"
                className="lg-float flex h-11 w-11 items-center justify-center rounded-full text-lg-ink-sub"
              >
                <BackIcon />
              </button>
            }
            right={
              group && (
                <Chip dotColor="var(--color-lg-dot-pending)" dotShadow="var(--lg-dot-pending-ring)">
                  {doneCount} / {group.students.length} 작성
                </Chip>
              )
            }
            title={headerTitle}
            subtitle={subtitle}
            flower={group && <Bud color={color} size={48} />}
          />
        </div>

        {!group && !groupId && (
          <div className="mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
            <Section title="그룹 선택">
              <div className="flex flex-col gap-lg-section">
                {allGroups.length === 0 ? (
                  <Card size="sm">
                    <p className="text-lg-sm font-semibold text-lg-ink-faint">
                      만들어둔 그룹이 없어요
                    </p>
                  </Card>
                ) : (
                  allGroups.map((groupOption: Group) => (
                    <button
                      key={groupOption.id}
                      type="button"
                      onClick={() => handleSelectGroup(groupOption.id)}
                      className="lg-card flex items-center gap-3 rounded-lg-sm p-3.5 text-left"
                    >
                      <Bud color={groupOption.color ?? 'lav'} size={32} animate={false} />
                      <span className="text-lg-md font-bold text-lg-ink">{groupOption.name}</span>
                    </button>
                  ))
                )}
              </div>
            </Section>
          </div>
        )}

        {groupId && !group && (
          <div className="mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
            <Card size="sm">
              <p className="text-lg-sm font-semibold text-lg-ink-faint">그룹을 찾을 수 없어요</p>
            </Card>
          </div>
        )}

        {group && (
          <>
            <div className="mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
              <SegmentedPills
                options={group.students.map((student) => ({
                  value: student.id,
                  label: student.name,
                }))}
                value={selectedStudentId}
                onChange={setSelectedStudentId}
              />
            </div>

            <div className="mt-lg-section rise" style={{ animationDelay: '0.1s' }}>
              {selectedStudent && selectedDraft && (
                <Card size="md">
                  <StudentJournalEntry
                    student={selectedStudent}
                    draft={selectedDraft}
                    onChange={handleChangeEntry}
                  />
                </Card>
              )}
            </div>

            <div className="rise" style={{ animationDelay: '0.16s' }}>
              <Section title="반 전체 메모">
                <textarea
                  value={note}
                  onChange={(event) => {
                    setNote(event.target.value)
                    setPreview(null)
                  }}
                  placeholder="예: 다음 주 화요일 휴강"
                  rows={3}
                  className="lg-field h-[84px] w-full resize-none rounded-lg-cell px-4 py-3 text-base text-lg-ink placeholder:text-lg-ink-disabled"
                />
              </Section>
            </div>

            {missingProgressNames.length > 0 && (
              <div className="mt-lg-section-gap">
                <p className="text-lg-sm font-bold text-lg-danger">
                  {missingProgressNames.join(', ')} 학생의 진도를 입력해주세요.
                </p>
              </div>
            )}
          </>
        )}
      </Screen>

      {group && (
        <BottomBar>
          {!isLastStudent && (
            <BottomBarSecondaryButton onClick={handlePreview} className="flex items-center justify-center gap-1.5">
              <EyeIcon />
              미리보기
            </BottomBarSecondaryButton>
          )}
          <BottomBarPrimaryButton
            onClick={isLastStudent ? handlePreview : () => setSelectedStudentId(nextStudent!.id)}
          >
            {isLastStudent ? '미리보기' : `${nextStudent!.name} 쓰기 →`}
          </BottomBarPrimaryButton>
        </BottomBar>
      )}

      <Sheet
        open={preview !== null}
        onClose={() => setPreview(null)}
        header={
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-card-title font-extrabold text-lg-ink">미리보기</h2>
            <span className="pt-1 text-lg-sm font-bold text-lg-ink-faint">
              보내는 그대로 저장돼요
            </span>
          </div>
        }
        footer={
          <div className="flex items-center gap-1">
            <BottomBarSecondaryButton onClick={() => setPreview(null)}>
              고치기
            </BottomBarSecondaryButton>
            <BottomBarPrimaryButton onClick={handleSave}>✓ 일지 저장</BottomBarPrimaryButton>
          </div>
        }
      >
        {preview && (
          <>
            <Section title="제목">
              <Card size="md">
                <p className="text-subhead leading-[1.65] text-lg-ink">{preview.title}</p>
              </Card>
            </Section>

            <Section title="본문">
              <Card size="md">
                <pre className="whitespace-pre-wrap break-words font-sans text-subhead leading-[1.65] text-lg-ink">
                  {preview.body}
                </pre>
              </Card>
            </Section>
          </>
        )}
      </Sheet>
    </>
  )
}
