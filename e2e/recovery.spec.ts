import { expect, type Page, test } from '@playwright/test'

const BROKEN = '[{"id":"g1","name":"중2"'

async function openWithBrokenData(page: Page, name: string, path: string) {
  await page.goto('/nope')
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [`lesson-log:${name}`, BROKEN],
  )
  await page.goto(path)
}

const readSaved = (page: Page, name: string) =>
  page.evaluate((key) => localStorage.getItem(key), `lesson-log:${name}`)

test('없는 주소로 들어가면 안내하고 홈으로 보내 준다', async ({ page }) => {
  await page.goto('/nope')
  await page.getByRole('link', { name: '홈으로' }).click()

  await expect(page).toHaveURL(/\/home$/)
})

test('반 데이터가 망가져도 지우지 않고 알려 준다', async ({ page }) => {
  await openWithBrokenData(page, 'groups', '/home')

  await expect(page.getByText('저장된 내용을 읽지 못했어요')).toBeVisible()
  expect(await readSaved(page, 'groups')).toBe(BROKEN)
})

test('쓰던 수업이 망가져도 지우지 않고 알려 준다', async ({ page }) => {
  await page.goto('/home')
  await openWithBrokenData(page, 'lessons', '/write/class-10')

  await expect(page.getByText('저장된 내용을 읽지 못했어요')).toBeVisible()
  expect(await readSaved(page, 'lessons')).toBe(BROKEN)
})

test('비우고 새로 시작하면 원래 내용을 따로 남기고 홈이 열린다', async ({ page }) => {
  await openWithBrokenData(page, 'groups', '/home')
  await page.getByRole('button', { name: '비우고 새로 시작' }).click()
  await page.getByRole('dialog').getByRole('button', { name: '새로 시작' }).click()

  await expect(page.getByRole('heading', { name: '오늘 수업' })).toBeVisible()
  expect(await readSaved(page, 'groups:backup')).toBe(BROKEN)
})
