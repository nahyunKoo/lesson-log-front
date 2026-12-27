import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { openLesson } from './seed'

async function expectAccessible(page: Page) {
  await expect(page.getByAltText('Lesson Log')).toBeHidden()
  const { violations } = await new AxeBuilder({ page }).analyze()
  const problems = violations.map(({ help, nodes }) => `${help}: ${nodes[0].html}`)
  expect(problems).toEqual([])
}

test('반 고르기 화면은 접근성 검사를 통과한다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await page.goto('/write')
  await expect(page.getByRole('link', { name: /중2 심화반/ })).toBeVisible()

  await expectAccessible(page)
})

test('학생 명단은 접근성 검사를 통과한다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await expect(page.getByRole('link', { name: '쓰기 시작' })).toBeVisible()

  await expectAccessible(page)
})

test('학생 입력 화면은 다 펼쳐도 접근성 검사를 통과한다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.getByLabel('오늘 진도').fill('일차함수')
  await page.getByRole('button', { name: '더 넣기' }).click()

  await expectAccessible(page)
})

test('다른 학생에게 넣는 창은 접근성 검사를 통과한다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.getByLabel('오늘 진도').fill('일차함수')
  await page.getByRole('button', { name: '더 넣기' }).click()
  await page.getByRole('button', { name: '다른 학생에게도 넣기' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()

  await expectAccessible(page)
})

test('없는 화면 안내는 접근성 검사를 통과한다', async ({ page }) => {
  await page.goto('/nope')
  await expect(page.getByText('없는 화면이에요')).toBeVisible()

  await expectAccessible(page)
})
