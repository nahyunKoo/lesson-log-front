import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { fetchStudentClasses } from '../../api/studentApp'
import { StateMessage } from '../../components/common/StateMessage'
import { ClassScene } from '../../components/studentApp/ClassScene'
import { PickerTabs } from '../../components/studentApp/PickerTabs'
import { StudentFallback } from './StudentFallback'
import { STUDENT_APP_KEY } from './useStudentHome'

export function ClassPage() {
  const query = useQuery({
    queryKey: [...STUDENT_APP_KEY, 'class'],
    queryFn: fetchStudentClasses,
  })
  const [pickedId, setPickedId] = useState('')
  const classes = query.data

  if (!classes) return <StudentFallback errorMessage="반을 불러오지 못했어요." query={query} />

  const current = classes.find(({ groupId }) => groupId === pickedId) ?? classes[0]
  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-5">
        <h1 className="truncate text-ui-title font-bold">{current?.name ?? '우리 반'}</h1>
        {current && (
          <p className="shrink-0 text-ui-note text-ui-ink-sub">{current.students.length}명</p>
        )}
      </header>
      {classes.length > 1 && current && (
        <PickerTabs
          label="반"
          options={classes.map(({ groupId, name }) => ({ value: groupId, label: name }))}
          value={current.groupId}
          onChange={setPickedId}
        />
      )}
      {current ? (
        <ClassScene key={current.groupId} studentClass={current} />
      ) : (
        <StateMessage message="아직 다니는 반이 없어요" />
      )}
    </>
  )
}
