import { useState } from 'react'

import type { Textbook } from '../../types/textbook'
import { SelectField } from '../common/SelectField'
import { TextField } from '../common/TextField'

const CUSTOM = '+'

interface StudentProgressFieldProps {
  textbook: Textbook | undefined
  progress: string
  onChange: (progress: string) => void
}

export function StudentProgressField({ textbook, progress, onChange }: StudentProgressFieldProps) {
  const [isTyping, setIsTyping] = useState(false)

  if (isTyping || !textbook) {
    return (
      <TextField
        label="진도"
        value={progress}
        placeholder="단원 이름"
        autoComplete="off"
        enterKeyHint="done"
        onChange={(event) => onChange(event.target.value)}
      />
    )
  }

  const names = new Set([...textbook.units.map(({ name }) => name), progress])
  const options = [...names].map((name) => ({ value: name, label: name || '단원 선택' }))

  const handleSelect = (value: string) => {
    if (value === CUSTOM) setIsTyping(true)
    else onChange(value)
  }

  return (
    <SelectField
      label="진도"
      value={progress}
      options={[...options, { value: CUSTOM, label: '직접 쓰기' }]}
      onChange={handleSelect}
    />
  )
}
