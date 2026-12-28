import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'

import { findCodeOwner } from '../../api/session'
import { fieldClassName } from '../../components/common/fieldStyles'
import { LoginField } from '../../components/login/LoginField'
import { LoginFormFrame } from '../../components/login/LoginFormFrame'

const CODE_LENGTH = 6

interface CodeStepProps {
  onFound: (owner: { code: string; name: string }) => void
  onUsePassword: () => void
}

export function CodeStep({ onFound, onUsePassword }: CodeStepProps) {
  const [code, setCode] = useState('')
  const search = useMutation({
    mutationFn: findCodeOwner,
    onSuccess: (name) => {
      if (name !== null) onFound({ code, name })
    },
  })

  const getError = () => {
    if (search.isError) return '코드를 확인하지 못했어요. 다시 시도해 주세요.'
    return search.data === null ? '맞는 코드가 없어요.' : null
  }

  return (
    <LoginFormFrame
      submitLabel="다음"
      switchLabel="아이디로 로그인"
      error={getError()}
      isReady={code.length === CODE_LENGTH && !search.isPending}
      onSubmit={() => search.mutate(code)}
      onSwitch={onUsePassword}
    >
      <LoginField
        label="연결 코드"
        placeholder="6자리"
        autoComplete="off"
        autoCapitalize="characters"
        maxLength={CODE_LENGTH}
        className={`${fieldClassName} px-3 tracking-[4px] placeholder:tracking-normal`}
        value={code}
        onValue={(value) => setCode(value.trim().toUpperCase())}
      />
    </LoginFormFrame>
  )
}
