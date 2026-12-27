import { Button } from '../../components/common/Button'
import { StateMessage } from '../../components/common/StateMessage'

export function CrashScreen() {
  return (
    <main className="min-h-dvh bg-white px-5 pt-[env(safe-area-inset-top)] text-ui-ink">
      <StateMessage message="화면을 보여주지 못했어요.">
        <Button onClick={() => window.location.assign('/home')}>홈으로</Button>
      </StateMessage>
    </main>
  )
}
