import { useEffect, useRef } from 'react'

import type { LessonSummary } from '../../types/lesson'
import { getLessonKey, getPresentStudentIds } from '../../utils/lessonSummary'
import { CharacterScene } from '../character/CharacterScene'

interface LessonCarouselProps {
  lessons: LessonSummary[]
  selectedIndex: number
  onSelect: (index: number) => void
}

export function LessonCarousel({ lessons, selectedIndex, onSelect }: LessonCarouselProps) {
  const stripRef = useRef<HTMLDivElement>(null)
  const swipedIndexRef = useRef<number | null>(null)
  const movingToRef = useRef<number | null>(null)
  const hasOpenedRef = useRef(false)

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const isSwiped = swipedIndexRef.current === selectedIndex
    swipedIndexRef.current = null
    if (isSwiped) return

    const isInstant =
      !hasOpenedRef.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    hasOpenedRef.current = true
    movingToRef.current = selectedIndex
    strip.scrollTo({
      left: selectedIndex * strip.clientWidth,
      behavior: isInstant ? 'instant' : 'smooth',
    })
  }, [selectedIndex])

  const handleScroll = () => {
    const strip = stripRef.current
    if (!strip) return
    const position = strip.scrollLeft / strip.clientWidth
    if (movingToRef.current !== null) {
      if (Math.abs(position - movingToRef.current) < 0.02) movingToRef.current = null
      return
    }
    const nearest = Math.round(position)
    if (nearest === selectedIndex) return
    swipedIndexRef.current = nearest
    onSelect(nearest)
  }

  return (
    <div className="relative h-[clamp(150px,31vh,270px)] shrink-0">
      <div
        ref={stripRef}
        role="region"
        aria-label="오늘 수업 그림"
        tabIndex={0}
        onScroll={handleScroll}
        onPointerDown={() => {
          movingToRef.current = null
        }}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]"
      >
        {lessons.map((lesson, index) => (
          <div
            key={getLessonKey(lesson)}
            className="relative h-full w-full shrink-0 snap-start snap-always"
          >
            {Math.abs(index - selectedIndex) <= 1 && (
              <CharacterScene place={lesson.place} studentIds={getPresentStudentIds(lesson)} />
            )}
          </div>
        ))}
      </div>
      {lessons.length > 1 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-2"
        >
          {lessons.map((lesson, index) => (
            <span
              key={getLessonKey(lesson)}
              className={`h-2 w-2 rounded-full ring-1 ring-white ${
                index === selectedIndex ? 'bg-ui-accent' : 'bg-white/60'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
