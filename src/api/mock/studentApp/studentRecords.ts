import { getGroups } from '../../../storage/groupStorage'
import { getJournals } from '../../../storage/journalStorage'
import type { Group } from '../../../types/group'
import type { HomeworkItem, LessonEntry } from '../../../types/lesson'
import type { PastHomework } from '../../../types/studentApp'
import { listCoins } from '../coinService'

interface StudentRecord {
  journalId: string
  classDate: string
  entry: LessonEntry
}

export function getGroupsOf(studentId: string): Group[] {
  return getGroups().filter(({ students }) => students.some(({ id }) => id === studentId))
}

function listRecords(groupId: string, studentId: string): StudentRecord[] {
  return getJournals()
    .filter((journal) => journal.groupId === groupId)
    .flatMap(({ id: journalId, classDate, entries }) => {
      const entry = entries.find((item) => item.studentId === studentId)
      return entry ? [{ journalId, classDate, entry }] : []
    })
    .sort((a, b) => a.classDate.localeCompare(b.classDate))
}

function findLastHomework(records: StudentRecord[]): HomeworkItem[] {
  return records.findLast(({ entry }) => entry.previousResult !== 'absent')?.entry.homework ?? []
}

export function getCurrentHomework(groupId: string, studentId: string): HomeworkItem[] {
  return findLastHomework(listRecords(groupId, studentId))
}

export function listHistory(studentId: string): PastHomework[] {
  const amountById = new Map(listCoins(studentId).map(({ id, amount }) => [id, amount]))

  // 반을 옮겨도 받은 코인과 기록이 맞도록, 전에 다닌 반의 일지도 센다.
  const groupNames = new Map([
    ...getJournals().map((journal) => [journal.groupId, journal.groupName] as const),
    ...getGroups().map(({ id, name }) => [id, name] as const),
  ])

  return [...groupNames]
    .flatMap(([groupId, groupName]) => {
      const records = listRecords(groupId, studentId)
      return records.flatMap(({ journalId, classDate, entry: { previousResult } }, index) => {
        if (previousResult === null) return []
        const isAbsent = previousResult === 'absent'
        return {
          groupId,
          groupName,
          classDate,
          homework: isAbsent ? [] : findLastHomework(records.slice(0, index)),
          result: previousResult,
          coins: isAbsent ? null : (amountById.get(journalId) ?? 0),
        }
      })
    })
    .sort((a, b) => b.classDate.localeCompare(a.classDate))
}
