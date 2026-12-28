import { useState } from 'react'
import { Navigate } from 'react-router-dom'

import { CharacterScene } from '../../components/character/CharacterScene'
import { loginFriends } from '../../components/login/loginFriends'
import { useMe } from '../useMe'
import { AccountStep } from './AccountStep'
import { CodeStep } from './CodeStep'
import { PasswordStep } from './PasswordStep'

type Step =
  { kind: 'password' } | { kind: 'code' } | { kind: 'account'; code: string; name: string }

export function LoginPage() {
  const { me } = useMe()
  const [step, setStep] = useState<Step>({ kind: 'password' })

  if (me) return <Navigate to="/home" replace />

  return (
    <div className="bg-white text-ui-ink">
      <div className="mx-auto flex h-dvh max-w-[480px] flex-col overflow-y-auto break-keep">
        <div className="relative h-[clamp(150px,30vh,250px)] shrink-0">
          <CharacterScene place="beach" students={loginFriends} />
        </div>
        <main className="flex flex-col gap-3 px-5 pt-4 pb-5">
          <h1 className="text-ui-title font-bold">수업일지</h1>
          {step.kind === 'password' && <PasswordStep onUseCode={() => setStep({ kind: 'code' })} />}
          {step.kind === 'code' && (
            <CodeStep
              onFound={(owner) => setStep({ kind: 'account', ...owner })}
              onUsePassword={() => setStep({ kind: 'password' })}
            />
          )}
          {step.kind === 'account' && (
            <AccountStep {...step} onBack={() => setStep({ kind: 'code' })} />
          )}
        </main>
      </div>
    </div>
  )
}
