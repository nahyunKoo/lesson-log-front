import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  floatingActionBarClassName,
  primaryActionButtonClassName,
  secondaryActionButtonClassName,
} from '../../components/common/detailActionStyles'
import { GROUP_COLOR_PALETTE } from '../../components/flower/palette'
import { MultiChipGroup } from '../../components/home/MultiChipGroup'
import { StudentCard, type DraftStudent } from '../../components/home/StudentCard'
import { addGroup, getGroup, getGroups, updateGroup } from '../../storage/groupStorage'
import type { Group, GroupColor, GroupSchedule, Student, Weekday } from '../../types/group'
import { generateId } from '../../utils/generateId'
import { inputClassName } from '../../utils/inputStyles'
import { WEEKDAY_OPTIONS } from '../../utils/scheduleOptions'
import { GROUP_COLOR_ORDER, getGroupColorByIndex } from '../../utils/groupColor'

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

// A schedule is only saved once both times are filled in and valid — days
// selected with no (or incomplete/invalid) times just means "no schedule yet".
function buildSchedule(
  days: Weekday[],
  startTime: string,
  endTime: string,
): GroupSchedule | undefined {
  if (!startTime || !endTime) return undefined
  if (endTime <= startTime) return undefined

  return { days, startTime, endTime }
}

export function AddGroupPage() {
  const { id } = useParams<{ id: string }>()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()

  const [existingGroup] = useState(() => (id ? getGroup(id) : undefined))
  const [groupName, setGroupName] = useState(existingGroup?.name ?? '')
  const [students, setStudents] = useState<DraftStudent[]>(existingGroup?.students ?? [])
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null)
  const [scheduleDays, setScheduleDays] = useState<Weekday[]>(existingGroup?.schedule?.days ?? [])
  const [scheduleStartTime, setScheduleStartTime] = useState(
    existingGroup?.schedule?.startTime ?? '',
  )
  const [scheduleEndTime, setScheduleEndTime] = useState(existingGroup?.schedule?.endTime ?? '')
  const [groupColor, setGroupColor] = useState<GroupColor>(
    () => existingGroup?.color ?? getGroupColorByIndex(getGroups().length),
  )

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

  const hasScheduleTimeRangeError =
    scheduleStartTime !== '' && scheduleEndTime !== '' && scheduleEndTime <= scheduleStartTime

  const canSave =
    groupName.trim() !== '' &&
    students.length > 0 &&
    students.every(isCompleteStudent) &&
    !hasScheduleTimeRangeError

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
      schedule: buildSchedule(scheduleDays, scheduleStartTime, scheduleEndTime),
      color: groupColor,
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
        <h1 className="text-headline font-semibold text-heading">
          {isEditMode ? '그룹 수정' : '그룹 추가'}
        </h1>
      </div>

      <main className="flex flex-col gap-6 px-4 pb-32 pt-4">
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

        <div>
          <p className="mb-1.5 text-footnote text-foreground-secondary">반 색</p>
          <div className="flex items-center gap-3">
            {GROUP_COLOR_ORDER.map((color) => {
              const palette = GROUP_COLOR_PALETTE[color]
              const selected = groupColor === color

              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setGroupColor(color)}
                  aria-label={palette.name}
                  aria-pressed={selected}
                  className="h-9 w-9 shrink-0 rounded-full"
                  style={{
                    backgroundColor: palette.base,
                    boxShadow: selected ? `0 0 0 2px #fff, 0 0 0 4px ${palette.line}` : undefined,
                  }}
                />
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-1.5 text-footnote text-foreground-secondary">수업 요일</p>
            <MultiChipGroup options={WEEKDAY_OPTIONS} value={scheduleDays} onChange={setScheduleDays} />
          </div>

          <div>
            <p className="mb-1.5 text-footnote text-foreground-secondary">수업 시간</p>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={scheduleStartTime}
                onChange={(event) => setScheduleStartTime(event.target.value)}
                className={`${inputClassName} flex-1`}
              />
              <span className="text-body text-foreground-secondary">~</span>
              <input
                type="time"
                value={scheduleEndTime}
                onChange={(event) => setScheduleEndTime(event.target.value)}
                className={`${inputClassName} flex-1`}
              />
            </div>
            {hasScheduleTimeRangeError && (
              <p className="mt-1.5 text-footnote text-foreground-secondary">
                종료 시간은 시작 시간보다 늦어야 합니다.
              </p>
            )}
          </div>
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
            className={`${secondaryActionButtonClassName} w-full`}
          >
            + 학생 추가
          </button>
        </div>
      </main>

      <div className={floatingActionBarClassName}>
        <button
          type="button"
          disabled={!canSave}
          onClick={handleSave}
          className={`${primaryActionButtonClassName} w-full disabled:opacity-40`}
        >
          저장
        </button>
      </div>
    </div>
  )
}
