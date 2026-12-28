import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { connectStudent, isStudentConnected } from '../../api/studentApp'
import { Button } from '../../components/common/Button'
import { CodeBoxes } from '../../components/studentApp/CodeBoxes'
import { CodeKeypad } from '../../components/studentApp/CodeKeypad'
import { readUsedCode } from '../../utils/firstLook'
import { STUDENT_APP_KEY } from './useStudentHome'

const CODE_LENGTH = 6

export function StartPage() {
  const usedCode = readUsedCode(useLocation().state)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [code, setCode] = useState(usedCode)

  const openApp = () => void navigate('/student', { replace: true, state: { code } })
  const connection = useMutation({
    mutationFn: connectStudent,
    onSuccess: (result) => {
      if (result === 'wrong-code') return
      queryClient.removeQueries({ queryKey: STUDENT_APP_KEY })
      openApp()
    },
  })

  const handleNext = () => {
    // 코드는 한 번만 쓸 수 있다. 캐릭터 화면에서 돌아왔으면 다시 보내지 않는다.
    if (code === usedCode && isStudentConnected()) openApp()
    else connection.mutate(code)
  }

  const getError = () => {
    if (connection.isError) return '코드를 확인하지 못했어요. 다시 시도해 주세요.'
    return connection.data === 'wrong-code' ? '맞는 코드가 없어요. 선생님께 확인해 주세요.' : null
  }
  const error = getError()

  return (
    <div className="bg-white text-ui-ink">
      <div className="mx-auto flex h-dvh max-w-[480px] flex-col overflow-y-auto break-keep">
        <main className="flex-1 px-5 pt-[env(safe-area-inset-top)]">
          <h1 className="flex h-14 items-center text-ui-title font-bold">연결 코드</h1>
          <p className="mt-3 text-ui-body">선생님께 받은 숫자 6자리를 입력하세요.</p>
          <CodeBoxes code={code} length={CODE_LENGTH} />
          {error && (
            <p role="alert" className="text-center text-ui-body text-ui-danger">
              {error}
            </p>
          )}
        </main>
        <footer className="flex shrink-0 flex-col gap-2 px-5 pb-[max(12px,env(safe-area-inset-bottom))]">
          <CodeKeypad
            code={code}
            length={CODE_LENGTH}
            onChange={(nextCode) => {
              connection.reset()
              setCode(nextCode)
            }}
          />
          <Button disabled={code.length < CODE_LENGTH || connection.isPending} onClick={handleNext}>
            다음
          </Button>
        </footer>
      </div>
    </div>
  )
}
