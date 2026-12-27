import { type SyntheticEvent, useState } from 'react'

import type { Textbook } from '../../types/textbook'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { CheckIcon } from '../common/icons'
import { TextField } from '../common/TextField'

interface UnitDialogProps {
  textbook: Textbook | undefined
  selectedUnit: string
  onPick: (unit: string) => void
  onClose: () => void
}

export function UnitDialog({ textbook, selectedUnit, onPick, onClose }: UnitDialogProps) {
  const [typed, setTyped] = useState('')
  const unit = typed.trim()

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault()
    if (unit) onPick(unit)
  }

  return (
    <Dialog title="오늘 진도" onClose={onClose}>
      {textbook && (
        <>
          <p className="text-ui-note text-ui-ink-sub">{textbook.name} 목차</p>
          <ul className="-mx-5 mt-1">
            {textbook.units.map(({ name }) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={name === selectedUnit}
                  onClick={() => onPick(name)}
                  className="group flex min-h-12 w-full items-center gap-2 px-5 text-left active:bg-ui-press aria-pressed:bg-ui-accent-wash"
                >
                  <span className="min-w-0 flex-1 text-ui-control font-semibold">{name}</span>
                  <CheckIcon className="invisible h-5 w-5 shrink-0 text-ui-accent group-aria-pressed:visible" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <form onSubmit={handleSubmit} className="mt-3">
        <TextField
          label="직접 쓰기"
          value={typed}
          placeholder="단원 이름"
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => setTyped(event.target.value)}
        />
        <div className="mt-4 flex gap-3">
          <Button variant="text" onClick={onClose}>
            닫기
          </Button>
          <Button type="submit" className="flex-1" disabled={!unit}>
            확인
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
