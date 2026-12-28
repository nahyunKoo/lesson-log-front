import {
  addGroup,
  deleteGroup,
  getGroup,
  getGroups,
  type GroupRecord,
  updateGroup,
} from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getStoredLessons } from '../../storage/lessonStorage'
import { getRegisteredStudents, registerStudents } from '../../storage/studentStorage'
import type { Group, GroupForm, Student } from '../../types/group'
import { generateId } from '../../utils/generateId'
import { addDays, toDateParam } from '../../utils/weekRange'

export function listStudents(): Student[] {
  const students = [...getRegisteredStudents(), ...getGroups().flatMap((group) => group.students)]
  return [...new Map(students.map((student) => [student.id, student])).values()]
}

function isNameTaken(name: string, groupId?: string): boolean {
  return getGroups().some((group) => group.name === name && group.id !== groupId)
}

function pickStudents(studentIds: string[]): Student[] {
  const studentById = new Map(listStudents().map((student) => [student.id, student]))
  return studentIds.flatMap((id) => studentById.get(id) ?? [])
}

export function createGroup({ studentIds, ...form }: GroupForm): Group | null {
  if (isNameTaken(form.name)) return null

  const group = { id: generateId(), ...form, students: pickStudents(studentIds) }
  addGroup(group)
  return group
}

function hasRecordToday(groupId: string, today: string): boolean {
  return [...getStoredLessons(), ...getJournals()].some(
    (record) => record.groupId === groupId && record.classDate === today,
  )
}

// 이미 지난 수업과 오늘 쓰던 수업은 바꾸기 전 시간표 그대로 둔다.
function keepPastSchedule(
  group: GroupRecord,
  schedule: GroupForm['schedule'],
): GroupRecord['pastSchedules'] {
  const { pastSchedules = [] } = group
  if (JSON.stringify(group.schedule) === JSON.stringify(schedule)) return pastSchedules

  const now = new Date()
  const today = toDateParam(now)
  const until = hasRecordToday(group.id, today) ? today : toDateParam(addDays(now, -1))
  const last = pastSchedules.at(-1)
  if (last && last.until >= until) return pastSchedules
  return [...pastSchedules, { until, schedule: group.schedule }]
}

export function changeGroup(group: GroupRecord, { studentIds, ...form }: GroupForm): boolean {
  if (isNameTaken(form.name, group.id)) return false

  const students = pickStudents(studentIds)
  registerStudents(group.students.filter(({ id }) => !studentIds.includes(id)))
  updateGroup({
    ...group,
    ...form,
    students,
    pastSchedules: keepPastSchedule(group, form.schedule),
  })
  return true
}

export function removeGroup(groupId: string): boolean {
  const group = getGroup(groupId)
  if (!group) return false

  registerStudents(group.students)
  deleteGroup(groupId)
  return true
}
