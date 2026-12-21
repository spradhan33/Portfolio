import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ElementType,
  type ReactNode,
} from 'react'
import {
  getStrokeGlyph,
  STROKE_BASELINE_Y,
  STROKE_FONT_HEIGHT,
} from '../data/strokeFont'
import { FountainPen } from './FountainPen'

export interface WriteSegment {
  text: string
  className?: string
  italic?: boolean
  color?: 'charcoal' | 'ink' | 'accent'
  underline?: boolean
}

interface StrokeRecord {
  path: SVGPathElement
  length: number
  startDist: number
}

interface RegisteredHeading {
  id: string
  order: number
  container: HTMLElement
  applyProgress: (progress: number) => void
  getPointAt: (progress: number) => { x: number; y: number }
}

interface TimelineEntry {
  heading: RegisteredHeading
  writeStart: number
  writeEnd: number
  pauseEnd: number
}

interface ScrollPenContextValue {
  register: (heading: RegisteredHeading) => () => void
}

const ScrollPenContext = createContext<ScrollPenContextValue | null>(null)

const TIP_OFFSET_X = '-9.09%'
const TIP_OFFSET_Y = '-90.91%'
const LETTER_TRACKING = 4

const COLOR_MAP: Record<NonNullable<WriteSegment['color']>, string> = {
  charcoal: '#16161a',
  ink: '#1b2560',
  accent: '#ff5a36',
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Coordinates ONE persistent fountain pen across all 5 portfolio headings:
 * Home (0) -> About (1) -> Process (2) -> Work (3) -> Contact (4).
 *
 * Uses true SVG path lengths (`getTotalLength`) and live screen coordinates
 * (`getPointAtLength` + `getScreenCTM`) so the nib tip stays locked directly
 * onto the ink stroke being drawn at every viewport size.
 */
export function ScrollPenProvider({ children }: { children: ReactNode }) {
  const headingsRef = useRef<Map<string, RegisteredHeading>>(new Map())
  const penRef = useRef<HTMLDivElement>(null)
  const inkTipRef = useRef<HTMLSpanElement>(null)
  const timelineRef = useRef<TimelineEntry[]>([])
  const lastLayoutKeyRef = useRef<string>('')

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    let rafId: number | null = null

    function getOrderedHeadings() {
      return Array.from(headingsRef.current.values()).sort(
        (a, b) => a.order - b.order,
      )
    }

    function buildTimeline(headings: RegisteredHeading[]): TimelineEntry[] {
      const vh = window.innerHeight
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh,
      )
      const isMobile = window.innerWidth < 640
      const scrollY = window.scrollY

      const entries: TimelineEntry[] = []

      for (let i = 0; i < headings.length; i++) {
        const heading = headings[i]
        const rect = heading.container.getBoundingClientRect()
        const docTop = rect.top + scrollY

        if (i === 0) {
          // Home heading starts writing right from scrollY = 0
          const writeStart = 0
          const writeEnd = Math.max(220, Math.min(340, maxScroll * 0.11))
          const pauseEnd = Math.min(maxScroll, writeEnd + 80)
          entries.push({ heading, writeStart, writeEnd, pauseEnd })
        } else {
          const prev = entries[i - 1]
          const isLast = i === headings.length - 1

          const minStart = prev.pauseEnd + (isMobile ? 160 : 220)
          const naturalStart = docTop - vh * (isMobile ? 0.84 : 0.82)
          const writeStart = Math.max(minStart, naturalStart)

          const naturalEnd = docTop - vh * (isMobile ? 0.44 : 0.38)
          const desiredEnd = Math.max(
            writeStart + (isMobile ? 220 : 300),
            naturalEnd,
          )
          const writeEnd = isLast
            ? Math.max(writeStart + 160, Math.min(maxScroll, desiredEnd))
            : Math.min(maxScroll - 160, desiredEnd)

          const pauseEnd = Math.min(maxScroll, writeEnd + (isLast ? 140 : 80))
          const safeStart = Math.min(writeStart, Math.max(0, maxScroll - 40))
          entries.push({
            heading,
            writeStart: safeStart,
            writeEnd: Math.max(safeStart + 1, writeEnd),
            pauseEnd: Math.max(safeStart + 1, pauseEnd),
          })
        }
      }

      return entries
    }

    function ensureTimeline(headings: RegisteredHeading[], force = false) {
      const key = `${window.innerWidth}x${window.innerHeight}:${document.documentElement.scrollHeight}:${headings.map((h) => h.id).join(',')}`
      if (
        force ||
        key !== lastLayoutKeyRef.current ||
        timelineRef.current.length !== headings.length
      ) {
        lastLayoutKeyRef.current = key
        timelineRef.current = buildTimeline(headings)
      }
      return timelineRef.current
    }

    function setPenTransform(
      x: number,
      y: number,
      scale: number,
      rotateDeg: number,
      pivotCenter: boolean,
      showInkTip: boolean,
    ) {
      const pen = penRef.current
      const dot = inkTipRef.current
      if (!pen || !dot) return

      pen.style.opacity = '1'
      pen.style.transformOrigin = pivotCenter ? '50% 50%' : '9.09% 90.91%'
      pen.style.transform = `translate3d(${x}px, ${y}px, 0) translate(${TIP_OFFSET_X}, ${TIP_OFFSET_Y}) rotate(${rotateDeg}deg) scale(${scale})`
      dot.style.opacity = showInkTip ? '0.95' : '0'
    }

    function render(forceLayout = false) {
      const headings = getOrderedHeadings()
      if (headings.length === 0) return

      const pen = penRef.current
      if (reducedMotionQuery.matches) {
        for (const h of headings) h.applyProgress(1)
        if (pen) pen.style.opacity = '0'
        return
      }

      const timeline = ensureTimeline(headings, forceLayout)
      const y = window.scrollY
      const isMobile = window.innerWidth < 640
      const vw = window.innerWidth
      const vh = window.innerHeight

      // 1. Update every heading's stroke-by-stroke drawing progress
      let activeEntryIndex = 0
      for (let i = 0; i < timeline.length; i++) {
        const entry = timeline[i]
        const p = clamp01(
          (y - entry.writeStart) / Math.max(1, entry.writeEnd - entry.writeStart),
        )
        entry.heading.applyProgress(p)
        if (y >= entry.writeStart) activeEntryIndex = i
      }

      const current = timeline[activeEntryIndex]
      const next = timeline[activeEntryIndex + 1]

      // 2. Writing phase: lock nib directly onto active SVG path point
      if (y <= current.writeEnd) {
        const p = clamp01(
          (y - current.writeStart) /
            Math.max(1, current.writeEnd - current.writeStart),
        )
        const nib = current.heading.getPointAt(p)
        const safeX = Math.max(6, Math.min(vw - 8, nib.x))
        const safeY = Math.max(74, Math.min(vh - 10, nib.y))
        setPenTransform(safeX, safeY, 1, 0, false, p > 0 && p < 1)
        return
      }

      // 3. Natural pause at the end of the completed heading
      if (y <= current.pauseEnd || !next) {
        const endNib = current.heading.getPointAt(1)
        const safeX = Math.max(6, Math.min(vw - 8, endNib.x))
        const safeY = Math.max(74, Math.min(vh - 10, endNib.y))
        setPenTransform(safeX, safeY, 1, 0, false, false)
        return
      }

      // 4. Transition: lift -> scale up -> ONE full 360° rotation -> return -> glide to next heading
      const t = clamp01(
        (y - current.pauseEnd) / Math.max(1, next.writeStart - current.pauseEnd),
      )
      const easedT = easeInOutCubic(t)
      const arcWeight = Math.sin(t * Math.PI)

      const from = current.heading.getPointAt(1)
      const to = next.heading.getPointAt(0)

      const fromY = Math.max(92, Math.min(vh - 44, from.y))
      const toY = Math.max(92, Math.min(vh - 44, to.y))
      const baseX = from.x + (to.x - from.x) * easedT
      const baseY = fromY + (toY - fromY) * easedT

      const flourishOffsetX = isMobile ? 16 : 52
      const x = Math.max(
        24,
        Math.min(vw - 36, baseX + arcWeight * flourishOffsetX),
      )
      const yPos = Math.max(90, Math.min(vh - 38, baseY - arcWeight * 16))

      const scaleBump = isMobile ? 0.28 : 0.42
      const scale = 1 + arcWeight * scaleBump
      const rotateDeg = easedT * 360

      setPenTransform(x, yPos, scale, rotateDeg, true, false)
    }

    function scheduleRender(forceLayout = false) {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        render(forceLayout)
      })
    }

    function handleScroll() {
      scheduleRender(false)
    }

    function handleResize() {
      scheduleRender(true)
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleRender(true))
        : null
    resizeObserver?.observe(document.documentElement)

    render(true)

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    reducedMotionQuery.addEventListener('change', handleResize)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      reducedMotionQuery.removeEventListener('change', handleResize)
      resizeObserver?.disconnect()
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const register = useCallback((heading: RegisteredHeading) => {
    headingsRef.current.set(heading.id, heading)
    lastLayoutKeyRef.current = ''
    return () => {
      headingsRef.current.delete(heading.id)
      lastLayoutKeyRef.current = ''
    }
  }, [])

  const contextValue = useMemo(() => ({ register }), [register])

  return (
    <ScrollPenContext.Provider value={contextValue}>
      {children}

      {/* ONE persistent fountain pen travelling continuously across all 5 sections */}
      <div
        ref={penRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 will-change-transform motion-reduce:hidden"
        style={{
          transformOrigin: '9.09% 90.91%',
          opacity: 0,
        }}
      >
        <span
          ref={inkTipRef}
          className="absolute top-[90.91%] left-[9.09%] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink opacity-0"
        />
        <FountainPen className="h-[56px] w-[56px] sm:h-[78px] sm:w-[78px] lg:h-[90px] lg:w-[90px]" />
      </div>
    </ScrollPenContext.Provider>
  )
}

interface PlacedStroke {
  key: string
  d: string
  transform: string
  color: string
  strokeWidth: number
}

interface ComputedLine {
  viewBoxWidth: number
  viewBoxHeight?: number
  strokes: PlacedStroke[]
}

function layoutLine(segments: WriteSegment[], lineIndex: number): ComputedLine {
  const strokes: PlacedStroke[] = []
  let cursorX = 0

  segments.forEach((segment, segIndex) => {
    const color = COLOR_MAP[segment.color ?? 'charcoal']
    const isItalic = Boolean(segment.italic)
    const strokeWidth = isItalic ? 4.8 : 4.4
    const segStartX = cursorX

    Array.from(segment.text).forEach((char, charIndex) => {
      const glyph = getStrokeGlyph(char)
      const transform = isItalic
        ? `translate(${cursorX}, ${STROKE_BASELINE_Y}) skewX(-11) translate(0, ${-STROKE_BASELINE_Y})`
        : `translate(${cursorX}, 0)`

      glyph.strokes.forEach((d, strokeIndex) => {
        strokes.push({
          key: `l${lineIndex}-s${segIndex}-c${charIndex}-p${strokeIndex}`,
          d,
          transform,
          color,
          strokeWidth,
        })
      })

      cursorX += glyph.w + (char === ' ' ? 0 : LETTER_TRACKING)
    })

    if (segment.underline && cursorX > segStartX) {
      const uStart = segStartX + 1
      const uEnd = cursorX - 3
      const uMid1 = uStart + (uEnd - uStart) * 0.34
      const uMid2 = uStart + (uEnd - uStart) * 0.72
      strokes.push({
        key: `l${lineIndex}-s${segIndex}-underline`,
        d: `M ${uStart} 93.5 C ${uMid1} 89.2, ${uMid2} 89.6, ${uEnd} 92.6`,
        transform: '',
        color: '#ff5a36',
        strokeWidth: 3.4,
      })
    }
  })

  return {
    viewBoxWidth: Math.max(40, Math.ceil(cursorX + 12)),
    strokes,
  }
}

function getScreenPoint(
  path: SVGPathElement,
  distance: number,
): { x: number; y: number } {
  const pt = path.getPointAtLength(distance)
  const ctm = path.getScreenCTM()
  if (!ctm) return { x: 0, y: 0 }
  return {
    x: pt.x * ctm.a + pt.y * ctm.c + ctm.e,
    y: pt.x * ctm.b + pt.y * ctm.d + ctm.f,
  }
}

interface ScrollWriteHeadingProps {
  id: string
  order: number
  as?: 'h1' | 'h2'
  className?: string
  lines: WriteSegment[][]
  customLines?: ComputedLine[]
  svgClassName?: string
}

/**
 * Draws every letter as real, single-stroke SVG vector paths using
 * `stroke-dasharray` / `stroke-dashoffset`. The fountain pen nib follows
 * `path.getPointAtLength()` mapped through `getScreenCTM()` directly.
 */
export function ScrollWriteHeading({
  id,
  order,
  as = 'h2',
  className = '',
  lines,
  customLines,
  svgClassName = 'block h-[1.12em] w-auto max-w-full overflow-visible',
}: ScrollWriteHeadingProps) {
  const ctx = useContext(ScrollPenContext)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const pathMapRef = useRef<Map<number, SVGPathElement>>(new Map())

  const computedLines = useMemo(
    () =>
      customLines ??
      lines.map((segments, lineIndex) => layoutLine(segments, lineIndex)),
    [customLines, lines],
  )

  const accessibleText = useMemo(
    () => lines.map((segs) => segs.map((s) => s.text).join('')).join(' '),
    [lines],
  )

  useEffect(() => {
    if (!ctx || !headingRef.current) return

    const container = headingRef.current
    const orderedPaths = Array.from(pathMapRef.current.entries())
      .sort(([a], [b]) => a - b)
      .map(([, el]) => el)

    // Measure every SVG stroke's exact mathematical length once
    const records: StrokeRecord[] = []
    let totalLength = 0
    for (const path of orderedPaths) {
      let length = 0
      try {
        length = path.getTotalLength()
      } catch {
        length = 40
      }
      const safeLen = Math.max(0.5, length)
      path.style.strokeDasharray = `${safeLen}`
      path.style.strokeDashoffset = `${safeLen}`
      records.push({ path, length: safeLen, startDist: totalLength })
      totalLength += safeLen
    }

    function applyProgress(progress: number) {
      const target = progress * totalLength

      for (const rec of records) {
        if (target <= rec.startDist) {
          rec.path.style.strokeDashoffset = `${rec.length}`
          rec.path.style.strokeOpacity = '0'
        } else if (target >= rec.startDist + rec.length) {
          rec.path.style.strokeDashoffset = '0'
          rec.path.style.strokeOpacity = '1'
        } else {
          const drawn = target - rec.startDist
          rec.path.style.strokeDashoffset = `${rec.length - drawn}`
          rec.path.style.strokeOpacity = '1'
        }
      }
    }

    function getPointAt(progress: number): { x: number; y: number } {
      if (records.length === 0) {
        const rect = container.getBoundingClientRect()
        return { x: rect.left, y: rect.bottom - rect.height * 0.25 }
      }

      if (progress <= 0) {
        return getScreenPoint(records[0].path, 0)
      }

      if (progress >= 1) {
        const last = records[records.length - 1]
        return getScreenPoint(last.path, last.length)
      }

      const target = progress * totalLength
      for (const rec of records) {
        if (target <= rec.startDist + rec.length) {
          const drawn = Math.max(0, Math.min(rec.length, target - rec.startDist))
          return getScreenPoint(rec.path, drawn)
        }
      }

      const last = records[records.length - 1]
      return getScreenPoint(last.path, last.length)
    }

    const unregister = ctx.register({
      id,
      order,
      container,
      applyProgress,
      getPointAt,
    })

    window.dispatchEvent(new Event('resize'))
    return unregister
  }, [ctx, id, order, computedLines])

  const HeadingTag: ElementType = as

  return (
    <HeadingTag ref={headingRef} id={id} className={className}>
      <span className="sr-only">{accessibleText}</span>
      {computedLines.map((line, lineIndex) => (
        <span key={lineIndex} aria-hidden="true" className="block">
          <svg
            viewBox={`0 0 ${line.viewBoxWidth} ${line.viewBoxHeight ?? STROKE_FONT_HEIGHT}`}
            fill="none"
            preserveAspectRatio="xMinYMid meet"
            aria-hidden="true"
            focusable="false"
            className={svgClassName}
          >
            {/* Whisper-light pencil guide so headings are never blank before being inked */}
            <g>
              {line.strokes.map((stroke) => (
                <path
                  key={`guide-${stroke.key}`}
                  d={stroke.d}
                  transform={stroke.transform || undefined}
                  stroke={stroke.color}
                  strokeWidth={stroke.strokeWidth * 0.34}
                  strokeOpacity={0.14}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
            </g>

            {/* True progressive ink strokes drawn directly behind the nib */}
            <g>
              {line.strokes.map((stroke, strokeIndex) => {
                const flatIndex = lineIndex * 10000 + strokeIndex
                return (
                  <path
                    key={stroke.key}
                    ref={(el) => {
                      if (el) {
                        pathMapRef.current.set(flatIndex, el)
                      } else {
                        pathMapRef.current.delete(flatIndex)
                      }
                    }}
                    d={stroke.d}
                    transform={stroke.transform || undefined}
                    stroke={stroke.color}
                    strokeWidth={stroke.strokeWidth}
                    strokeOpacity={0}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                )
              })}
            </g>
          </svg>
        </span>
      ))}
    </HeadingTag>
  )
}
