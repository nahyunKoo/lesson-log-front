import { getGroups, updateGroup } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { removeStudentAccount } from '../../storage/studentAccountStorage'
import { registerStudents, removeRegisteredStudent } from '../../storage/studentStorage'
import type { NewStudent, Student, StudentInfo } from '../../types/group'
import type { StudentLesson } from '../../types/lesson'
import { generateId } from '../../utils/generateId'
import { removeCoins } from './coinService'
import { listConnections, removeConnection } from './connectionService'

const FIRST_SEMESTER_MONTHS = [3, 4, 5, 6, 7, 8]

export function createStudent(student: NewStudent): Student {
  const month = new Date().getMonth() + 1
  const created: Student = {
    id: generateId(),
    ...student,
    semester: FIRST_SEMESTER_MONTHS.includes(month) ? 'first' : 'second',
    textbooks: [],
  }
  listConnections()
  registerStudents([created])
  return created
}

export function changeStudent(student: Student, info: StudentInfo & Pick<Student, 'look'>): void {
  const changed = { ...student, ...info }
  registerStudents([changed])
  getGroups()
    .filter(({ students }) => students.some(({ id }) => id === student.id))
    .forEach((group) => {
      const students = group.students.map((item) => (item.id === student.id ? changed : item))
      updateGroup({ ...group, students })
    })
}

export function removeStudent(studentId: string): boolean {
  const groups = getGroups().filter(({ students }) => students.some(({ id }) => id === studentId))
  if (groups.some(({ students }) => students.length === 1)) return false

  groups.forEach((group) =>
    updateGroup({ ...group, students: group.students.filter(({ id }) => id !== studentId) }),
  )
  removeRegisteredStudent(studentId)
  removeConnection(studentId)
  removeCoins(studentId)
  removeStudentAccount(studentId)
  return true
}

export function listStudentLessons(studentId: string): StudentLesson[] {
  return getJournals()
    .flatMap(({ groupId, groupName, classDate, entries }) => {
      const entry = entries.find((item) => item.studentId === studentId)
      if (!entry) return []
      const { previousResult: result, progress, homework, memo } = entry
      return [{ groupId, groupName, classDate, result, progress, homework, ...(memo && { memo }) }]
    })
    .sort((a, b) => b.classDate.localeCompare(a.classDate))
}
