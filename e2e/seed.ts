import type { Page } from '@playwright/test'

const NAMES = ['김민준', '이서연', '남궁하늘별', '박도윤', '최지우', '정하준', '한소율', '오은우']
const MONDAY_NIGHT = '2026-12-28T20:00:00+09:00'

interface SeedOptions {
  studentCount: number
  textbooks?: string[]
}

function createStudents({ studentCount, textbooks = ['쎈'] }: SeedOptions) {
  return Array.from({ length: studentCount }, (_, index) => ({
    id: `s${index}`,
    name: NAMES[index % NAMES.length] + (index >= NAMES.length ? index : ''),
    schoolLevel: 'middle',
    grade: 2,
    semester: 'second',
    textbooks,
  }))
}

async function openWithGroups(page: Page, groups: object[], path: string) {
  await page.clock.install({ time: new Date(MONDAY_NIGHT) })
  await page.addInitScript((value) => {
    if (!localStorage.getItem('lesson-log:groups')) localStorage.setItem('lesson-log:groups', value)
  }, JSON.stringify(groups))
  await page.goto(path)
}

export async function openLesson(page: Page, options: SeedOptions) {
  const students = createStudents(options)
  const groups = [{ id: 'g1', name: '중2 심화반', students, color: 'lav' }]
  await openWithGroups(page, groups, '/write/g1?date=2026-12-28')
}

export async function openHome(page: Page, { offDays = false } = {}) {
  const students = createStudents({ studentCount: 3 })
  const schedule = { days: ['mon', 'wed'], startTime: '19:30', endTime: '21:00' }
  const groups = [
    {
      id: 'g0',
      name: '중1 기본반',
      students,
      schedule: {
        days: offDays ? ['tue'] : schedule.days,
        startTime: '17:00',
        endTime: '18:30',
      },
    },
    { id: 'g1', name: '중2 심화반', students, schedule },
  ]
  await openWithGroups(page, groups, '/home')
}

export async function waitForAnimations(page: Page) {
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().map((animation) => animation.finished)),
  )
}

export async function openSampleClass(page: Page) {
  await page.clock.install({ time: new Date(MONDAY_NIGHT) })
  await page.goto('/group/class-10')
}

export async function issueCode(page: Page, groupId = 'g1') {
  await page.goto(`/group/${groupId}`)
  await page.locator('a[href^="/group/student/"]').first().click()
  await page.getByRole('button', { name: '정보', exact: true }).click()
  await page.getByRole('button', { name: '연결 코드 재발급' }).click()
  await page.getByRole('button', { name: '재발급', exact: true }).click()
  return page
    .getByRole('dialog')
    .getByText(/^\d{6}$/)
    .innerText()
}

export async function enterCode(page: Page, code: string) {
  const keypad = page.getByRole('group', { name: '숫자판' })
  for (const digit of code) await keypad.getByRole('button', { name: digit, exact: true }).click()
  await page.getByRole('button', { name: '다음' }).click()
}

export async function startStudentApp(page: Page, groupId?: string) {
  const code = await issueCode(page, groupId)
  await page.goto('/student')
  await enterCode(page, code)
  await page.getByRole('button', { name: '시작', exact: true }).click()
}
