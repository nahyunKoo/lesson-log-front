import type { Textbook, TextbookForm } from '../types/textbook'
import { generateId } from './generateId'
import { formatGrade, getCommonGrade, parseGrade } from './studentGrade'

export interface UnitDraft {
  id: string
  name: string
  startPage: number | null
}

export interface TextbookDraft {
  name: string
  grade: string
  units: UnitDraft[]
}

// 줄 끝의 숫자를 시작 쪽으로 본다. 목차 사진에서 복사하면 점선과 p. 표시가 섞여 온다.
const UNIT_LINE = /^(.*?)[\s.·…]+(?:p\.?\s*)?(\d{1,4})\s*쪽?$/i

export function createUnit(name = '', startPage: number | null = null): UnitDraft {
  return { id: generateId(), name, startPage }
}

export function createTextbookDraft(textbook?: Textbook): TextbookDraft {
  if (!textbook) return { name: '', grade: getCommonGrade([]), units: [] }
  return {
    name: textbook.name,
    grade: formatGrade(textbook),
    units: textbook.units.map(({ name, startPage }) => createUnit(name, startPage)),
  }
}

export function parseUnits(text: string): UnitDraft[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => {
      const [, name, page] = UNIT_LINE.exec(line) ?? []
      return name ? createUnit(name.trim(), Number(page)) : createUnit(line)
    })
}

export function formatPasteResult(units: UnitDraft[]): string {
  const emptyCount = units.filter(({ startPage }) => startPage === null).length
  const result = `단원 ${units.length}개를 넣었어요`
  return emptyCount > 0 ? `${result}. ${emptyCount}개는 쪽이 비었어요` : result
}

export function listWrittenUnits(units: UnitDraft[]): UnitDraft[] {
  return units.filter(({ name, startPage }) => name.trim() !== '' || startPage !== null)
}

export function toTextbookForm(draft: TextbookDraft): TextbookForm {
  return {
    name: draft.name.trim(),
    ...parseGrade(draft.grade),
    units: listWrittenUnits(draft.units).flatMap(({ name, startPage }) =>
      startPage === null ? [] : [{ name: name.trim(), startPage }],
    ),
  }
}

export function findTextbookProblem(draft: TextbookDraft, others: Textbook[]): string | null {
  const name = draft.name.trim()
  if (name === '') return '교재 이름을 써 주세요'
  if (others.some((textbook) => textbook.name === name)) return '같은 이름의 교재가 있어요'

  const units = listWrittenUnits(draft.units)
  if (units.some((unit) => unit.name.trim() === '')) return '단원 이름을 써 주세요'
  const withoutPage = units.find(({ startPage }) => startPage === null)
  if (withoutPage) return `${withoutPage.name.trim()} 시작 쪽을 써 주세요`

  const pages = units.map(({ startPage }) => startPage ?? 0)
  const isOrdered = pages.every((page, index) => page > (pages[index - 1] ?? 0))
  return isOrdered ? null : '시작 쪽이 앞 단원보다 커야 해요'
}

export function isTextbookChanged(textbook: Textbook | undefined, draft: TextbookDraft): boolean {
  const toText = (value: TextbookDraft) =>
    JSON.stringify([
      value.name,
      value.grade,
      listWrittenUnits(value.units).map((unit) => [unit.name, unit.startPage]),
    ])
  return toText(createTextbookDraft(textbook)) !== toText(draft)
}
