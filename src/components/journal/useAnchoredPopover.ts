import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const GAP_PX = 8

export function useAnchoredPopover() {
  const [isOpen, setIsOpen] = useState(false)
  const [top, setTop] = useState(0)
  const anchorRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!isOpen) return

    const updatePosition = () => {
      if (!anchorRef.current) return
      setTop(anchorRef.current.getBoundingClientRect().bottom + GAP_PX)
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (anchorRef.current?.contains(target) || popoverRef.current?.contains(target)) return
      setIsOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isOpen])

  return {
    isOpen,
    top,
    anchorRef,
    popoverRef,
    toggle: () => setIsOpen((open) => !open),
    close: () => setIsOpen(false),
  }
}
