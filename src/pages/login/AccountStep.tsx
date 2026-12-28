import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { startAccount } from '../../api/session'
import { LoginField } from '../../components/login/LoginField'
import { LoginFormFrame } from '../../components/login/LoginFormFrame'
import { ME_KEY } from '../useMe'

const MIN_PASSWORD_LENGTH = 8

interface AccountStepProps {
  code: string
  name: string
  onBack: () => void
}

export function AccountStep({ code, name, onBack }: AccountStepProps) {
  const queryClient = useQueryClient()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const start = useMutation({
    mutationFn: startAccount,
    onSuccess: (isDone) => (isDone ? queryClient.invalidateQueries({ queryKey: ME_KEY }) : null),
  })

  const getError = () => {
    if (start.isError) return '시작하지 못했어요. 다시 시도해 주세요.'
    return start.data === false ? '이미 쓰는 아이디예요.' : null
  }

  return (
    <LoginFormFrame
      submitLabel="시작하기"
      switchLabel="이전"
      error={getError()}
      isReady={loginId.trim() !== '' && password.length >= MIN_PASSWORD_LENGTH && !start.isPending}
      onSubmit={() => start.mutate({ code, loginId: loginId.trim(), password })}
      onSwitch={onBack}
    >
      <p className="-mt-2 text-ui-body font-semibold">{name} 선생님</p>
      <LoginField
        label="로그인할 아이디"
        autoComplete="username"
        value={loginId}
        onValue={setLoginId}
      />
      <LoginField
        label="비밀번호"
        type="password"
        placeholder="8자 이상"
        autoComplete="new-password"
        value={password}
        onValue={setPassword}
      />
    </LoginFormFrame>
  )
}
