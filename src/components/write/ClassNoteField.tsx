import { useState } from 'react'

import { fieldClassName } from '../common/fieldStyles'

interface ClassNoteFieldProps {
  savedNote: string
  onChange: (note: string) => void
}

export function ClassNoteField({ savedNote, onChange }: ClassNoteFieldProps) {
  const [note, setNote] = useState(savedNote)

  const handleChange = (changed: string) => {
    setNote(changed)
    onChange(changed)
  }

  return (
    <label className="mt-6 block">
      <span className="mb-2 block text-ui-section font-bold">반 메모</span>
      <textarea
        value={note}
        onChange={(event) => handleChange(event.target.value)}
        rows={2}
        className={`${fieldClassName} resize-none px-3 py-2.5`}
      />
    </label>
  )
}
