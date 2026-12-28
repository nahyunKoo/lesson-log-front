import { getGroups, updateGroup } from '../../storage/groupStorage'
import { registerStudents } from '../../storage/studentStorage'
import type { NewStudent, Student, StudentInfo } from '../../types/group'
import { generateId } from '../../utils/generateId'
import { listStudents } from './groupService'

const FIRST_SEMESTER_MONTHS = [3, 4, 5, 6, 7, 8]

export function createStudent(student: NewStudent): Student {
  const month = new Date().getMonth() + 1
  const created: Student = {
    id: generateId(),
    ...student,
    semester: FIRST_SEMESTER_MONTHS.includes(month) ? 'first' : 'second',
    textbooks: [],
  }
  registerStudents([created])
  return created
}

export function changeStudent(studentId: string, info: StudentInfo): boolean {
  const student = listStudents().find(({ id }) => id === studentId)
  if (!student) return false

  const changed = { ...student, ...info }
  registerStudents([changed])
  getGroups()
    .filter(({ students }) => students.some(({ id }) => id === studentId))
    .forEach((group) => {
      const students = group.students.map((item) => (item.id === studentId ? changed : item))
      updateGroup({ ...group, students })
    })
  return true
}
