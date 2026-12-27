import { useEffect, useRef } from 'react'

import type { Place } from '../../types/group'
import { createStage, type Stage } from './characterStage'

interface CharacterSceneProps {
  place: Place
  studentIds: string[]
}

export function CharacterScene({ place, studentIds }: CharacterSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage>(null)
  const studentKey = studentIds.join(',')

  useEffect(() => {
    if (!canvasRef.current) return
    const stage = createStage(canvasRef.current, place)
    stageRef.current = stage
    return stage.stop
  }, [place])

  useEffect(() => {
    stageRef.current?.setStudents(studentKey ? studentKey.split(',') : [])
  }, [place, studentKey])

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block [image-rendering:pixelated]" />
    </div>
  )
}
