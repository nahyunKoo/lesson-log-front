import { expect, type Page, test } from '@playwright/test'

import { openHome } from './seed'

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

async function openTeachers(page: Page) {
  await openHome(page)
  await page.goto('/group?tab=teachers')
}

async function logOut(page: Page) {
  await page.getByRole('button', { name: /한지우 \(나\)/ }).click()
  await press(page, '로그아웃')
  await expect(page).toHaveURL(/\/login$/)
}

test('초대한 선생님이 코드로 시작하면 맡은 반이 없는 자기 화면이 열린다', async ({ page }) => {
  await openTeachers(page)
  await press(page, '선생님 초대')
  await page.getByLabel('이름').fill('강민지')
  await press(page, '연결 코드 만들기')
  const dialog = page.getByRole('dialog', { name: '강민지 선생님 연결 코드' })
  const code = await dialog.getByText(/^[A-Z2-9]{6}$/).innerText()
  await press(page, '닫기')
  await logOut(page)

  await press(page, '연결 코드로 시작')
  await page.getByLabel('연결 코드').fill('AAAAAA')
  await press(page, '다음')
  await expect(page.getByRole('alert')).toHaveText('맞는 코드가 없어요.')
  await page.getByLabel('연결 코드').fill(code.toLowerCase())
  await page.keyboard.press('Enter')

  await expect(page.getByText('강민지 선생님')).toBeVisible()
  await page.getByLabel('로그인할 아이디').fill('minji')
  await page.getByLabel('비밀번호').fill('1234567')
  await expect(page.getByRole('button', { name: '시작하기' })).toBeDisabled()
  await page.getByLabel('비밀번호').fill('12345678')
  await press(page, '시작하기')
  await expect(page).toHaveURL(/\/home$/)

  await page.goto('/group?tab=teachers')
  await expect(page.getByRole('heading', { name: '선생님 1명' })).toBeVisible()
  await expect(page.getByRole('button', { name: '선생님 초대' })).toBeHidden()
})

test('로그아웃하면 어느 주소로 가도 로그인 화면이 나온다', async ({ page }) => {
  await openTeachers(page)
  await logOut(page)
  await page.goto('/group/g1')
  await expect(page).toHaveURL(/\/login$/)

  await page.getByLabel('아이디').fill('someone')
  await page.getByLabel('비밀번호').fill('password')
  await press(page, '로그인')
  await expect(page.getByRole('alert')).toHaveText('아이디나 비밀번호가 달라요.')
  await page.getByLabel('아이디').fill('jiwoo')
  await press(page, '로그인')
  await expect(page).toHaveURL(/\/home$/)
})

test('담당 선생님을 바꾸면 선생님 목록에도 바뀐다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group/g1/edit')
  await page.getByLabel('담당 선생님').selectOption({ label: '문서연' })
  await press(page, '저장')
  await expect(page).toHaveURL(/\/group\/g1$/)

  await page.goto('/group?tab=teachers')
  await page.getByRole('button', { name: /문서연 중2 심화반/ }).click()
  await expect(page.getByRole('button', { name: '내보내기' })).toBeDisabled()
})

test('연결하지 않은 선생님의 초대를 취소한다', async ({ page }) => {
  await openTeachers(page)
  await page.getByRole('button', { name: /오태경 연결 전/ }).click()
  await press(page, '초대 취소')

  await expect(page.getByText('초대를 취소했어요')).toBeVisible()
  await expect(page.getByRole('heading', { name: '선생님 2명' })).toBeVisible()
})
