import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const tabBar = (page: Page) => page.getByRole('navigation', { name: '주요 화면' })

async function getBox(page: Page, name: string) {
  const box = await tabBar(page).getByRole('link', { name }).boundingBox()
  if (!box) throw new Error(`${name} 탭이 없어요`)
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test('아래 바를 손가락으로 끌어 다른 화면으로 옮긴다', async ({ page }) => {
  await openHome(page)
  const [from, to] = [await getBox(page, '오늘'), await getBox(page, '반')]
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 6 })
  await page.mouse.up()

  await expect(page).toHaveURL(/\/group$/)
  await tabBar(page).getByRole('link', { name: '일지' }).click()
  await expect(page).toHaveURL(/\/journal$/)
})

test('목록을 내리면 아래 바가 작아지고, 올리면 돌아온다', async ({ page }) => {
  await page.goto('/group')
  await expect(page.getByRole('heading', { name: '반 13개' })).toBeVisible()
  const width = async () => (await tabBar(page).boundingBox())?.width ?? 0
  const fullWidth = await width()
  await page.mouse.move(150, 300)
  await page.mouse.wheel(0, 300)
  await expect.poll(width).toBeLessThan(fullWidth)
  await page.mouse.wheel(0, -100)

  await expect.poll(width).toBe(fullWidth)
})

test('목록 끝의 마지막 반은 아래 바에 가려지지 않는다', async ({ page }) => {
  await page.goto('/group')
  const last = page.getByRole('main').getByRole('listitem').last()
  await expect(last).toBeVisible()
  await page.mouse.move(150, 300)
  await page.mouse.wheel(0, 5_000)

  const barTop = async () => (await tabBar(page).boundingBox())?.y ?? 0
  await expect
    .poll(async () => {
      const box = await last.boundingBox()
      return box ? box.y + box.height <= (await barTop()) : false
    })
    .toBe(true)
})
