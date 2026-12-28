import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const press = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' }).click()

async function openScheduleMenu(page: Page) {
  await openHome(page)
  await page.getByRole('link', { name: '일지 쓰기' }).click()
  await press(page, '일정 변경')
}

test('수업을 다른 날로 옮기고 되돌린다', async ({ page }) => {
  await openScheduleMenu(page)
  await page.getByRole('link', { name: '날짜와 시간 변경' }).click()
  await expect(page.getByRole('button', { name: '12월 28일로 변경' })).toBeDisabled()
  await press(page, /^12월 30일/)
  await expect(page.getByText('이날은 중2 심화반 수업이 있어요')).toBeVisible()
  await press(page, /^12월 29일/)
  await page.getByLabel('시작').selectOption({ label: '15:00' })
  await press(page, '12월 29일로 변경')

  await expect(page).toHaveURL(/\/home$/)
  await expect(page.getByText('12/29 (화) 15:00로 바꿨어요')).toBeVisible()
  const lesson = page.getByRole('button', { name: /19:30 중2 심화반/ })
  await expect(lesson).toBeHidden()
  await press(page, '되돌리기')
  await expect(lesson).toBeVisible()
})

test('휴강하면 홈에서 빠지고, 달력에서 취소할 수 있다', async ({ page }) => {
  await openScheduleMenu(page)
  await press(page, '휴강')
  await expect(page.getByText('중2 심화반 휴강으로 바꿨어요')).toBeVisible()
  await expect(page.getByRole('button', { name: /19:30 중2 심화반/ })).toBeHidden()

  await page.getByRole('link', { name: '일지', exact: true }).click()
  await press(page, /중2 심화반.*휴강/)
  await press(page, '휴강 취소')

  await expect(page.getByText('휴강을 취소했어요')).toBeVisible()
  await expect(page.getByRole('link', { name: /19:30.*중2 심화반/ })).toBeVisible()
})

test('아직 안 쓴 보강은 삭제하고 되돌릴 수 있다', async ({ page }) => {
  await openHome(page, { offDays: true })
  await page.getByRole('link', { name: '보강 추가' }).click()
  await press(page, '다음')
  await page.getByLabel('시작').selectOption({ label: '21:00' })
  await press(page, '12월 28일에 추가')
  await page.getByRole('link', { name: '일지 쓰기' }).click()
  await press(page, '일정 변경')
  await press(page, '보강 삭제')

  const lesson = page.getByRole('button', { name: /21:00 중1 기본반 보강/ })
  await expect(page.getByText('보강을 삭제했어요')).toBeVisible()
  await expect(lesson).toBeHidden()
  await press(page, '되돌리기')
  await expect(lesson).toBeVisible()
})
