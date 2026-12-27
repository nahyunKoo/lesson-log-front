import type { DraftStudent, GroupSchedule, Student, Weekday } from '../types/group'
import { generateId } from './generateId'

export function createDraftStudent(): DraftStudent {
  return {
    id: generateId(),
    name: '',
    schoolLevel: null,
    grade: null,
    semester: null,
    textbooks: [],
  }
}

export function isCompleteStudent(student: DraftStudent): student is Student {
  return (
    student.name.trim() !== '' &&
    student.schoolLevel !== null &&
    student.grade !== null &&
    student.semester !== null &&
    student.textbooks.length > 0
  )
}

export function isTimeRangeInvalid(startTime: string, endTime: string): boolean {
  return startTime !== '' && endTime !== '' && endTime <= startTime
}

export function buildSchedule(
  days: Weekday[],
  startTime: string,
  endTime: string,
): GroupSchedule | undefined {
  if (!startTime || !endTime || isTimeRangeInvalid(startTime, endTime)) return undefined
  return { days, startTime, endTime }
}
