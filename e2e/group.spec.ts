import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const press = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' }).click()

async function openGroups(page: Page) {
  await openHome(page)
  await page.goto('/group')
}

test('신규 반을 만들면서 학생을 등록하고, 되돌리면 반만 없어진다', async ({ page }) => {
  await openGroups(page)
  await page.getByRole('link', { name: '신규 반' }).click()
  await page.getByLabel('반 이름').fill('중1 심화')
  await press(page, '바다')
  await press(page, '다음')
  await press(page, /이서연/)
  await page.getByRole('searchbox').fill('김민준')
  await press(page, '신규 학생')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('같은 이름의 학생이 있어요. 중2, 중1 기본반')).toBeVisible()
  await dialog.getByLabel('이름').fill('강도현')
  await dialog.getByRole('button', { name: '등록' }).click()

  await expect(page.getByRole('button', { name: /강도현/ })).toHaveAttribute('aria-pressed', 'true')
  await press(page, '반 만들기 (2명)')
  await expect(page).toHaveURL(/\/group$/)
  await expect(page.getByText('중1 심화 반을 만들었어요')).toBeVisible()
  await expect(page.getByRole('heading', { name: '반 3개' })).toBeVisible()

  await press(page, '되돌리기')
  await expect(page.getByRole('heading', { name: '반 2개' })).toBeVisible()
  await page.getByRole('link', { name: '신규 반' }).click()
  await page.getByLabel('반 이름').fill('중1 심화')
  await press(page, '다음')
  await expect(page.getByRole('button', { name: /강도현 \d{6} 반 없음/ })).toBeVisible()
})

test('덜 채운 채로 넘어가려고 하면 무엇이 빠졌는지 알려 준다', async ({ page }) => {
  await openGroups(page)
  await page.getByRole('link', { name: '신규 반' }).click()
  const next = page.getByRole('button', { name: '다음', exact: true })
  await next.click({ force: true })
  await expect(page.getByText('반 이름을 써 주세요')).toBeVisible()
  await page.getByLabel('반 이름').fill('중2 심화반')
  await next.click({ force: true })

  await expect(page.getByText('같은 이름의 반이 있어요')).toBeVisible()
})

test('반을 수정하다 나가면 물어보고, 저장하면 반 화면에 바로 보인다', async ({ page }) => {
  await openGroups(page)
  await page.getByRole('link', { name: /중2 심화반/ }).click()
  await page.getByRole('link', { name: '수정' }).click()
  await page.getByLabel('반 이름').fill('중2 최상위')
  await page.getByRole('link', { name: '중2 심화반' }).click()
  await expect(page.getByRole('dialog', { name: '저장하지 않고 나갈까요?' })).toBeVisible()
  await press(page, '계속 수정')
  await press(page, '저장')

  await expect(page.getByRole('heading', { name: '중2 최상위' })).toBeVisible()
  await expect(page.getByText('저장했어요')).toBeVisible()
})

test('반을 지우면 목록에서 사라진다', async ({ page }) => {
  await openGroups(page)
  await page.goto('/group/g1/edit')
  await press(page, '반 삭제')
  await press(page, '삭제')

  await expect(page.getByText('중2 심화반 반을 삭제했어요')).toBeVisible()
  await expect(page.getByRole('heading', { name: '반 1개' })).toBeVisible()
})

test('반에서 연 학생을 수정하고, 반으로 돌아가 삭제된 것을 본다', async ({ page }) => {
  await openGroups(page)
  await page.goto('/group/g1')
  await page.getByRole('link', { name: /김민준/ }).click()
  await press(page, '수정')
  await page.getByRole('dialog').getByLabel('이름').fill('김민재')
  await press(page, '저장')
  await expect(page.getByRole('heading', { name: '김민재' })).toBeVisible()

  await press(page, '수정')
  await press(page, '학생 삭제')
  await press(page, '삭제')
  await expect(page).toHaveURL(/\/group\/g1$/)
  await expect(page.getByText('김민재 학생을 삭제했어요')).toBeVisible()
  await expect(page.getByRole('heading', { name: '학생 2명' })).toBeVisible()
})

test('지난 일지에서 연 일지를 수정하고 나와도 반으로 돌아간다', async ({ page }) => {
  await openHome(page)
  await page.goto('/write/g1?date=2026-12-23')
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('일차함수')
  await press(page, '다음')
  await press(page, '수업 마치기')
  await expect(page.getByRole('button', { name: '본문 복사' })).toBeVisible()

  await page.goto('/group/g1')
  await press(page, '지난 일지')
  await page.getByRole('link', { name: /12\/23.*일차함수/ }).click()
  await press(page, '수정')
  await expect(page.getByRole('link', { name: '일지' })).toBeVisible()
  await press(page, '저장')
  await page.getByRole('link', { name: '중2 심화반' }).click()

  await expect(page).toHaveURL(/\/group\/g1\?tab=past$/)
})

test('반마다 일주일 코인을 바꾸고, 다시 열어도 그대로다', async ({ page }) => {
  await openGroups(page)
  await page.getByRole('link', { name: /중2 심화반/ }).click()
  await page.getByRole('link', { name: '수정' }).click()
  await expect(page.getByText('60개')).toBeVisible()
  await press(page, '10개 늘리기')
  await press(page, '저장')

  await page.getByRole('link', { name: '수정' }).click()
  await expect(page.getByText('70개')).toBeVisible()
})
