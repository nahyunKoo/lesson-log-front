import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import {
  enterCode,
  issueCode,
  openHome,
  openLesson,
  openSampleClass,
  waitForAnimations,
} from './seed'

async function expectAccessible(page: Page) {
  await waitForAnimations(page)
  const { violations } = await new AxeBuilder({ page }).analyze()
  const problems = violations.map(({ help, nodes }) => `${help}: ${nodes[0].html}`)
  expect(problems).toEqual([])
}

test('오늘 화면은 접근성 검사를 통과한다', async ({ page }) => {
  await openHome(page)
  await expect(page.getByRole('link', { name: '일지 쓰기' })).toBeVisible()

  await expectAccessible(page)
})

test('일지 달력은 접근성 검사를 통과한다', async ({ page }) => {
  await openHome(page)
  await page.goto('/journal')
  await expect(page.getByRole('link', { name: /중2 심화반/ })).toBeVisible()

  await expectAccessible(page)
})

test('반 목록과 보강 추가는 접근성 검사를 통과한다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group')
  await expect(page.getByRole('link', { name: /중2 심화반/ })).toBeVisible()
  await expectAccessible(page)

  await page.goto('/write?date=2026-12-29')
  await expect(page.getByRole('button', { name: /중2 심화반/ })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '다음', exact: true }).click()
  await expect(page.getByLabel('수업 길이')).toBeVisible()
  await expectAccessible(page)
})

test('반 정보와 신규 반은 접근성 검사를 통과한다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group/g1')
  await expect(page.getByRole('heading', { name: '학생 3명' })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('link', { name: /김민준/ }).click()
  await expect(page.getByText('아직 수업 기록이 없어요.')).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '코인', exact: true }).click()
  await expect(page.getByText('아직 받은 코인이 없어요.')).toBeVisible()
  await page.getByRole('button', { name: '코인 주기' }).click()
  await expectAccessible(page)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '정보' }).click()
  await page.getByRole('button', { name: '수정' }).click()
  await expectAccessible(page)

  await page.goto('/group/new')
  await page.getByLabel('반 이름').fill('중1 심화')
  await expectAccessible(page)
  await page.getByRole('button', { name: '다음', exact: true }).click()
  await page.getByRole('button', { name: '신규 학생' }).click()
  await expectAccessible(page)
})

test('학생 목록과 교재는 접근성 검사를 통과한다', async ({ page }) => {
  await page.goto('/group?tab=students')
  await expect(page.getByRole('link', { name: /남궁하늘별/ })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '교재' }).click()
  await page.getByRole('link', { name: /쎈 중2-1/ }).click()
  await expect(page.getByLabel('교재 이름', { exact: true })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '붙여넣기' }).click()
  await expectAccessible(page)
})

test('일정 변경은 접근성 검사를 통과한다', async ({ page }) => {
  await openHome(page)
  await page.goto('/write/g1?date=2026-12-28')
  await page.getByRole('button', { name: '일정 변경' }).click()
  await expectAccessible(page)
  await page.getByRole('link', { name: '날짜와 시간 변경' }).click()
  await expect(page.getByLabel('수업 길이')).toBeVisible()
  await expectAccessible(page)
})

test('쓰기 세 단계와 일지는 접근성 검사를 통과한다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await expect(page.getByRole('button', { name: '김민준 결석' })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '다음' }).click()
  await page.getByLabel('오늘 진도').fill('일차함수')
  await expectAccessible(page)
  await page.getByRole('button', { name: '다음' }).click()
  await expect(page.getByLabel('반 메모')).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '수업 마치기' }).click()
  await expect(page.getByRole('button', { name: '본문 복사' })).toBeVisible()

  await expectAccessible(page)
})

test('숙제를 쓰는 창은 접근성 검사를 통과한다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await page.getByRole('button', { name: '다음' }).click()
  await page.getByRole('button', { name: /김민준/ }).click()
  await page.getByRole('button', { name: '숙제 추가' }).click()
  await page.getByRole('button', { name: '쎈' }).click()
  await expectAccessible(page)
  await page.getByRole('button', { name: '확인', exact: true }).click()
  await page.getByRole('button', { name: '모두에게 추가' }).click()
  await page.getByRole('button', { name: '프린트' }).click()

  await expectAccessible(page)
})

test('없는 화면 안내는 접근성 검사를 통과한다', async ({ page }) => {
  await page.goto('/nope')
  await expect(page.getByText('없는 화면이에요')).toBeVisible()

  await expectAccessible(page)
})

test('선생님 목록과 로그인은 접근성 검사를 통과한다', async ({ page }) => {
  await openHome(page)
  await page.goto('/group?tab=teachers')
  await expect(page.getByRole('heading', { name: '선생님 3명' })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: /오태경/ }).click()
  await expect(page.getByRole('button', { name: '코드 복사' })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '닫기', exact: true }).click()

  await page.getByRole('button', { name: /한지우/ }).click()
  await page.getByRole('button', { name: '로그아웃' }).click()
  await expect(page.getByLabel('비밀번호')).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '연결 코드로 시작' }).click()
  await expectAccessible(page)
})

test('학생 앱의 모든 화면은 접근성 검사를 통과한다', async ({ page }) => {
  await openSampleClass(page)
  const code = await issueCode(page, 'class-10')
  await page.goto('/student')
  await expect(page.getByRole('heading', { name: '연결 코드' })).toBeVisible()
  await expectAccessible(page)
  await enterCode(page, code)
  await expect(page.getByRole('heading', { name: '내 캐릭터' })).toBeVisible()
  await expectAccessible(page)
  await page.getByRole('button', { name: '시작', exact: true }).click()
  await page.getByRole('checkbox').first().click()
  await expectAccessible(page)

  await page.goto('/student/history')
  await expect(page.getByRole('listitem').first()).toBeVisible()
  await expectAccessible(page)
  await page.goto('/student/class')
  await expect(page.getByRole('button', { name: '나', exact: true })).toBeVisible()
  await expectAccessible(page)
  await page.goto('/student/shop')
  await page.getByRole('button', { name: '안경', exact: true }).click()
  await page.getByRole('button', { name: /선글라스/ }).click()
  await expectAccessible(page)
})
