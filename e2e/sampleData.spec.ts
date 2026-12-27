import { expect, type Page, test } from '@playwright/test'

const press = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).click()

async function openFirstTime(page: Page, path: string) {
  await page.clock.install({ time: new Date('2026-12-28T19:40:00+09:00') })
  await page.goto(path)
}

test('처음 열면 오늘 수업과 밀린 일지, 쓰던 수업이 보인다', async ({ page }) => {
  await openFirstTime(page, '/home')
  const selected = page.getByRole('region', { name: '고른 수업' })

  await expect(selected).toContainText('지금 수업')
  await expect(selected).toContainText('19:00~20:30, 쓰는 중')
  await expect(page.getByRole('link', { name: /밀린 일지.*초5 사고력, 12월 26일/ })).toBeVisible()
})

test('진도를 책의 단원에서 고르고 따로 나간 학생은 그대로 둔다', async ({ page }) => {
  await openFirstTime(page, '/write/class-4?date=2026-12-30')
  await press(page, '진도와 숙제')
  await expect(page.getByRole('button', { name: '이어서 분수의 나눗셈' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await press(page, /강시우/)
  await page.getByRole('dialog').getByLabel('진도').selectOption('비와 비율')
  await press(page, '확인')
  await press(page, '다음 단원 각기둥과 각뿔')
  await press(page, '다른 단원')
  await page.getByRole('dialog').getByRole('button', { name: '소수의 나눗셈' }).click()

  await expect(page.getByRole('button', { name: '고른 단원 소수의 나눗셈' })).toBeVisible()
  await expect(page.getByRole('button', { name: /강시우/ })).toContainText('비와 비율')
})

test('모두에게 숙제를 낼 때 단원을 고르면 시작 쪽이 채워진다', async ({ page }) => {
  await openFirstTime(page, '/write/class-4?date=2026-12-30')
  await press(page, '진도와 숙제')
  await press(page, '모두에게 추가')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '다른 교재' }).click()
  await dialog.getByRole('button', { name: '쎈 중2-1' }).click()
  await dialog.getByLabel('단원').selectOption('일차부등식')

  await expect(dialog.getByLabel('쎈 중2-1 시작 쪽')).toHaveValue('36')
  await expect(dialog.getByLabel('쎈 중2-1 끝 쪽')).toHaveValue('39')
})

test('반을 학생 이름으로 찾는다', async ({ page }) => {
  await openFirstTime(page, '/group')
  await expect(page.getByRole('heading', { name: '반 13개' })).toBeVisible()
  await page.getByRole('searchbox').fill('하늘별')

  await expect(page.getByRole('link', { name: /중2 심화.*남궁하늘별 외 7명/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: '반 1개' })).toBeVisible()
})
