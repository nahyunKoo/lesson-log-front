import { getCoinGifts, saveCoinGifts, type StoredGift } from '../../storage/coinGiftStorage'
import { getGroups, type GroupRecord } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getStudentAccount } from '../../storage/studentAccountStorage'
import type { CoinGift, CoinRecord } from '../../types/coin'
import { DEFAULT_COINS_PER_WEEK } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { HomeworkResult } from '../../types/lesson'
import { generateId } from '../../utils/generateId'
import { parseDateParam, toDateParam } from '../../utils/weekRange'
import { getScheduleOn } from './lessonTimes'

const REWARD_BY_RESULT: Partial<Record<HomeworkResult, { share: number; reason: string }>> = {
  done: { share: 1, reason: '숙제 다 함' },
  partial: { share: 0.5, reason: '숙제 일부' },
}

interface CoinSources {
  journals: Journal[]
  groups: GroupRecord[]
  gifts: StoredGift[]
}

export function readCoinSources(): CoinSources {
  return { journals: getJournals(), groups: getGroups(), gifts: getCoinGifts() }
}

function countLessonsPerWeek({ groupId, classDate }: Journal, sources: CoinSources): number {
  const group = sources.groups.find(({ id }) => id === groupId)
  const date = parseDateParam(classDate)
  const days = group && date ? getScheduleOn(group, date)?.days : undefined
  if (days) return Math.max(1, days.length)

  // 지운 반이면 시간표가 없어서, 수업한 요일을 센다.
  const written = sources.journals.filter((journal) => journal.groupId === groupId)
  return new Set(written.map((journal) => parseDateParam(journal.classDate)?.getDay())).size
}

// 매번 일지에서 다시 계산하므로, 수업을 두 번 마치거나 결과를 고쳐도 코인이 겹치지 않는다.
function listLessonCoins(studentId: string, sources: CoinSources): CoinRecord[] {
  return sources.journals.flatMap((journal) => {
    const result = journal.entries.find((entry) => entry.studentId === studentId)?.previousResult
    const reward = result && REWARD_BY_RESULT[result]
    if (!reward) return []
    const { coinsPerWeek = DEFAULT_COINS_PER_WEEK } = journal

    return {
      id: journal.id,
      date: journal.classDate,
      reason: reward.reason,
      groupName: journal.groupName,
      amount: Math.round((coinsPerWeek / countLessonsPerWeek(journal, sources)) * reward.share),
      isGift: false,
    }
  })
}

export function listCoins(studentId: string, sources = readCoinSources()): CoinRecord[] {
  const gifts = sources.gifts
    .filter((gift) => gift.studentId === studentId)
    .map(({ id, date, reason, amount }) => ({ id, date, reason, amount, isGift: true }))
    .reverse()
  return [...gifts, ...listLessonCoins(studentId, sources)].sort((a, b) =>
    b.date.localeCompare(a.date),
  )
}

export function countCoins(studentId: string, sources = readCoinSources()): number {
  return listCoins(studentId, sources).reduce((total, { amount }) => total + amount, 0)
}

export function giveCoins({ studentIds, amount, reason }: CoinGift): string[] {
  const date = toDateParam(new Date())
  const given = studentIds.map((studentId) => ({
    id: generateId(),
    studentId,
    date,
    amount,
    reason,
  }))
  saveCoinGifts([...getCoinGifts(), ...given])
  return given.map(({ id }) => id)
}

export function cancelCoinGifts(ids: string[]): boolean {
  const gifts = getCoinGifts()
  const left = gifts.filter(({ id }) => !ids.includes(id))
  const sources = { ...readCoinSources(), gifts: left }
  const isSpent = gifts.some(
    ({ id, studentId }) =>
      ids.includes(id) && countCoins(studentId, sources) < getStudentAccount(studentId).spentCoins,
  )
  if (isSpent) return false

  saveCoinGifts(left)
  return true
}

export function removeCoins(studentId: string): void {
  saveCoinGifts(getCoinGifts().filter((gift) => gift.studentId !== studentId))
}
