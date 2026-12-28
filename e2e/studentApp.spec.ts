import { expect, type Page, test } from '@playwright/test'

import { enterCode, issueCode, openHome, openSampleClass, startStudentApp } from './seed'

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

test('선생님이 준 코드로 들어와 캐릭터를 고르고, 이전으로도 돌아간다', async ({ page }) => {
  await openHome(page)
  const code = await issueCode(page)
  await page.goto('/student')
  await enterCode(page, code === '111111' ? '222222' : '111111')
  await expect(page.getByRole('alert')).toContainText('맞는 코드가 없어요')
  for (let i = 0; i < 6; i++) await press(page, '지우기')
  await expect(page.getByRole('button', { name: '다음' })).toBeDisabled()
  await enterCode(page, code)

  await page.getByRole('link', { name: '이전' }).click()
  await press(page, '다음')
  await press(page, '토끼')
  await press(page, '보라')
  await press(page, '안경')
  await press(page, '시작')
  await expect(page.getByRole('heading', { name: '숙제', exact: true })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: '숙제', exact: true })).toBeVisible()
})

test('코드를 넣고 앱을 닫았다 열어도 캐릭터부터 이어서 한다', async ({ page }) => {
  await openHome(page)
  const code = await issueCode(page)
  await page.goto('/student')
  await enterCode(page, code)
  await expect(page.getByRole('heading', { name: '내 캐릭터' })).toBeVisible()

  await page.goto('about:blank')
  await page.goto('/student')
  await expect(page.getByRole('heading', { name: '내 캐릭터' })).toBeVisible()
  await expect(page.getByRole('link', { name: '이전' })).toHaveCount(0)
  await press(page, '시작')
  await expect(page.getByRole('heading', { name: '숙제', exact: true })).toBeVisible()
})

test('숙제를 체크하면 다시 열어도 남아 있고, 지난 숙제를 본다', async ({ page }) => {
  await openSampleClass(page)
  await startStudentApp(page, 'class-10')
  const homework = page.getByRole('checkbox').first()
  await expect(homework).not.toBeChecked()
  await homework.click()
  await expect(homework).toBeChecked()
  await expect(homework).toContainText('선생님 확인 전')

  await page.reload()
  await expect(homework).toBeChecked()
  await page.getByRole('link', { name: /^지난 숙제/ }).click()
  await expect(page.getByRole('listitem').first()).toContainText('다 함')
})

test('입어 본 뒤 구매하면 코인이 줄고 숙제 화면에서도 입고 있다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group/g1')
  await press(page, '코인 주기')
  await press(page, '모두 선택')
  for (let i = 0; i < 12; i++) await press(page, '5개 늘리기')
  await press(page, '3명에게 70개씩 주기')
  await startStudentApp(page)

  await page.getByRole('link', { name: '상점' }).click()
  await press(page, '옷')
  await page.getByRole('button', { name: /후드티/ }).click()
  await expect(page.getByRole('button', { name: '50코인 더 필요해요' })).toBeDisabled()
  await press(page, '취소')
  await press(page, '안경')
  await page.getByRole('button', { name: /선글라스/ }).click()
  await press(page, '60코인으로 구매')
  const dialog = page.getByRole('dialog', { name: '선글라스' })
  await expect(dialog.getByText('구매하면 10코인이 남아요')).toBeVisible()
  await dialog.getByRole('button', { name: '60코인으로 구매' }).click()
  await expect(page.getByText('선글라스 구매했어요')).toBeVisible()
  await expect(page.getByRole('button', { name: /선글라스 착용 중/ })).toBeVisible()

  await page.getByRole('link', { name: '숙제' }).click()
  await page.getByRole('link', { name: /코인\s*10 지난 숙제/ }).click()
  await expect(page.getByText('+70')).toBeVisible()
  await page.getByRole('link', { name: '숙제' }).click()
  await page.getByRole('link', { name: '우리 반' }).click()
  await expect(page.getByRole('button', { name: '나', exact: true })).toBeVisible()
  await expect(page.getByText('3명')).toBeVisible()
})

test('선생님이 코드를 재설정하면 학생 앱은 연결 코드 화면으로 돌아간다', async ({ page }) => {
  await openHome(page)
  await startStudentApp(page)
  await issueCode(page)

  await page.goto('/student')
  await expect(page.getByRole('heading', { name: '연결 코드' })).toBeVisible()
})

test('화면을 켜 둔 사이 코드가 재설정되면 체크할 때 연결 코드 화면으로 간다', async ({ page }) => {
  await openSampleClass(page)
  await startStudentApp(page, 'class-10')
  await expect(page.getByRole('checkbox').first()).toBeVisible()
  await page.evaluate(() => localStorage.setItem('lesson-log:student-connections', '[]'))
  await page.getByRole('checkbox').first().click()

  await expect(page.getByRole('heading', { name: '연결 코드' })).toBeVisible()
})
