import { z } from 'zod'

import { placeSchema } from '../types/group'
import { readStoredList, writeStoredList } from './storedList'

const ACCOUNTS_KEY = 'lesson-log:student-accounts'

const studentAccountSchema = z.object({
  studentId: z.string(),
  // 캐릭터를 고르기 전에는 null이다.
  place: placeSchema.nullable(),
  ownedItemIds: z.array(z.string()),
  spentCoins: z.number(),
  // 체크한 항목과 그때의 숙제 범위
  checkedRanges: z.record(z.string(), z.string()),
})

export type StudentAccount = z.infer<typeof studentAccountSchema>

function readAccounts(): StudentAccount[] {
  return readStoredList(ACCOUNTS_KEY, studentAccountSchema) ?? []
}

export function getStudentAccount(studentId: string): StudentAccount {
  return (
    readAccounts().find((account) => account.studentId === studentId) ?? {
      studentId,
      place: null,
      ownedItemIds: [],
      spentCoins: 0,
      checkedRanges: {},
    }
  )
}

export function storeStudentAccount(account: StudentAccount): void {
  const others = readAccounts().filter(({ studentId }) => studentId !== account.studentId)
  writeStoredList(ACCOUNTS_KEY, [...others, account])
}

export function renameCheckedBook(previous: string, name: string): void {
  const rename = (range: string) => {
    const pagesAt = range.lastIndexOf(' ')
    return range.slice(0, pagesAt) === previous ? `${name}${range.slice(pagesAt)}` : range
  }
  const accounts = readAccounts().map((account) => ({
    ...account,
    checkedRanges: Object.fromEntries(
      Object.entries(account.checkedRanges).map(([id, range]) => [id, rename(range)]),
    ),
  }))
  writeStoredList(ACCOUNTS_KEY, accounts)
}

export function removeStudentAccount(studentId: string): void {
  writeStoredList(
    ACCOUNTS_KEY,
    readAccounts().filter((account) => account.studentId !== studentId),
  )
}
