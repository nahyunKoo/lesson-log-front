import { expect, type Page, test } from '@playwright/test'

import { openLesson, waitForAnimations } from './seed'

const press = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).click()

// 아직 덜 쓴 상태의 흐린 버튼은 눌리지만, 도구는 못 누르는 버튼으로 본다.
const pressDimmed = (page: Page, name: string) =>
  page.getByRole('button', { name }).click({ force: true })

async function addHomework(page: Page, startPage: string) {
  await press(page, '모두에게 추가')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '쎈' }).click()
  await dialog.getByLabel('쎈 시작 쪽').fill(startPage)
  await dialog.getByRole('button', { name: /명에게 추가/ }).click()
}

async function finishFirstLesson(page: Page) {
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('일차함수')
  await addHomework(page, '80')
  await press(page, '다음')
  await press(page, '수업 마치기')
  await expect(page.getByText('숙제: 쎈 p.80~83').first()).toBeVisible()
}

test('세 단계를 차례로 쓰고 마치면 업무일지가 나온다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await press(page, '이서연 결석')
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('일차함수')
  await addHomework(page, '80')
  await press(page, /김민준/)
  await page.getByRole('dialog').getByLabel('쎈 끝 쪽').fill('90')
  await press(page, '다음 학생')
  await expect(page.getByRole('dialog', { name: '남궁하늘별' })).toBeVisible()
  await page.getByRole('dialog').getByLabel('진도').fill('이차함수')
  await press(page, '확인')
  await press(page, '다음')
  await page.getByLabel('김민준').fill('오답 다시')
  await press(page, '수업 마치기')

  await expect(page.getByRole('article')).toContainText(
    [
      '[김민준]\n진도: 중2-2 일차함수\n숙제: 쎈 p.80~90\n메모: 오답 다시',
      '[이서연]\n결석',
      '[남궁하늘별]\n진도: 중2-2 이차함수\n숙제: 쎈 p.80~83',
    ].join('\n\n'),
    { useInnerText: true },
  )
})

test('쓰다가 바로 새로 열어도 쓴 내용이 남는다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('일차함수')
  await page.reload()
  await press(page, '다음')

  await expect(page.getByLabel('오늘 진도')).toHaveValue('일차함수')
})

test('다음 수업은 지난 숙제를 확인하고 이어지는 쪽부터 쓴다', async ({ page }) => {
  await openLesson(page, { studentCount: 2 })
  await finishFirstLesson(page)
  await page.goto('/write/g1?date=2026-12-30')

  await expect(page.getByText('쎈 80~83쪽')).toHaveCount(2)
  await press(page, '김민준 일부')
  await pressDimmed(page, '다음 (1/2)')
  await expect(page.getByText('이서연 숙제 확인이 남았어요')).toBeVisible()
  await press(page, '이서연 다 함')
  await press(page, '다음')

  await expect(page.getByText('지난 숙제 일부')).toBeVisible()
  await expect(page.getByText('쎈 84~87쪽')).toHaveCount(2)
})

test('한 권당 쪽수를 바꾸면 모든 학생의 끝 쪽이 함께 바뀐다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await press(page, '다음')
  await addHomework(page, '80')
  await press(page, '한 쪽 늘리기')

  await expect(page.getByText('쎈 80~84쪽')).toHaveCount(3)
})

test('덜 쓴 채로 마치려고 하면 빠진 곳으로 데려간다', async ({ page }) => {
  await openLesson(page, { studentCount: 2 })
  await press(page, '메모')
  await pressDimmed(page, '수업 마치기')

  await expect(page.getByText('오늘 진도를 써 주세요')).toBeVisible()
  await expect(page.getByLabel('오늘 진도')).toBeVisible()
})

test('마친 수업을 수정하면 같은 일지가 바뀐다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await finishFirstLesson(page)
  const journalUrl = page.url()
  await press(page, '수정')
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('이차함수')
  await press(page, '다음')
  await press(page, '저장')

  await expect(page).toHaveURL(journalUrl)
  await expect(page.getByText('진도: 중2-2 이차함수')).toBeVisible()
})

test('저장에 실패하면 알려 주고 다시 시도할 수 있다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await press(page, '다음')
  await expect(page.getByLabel('오늘 진도')).toBeVisible()
  await page.clock.runFor(2_000)
  await page.evaluate(() => {
    const save = localStorage.setItem.bind(localStorage)
    Storage.prototype.setItem = () => {
      Storage.prototype.setItem = save
      throw new Error('저장 공간 부족')
    }
  })
  await page.getByLabel('오늘 진도').fill('일차함수')
  await expect(page.getByText('저장하지 못했어요.')).toBeVisible()
  await press(page, '다시 시도')

  await expect(page.getByText('저장하지 못했어요.')).toBeHidden()
  await page.reload()
  await press(page, '다음')
  await expect(page.getByLabel('오늘 진도')).toHaveValue('일차함수')
})

test('학생 10명과 긴 교재 이름에서도 가로로 넘치지 않는다', async ({ page }) => {
  await openLesson(page, { studentCount: 10, textbooks: ['디딤돌 기본+응용', '최상위S'] })
  const expectNoOverflow = async () => {
    await waitForAnimations(page)
    const widths = await page
      .locator('main, dialog[open]')
      .evaluateAll((items) => items.map((item) => item.scrollWidth - item.clientWidth))
    expect(Math.max(...widths)).toBe(0)
  }

  await expect(page.getByRole('listitem')).toHaveCount(10)
  await expectNoOverflow()
  await press(page, '다음')
  await press(page, /남궁하늘별/)
  await press(page, '숙제 추가')
  await press(page, '디딤돌 기본+응용')
  await page.getByLabel('디딤돌 기본+응용 시작 쪽').fill('1234')
  await expectNoOverflow()
})

test('일지를 삭제하고 다시 들어가면 메모도 비어 있다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await press(page, '메모')
  await page.getByLabel('반 메모').fill('다음 주 휴강')
  await press(page, '지난 숙제')
  await finishFirstLesson(page)
  await press(page, '일지 삭제')
  await page.getByRole('dialog').getByRole('button', { name: '삭제', exact: true }).click()
  await expect(page).toHaveURL(/\/journal\?date=2026-12-28$/)
  await page.goto('/write/g1?date=2026-12-28')
  await press(page, '메모')

  await expect(page.getByLabel('반 메모')).toHaveValue('')
})

test('다음 단계는 맨 위부터 보인다', async ({ page }) => {
  await openLesson(page, { studentCount: 10 })
  await page.getByRole('listitem').last().scrollIntoViewIfNeeded()
  await press(page, '다음')

  await expect(page.getByLabel('오늘 진도')).toBeInViewport()
})

test('반 진도를 이어서 써도 따로 쓴 학생의 진도는 그대로다', async ({ page }) => {
  await openLesson(page, { studentCount: 2 })
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('일차함수')
  await press(page, /김민준/)
  await page.getByRole('dialog').getByLabel('진도').fill('이차함수')
  await press(page, '확인')
  await page.getByLabel('오늘 진도').fill('일차함수의 활용')
  await press(page, '다음')
  await press(page, '수업 마치기')

  await expect(page.getByText('진도: 중2-2 이차함수')).toBeVisible()
  await expect(page.getByText('진도: 중2-2 일차함수의 활용')).toBeVisible()
})

test('쪽수를 올렸다 내려도 따로 정한 학생의 쪽수는 그대로다', async ({ page }) => {
  await openLesson(page, { studentCount: 3 })
  await press(page, '다음')
  await page.getByLabel('오늘 진도').fill('일차함수')
  await addHomework(page, '80')
  await press(page, /남궁하늘별/)
  await page.getByRole('dialog').getByLabel('쎈 끝 쪽').fill('84')
  await press(page, '확인')
  await press(page, '한 쪽 늘리기')
  await press(page, '한 쪽 줄이기')

  await expect(page.getByRole('button', { name: /김민준/ })).toContainText('80~83쪽')
  await expect(page.getByRole('button', { name: /남궁하늘별/ })).toContainText('80~84쪽')
})

test('아래에서 올라온 창은 바깥을 누르면 닫힌다', async ({ page }) => {
  await openLesson(page, { studentCount: 1 })
  await page.getByRole('button', { name: '진도와 숙제' }).click()
  await page.getByRole('button', { name: /^김민준/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.mouse.click(100, 40)

  await expect(page.getByRole('dialog')).toBeHidden()
})
