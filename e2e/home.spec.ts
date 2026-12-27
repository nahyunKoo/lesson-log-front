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
  await page.getByRole('link', { name: '일지', exact: true }).click()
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

test('수업이 없는 날을 골라 보강을 추가한다', async ({ page }) => {
  await openHome(page)
  await page.getByRole('link', { name: '보강 추가' }).click()
  await page.getByLabel('날짜').fill('2026-12-26')
  await page.getByRole('link', { name: /중2 심화반/ }).click()
  await expect(page.getByText('12월 26일 토요일')).toBeVisible()
  await page.getByRole('button', { name: '다음' }).click()
  await expect(page.getByLabel('오늘 진도')).toBeVisible()
  await page.goto('/journal?date=2026-12-26')

  await expect(page.getByRole('link', { name: /중2 심화반.*보강/ })).toBeVisible()
})
