import { useEffect, useRef } from 'react'

import type { StudentClass } from '../../types/studentApp'
import { type CharacterSpot, createStage, type Stage } from '../character/characterStage'

const BAR_SPACE = 130

function moveNames(box: HTMLElement | null, spots: CharacterSpot[]): void {
  const spotById = new Map(spots.map((spot) => [spot.id, spot]))
  box?.querySelectorAll<HTMLElement>('[data-student]').forEach((element) => {
    const spot = spotById.get(element.dataset.student ?? '')
    if (spot) element.style.transform = `translate(${spot.x}px, ${spot.y}px)`
  })
}

interface ClassSceneProps {
  studentClass: StudentClass
}

export function ClassScene({ studentClass: { place, students } }: ClassSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const namesRef = useRef<HTMLUListElement>(null)
  const stageRef = useRef<Stage>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    const stage = createStage(canvasRef.current, {
      place,
      pixelSize: window.innerWidth < 360 || window.innerHeight < 700 ? 2 : 2.5,
      arrangement: 'apart',
      floorTop: 0.6,
      bottomSpace: BAR_SPACE,
      onMove: (spots) => moveNames(namesRef.current, spots),
    })
    stageRef.current = stage
    stage.setStudents(students)
    return stage.stop
  }, [place, students])

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <canvas ref={canvasRef} className="block [image-rendering:pixelated]" />
      <ul ref={namesRef}>
        {students.map(({ id, name, isMe }) => (
          <li key={id} data-student={id} className="absolute top-0 left-0">
            <button
              type="button"
              onClick={() => stageRef.current?.jump(id)}
              className="absolute -top-[60px] left-0 flex h-[86px] min-w-[52px] -translate-x-1/2 items-end justify-center text-ui-note font-semibold whitespace-nowrap"
            >
              <span className="rounded-md bg-ui-label px-1.5">{isMe ? '나' : name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
