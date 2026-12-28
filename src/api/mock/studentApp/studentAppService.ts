import {
  getStudentAccount,
  storeStudentAccount,
  type StudentAccount,
} from '../../../storage/studentAccountStorage'
import { getTextbooks } from '../../../storage/textbookStorage'
import type { HomeworkItem } from '../../../types/lesson'
import type {
  CheckItem,
  Purchase,
  StudentClass,
  StudentHistory,
  StudentHome,
  StudentLook,
  StudentShop,
} from '../../../types/studentApp'
import { getTotalPrice } from '../../../utils/fitting'
import { findTextbook, findUnitAt } from '../../../utils/textbookUnits'
import { addDays, toDateParam } from '../../../utils/weekRange'
import { countCoins, listCoins } from '../coinService'
import { listStudents } from '../groupService'
import { listLessons } from '../lessonList'
import { changeStudent } from '../studentService'
import { shopItems } from './shopItems'
import { getCurrentHomework, getGroupsOf, listHistory } from './studentRecords'

const LOOKAHEAD_DAYS = 14
const GIFT_PRICE = 60
const LOOK_SLOTS = ['shape', 'hat', 'glasses', 'outfit', 'place'] as const

function getRange({ title, startPage, endPage }: HomeworkItem): string {
  return `${title} ${startPage ?? ''}~${endPage ?? ''}`
}

function getCoins(studentId: string): number {
  return Math.max(0, countCoins(studentId) - getStudentAccount(studentId).spentCoins)
}

function getLook(studentId: string): StudentLook | null {
  const { place } = getStudentAccount(studentId)
  const student = listStudents().find(({ id }) => id === studentId)
  return place && student?.look ? { ...student.look, place } : null
}

function toCheckItem(item: HomeworkItem, checkedRange: string | undefined): CheckItem {
  const isChecked = checkedRange === getRange(item)
  const textbook = findTextbook(getTextbooks(), item.title)
  return {
    ...item,
    unit: findUnitAt(textbook, item.startPage ?? null)?.name ?? null,
    isChecked,
    isRangeChanged: checkedRange !== undefined && !isChecked,
  }
}

export function readStudentHome(studentId: string): StudentHome {
  const today = new Date()
  const { checkedRanges } = getStudentAccount(studentId)
  const [latest] = listHistory(studentId)
  const upcoming = listLessons({
    from: toDateParam(today),
    to: toDateParam(addDays(today, LOOKAHEAD_DAYS)),
  }).filter(
    ({ isOff, journalId, students }) =>
      !isOff && journalId === null && students.some(({ id }) => id === studentId),
  )

  return {
    coins: getCoins(studentId),
    look: getLook(studentId),
    lessons: getGroupsOf(studentId).map(({ id: groupId, name }) => ({
      groupId,
      groupName: name,
      nextClassDate: upcoming.find((lesson) => lesson.groupId === groupId)?.classDate ?? null,
      homework: getCurrentHomework(groupId, studentId).map((item) =>
        toCheckItem(item, checkedRanges[item.id]),
      ),
    })),
    latestResult: latest ? { classDate: latest.classDate, result: latest.result } : null,
  }
}

export function saveHomeworkCheck(studentId: string, itemId: string, isChecked: boolean): boolean {
  const item = getGroupsOf(studentId)
    .flatMap(({ id }) => getCurrentHomework(id, studentId))
    .find(({ id }) => id === itemId)
  if (!item) return false

  const account = getStudentAccount(studentId)
  const others = Object.entries(account.checkedRanges).filter(([id]) => id !== itemId)
  const checked = isChecked ? [[itemId, getRange(item)]] : []
  storeStudentAccount({
    ...account,
    checkedRanges: Object.fromEntries([...others, ...checked]) as Record<string, string>,
  })
  return true
}

export function readStudentHistory(studentId: string): StudentHistory {
  const gifts = listCoins(studentId)
    .filter(({ isGift }) => isGift)
    .map(({ id, date, reason, amount }) => ({ id, date, reason, coins: amount }))
  return { coins: getCoins(studentId), gifts, homework: listHistory(studentId) }
}

export function readShop(studentId: string): StudentShop | null {
  const look = getLook(studentId)
  if (!look) return null

  const { ownedItemIds } = getStudentAccount(studentId)
  const items = shopItems.map((item) => ({
    ...item,
    isOwned: item.price === 0 || ownedItemIds.includes(item.id),
  }))
  return { coins: getCoins(studentId), look, items }
}

function ownsLook({ ownedItemIds }: StudentAccount, look: StudentLook): boolean {
  return LOOK_SLOTS.every((slot) => {
    const item = shopItems.find(({ id }) => id === look[slot])
    return look[slot] === undefined || item?.price === 0 || ownedItemIds.includes(look[slot])
  })
}

function storeLook(account: StudentAccount, { place, ...look }: StudentLook): boolean {
  if (!ownsLook(account, { place, ...look })) return false
  const student = listStudents().find(({ id }) => id === account.studentId)
  if (!student) return false
  storeStudentAccount({ ...account, place })
  changeStudent(student, { ...student, look })
  return true
}

export function saveLook(studentId: string, look: StudentLook): boolean {
  const account = getStudentAccount(studentId)
  if (account.place) return storeLook(account, look)

  // 처음 고른 장식 하나는 무료다.
  const gift = shopItems.find(
    ({ id, price }) => price === GIFT_PRICE && [look.hat, look.glasses].some((worn) => worn === id),
  )
  return storeLook({ ...account, ownedItemIds: gift ? [gift.id] : [] }, look)
}

export function buyItems(studentId: string, { itemIds, look }: Purchase): StudentShop | null {
  const account = getStudentAccount(studentId)
  const wanted = readShop(studentId)?.items.filter(({ id }) => itemIds.includes(id)) ?? []
  const price = getTotalPrice(wanted.filter(({ isOwned }) => !isOwned))
  if (wanted.length !== itemIds.length || price > getCoins(studentId)) return null

  const ownedItemIds = [...new Set([...account.ownedItemIds, ...itemIds])]
  const spentCoins = account.spentCoins + price
  return storeLook({ ...account, ownedItemIds, spentCoins }, look) ? readShop(studentId) : null
}

export function listClasses(studentId: string): StudentClass[] {
  return getGroupsOf(studentId).map(({ id, name, place = 'meadow', students }) => ({
    groupId: id,
    name,
    place,
    students: students.map((student) => ({
      id: student.id,
      name: student.name,
      look: student.look,
      isMe: student.id === studentId,
    })),
  }))
}
