import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import StudentCard, { type DraftStudent } from '../../components/home/StudentCard'
import { addGroup, getGroup, updateGroup } from '../../storage/groupStorage'
import type { Group, Student } from '../../types/group'
import { generateId } from '../../utils/generateId'
import { inputClassName } from '../../utils/inputStyles'

function createDraftStudent(): DraftStudent {
  return {
    id: generateId(),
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

function AddGroupPage() {
  const { id } = useParams<{ id: string }>()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()

  const [existingGroup] = useState(() => (id ? getGroup(id) : undefined))
  const [groupName, setGroupName] = useState(existingGroup?.name ?? '')
  const [students, setStudents] = useState<DraftStudent[]>(existingGroup?.students ?? [])
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null)

  if (isEditMode && !existingGroup) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4">
        <p className="text-body text-foreground-secondary">그룹을 찾을 수 없습니다.</p>
        <Link to="/" className="text-body font-semibold text-primary">
          홈으로 돌아가기
        </Link>
      </div>
    )
  }

  const canSave = groupName.trim() !== '' && students.length > 0 && students.every(isCompleteStudent)

  const handleAddStudent = () => {
    const draft = createDraftStudent()
    setStudents((prev) => [...prev, draft])
    setExpandedStudentId(draft.id)
  }

  const handleChangeStudent = (updated: DraftStudent) => {
    setStudents((prev) => prev.map((student) => (student.id === updated.id ? updated : student)))
  }

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((student) => student.id !== studentId))
    setExpandedStudentId((prev) => (prev === studentId ? null : prev))
  }

  const handleToggleExpand = (studentId: string) => {
    setExpandedStudentId((prev) => (prev === studentId ? null : studentId))
  }

  const handleSave = () => {
    if (!canSave) return

    const group: Group = {
      id: existingGroup?.id ?? generateId(),
      name: groupName.trim(),
      students: students.filter(isCompleteStudent),
    }

    if (existingGroup) {
      updateGroup(group)
      navigate(`/group/${group.id}`, { replace: true })
    } else {
      addGroup(group)
      navigate('/', { replace: true })
    }
  }

  const parentPath = existingGroup ? `/group/${existingGroup.id}` : '/'

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-2 border-b border-divider px-2 py-3">
        <button
          type="button"
          onClick={() => navigate(parentPath)}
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
        <h1 className="text-headline font-semibold text-foreground">
          {isEditMode ? '그룹 수정' : '그룹 추가'}
        </h1>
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
