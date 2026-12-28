import { expect, test } from '@playwright/test'

import { openHome } from './seed'

const SKIP = { name: 'Lesson Log 시작 화면 건너뛰기' }

test.describe('움직임을 켠 폰', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('시작 화면은 누르면 바로 넘어간다', async ({ page }) => {
    await openHome(page)
    await page.getByRole('button', SKIP).click()

    await expect(page.getByRole('button', SKIP)).toBeHidden({ timeout: 2_000 })
    await expect(page.getByRole('heading', { name: '오늘', exact: true })).toBeVisible()
  })

  test('시작 화면은 가만히 두어도 끝난다', async ({ page }) => {
    // 가짜 시계는 느린 기계에서 밀린 화면을 모두 다시 그리느라 끝나지 않을 수 있다.
    await page.goto('/')
    await expect(page.getByRole('button', SKIP)).toBeVisible()

    await expect(page.getByRole('button', SKIP)).toBeHidden({ timeout: 9_000 })
  })
})

test('움직임을 줄인 폰에서는 시작 화면이 나오지 않는다', async ({ page }) => {
  await openHome(page)

  await expect(page.getByRole('heading', { name: '오늘', exact: true })).toBeVisible()
  await expect(page.getByRole('button', SKIP)).toBeHidden()
})
