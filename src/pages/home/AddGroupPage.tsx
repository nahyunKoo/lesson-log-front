import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import {
  floatingActionBarClassName,
  primaryActionButtonClassName,
  secondaryActionButtonClassName,
} from '../../components/common/detailActionStyles'
import { ChevronLeftIcon } from '../../components/common/icons'
import { GroupColorPicker } from '../../components/home/GroupColorPicker'
import { GroupNotFound } from '../../components/home/GroupNotFound'
import { GroupScheduleFields } from '../../components/home/GroupScheduleFields'
import { StudentCard } from '../../components/home/StudentCard'
import { addGroup, getGroup, getGroups, updateGroup } from '../../storage/groupStorage'
import type { DraftStudent, Group, GroupColor, Weekday } from '../../types/group'
import { generateId } from '../../utils/generateId'
import { getGroupColorByIndex } from '../../utils/groupColor'
import {
  buildSchedule,
  createDraftStudent,
  isCompleteStudent,
  isTimeRangeInvalid,
} from '../../utils/groupForm'
import { inputClassName } from '../../utils/inputStyles'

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

  if (isEditMode && !existingGroup) return <GroupNotFound />

  const canSave =
    groupName.trim() !== '' &&
    students.length > 0 &&
    students.every(isCompleteStudent) &&
    !isTimeRangeInvalid(scheduleStartTime, scheduleEndTime)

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
      schedule: buildSchedule(
        scheduleDays,
        { startTime: scheduleStartTime, endTime: scheduleEndTime },
        existingGroup?.schedule,
      ),
      color: groupColor,
      ...(existingGroup?.place && { place: existingGroup.place }),
    }

    if (existingGroup) {
      updateGroup(group)
      navigate(`/group/${group.id}`, { replace: true })
    } else {
      addGroup(group)
      navigate('/group', { replace: true })
    }
  }

  const parentPath = existingGroup ? `/group/${existingGroup.id}` : '/group'

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-2 border-b border-divider px-2 py-3">
        <button
          type="button"
          onClick={() => navigate(parentPath)}
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-heading"
        >
          <ChevronLeftIcon />
        </button>
        <h1 className="text-headline font-semibold text-heading">
          {isEditMode ? '그룹 수정' : '그룹 추가'}
        </h1>
      </div>

      <main className="flex flex-col gap-6 px-4 pb-32 pt-4">
        <div>
          <label
            htmlFor="group-name"
            className="mb-1.5 block text-footnote text-foreground-secondary"
          >
            그룹 이름
          </label>
          <input
            id="group-name"
            type="text"
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            placeholder="예: 고1 수요반"
            className={inputClassName}
          />
        </div>

        <GroupColorPicker value={groupColor} onChange={setGroupColor} />

        <GroupScheduleFields
          days={scheduleDays}
          startTime={scheduleStartTime}
          endTime={scheduleEndTime}
          onChangeDays={setScheduleDays}
          onChangeStartTime={setScheduleStartTime}
          onChangeEndTime={setScheduleEndTime}
        />

        <div className="flex flex-col gap-3">
          <span className="text-footnote text-foreground-secondary">
            학생 ({students.length}명)
          </span>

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
