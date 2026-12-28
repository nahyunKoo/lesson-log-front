import { useEffect, useRef } from 'react'

import type { Character } from '../../types/character'
import type { Place } from '../../types/group'
import { createStage, type Stage } from './characterStage'

interface CharacterSceneProps {
  place: Place
  students: Character[]
}

export function CharacterScene({ place, students }: CharacterSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage>(null)
  const studentKey = JSON.stringify(students.map(({ id, look }) => ({ id, look })))

  useEffect(() => {
    if (!canvasRef.current) return
    const stage = createStage(canvasRef.current, { place })
    stageRef.current = stage
    return stage.stop
  }, [place])

  useEffect(() => {
    stageRef.current?.setStudents(JSON.parse(studentKey) as Character[])
  }, [place, studentKey])

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block [image-rendering:pixelated]" />
    </div>
  )
}
