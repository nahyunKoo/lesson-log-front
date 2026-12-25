const STORAGE_KEY = 'lesson-log:justBloomed'

export interface JustBloomed {
  groupId: string
  // YYYY-MM-DD, see weekRange.ts toDateParam — the journal's classDate.
  date: string
}

// design-spec.md 3장: 일지를 막 저장하고 수업 탭으로 돌아왔을 때, 그 카드의 꽃만
// 한 번 bloomIn + 꽃잎 톡을 재생하기 위한 1회성 플래그. sessionStorage에 넣어 두고
// 읽는 쪽(HomePage)이 즉시 지운다.
export function setJustBloomed(groupId: string, date: string): void {
  sessionStorage.setItem(STORAGE_KEY, `${groupId}:${date}`)
}

export function consumeJustBloomed(): JustBloomed | null {
  const raw = sessionStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  sessionStorage.removeItem(STORAGE_KEY)

  const [groupId, date] = raw.split(':')
  if (!groupId || !date) return null
  return { groupId, date }
}
