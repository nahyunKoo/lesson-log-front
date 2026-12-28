import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

async function openClass(page: Page) {
  await openHome(page)
  await page.goto('/group/g1')
}

test('반 학생을 골라 코인을 주고 되돌린다', async ({ page }) => {
  await openClass(page)
  await press(page, '코인 주기')
  await expect(page.getByRole('button', { name: '학생을 골라 주세요' })).toBeDisabled()
  await press(page, '모두 선택')
  await press(page, '5개 늘리기')
  await press(page, '3명에게 15개씩 주기')
  await expect(page.getByText('3명에게 코인 15개씩 줬어요')).toBeVisible()
  await expect(page.getByRole('link', { name: /김민준.*코인.*15/ })).toBeVisible()

  await press(page, '되돌리기')
  await expect(page.getByRole('link', { name: /김민준.*코인.*0$/ })).toBeVisible()
})

test('학생에게 준 코인을 내역에서 취소하고, 온 반으로 돌아간다', async ({ page }) => {
  await openClass(page)
  await page.getByRole('link', { name: /김민준/ }).click()
  await press(page, '코인')
  await press(page, '코인 주기')
  await page.getByLabel('이유').fill('발표를 잘했어요')
  await press(page, '10개 주기')
  await press(page, '발표를 잘했어요 10개 취소')
  await press(page, '코인 취소')
  await expect(page.getByText('아직 받은 코인이 없어요.')).toBeVisible()

  await page.getByRole('link', { name: '중2 심화반' }).click()
  await expect(page).toHaveURL(/\/group\/g1$/)
})

test('재발급한 연결 코드를 복사하고, 반 화면에서도 같은 코드를 본다', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openClass(page)
  await page.getByRole('link', { name: /김민준/ }).click()
  await press(page, '정보')
  await press(page, '연결 코드 재발급')
  await press(page, '재발급')
  await press(page, '코드 복사')
  await expect(page.getByRole('button', { name: '복사했어요' })).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  const [code = ''] = /\d{6}/.exec(copied) ?? []
  await press(page, '닫기')

  await page.getByRole('link', { name: '중2 심화반' }).click()
  await page.getByRole('button', { name: /앱에 연결 안 한 학생 1명/ }).click()
  await expect(page.getByRole('dialog').getByText(code)).toBeVisible()
})
