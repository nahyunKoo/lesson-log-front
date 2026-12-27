import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const selectedLesson = (page: Page) => page.getByRole('region', { name: '고른 수업' })

async function leaveOverdueLesson(page: Page) {
  await page.goto('/write/g1?date=2026-12-23')
  await page.getByRole('button', { name: '다음' }).click()
  await expect(page.getByLabel('오늘 진도')).toBeVisible()
  await page.goto('/home')
}

test('지금 하는 수업이 먼저 보이고, 화살표와 목록으로 바꾼다', async ({ page }) => {
  await openHome(page)
  await expect(selectedLesson(page).getByRole('heading')).toHaveText('중2 심화반')
  await page.getByRole('button', { name: '이전 수업 중1 기본반' }).click()
  await expect(selectedLesson(page).getByRole('heading')).toHaveText('중1 기본반')
  await page.getByRole('button', { name: /19:30 중2 심화반/ }).click()
  await expect(selectedLesson(page).getByRole('heading')).toHaveText('중2 심화반')

  await selectedLesson(page).getByRole('link', { name: '일지 쓰기' }).click()
  await expect(page).toHaveURL(/\/write\/g1\?date=2026-12-28$/)
  await page.getByRole('link', { name: '오늘' }).click()
  await expect(page).toHaveURL(/\/home$/)
})

test('그림을 옆으로 넘기면 아래 수업도 바뀐다', async ({ page }) => {
  await openHome(page)
  await expect(selectedLesson(page).getByRole('heading')).toHaveText('중2 심화반')
  await page.locator('.snap-x').evaluate((strip) => {
    strip.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    strip.scrollTo({ left: 0, behavior: 'instant' })
  })

  await expect(selectedLesson(page).getByRole('heading')).toHaveText('중1 기본반')
})

test('밀린 일지를 누르면 달력이 그 날짜로 열린다', async ({ page }) => {
  await openHome(page)
  await leaveOverdueLesson(page)
  await page.getByRole('link', { name: /밀린 일지.*중2 심화반/ }).click()

  await expect(page).toHaveURL(/\/journal\?date=2026-12-23$/)
  await expect(page.getByRole('heading', { name: '12월 23일 수요일' })).toBeVisible()
  await page.getByRole('link', { name: /중2 심화반.*5일 밀림/ }).click()
  await page.getByRole('link', { name: '달력' }).click()
  await expect(page).toHaveURL(/\/journal\?date=2026-12-23$/)
})

test('달력에서 달을 옮기고 오늘로 돌아온다', async ({ page }) => {
  await openHome(page)
  await page.getByRole('link', { name: '일지', exact: true }).click()
  await page.getByRole('button', { name: '이전 달' }).click()
  await expect(page.getByRole('heading', { name: '2026년 11월' })).toBeVisible()
  await page.getByRole('button', { name: '오늘' }).click()

  await expect(page.getByRole('heading', { name: '12월 28일 월요일' })).toBeVisible()
})

test('반, 날짜, 시간, 학생을 골라 보강을 추가하고 되돌린다', async ({ page }) => {
  await openHome(page)
  await page.getByRole('link', { name: '보강 추가' }).click()
  await page.getByRole('button', { name: /중2 심화반/ }).click()
  await page.getByRole('button', { name: '다음', exact: true }).click()

  const add = page.getByRole('button', { name: /에 추가$/ })
  await expect(page.getByText('이날은 중2 심화반 수업이 있어요')).toBeVisible()
  await expect(add).toBeDisabled()

  await page.getByRole('button', { name: /^12월 26일/ }).click()
  await page.getByLabel('시작').selectOption({ label: '10:00' })
  await expect(page.getByText('11:30에 끝나요')).toBeVisible()
  await page.getByRole('button', { name: '이서연' }).click()
  await add.click()

  await expect(page).toHaveURL(/\/journal\?date=2026-12-26$/)
  await expect(page.getByText('12/26 (토) 중2 심화반 보강을 추가했어요')).toBeVisible()
  const lesson = page.getByRole('link', { name: /10:00.*중2 심화반/ })
  await expect(lesson).toContainText('학생 2명')
  await page.getByRole('button', { name: '되돌리기' }).click()
  await expect(lesson).toBeHidden()
})

test('오늘 추가한 보강은 홈에서 바로 고른 수업이 되고, 다른 수업과 겹치면 알려 준다', async ({
  page,
}) => {
  await openHome(page, { offDays: true })
  await page.getByRole('link', { name: '보강 추가' }).click()
  await page.getByRole('button', { name: '다음', exact: true }).click()
  await page.getByLabel('시작').selectOption({ label: '19:00' })
  await expect(page.getByText('중2 심화반 수업과 겹쳐요')).toBeVisible()
  await page.getByLabel('시작').selectOption({ label: '21:00' })
  await page.getByRole('button', { name: '12월 28일에 추가' }).click()

  await expect(page).toHaveURL(/\/home$/)
  await expect(selectedLesson(page).getByRole('heading')).toHaveText('중1 기본반')
  await expect(page.getByRole('button', { name: /21:00 중1 기본반 보강/ })).toBeVisible()
})
