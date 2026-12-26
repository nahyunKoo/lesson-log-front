import { useState } from 'react'

import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { StateMessage } from '../../components/common/StateMessage'
import { moveStoredDataAside } from '../../storage/storedList'

interface BrokenDataScreenProps {
  storageKey: string
}

export function BrokenDataScreen({ storageKey }: BrokenDataScreenProps) {
  const [isConfirming, setIsConfirming] = useState(false)

  const startOver = () => {
    moveStoredDataAside(storageKey)
    window.location.assign('/home')
  }

  return (
    <main className="min-h-dvh bg-white px-5 pt-[env(safe-area-inset-top)] text-ui-ink">
      <StateMessage message="폰에 저장된 내용을 읽지 못했어요. 지워진 것은 없어요.">
        <Button onClick={() => window.location.reload()}>다시 열기</Button>
        <Button variant="text" onClick={() => setIsConfirming(true)}>
          비우고 새로 시작
        </Button>
      </StateMessage>
      {isConfirming && (
        <ConfirmDialog
          title="비우고 새로 시작할까요?"
          description="읽지 못한 내용은 앱에 보이지 않지만, 이 폰에 따로 남겨 둬요."
          confirmLabel="새로 시작"
          onConfirm={startOver}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </main>
  )
}
