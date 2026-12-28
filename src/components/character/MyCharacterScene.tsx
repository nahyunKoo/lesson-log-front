import { type Ref, useEffect, useImperativeHandle, useRef } from 'react'

import type { CharacterLook } from '../../types/character'
import type { Place } from '../../types/group'
import { createStage, type Stage } from './characterStage'

const MY_ID = 'me'

export interface MyCharacterHandle {
  jump: () => void
}

interface MyCharacterSceneProps {
  look: CharacterLook
  place: Place
  pixelSize: number
  ref?: Ref<MyCharacterHandle>
}

export function MyCharacterScene({ look, place, pixelSize, ref }: MyCharacterSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage>(null)

  useImperativeHandle(ref, () => ({ jump: () => stageRef.current?.jump(MY_ID) }), [])

  useEffect(() => {
    if (!canvasRef.current) return
    const stage = createStage(canvasRef.current, {
      place,
      pixelSize,
      arrangement: 'alone',
      floorBottom: 0.87,
    })
    stageRef.current = stage
    return stage.stop
  }, [place, pixelSize])

  useEffect(() => {
    stageRef.current?.setStudents([{ id: MY_ID, look }])
  }, [look, place, pixelSize])

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block [image-rendering:pixelated]" />
    </div>
  )
}
