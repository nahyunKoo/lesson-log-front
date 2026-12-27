import type { LessonStudent } from '../types/lesson'
import type { Textbook } from '../types/textbook'
import { findMostCommon } from './findMostCommon'

type Unit = Textbook['units'][number]

export interface ProgressOption {
  label: string
  unit: string
}

interface ProgressSource {
  previousProgress: string
  classProgress: string
  units: Unit[]
}

export function findTextbook(textbooks: Textbook[], name: string): Textbook | undefined {
  return textbooks.find((textbook) => textbook.name === name)
}

export function findMainTextbook(
  students: LessonStudent[],
  textbooks: Textbook[],
): Textbook | undefined {
  const names = students
    .flatMap((student) => student.textbooks)
    .filter((name) => findTextbook(textbooks, name)?.units.length)
  return findTextbook(textbooks, findMostCommon(names) ?? '')
}

export function findUnitAt(textbook: Textbook | undefined, page: number | null): Unit | undefined {
  if (page === null) return undefined
  return textbook?.units.findLast(({ startPage }) => startPage <= page)
}

export function findUnitStartPage(textbook: Textbook | undefined, unitName: string): number | null {
  const units = textbook?.units ?? []
  return (units.find(({ name }) => name === unitName) ?? units[0])?.startPage ?? null
}

export function getProgressOptions({
  previousProgress,
  classProgress,
  units,
}: ProgressSource): ProgressOption[] {
  const previousIndex = units.findIndex(({ name }) => name === previousProgress)
  const nextUnit = previousIndex >= 0 ? units[previousIndex + 1] : undefined
  const suggested = previousProgress
    ? [
        { label: '이어서', unit: previousProgress },
        { label: '다음 단원', unit: nextUnit?.name ?? '' },
      ]
    : [{ label: '첫 단원', unit: units[0]?.name ?? '' }]
  const options = suggested.filter(({ unit }) => unit !== '')

  if (classProgress === '' || options.some(({ unit }) => unit === classProgress)) return options
  return [...options, { label: '고른 단원', unit: classProgress }]
}
