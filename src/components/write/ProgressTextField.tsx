import { useState } from 'react'

import type { LessonEntry, LessonStudent } from '../../types/lesson'
import { TextField } from '../common/TextField'

interface ProgressTextFieldProps {
  students: LessonStudent[]
  classProgress: string
  onChange: (entries: LessonEntry[]) => void
}

export function ProgressTextField({ students, classProgress, onChange }: ProgressTextFieldProps) {
  const [typed, setTyped] = useState(classProgress)
  // 치는 도중에 따로 쓴 학생의 진도와 글자가 같아져도 그 학생까지 바뀌면 안 된다.
  const [followerIds, setFollowerIds] = useState<string[]>([])

  // 보이는 진도와 바뀌는 학생이 늘 같아야 따로 쓴 학생을 덮지 않는다.
  const isTypedUsed = students.some(({ entry }) => entry.progress === typed)
  const text = isTypedUsed ? typed : classProgress

  const handleFocus = () => {
    setFollowerIds(students.filter(({ entry }) => entry.progress === text).map(({ id }) => id))
  }

  const handleChange = (progress: string) => {
    setTyped(progress)
    onChange(
      students
        .filter(({ id }) => followerIds.includes(id))
        .map(({ entry }) => ({ ...entry, progress })),
    )
  }

  return (
    <TextField
      label="오늘 진도"
      value={text}
      autoComplete="off"
      enterKeyHint="done"
      placeholder="단원 이름"
      onFocus={handleFocus}
      onChange={(event) => handleChange(event.target.value)}
    />
  )
}
