import { expect, type Page, test } from '@playwright/test'

import { openLesson } from './seed'

async function writeStudent(page: Page, progress: string, endPage: string) {
  await page.getByLabel('오늘 진도').fill(progress)
  await page.getByLabel('쎈 끝 쪽').fill(endPage)
}

async function finishFirstLesson(page: Page) {
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.getByLabel('쎈 시작 쪽').fill('80')
  await writeStudent(page, '일차함수', '83')
  await page.getByRole('button', { name: '명단 보기' }).click()
  await page.getByRole('button', { name: '수업 마치기' }).click()
  await expect(page.getByText('숙제: 쎈 p.80~83')).toBeVisible()
}

test('학생을 차례로 쓰고 마치면 업무일지가 나온다', async ({ page }) => {
  await openLesson(page, { studentCount: 2 })
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.getByLabel('쎈 시작 쪽').fill('80')
  await writeStudent(page, '일차함수', '83')
  await page.getByRole('button', { name: '다음 학생' }).click()

  await expect(page.getByRole('heading', { name: '이서연' })).toBeVisible()
  await page.getByRole('button', { name: '결석' }).click()
  await page.getByRole('button', { name: '명단 보기' }).click()
  await expect(page.getByText('2명 중 2명 씀')).toBeVisible()
  await page.getByRole('button', { name: '수업 마치기' }).click()

  await expect(page.getByText('[이서연]')).toBeVisible()
  await expect(page.getByText('진도: 중2-2 일차함수')).toBeVisible()
})

test('쓰다가 바로 새로 열어도 쓴 내용이 남는다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.getByLabel('오늘 진도').fill('일차함수')
  await page.reload()

  await expect(page.getByLabel('오늘 진도')).toHaveValue('일차함수')
})

test('다음 수업은 지난 숙제를 확인하고 이어지는 쪽부터 쓴다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await finishFirstLesson(page)
  await page.goto('/write/g1/s0?date=2026-12-30')

  await expect(page.getByText('12월 28일 · 쎈 80~83쪽')).toBeVisible()
  await expect(page.getByLabel('쎈 시작 쪽')).toHaveValue('84')
  await page.getByRole('button', { name: '명단 보기' }).click()
  await expect(page.getByText('지난 숙제 확인')).toBeVisible()

  await page.getByRole('link', { name: '이어서 쓰기' }).click()
  await page.getByText('일부', { exact: true }).click()
  await page.getByRole('button', { name: '명단 보기' }).click()
  await expect(page.getByRole('button', { name: '수업 마치기' })).toBeVisible()
})

test('마친 수업을 고치면 같은 일지가 바뀐다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await finishFirstLesson(page)
  const journalUrl = page.url()
  await page.getByRole('button', { name: '일지 수정' }).click()
  await page.getByRole('link', { name: /김민준/ }).click()
  await page.getByLabel('오늘 진도').fill('이차함수')
  await page.getByRole('button', { name: '명단 보기' }).click()
  await page.getByRole('button', { name: '고친 내용 저장' }).click()

  await expect(page).toHaveURL(journalUrl)
  await expect(page.getByText('진도: 중2-2 이차함수')).toBeVisible()
})

test('저장에 실패하면 알려 주고 다시 시도할 수 있다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.evaluate(() => {
    const save = localStorage.setItem.bind(localStorage)
    Storage.prototype.setItem = () => {
      Storage.prototype.setItem = save
      throw new Error('저장 공간 부족')
    }
  })
  await page.getByLabel('오늘 진도').fill('일차함수')
  await expect(page.getByText('저장하지 못했어요.')).toBeVisible()
  await page.getByRole('button', { name: '다시 시도' }).click()

  await expect(page.getByText('저장하지 못했어요.')).toBeHidden()
  await page.reload()
  await expect(page.getByLabel('오늘 진도')).toHaveValue('일차함수')
})

test('다른 학생에게 넣기는 아직 안 쓴 학생에게만 보인다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await page.getByRole('link', { name: '쓰기 시작' }).click()
  await page.getByLabel('쎈 시작 쪽').fill('80')
  await writeStudent(page, '일차함수', '83')
  await page.getByRole('button', { name: '다음 학생' }).click()
  await expect(page.getByRole('heading', { name: '이서연' })).toBeVisible()
  await page.getByLabel('쎈 시작 쪽').fill('10')
  await writeStudent(page, '이차함수', '12')
  await page.getByRole('button', { name: '더 넣기' }).click()
  await page.getByRole('button', { name: '다른 학생에게도 넣기' }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('checkbox')).toHaveCount(1)
  await dialog.getByLabel('남궁하늘별').check()
  await dialog.getByRole('button', { name: '넣기' }).click()
  await page.getByRole('button', { name: '명단 보기' }).click()

  await expect(page.getByText('일차함수 · 쎈 80~83쪽')).toHaveCount(1)
  await expect(page.getByText('이차함수 · 쎈 10~12쪽')).toHaveCount(2)
})

test('학생 10명과 긴 이름에서도 가로로 넘치지 않는다', async ({ page }) => {
  await openLesson(page, { studentCount: 10, textbooks: ['디딤돌 기본+응용', '최상위S'] })
  const getOverflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

  await expect(page.getByRole('listitem')).toHaveCount(10)
  expect(await getOverflow()).toBe(0)
  await page.getByRole('link', { name: /남궁하늘별/ }).click()
  await page.getByLabel('디딤돌 기본+응용 시작 쪽').fill('1234')
  expect(await getOverflow()).toBe(0)
})

test('마친 수업을 열어 보기만 하면 고친 것으로 치지 않는다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await finishFirstLesson(page)
  await page.getByRole('button', { name: '일지 수정' }).click()
  await page.getByRole('link', { name: /김민준/ }).click()
  await page.getByRole('button', { name: '명단 보기' }).click()

  await expect(page.getByRole('link', { name: '업무일지 보기' })).toBeVisible()
})

test('일지를 지우고 다시 들어가면 메모도 비어 있다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await page.getByLabel('반 메모').fill('다음 주 휴강')
  await finishFirstLesson(page)
  await page.getByRole('button', { name: '일지 삭제' }).click()
  await page.getByRole('button', { name: '지우기' }).click()
  await expect(page).toHaveURL(/\/journal$/)
  await page.goBack()
  await page.goBack()

  await expect(page.getByRole('link', { name: '쓰기 시작' })).toBeVisible()
  await expect(page.getByLabel('반 메모')).toHaveValue('')
})
