import type { Page } from '@playwright/test'

const NAMES = ['김민준', '이서연', '남궁하늘별', '박도윤', '최지우', '정하준', '한소율', '오은우']

interface SeedOptions {
  studentCount: number
  textbooks?: string[]
}

export async function openLesson(page: Page, { studentCount, textbooks = ['쎈'] }: SeedOptions) {
  const students = Array.from({ length: studentCount }, (_, index) => ({
    id: `s${index}`,
    name: NAMES[index % NAMES.length] + (index >= NAMES.length ? index : ''),
    schoolLevel: 'middle',
    grade: 2,
    semester: 'second',
    textbooks,
  }))
  const groups = [{ id: 'g1', name: '중2 심화반', students, color: 'lav' }]

  await page.clock.install({ time: new Date('2026-12-28T20:00:00+09:00') })
  await page.addInitScript((value) => {
    if (!localStorage.getItem('lesson-log:groups')) localStorage.setItem('lesson-log:groups', value)
  }, JSON.stringify(groups))
  await page.goto('/write/g1?date=2026-12-28')
}
