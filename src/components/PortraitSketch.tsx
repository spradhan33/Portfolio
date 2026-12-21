import { useEffect, useId, useRef } from 'react'
import { EraserCursor } from './EraserCursor'
import { PencilCursor } from './PencilCursor'

interface SketchStroke {
  d: string
  width: number
  /** Normalized position within Phase A (0..1) */
  start: number
  end: number
}

const DRAW_DURATION_MS = 5200
const HOLD_DURATION_MS = 5000
const ERASE_DURATION_MS = 3400
const CYCLE_DURATION_MS =
  DRAW_DURATION_MS + HOLD_DURATION_MS + ERASE_DURATION_MS

/**
 * Ordered graphite sketch mask paths in normalized 1000 × 1000 coordinates:
 *   1. Face & head
 *   2. Upper body & blazer
 *   3. Chair
 *   4. Laptop
 *   5. Hands, wristwatch & table
 *   6. Coffee cup & saucer
 *   7. Final fine shading & cross-hatching sweep
 */
const SKETCH_STROKES: SketchStroke[] = [
  // 1. Face & head
  {
    d: 'M 448 168 C 462 110, 520 68, 588 76 C 642 84, 672 124, 666 184 C 660 220, 646 196, 636 168 C 600 132, 520 128, 476 170 C 460 198, 444 218, 448 168',
    width: 96,
    start: 0.0,
    end: 0.09,
  },
  {
    d: 'M 468 206 C 495 198, 526 202, 548 216 M 566 216 C 594 202, 622 200, 646 210 M 478 228 L 538 228 M 574 228 L 632 226 M 552 214 C 550 246, 536 266, 558 274 C 574 276, 580 264, 574 248',
    width: 72,
    start: 0.08,
    end: 0.16,
  },
  {
    d: 'M 454 248 C 446 276, 466 318, 502 338 C 542 356, 598 352, 636 322 C 662 298, 676 260, 666 232 M 514 294 C 542 288, 574 288, 606 294 M 506 316 C 542 336, 586 334, 618 310',
    width: 86,
    start: 0.15,
    end: 0.24,
  },

  // 2. Upper body — neck, collar, shoulders, blazer & pocket square
  {
    d: 'M 514 344 C 520 398, 532 454, 560 470 C 596 474, 628 424, 642 338 M 486 392 C 440 432, 396 472, 386 558 M 656 342 C 708 386, 756 422, 818 446',
    width: 122,
    start: 0.24,
    end: 0.32,
  },
  {
    d: 'M 518 378 C 472 486, 444 612, 434 738 M 648 352 C 698 442, 650 564, 612 720 M 498 446 C 510 564, 508 668, 514 762 M 648 548 C 674 522, 708 514, 738 510 M 640 594 C 668 584, 702 580, 728 574',
    width: 144,
    start: 0.31,
    end: 0.4,
  },
  {
    d: 'M 388 532 C 350 612, 304 662, 274 714 M 804 456 C 858 564, 902 686, 906 790 C 908 836, 846 862, 754 858 C 696 854, 636 838, 594 824',
    width: 144,
    start: 0.39,
    end: 0.46,
  },

  // 3. Chair behind
  {
    d: 'M 886 566 C 938 552, 976 564, 974 624 C 968 726, 946 842, 916 950',
    width: 118,
    start: 0.46,
    end: 0.54,
  },

  // 4. Laptop body, screen & keyboard
  {
    d: 'M 22 600 C 110 610, 200 622, 266 634 L 328 878 C 232 868, 128 852, 48 824 Z',
    width: 126,
    start: 0.54,
    end: 0.64,
  },
  {
    d: 'M 102 698 L 222 764 M 298 852 C 362 848, 434 838, 502 824 M 322 878 C 388 868, 444 854, 496 838',
    width: 102,
    start: 0.63,
    end: 0.7,
  },

  // 5. Hands, wristwatch & table
  {
    d: 'M 284 748 C 322 742, 344 776, 356 806 M 342 802 C 368 748, 424 726, 476 742 C 504 750, 526 762, 542 770',
    width: 102,
    start: 0.7,
    end: 0.77,
  },
  {
    d: 'M 526 768 C 542 742, 578 742, 588 770 C 594 794, 564 816, 536 800 M 30 842 C 118 890, 286 958, 502 972 C 656 980, 774 960, 810 906 C 824 880, 804 862, 766 854',
    width: 114,
    start: 0.76,
    end: 0.84,
  },

  // 6. Coffee cup, handle & saucer
  {
    d: 'M 474 832 C 516 820, 574 820, 608 834 C 606 882, 586 916, 540 916 C 494 916, 472 882, 474 832 M 604 854 C 636 842, 650 868, 634 892 C 622 908, 602 908, 590 898',
    width: 96,
    start: 0.84,
    end: 0.89,
  },
  {
    d: 'M 442 902 C 474 928, 606 932, 646 902 C 624 942, 472 946, 442 902',
    width: 88,
    start: 0.88,
    end: 0.92,
  },

  // 7. Final shading & cross-hatching sweep
  {
    d: 'M 20 80 L 980 20 M 20 260 L 980 140 M 20 440 L 980 300 M 20 620 L 980 480 M 20 800 L 980 660 M 20 960 L 980 840',
    width: 240,
    start: 0.91,
    end: 0.99,
  },
]

// Broad overlapping zig-zag eraser path sweeping cleanly across the entire 1000×1000 canvas
const ERASE_SWEEP_PATH =
  'M 960 60 L 120 130 L 950 265 L 60 365 L 970 500 L 40 615 L 970 735 L 30 855 L 960 950 L 80 995'

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

interface PortraitSketchProps {
  className?: string
}

/**
 * Continuous auto-looping pencil-drawing & erasing animation of Satyabrata's
 * portrait rendered directly onto the warm dotted notebook background with a
 * true transparent-background PNG (no card, border, shadow, or white box).
 *
 * Cycle:
 *   Phase A (5.2s): Progressive pencil drawing with HB pencil cursor
 *   Phase B (5.0s): Completed portrait hold, tools hidden
 *   Phase C (3.4s): Progressive zig-zag erasing with block eraser cursor
 *   Phase D: Immediately repeats indefinitely, independent of scrolling
 */
export function PortraitSketch({ className = '' }: PortraitSketchProps) {
  const uid = useId().replace(/:/g, '')
  const maskId = `portrait-sketch-mask-${uid}`

  const wrapperRef = useRef<HTMLDivElement>(null)
  const drawPathRefs = useRef<(SVGPathElement | null)[]>([])
  const fullFillRectRef = useRef<SVGRectElement>(null)
  const erasePathRef = useRef<SVGPathElement>(null)
  const pencilRef = useRef<HTMLDivElement>(null)
  const eraserRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const drawPaths = drawPathRefs.current
    const drawLengths = drawPaths.map((path) => {
      if (!path) return 100
      try {
        return Math.max(1, path.getTotalLength())
      } catch {
        return 100
      }
    })

    let eraseLength = 4000
    if (erasePathRef.current) {
      try {
        eraseLength = Math.max(1, erasePathRef.current.getTotalLength())
      } catch {
        eraseLength = 4000
      }
    }

    function resetMaskHidden() {
      drawPaths.forEach((path, i) => {
        if (!path) return
        path.style.strokeDasharray = `${drawLengths[i]}`
        path.style.strokeDashoffset = `${drawLengths[i]}`
      })
      if (fullFillRectRef.current) {
        fullFillRectRef.current.style.opacity = '0'
      }
      if (erasePathRef.current) {
        erasePathRef.current.style.strokeDasharray = `${eraseLength}`
        erasePathRef.current.style.strokeDashoffset = `${eraseLength}`
      }
    }

    function showCompletedStatic() {
      drawPaths.forEach((path, i) => {
        if (!path) return
        path.style.strokeDasharray = `${drawLengths[i]}`
        path.style.strokeDashoffset = '0'
      })
      if (fullFillRectRef.current) {
        fullFillRectRef.current.style.opacity = '1'
      }
      if (erasePathRef.current) {
        erasePathRef.current.style.strokeDasharray = `${eraseLength}`
        erasePathRef.current.style.strokeDashoffset = `${eraseLength}`
      }
      if (pencilRef.current) pencilRef.current.style.opacity = '0'
      if (eraserRef.current) eraserRef.current.style.opacity = '0'
    }

    function renderFrame(elapsedMs: number) {
      const cycleTime = elapsedMs % CYCLE_DURATION_MS
      const rect = wrapper!.getBoundingClientRect()
      const w = rect.width
      const h = rect.height

      const pencil = pencilRef.current
      const eraser = eraserRef.current

      // Phase A — Pencil drawing (0 -> DRAW_DURATION_MS)
      if (cycleTime < DRAW_DURATION_MS) {
        const rawP = cycleTime / DRAW_DURATION_MS
        const wobble =
          rawP > 0 && rawP < 1 ? Math.sin(rawP * Math.PI * 5) * 0.008 : 0
        const p = clamp01(rawP + wobble)

        if (erasePathRef.current) {
          erasePathRef.current.style.strokeDashoffset = `${eraseLength}`
        }

        let activePoint: { x: number; y: number } | null = null

        for (let i = 0; i < SKETCH_STROKES.length; i++) {
          const stroke = SKETCH_STROKES[i]
          const path = drawPaths[i]
          if (!path) continue

          const local = clamp01(
            (p - stroke.start) / Math.max(0.001, stroke.end - stroke.start),
          )
          const drawn = drawLengths[i] * local
          path.style.strokeDashoffset = `${drawLengths[i] - drawn}`

          if (p >= stroke.start && p <= stroke.end) {
            try {
              const pt = path.getPointAtLength(drawn)
              activePoint = {
                x: (pt.x / 1000) * w,
                y: (pt.y / 1000) * h,
              }
            } catch {
              // Skip if geometry unavailable
            }
          }
        }

        if (fullFillRectRef.current) {
          const settle = clamp01((p - 0.95) / 0.05)
          fullFillRectRef.current.style.opacity = `${settle}`
        }

        if (eraser) eraser.style.opacity = '0'

        if (pencil && activePoint && w > 0 && h > 0) {
          const tilt = Math.sin(rawP * Math.PI * 28) * 2.2
          const jitterX = Math.cos(rawP * Math.PI * 42) * 1.1
          const jitterY = Math.sin(rawP * Math.PI * 38) * 1.1
          pencil.style.opacity = '1'
          pencil.style.transform = `translate3d(${activePoint.x + jitterX}px, ${activePoint.y + jitterY}px, 0) translate(-7.58%, -92.42%) rotate(${tilt}deg)`
        } else if (pencil) {
          pencil.style.opacity = '0'
        }
        return
      }

      // Phase B — Completed illustration hold (exact 5 seconds)
      if (cycleTime < DRAW_DURATION_MS + HOLD_DURATION_MS) {
        showCompletedStatic()
        return
      }

      // Phase C — Progressive erasing sweep
      const eraseT = clamp01(
        (cycleTime - DRAW_DURATION_MS - HOLD_DURATION_MS) / ERASE_DURATION_MS,
      )
      const easedErase =
        eraseT < 0.5
          ? 2 * eraseT * eraseT
          : 1 - Math.pow(-2 * eraseT + 2, 2) / 2

      if (pencil) pencil.style.opacity = '0'

      if (fullFillRectRef.current) {
        fullFillRectRef.current.style.opacity = '1'
      }

      const erasePath = erasePathRef.current
      if (erasePath) {
        const erasedDist = eraseLength * easedErase
        erasePath.style.strokeDashoffset = `${eraseLength - erasedDist}`

        if (eraser && eraseT > 0.004 && eraseT < 0.996 && w > 0 && h > 0) {
          try {
            const pt = erasePath.getPointAtLength(erasedDist)
            const scrubX = Math.sin(eraseT * Math.PI * 44) * 2.4
            const scrubY = Math.cos(eraseT * Math.PI * 38) * 1.6
            const tilt = Math.sin(eraseT * Math.PI * 26) * 4
            eraser.style.opacity = '1'
            eraser.style.transform = `translate3d(${(pt.x / 1000) * w + scrubX}px, ${(pt.y / 1000) * h + scrubY}px, 0) translate(-25%, -80.56%) rotate(${tilt}deg)`
          } catch {
            eraser.style.opacity = '0'
          }
        } else if (eraser) {
          eraser.style.opacity = '0'
        }
      }
    }

    let rafId: number | null = null
    let startTime = 0

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    function tick(now: number) {
      if (!startTime) startTime = now
      renderFrame(now - startTime)
      rafId = window.requestAnimationFrame(tick)
    }

    function startLoop() {
      stopLoop()
      if (reducedMotionQuery.matches) {
        showCompletedStatic()
        return
      }
      resetMaskHidden()
      startTime = 0
      rafId = window.requestAnimationFrame(tick)
    }

    startLoop()
    reducedMotionQuery.addEventListener('change', startLoop)

    return () => {
      stopLoop()
      reducedMotionQuery.removeEventListener('change', startLoop)
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      className={`relative aspect-square w-full overflow-visible ${className}`}
    >
      {/* True transparent-background PNG drawn straight onto the page paper */}
      <svg
        viewBox="0 0 1000 1000"
        className="block h-full w-full"
        role="img"
        aria-label="Pencil sketch portrait of Satyabrata Pradhan sitting at a table with a laptop and coffee cup"
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1000"
            height="1000"
          >
            {/* Black base keeps the canvas blank at start of each draw phase */}
            <rect x="0" y="0" width="1000" height="1000" fill="black" />

            {/* White drawing strokes reveal the actual graphite lines */}
            {SKETCH_STROKES.map((stroke, index) => (
              <path
                key={index}
                ref={(el) => {
                  drawPathRefs.current[index] = el
                }}
                d={stroke.d}
                fill="none"
                stroke="white"
                strokeWidth={stroke.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {/* Guarantees 100% fidelity once drawing completes */}
            <rect
              ref={fullFillRectRef}
              x="0"
              y="0"
              width="1000"
              height="1000"
              fill="white"
              opacity="0"
            />

            {/* Broad black zig-zag stroke progressively erases the portrait in Phase C */}
            <path
              ref={erasePathRef}
              d={ERASE_SWEEP_PATH}
              fill="none"
              stroke="black"
              strokeWidth="250"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>

        <image
          href="/images/portrait-sketch.png"
          x="0"
          y="0"
          width="1000"
          height="1000"
          preserveAspectRatio="xMidYMid meet"
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Small realistic HB graphite pencil during Phase A */}
      <div
        ref={pencilRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-20 opacity-0 will-change-transform motion-reduce:hidden"
        style={{
          transformOrigin: '7.58% 92.42%',
          transition: 'opacity 140ms ease-out',
        }}
      >
        <PencilCursor className="h-[52px] w-[52px] sm:h-[60px] sm:w-[60px]" />
      </div>

      {/* Small realistic block eraser during Phase C */}
      <div
        ref={eraserRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-20 opacity-0 will-change-transform motion-reduce:hidden"
        style={{
          transformOrigin: '25% 80.56%',
          transition: 'opacity 140ms ease-out',
        }}
      >
        <EraserCursor className="h-[42px] w-[56px] sm:h-[48px] sm:w-[64px]" />
      </div>
    </div>
  )
}
