import type { LessonEntry } from './lesson'

export interface Journal {
  id: string
  createdAt: string
  updatedAt: string
  groupId: string
  groupName: string
  title: string
  content: string
  entries: LessonEntry[]
  note: string
  // 수업한 날(YYYY-MM-DD). 다음 날 몰아 쓸 수 있어 createdAt과 다르다.
  classDate: string
}
