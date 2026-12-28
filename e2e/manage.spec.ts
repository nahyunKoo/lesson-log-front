import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const press = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' }).click()

test('학생을 등록하면 반이 없어도 목록에서 찾을 수 있다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group')
  await press(page, '학생')
  await expect(page.getByRole('heading', { name: '학생 3명' })).toBeVisible()
  await press(page, '신규 학생')
  await page.getByRole('dialog').getByLabel('이름').fill('강도현')
  await press(page, '등록')

  await page.getByRole('link', { name: /강도현.*반 없음/ }).click()
  await expect(page.getByText('아직 수업 기록이 없어요.')).toBeVisible()
  await page.getByRole('link', { name: '학생' }).click()
  await expect(page).toHaveURL(/\/group\?tab=students$/)
})

test('목차를 붙여 넣어 교재를 추가하면 쓰기 화면에서 고를 수 있다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group?tab=textbooks')
  await page.getByRole('link', { name: '신규 교재' }).click()
  await page.getByLabel('교재 이름', { exact: true }).fill('블랙라벨 중2')
  await press(page, '붙여넣기')
  await page.getByRole('textbox', { name: '목차' }).fill('도형의 성질 ··· 8쪽\n닮음 40')
  await press(page, '넣기')
  await expect(page.getByText('단원 2개를 넣었어요')).toBeVisible()
  await expect(page.getByLabel('2번째 시작 쪽')).toHaveValue('40')
  await press(page, '저장')
  await expect(page.getByRole('link', { name: /블랙라벨 중2.*단원 2개/ })).toBeVisible()

  await page.goto('/write/g1?date=2026-12-28')
  await press(page, '다음')
  await press(page, '모두에게 추가')
  await press(page, '다른 교재')
  await press(page, '블랙라벨 중2')
  await expect(page.getByLabel('블랙라벨 중2 시작 쪽')).toHaveValue('8')
})

test('교재를 고치다 나가면 물어보고, 시작 쪽이 뒤바뀌면 저장하지 않는다', async ({ page }) => {
  await page.goto('/group?tab=textbooks')
  await page.getByRole('link', { name: /쎈 중2-1/ }).click()
  await page.getByLabel('2번째 시작 쪽').fill('2')
  await page.getByRole('button', { name: '저장' }).click({ force: true })
  await expect(page.getByText('시작 쪽이 앞 단원보다 커야 해요')).toBeVisible()
  await page.getByRole('link', { name: '교재' }).click()
  await press(page, '나가기')

  await expect(page.getByRole('heading', { name: '교재 6권' })).toBeVisible()
})

test('교재를 삭제하면 목록에서 사라진다', async ({ page }) => {
  await page.goto('/group?tab=textbooks')
  await page.getByRole('link', { name: /RPM/ }).click()
  await press(page, '교재 삭제')
  await press(page, '삭제')

  await expect(page.getByText('교재를 삭제했어요')).toBeVisible()
  await expect(page.getByRole('heading', { name: '교재 5권' })).toBeVisible()
})
