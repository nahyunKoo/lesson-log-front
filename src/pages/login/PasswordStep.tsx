import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { logIn } from '../../api/session'
import { LoginField } from '../../components/login/LoginField'
import { LoginFormFrame } from '../../components/login/LoginFormFrame'
import { ME_KEY } from '../useMe'

interface PasswordStepProps {
  onUseCode: () => void
}

export function PasswordStep({ onUseCode }: PasswordStepProps) {
  const queryClient = useQueryClient()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const login = useMutation({
    mutationFn: logIn,
    onSuccess: (isDone) => (isDone ? queryClient.invalidateQueries({ queryKey: ME_KEY }) : null),
  })

  const getError = () => {
    if (login.isError) return '로그인하지 못했어요. 다시 시도해 주세요.'
    return login.data === false ? '아이디나 비밀번호가 달라요.' : null
  }

  return (
    <LoginFormFrame
      submitLabel="로그인"
      switchLabel="연결 코드로 시작"
      error={getError()}
      isReady={loginId.trim() !== '' && password !== '' && !login.isPending}
      onSubmit={() => login.mutate({ loginId: loginId.trim(), password })}
      onSwitch={onUseCode}
    >
      <LoginField label="아이디" autoComplete="username" value={loginId} onValue={setLoginId} />
      <LoginField
        label="비밀번호"
        type="password"
        autoComplete="current-password"
        value={password}
        onValue={setPassword}
      />
    </LoginFormFrame>
  )
}
