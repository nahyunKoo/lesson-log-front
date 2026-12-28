import { useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { Link } from 'react-router-dom'

import { saveHomeworkCheck, studentSaveQueue } from '../../api/studentApp'
import {
  type MyCharacterHandle,
  MyCharacterScene,
} from '../../components/character/MyCharacterScene'
import { CoinAmount } from '../../components/coin/CoinAmount'
import { StateMessage } from '../../components/common/StateMessage'
import { LessonHomework } from '../../components/studentApp/LessonHomework'
import { checkItem, getLatestText } from '../../utils/studentHomework'
import { useNow } from '../useNow'
import { StudentSaveNotice } from './StudentSaveNotice'
import { STUDENT_HOME_KEY, useStudentHome } from './useStudentHome'

export function HomeworkPage() {
  const queryClient = useQueryClient()
  const now = useNow()
  const characterRef = useRef<MyCharacterHandle>(null)
  const { home } = useStudentHome()
  if (!home?.look) return null

  const { coins, look, lessons } = home
  const latestText = getLatestText(home)

  const handleCheck = (itemId: string, isChecked: boolean) => {
    // 이미 떠난 읽기가 늦게 도착해서 방금 한 체크를 되돌리지 않게 한다.
    void queryClient.cancelQueries({ queryKey: STUDENT_HOME_KEY })
    queryClient.setQueryData(STUDENT_HOME_KEY, checkItem(home, itemId, isChecked))
    studentSaveQueue.add(`check/${itemId}`, () => saveHomeworkCheck(itemId, isChecked))
    if (isChecked) characterRef.current?.jump()
  }

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between px-5">
        <h1 className="text-ui-title font-bold">숙제</h1>
        <Link
          to="/student/history"
          className="-mr-2 flex h-11 items-center rounded-ui px-2 active:bg-ui-press"
        >
          <CoinAmount size="large" amount={coins} />
          <span className="sr-only"> 지난 숙제 보기</span>
        </Link>
      </header>
      <div className="relative h-[min(216px,32dvh)] shrink-0">
        <MyCharacterScene ref={characterRef} look={look} place={look.place} pixelSize={3} />
      </div>
      <StudentSaveNotice />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-ui-bar">
        {lessons.length === 0 && <StateMessage message="아직 다니는 반이 없어요" />}
        {lessons.map((lesson) => (
          <LessonHomework
            key={lesson.groupId}
            lesson={lesson}
            now={now}
            hasGroupName={lessons.length > 1}
            onCheck={handleCheck}
          />
        ))}
        {latestText && (
          <Link
            to="/student/history"
            className="flex min-h-13 items-center justify-between px-5 text-ui-body font-semibold active:bg-ui-press"
          >
            지난 숙제
            <span className="text-ui-note font-normal text-ui-ink-sub">{latestText}</span>
          </Link>
        )}
      </div>
    </>
  )
}
