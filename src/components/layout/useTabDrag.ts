import { type MouseEvent, type PointerEvent, useRef, useState } from 'react'

const DRAG_START = 8
const EDGE = 4

interface Drag {
  index: number
  markLeft: number
}

interface TabDragOptions {
  count: number
  onDrop: (index: number) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function useTabDrag({ count, onDrop }: TabDragOptions) {
  const startXRef = useRef<number | null>(null)
  const hasDraggedRef = useRef(false)
  const [drag, setDrag] = useState<Drag | null>(null)

  const handlePointerDown = ({ clientX }: PointerEvent) => {
    startXRef.current = clientX
    hasDraggedRef.current = false
  }

  const handlePointerMove = ({ currentTarget, clientX, pointerId }: PointerEvent) => {
    if (startXRef.current === null) return
    if (!drag && Math.abs(clientX - startXRef.current) < DRAG_START) return
    if (!drag) currentTarget.setPointerCapture(pointerId)
    hasDraggedRef.current = true

    const bar = currentTarget.getBoundingClientRect()
    const tabWidth = (bar.width - EDGE * 2) / count
    const x = clientX - bar.left
    setDrag({
      index: clamp(Math.floor((x - EDGE) / tabWidth), 0, count - 1),
      markLeft: clamp(x - tabWidth / 2 - EDGE, 0, tabWidth * (count - 1)),
    })
  }

  const handlePointerCancel = () => {
    startXRef.current = null
    setDrag(null)
  }

  const handlePointerUp = () => {
    if (drag) onDrop(drag.index)
    handlePointerCancel()
  }

  // 끌다가 놓은 자리의 탭이 한 번 더 눌리지 않게 한다.
  const handleClickCapture = (event: MouseEvent) => {
    if (!hasDraggedRef.current) return
    hasDraggedRef.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return {
    drag,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onClickCapture: handleClickCapture,
    },
  }
}
