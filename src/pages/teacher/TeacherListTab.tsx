import { useState } from 'react'

import { Button } from '../../components/common/Button'
import { PlusIcon } from '../../components/common/icons'
import { ListFallback } from '../../components/common/ListFallback'
import { TeacherRow } from '../../components/teacher/TeacherRow'
import type { Teacher } from '../../types/teacher'
import { formatTeacherGroups } from '../../utils/teacherGroups'
import { useGroupList } from '../useGroupList'
import { useMe } from '../useMe'
import { useTeacherList } from '../useTeacherList'
import { InviteTeacher } from './InviteTeacher'
import { MyAccount } from './MyAccount'
import { TeacherAccount } from './TeacherAccount'
import { TeacherCode } from './TeacherCode'

type Opened = { kind: 'invite' } | { kind: 'account' | 'code'; teacher: Teacher }

export function TeacherListTab() {
  const { me } = useMe()
  const groupList = useGroupList()
  const teacherList = useTeacherList()
  const [opened, setOpened] = useState<Opened | null>(null)
  const { groups } = groupList
  const { teachers } = teacherList
  const close = () => setOpened(null)

  if (!me || !groups || !teachers) {
    return (
      <ListFallback
        errorMessage="선생님 목록을 불러오지 못했어요."
        isError={groupList.isError || teacherList.isError}
        onRetry={() => {
          groupList.reload()
          teacherList.reload()
        }}
      />
    )
  }

  const renderOpened = () => {
    if (!opened) return null
    if (opened.kind === 'invite') {
      return (
        <InviteTeacher
          onInvited={(teacher) => setOpened({ kind: 'code', teacher })}
          onClose={close}
        />
      )
    }
    const { kind, teacher } = opened
    if (kind === 'code') return <TeacherCode teacher={teacher} onClose={close} />
    if (teacher.id === me.id) return <MyAccount me={me} groups={groups} onClose={close} />
    return (
      <TeacherAccount
        teacher={teacher}
        groups={groups}
        onReset={() => setOpened({ kind: 'code', teacher })}
        onClose={close}
      />
    )
  }

  return (
    <>
      <div className="flex min-h-14 items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">선생님 {teachers.length}명</h2>
        {me.role === 'admin' && (
          <Button
            variant="text"
            className="gap-1 text-ui-body"
            onClick={() => setOpened({ kind: 'invite' })}
          >
            <PlusIcon className="h-[18px] w-[18px]" />
            선생님 초대
          </Button>
        )}
      </div>
      <ul>
        {teachers.map((teacher) => (
          <li key={teacher.id}>
            <TeacherRow
              teacher={teacher}
              isMe={teacher.id === me.id}
              groupNames={formatTeacherGroups(groups, teacher.id)}
              onOpen={() => setOpened({ kind: teacher.isConnected ? 'account' : 'code', teacher })}
            />
          </li>
        ))}
      </ul>
      {renderOpened()}
    </>
  )
}
