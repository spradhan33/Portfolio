import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ProjectCard } from '../components/ProjectCard'
import { ScrollWriteHeading } from '../components/ScrollWrite'
import { PROJECTS, WORK_CONTENT } from '../data/projects'

const SWIPE_THRESHOLD_PX = 75
const EXIT_DURATION_MS = 420
const MAX_VISIBLE_DEPTH = 3

interface DragState {
  pointerId: number
  startX: number
  startY: number
  latestDx: number
  locked: 'horizontal' | 'vertical' | null
}

interface ExitingCard {
  index: number
  direction: 'next' | 'prev'
}

function getResponsiveOffsets(isCompact: boolean) {
  if (isCompact) {
    return {
      x: [0, 10, 19, 27],
      y: [0, 11, 22, 32],
      scale: [1, 0.965, 0.93, 0.895],
      opacity: [1, 0.96, 0.86, 0.48],
    }
  }

  return {
    x: [0, 28, 54, 78],
    y: [0, 14, 28, 42],
    scale: [1, 0.96, 0.92, 0.88],
    opacity: [1, 0.96, 0.86, 0.5],
  }
}

export function WorkSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [exiting, setExiting] = useState<ExitingCard | null>(null)
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  )

  const dragRef = useRef<DragState | null>(null)
  const exitTimerRef = useRef<number | null>(null)

  const total = PROJECTS.length
  const activeProject = PROJECTS[activeIndex]

  useEffect(() => {
    function handleResize() {
      setIsCompact(window.innerWidth < 640)
    }

    handleResize()
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current)
      }
    }
  }, [])

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const transitionToIndex = useCallback(
    (nextIndex: number, direction: 'next' | 'prev') => {
      const normalized = ((nextIndex % total) + total) % total
      if (normalized === activeIndex) return

      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current)
        exitTimerRef.current = null
      }

      if (!prefersReducedMotion()) {
        setExiting({ index: activeIndex, direction })
        exitTimerRef.current = window.setTimeout(() => {
          setExiting(null)
          exitTimerRef.current = null
        }, EXIT_DURATION_MS)
      } else {
        setExiting(null)
      }

      setActiveIndex(normalized)
    },
    [activeIndex, prefersReducedMotion, total],
  )

  const handleNext = useCallback(() => {
    transitionToIndex(activeIndex + 1, 'next')
  }, [activeIndex, transitionToIndex])

  const handlePrev = useCallback(() => {
    transitionToIndex(activeIndex - 1, 'prev')
  }, [activeIndex, transitionToIndex])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      handleNext()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      handlePrev()
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const target = event.target as HTMLElement
    if (target.closest('a, button')) return

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      latestDx: 0,
      locked: null,
    }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY

    if (drag.locked === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      drag.locked = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical'
      if (drag.locked === 'horizontal') {
        event.currentTarget.setPointerCapture(event.pointerId)
        setIsDragging(true)
      }
    }

    if (drag.locked !== 'horizontal') return

    drag.latestDx = dx
    setDragOffset(dx)
  }

  function finishDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const dx = drag.latestDx
    if (drag.locked === 'horizontal') {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }

      if (dx <= -SWIPE_THRESHOLD_PX) {
        handleNext()
      } else if (dx >= SWIPE_THRESHOLD_PX) {
        handlePrev()
      }
    }

    dragRef.current = null
    setIsDragging(false)
    setDragOffset(0)
  }

  const offsets = getResponsiveOffsets(isCompact)
  const dragProgress = Math.min(1, Math.abs(dragOffset) / 180)
  const reducedMotion = prefersReducedMotion()

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="scroll-mt-20 overflow-x-clip border-t border-border"
    >
      <div className="container-editorial py-16 sm:py-20 lg:py-24">
        {/* Section header — no counter */}
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2.5 font-hand text-2xl leading-none text-ink">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
            />
            <span>{WORK_CONTENT.eyebrow}</span>
          </p>

          <ScrollWriteHeading
            id="work-heading"
            order={3}
            className="mt-4 font-serif text-[clamp(2.25rem,4.6vw,3.75rem)] font-normal leading-[1.06] tracking-[-0.02em] text-charcoal"
            lines={[
              [{ text: 'Things I\u2019ve been', color: 'charcoal' }],
              [
                {
                  text: 'building',
                  italic: true,
                  color: 'ink',
                  underline: true,
                },
                { text: '.', color: 'charcoal' },
              ],
            ]}
          />

          <p className="mt-4 max-w-[58ch] font-sans text-base leading-[1.7] text-muted sm:text-[1.0625rem]">
            {WORK_CONTENT.introduction}
          </p>
        </div>

        {/* Interactive layered card stack */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected projects card deck"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="mt-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:mt-12"
        >
          {/* Screen-reader live announcement (no visible counter) */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Active project: {activeProject.title}
          </p>

          {/* Outer reserve padding keeps fanned background cards strictly inside the container */}
          <div className="pb-10 pr-7 sm:pb-14 sm:pr-20">
            <div className="relative grid items-stretch">
              {PROJECTS.map((project, index) => {
                const depth = (index - activeIndex + total) % total
                const isFront = depth === 0
                const isExiting = exiting?.index === index
                const isPeeking = depth > 0 && depth <= MAX_VISIBLE_DEPTH

                // Compute smooth transform & layering for each card in the deck
                let transform = ''
                let opacity = 0
                let zIndex = 0
                let visualLayer = Math.min(depth, MAX_VISIBLE_DEPTH)

                if (isExiting) {
                  const exitX = exiting.direction === 'next' ? '-108%' : '108%'
                  const exitRotate = exiting.direction === 'next' ? -3.5 : 3.5
                  transform = `translate3d(${exitX}, -10px, 0) rotate(${exitRotate}deg) scale(0.95)`
                  opacity = 0
                  zIndex = 50
                  visualLayer = 0
                } else if (isFront) {
                  const rotation = reducedMotion
                    ? 0
                    : Math.max(-5, Math.min(5, dragOffset * 0.022))
                  transform = `translate3d(${dragOffset}px, ${Math.abs(dragOffset) * 0.03}px, 0) rotate(${rotation}deg) scale(1)`
                  opacity = 1
                  zIndex = 40
                } else if (isPeeking) {
                  // Gently lift background cards forward while the active card is dragged
                  const tx =
                    offsets.x[depth] +
                    (offsets.x[depth - 1] - offsets.x[depth]) * dragProgress
                  const ty =
                    offsets.y[depth] +
                    (offsets.y[depth - 1] - offsets.y[depth]) * dragProgress
                  const sc =
                    offsets.scale[depth] +
                    (offsets.scale[depth - 1] - offsets.scale[depth]) *
                      dragProgress
                  const op =
                    offsets.opacity[depth] +
                    (offsets.opacity[depth - 1] - offsets.opacity[depth]) *
                      dragProgress

                  transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`
                  opacity = op
                  zIndex = 40 - depth * 10
                } else {
                  transform = `translate3d(${offsets.x[3]}px, ${offsets.y[3]}px, 0) scale(0.86)`
                  opacity = 0
                  zIndex = 0
                }

                const disableTransition =
                  reducedMotion || (isFront && isDragging) || (isPeeking && isDragging)

                return (
                  <div
                    key={project.id}
                    aria-hidden={!isFront && !isPeeking}
                    onPointerDown={isFront ? handlePointerDown : undefined}
                    onPointerMove={isFront ? handlePointerMove : undefined}
                    onPointerUp={isFront ? finishDrag : undefined}
                    onPointerCancel={isFront ? finishDrag : undefined}
                    style={{
                      transform,
                      opacity,
                      zIndex,
                      transformOrigin:
                        isFront || isExiting ? 'center center' : 'bottom right',
                      transition: disableTransition
                        ? 'none'
                        : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className={`relative col-start-1 row-start-1 h-full will-change-transform ${
                      isFront
                        ? 'cursor-grab touch-pan-y select-none active:cursor-grabbing'
                        : isPeeking
                          ? 'pointer-events-auto'
                          : 'pointer-events-none'
                    }`}
                  >
                    <ProjectCard
                      project={project}
                      depth={visualLayer}
                      isInteractive={isFront}
                    />

                    {/* Clicking a peeking background card promotes it to the foreground */}
                    {isPeeking && (
                      <button
                        type="button"
                        onClick={() => transitionToIndex(index, 'next')}
                        aria-label={`Show ${project.title}`}
                        className="absolute inset-0 z-10 cursor-pointer rounded-2xl bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Subtle external arrow controls — no pagination dots or numbers */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-hand text-xl leading-none text-muted">
              Drag the card, click behind, or use arrows
            </p>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous project"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-paper text-charcoal transition-colors duration-200 motion-reduce:transition-none hover:border-ink hover:bg-ink hover:text-paper"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next project"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-paper text-charcoal transition-colors duration-200 motion-reduce:transition-none hover:border-ink hover:bg-ink hover:text-paper"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
