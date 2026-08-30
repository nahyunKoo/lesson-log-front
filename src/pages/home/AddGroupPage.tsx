import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentCard, { type DraftStudent } from '../../components/home/StudentCard'
import { addGroup } from '../../storage/groupStorage'
import type { Group, Student } from '../../types/group'

function createDraftStudent(): DraftStudent {
  return {
    id: crypto.randomUUID(),
    name: '',
    schoolLevel: null,
    grade: null,
    semester: null,
    textbooks: [],
  }
}

function isCompleteStudent(student: DraftStudent): student is Student {
  return (
    student.name.trim() !== '' &&
    student.schoolLevel !== null &&
    student.grade !== null &&
    student.semester !== null &&
    student.textbooks.length > 0
  )
}

const inputClassName =
  'w-full rounded-control bg-surface-input px-4 py-2.5 text-body text-foreground placeholder:text-foreground-secondary focus:border focus:border-primary focus:outline-none'

function AddGroupPage() {
  const navigate = useNavigate()
  const [groupName, setGroupName] = useState('')
  const [students, setStudents] = useState<DraftStudent[]>([])
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null)

  const canSave = groupName.trim() !== '' && students.length > 0 && students.every(isCompleteStudent)

  const handleAddStudent = () => {
    const draft = createDraftStudent()
    setStudents((prev) => [...prev, draft])
    setExpandedStudentId(draft.id)
  }

  const handleChangeStudent = (updated: DraftStudent) => {
    setStudents((prev) => prev.map((student) => (student.id === updated.id ? updated : student)))
  }

  const handleDeleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((student) => student.id !== id))
    setExpandedStudentId((prev) => (prev === id ? null : prev))
  }

  const handleToggleExpand = (id: string) => {
    setExpandedStudentId((prev) => (prev === id ? null : id))
  }

  const handleSave = () => {
    if (!canSave) return

    const group: Group = {
      id: crypto.randomUUID(),
      name: groupName.trim(),
      students: students.filter(isCompleteStudent),
    }

    addGroup(group)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-2 border-b border-divider px-2 py-3">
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
        <h1 className="text-headline font-semibold text-foreground">그룹 추가</h1>
      </div>

      <main className="flex flex-col gap-6 px-4 pb-28 pt-4">
        <div>
          <label className="mb-1.5 block text-footnote text-foreground-secondary">그룹 이름</label>
          <input
            type="text"
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            placeholder="예: 고1 수요반"
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-footnote text-foreground-secondary">학생 ({students.length}명)</span>

          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              isExpanded={expandedStudentId === student.id}
              onToggleExpand={() => handleToggleExpand(student.id)}
              onChange={handleChangeStudent}
              onDelete={() => handleDeleteStudent(student.id)}
            />
          ))}

          <button
            type="button"
            onClick={handleAddStudent}
            className="flex h-12 w-full items-center justify-center rounded-control border border-divider bg-surface text-body font-semibold text-primary"
          >
            + 학생 추가
          </button>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-divider bg-background px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3">
        <button
          type="button"
          disabled={!canSave}
          onClick={handleSave}
          className="h-12 w-full rounded-control bg-primary text-body font-semibold text-white active:bg-primary-pressed disabled:opacity-40"
        >
          저장
        </button>
      </div>
    </div>
  )
}

export default AddGroupPage
