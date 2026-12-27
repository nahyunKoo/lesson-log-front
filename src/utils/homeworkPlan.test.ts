import { describe, expect, it } from 'vitest'

import { createLesson, createLessonStudent } from '../testFixtures'
import {
  addToEveryone,
  changePageCount,
  changeStartPage,
  createBookItem,
  getPageCount,
  suggestHomework,
} from './homeworkPlan'
import { createEntry } from './lessonEntry'

describe('suggestHomework', () => {
  it('지난 숙제 다음 쪽부터 지난번과 같은 쪽수로 제안한다', () => {
    const lesson = suggestHomework(createLesson({ students: [createLessonStudent()] }))

    expect(lesson.students[0]?.entry.homework).toMatchObject([
      { title: '쎈', startPage: 84, endPage: 87 },
    ])
  })

  it('이미 저장한 학생의 숙제는 바꾸지 않는다', () => {
    const lesson = createLesson({ students: [createLessonStudent({ isSaved: true })] })

    expect(suggestHomework(lesson)).toEqual(lesson)
  })
})

describe('getPageCount', () => {
  it('참고할 숙제가 없으면 네 쪽이다', () => {
    expect(getPageCount([createLessonStudent({ previous: null })])).toBe(4)
  })
})

describe('changeStartPage', () => {
  it('시작 쪽을 옮기면 쪽수를 지키며 끝 쪽도 따라간다', () => {
    expect(changeStartPage(createBookItem('쎈', 80, 6), 90, 4)).toMatchObject({
      startPage: 90,
      endPage: 95,
    })
  })
})

describe('changePageCount', () => {
  it('따로 정한 쪽수는 그대로 둔다', () => {
    const homework = [createBookItem('쎈', 10, 4), createBookItem('RPM', 20, 7)]
    const changed = changePageCount(homework, { itemIds: [homework[0]?.id ?? ''], to: 5 })

    expect(changed.map(({ endPage }) => endPage)).toEqual([14, 26])
  })
})

describe('addToEveryone', () => {
  it('같은 숙제가 이미 있는 학생에게는 더하지 않는다', () => {
    const item = createBookItem('쎈', 10, 4)
    const students = [
      createLessonStudent({ id: 'a', entry: { ...createEntry('a'), homework: [item] } }),
      createLessonStudent({ id: 'b', entry: createEntry('b') }),
    ]

    expect(addToEveryone(students, item).map(({ studentId }) => studentId)).toEqual(['b'])
  })
})
