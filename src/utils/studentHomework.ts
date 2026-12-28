import type { CheckItem, PastHomework, StudentHistory, StudentHome } from '../types/studentApp'
import { formatHomework, HOMEWORK_RESULT_LABELS } from './lessonEntry'
import {
  formatFullDateWithWeekday,
  formatShortDate,
  formatSlashDate,
  getDaysBetween,
  parseDateParam,
  toDateParam,
} from './weekRange'

export function getDueTitle(nextClassDate: string | null): string {
  const date = parseDateParam(nextClassDate)
  return date ? `${formatFullDateWithWeekday(date)}까지` : '숙제'
}

export function getDaysLeftText(nextClassDate: string | null, now: Date): string {
  const next = parseDateParam(nextClassDate)
  if (!next) return '다음 수업이 아직 없어요'
  const days = getDaysBetween(toDateParam(now), next)
  if (days < 0) return '지난 수업'
  return days === 0 ? '오늘 수업' : `다음 수업까지 ${days}일`
}

export function getCheckNote({ unit, isChecked, isRangeChanged }: CheckItem): string {
  if (isRangeChanged) return '범위가 바뀌었어요'
  return isChecked ? '선생님 확인 전' : (unit ?? '')
}

function getResultText({ homework, result }: PastHomework): string {
  if (result === 'absent') return '결석, 다음에 확인'
  return [formatHomework(homework), HOMEWORK_RESULT_LABELS[result]].filter(Boolean).join(', ')
}

export interface HistoryItem {
  id: string
  date: string
  title: string
  detail: string
  coins: number
}

function formatHistoryDate(value: string): string {
  const date = parseDateParam(value)
  return date ? formatShortDate(date) : value
}

export function toHistoryItems({ gifts, homework }: StudentHistory): HistoryItem[] {
  const hasManyGroups = new Set(homework.map(({ groupId }) => groupId)).size > 1
  const items = homework.map((past) => ({
    id: `${past.groupId}/${past.classDate}`,
    date: past.classDate,
    title: formatHistoryDate(past.classDate),
    detail: [hasManyGroups && past.groupName, getResultText(past)].filter(Boolean).join(', '),
    coins: past.coins ?? 0,
  }))
  const giftItems = gifts.map(({ id, date, reason, coins }) => ({
    id,
    date,
    title: formatHistoryDate(date),
    detail: reason,
    coins,
  }))
  return [...giftItems, ...items].sort((a, b) => b.date.localeCompare(a.date))
}

export function getLatestText({ latestResult }: StudentHome): string {
  if (!latestResult) return ''
  return `${formatSlashDate(latestResult.classDate)} ${HOMEWORK_RESULT_LABELS[latestResult.result]}`
}

export function checkItem(home: StudentHome, itemId: string, isChecked: boolean): StudentHome {
  const change = (item: CheckItem) =>
    item.id === itemId ? { ...item, isChecked, isRangeChanged: false } : item
  return {
    ...home,
    lessons: home.lessons.map((lesson) => ({ ...lesson, homework: lesson.homework.map(change) })),
  }
}
