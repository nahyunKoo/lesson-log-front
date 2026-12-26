const STORAGE_KEY = 'lesson-log:justBloomed'

export interface JustBloomed {
  groupId: string
  date: string
}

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
