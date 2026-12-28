import { z } from 'zod'

// state에는 돌아간 화면이 다시 쓸 정보를 담는다. 일지를 수정하고 돌아가도 그 전 화면을 안다.
const backSchema = z.object({
  path: z.string(),
  label: z.string(),
  state: z.unknown().optional(),
})

export type BackTarget = z.infer<typeof backSchema>

export const HOME: BackTarget = { path: '/home', label: '오늘' }
export const STUDENT_HOME: BackTarget = { path: '/student', label: '숙제' }
export const GROUP_LIST: BackTarget = { path: '/group', label: '반' }
export const STUDENT_LIST: BackTarget = { path: '/group?tab=students', label: '학생' }
export const TEXTBOOK_LIST: BackTarget = { path: '/group?tab=textbooks', label: '교재' }

export function getCalendar(classDate?: string): BackTarget {
  return { path: classDate ? `/journal?date=${classDate}` : '/journal', label: '달력' }
}

export function readBack(state: unknown, fallback = HOME): BackTarget {
  return z.object({ back: backSchema }).safeParse(state).data?.back ?? fallback
}
