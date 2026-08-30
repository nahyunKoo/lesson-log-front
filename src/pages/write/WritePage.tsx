import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import StudentJournalEntry from '../../components/write/StudentJournalEntry'
import { getGroup } from '../../storage/groupStorage'
import type { Student } from '../../types/group'
import type { StudentJournalEntryDraft } from '../../types/journal'
import { createEmptyHomeworkEntries } from '../../utils/journalOptions'

function createInitialDraft(student: Student): StudentJournalEntryDraft {
  return {
    studentId: student.id,
    homeworkStatus: 'done',
    progressUnit: '',
    homeworkByBook: createEmptyHomeworkEntries(student),
  }
}

function WritePage() {
  const { groupId } = useParams<{ groupId: string }>()
  const navigate = useNavigate()
  const [group] = useState(() => (groupId ? getGroup(groupId) : undefined))
  const [entries, setEntries] = useState<StudentJournalEntryDraft[]>(
    () => group?.students.map(createInitialDraft) ?? [],
  )

  if (!group) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4">
        <p className="text-body text-foreground-secondary">그룹을 찾을 수 없습니다.</p>
        <Link to="/" className="text-body font-semibold text-primary">
          홈으로 돌아가기
        </Link>
      </div>
    )
  }

  const handleChangeEntry = (updated: StudentJournalEntryDraft) => {
    setEntries((prev) =>
      prev.map((entry) => (entry.studentId === updated.studentId ? updated : entry)),
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center px-2 py-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground"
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

      <main className="flex flex-col gap-6 px-4 pb-10">
        <div>
          <h1 className="text-title font-semibold text-foreground">{group.name}</h1>
          <p className="mt-1 text-subhead text-foreground-secondary">{group.students.length}명</p>
        </div>

        <div className="flex flex-col gap-4">
          {group.students.map((student) => {
            const draft = entries.find((entry) => entry.studentId === student.id)
            if (!draft) return null

            return (
              <StudentJournalEntry
                key={student.id}
                student={student}
                draft={draft}
                onChange={handleChangeEntry}
              />
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default WritePage
