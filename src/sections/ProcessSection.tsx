import { useCallback, useEffect, useRef, useState } from 'react'
import { EditorialArrow, EditorialBow } from '../components/BowAndArrow'
import { ProcessIllustration } from '../components/ProcessIllustrations'
import { ScrollWriteHeading } from '../components/ScrollWrite'
import { PROCESS_CONTENT } from '../data/process'

// Bow dimensions (+38% larger than the original 42×68)
const BOW_W = 58
const BOW_NOCK_X = (15 / 42) * BOW_W // ~20.7px from bow left edge

// Drag physics in screen pixels
const MAX_PULL_PX = 28
const MIN_LAUNCH_PULL_PX = 10

// Desktop continuous horizontal flight — zero pauses between steps
const FLIGHT_DURATION_MS = 2200
const RESET_HOLD_MS = 550
const RESET_FADE_MS = 260
const TOTAL_SHOT_MS = FLIGHT_DURATION_MS + RESET_HOLD_MS + RESET_FADE_MS

// Mobile continuous vertical flight — zero pauses between steps
const MOBILE_FLIGHT_MS = 1850
const MOBILE_HOLD_MS = 750
const MOBILE_RESET_MS = 380
const MOBILE_TOTAL_MS = MOBILE_FLIGHT_MS + MOBILE_HOLD_MS + MOBILE_RESET_MS

// Deterministic subtle ink/graphite speck trajectories for mobile line breaks
const INK_FRAGMENTS = [
  { dx: -22, dy: 12, rot: -32, w: 6, h: 1.5, color: 'bg-ink/75' },
  { dx: 20, dy: 14, rot: 28, w: 5, h: 1.5, color: 'bg-ink/70' },
  { dx: -13, dy: 22, rot: -55, w: 3, h: 3, color: 'bg-ink/55' },
  { dx: 14, dy: 24, rot: 46, w: 2.5, h: 2.5, color: 'bg-muted/75' },
  { dx: -30, dy: 6, rot: -18, w: 4, h: 1.2, color: 'bg-accent/70' },
  { dx: 28, dy: 8, rot: 16, w: 4, h: 1.2, color: 'bg-ink/50' },
] as const

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function clamp01(value: number) {
  return clamp(value, 0, 1)
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

type ShotPhase = 'ready' | 'dragging' | 'rebounding' | 'flying'

export function ProcessSection() {
  const { eyebrow, annotation, paragraph, stages } = PROCESS_CONTENT
  const sectionRef = useRef<HTMLElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const railRefs = useRef<(HTMLDivElement | null)[]>([])
  const connectorFillRefs = useRef<(HTMLSpanElement | null)[]>([])

  // Desktop bow & arrow refs (horizontal)
  const bowWrapRef = useRef<HTMLDivElement>(null)
  const stringRef = useRef<SVGPathElement>(null)
  const upperLimbRef = useRef<SVGPathElement>(null)
  const lowerLimbRef = useRef<SVGPathElement>(null)
  const tensionRef = useRef<SVGPathElement>(null)
  const arrowWrapRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<SVGLineElement>(null)

  // Mobile bow & arrow refs (rotated 90° to shoot vertically down center)
  const mobileBowRef = useRef<HTMLDivElement>(null)
  const mobileStringRef = useRef<SVGPathElement>(null)
  const mobileUpperRef = useRef<SVGPathElement>(null)
  const mobileLowerRef = useRef<SVGPathElement>(null)
  const mobileTensionRef = useRef<SVGPathElement>(null)
  const mobileArrowWrapRef = useRef<HTMLDivElement>(null)
  const mobileTrailRef = useRef<SVGLineElement>(null)
  const fragmentRefs = useRef<(HTMLSpanElement | null)[][]>([[], [], [], []])

  const phaseRef = useRef<ShotPhase>('ready')
  const dragStartRef = useRef({ x: 0, y: 0 })
  const dragPointerIdRef = useRef<number | null>(null)
  const pullRef = useRef(0)
  const rafRef = useRef<number | null>(null)

  const [hasShot, setHasShot] = useState(false)
  const [isDraggingUI, setIsDraggingUI] = useState(false)
  const [isFlyingUI, setIsFlyingUI] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [brokenLines, setBrokenLines] = useState<boolean[]>([
    false,
    false,
    false,
    false,
  ])
  const [reachedStep, setReachedStep] = useState(() => {
    if (typeof window === 'undefined') return -1
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 3
      : -1
  })
  const [activeStep, setActiveStep] = useState(-1)

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const applyBowVisuals = useCallback((pullPx: number) => {
    const pullVb = (pullPx / BOW_W) * 42
    const tipShift = pullVb * 0.22
    const tipX = 15 - tipShift
    const midX = 15 - pullVb
    const tensionOpacity = clamp01(Math.abs(pullPx) / MAX_PULL_PX) * 0.72

    const strD = `M ${tipX} 6 L ${midX} 34 L ${tipX} 62`
    const upD = `M 27 34 C 31 24, ${30 - tipShift * 0.5} 14, ${19 - tipShift * 0.8} 8 C ${17 - tipShift * 0.9} 7, ${tipX + 0.6} 6.4, ${tipX} 6`
    const lowD = `M 27 34 C 31 44, ${30 - tipShift * 0.5} 54, ${19 - tipShift * 0.8} 60 C ${17 - tipShift * 0.9} 61, ${tipX + 0.6} 61.6, ${tipX} 62`

    // Desktop bow
    stringRef.current?.setAttribute('d', strD)
    upperLimbRef.current?.setAttribute('d', upD)
    lowerLimbRef.current?.setAttribute('d', lowD)
    tensionRef.current?.setAttribute('stroke-opacity', `${tensionOpacity}`)

    // Mobile rotated bow
    mobileStringRef.current?.setAttribute('d', strD)
    mobileUpperRef.current?.setAttribute('d', upD)
    mobileLowerRef.current?.setAttribute('d', lowD)
    mobileTensionRef.current?.setAttribute('stroke-opacity', `${tensionOpacity}`)

    const isDesktop =
      typeof window !== 'undefined' ? window.innerWidth >= 1024 : true

    // Desktop horizontal arrow nocked onto bowstring
    const arrowWrap = arrowWrapRef.current
    if (arrowWrap && isDesktop) {
      const arrowTipX = BOW_NOCK_X - pullPx + 66
      arrowWrap.style.opacity = '1'
      arrowWrap.style.transform = `translate3d(${arrowTipX}px, -50%, 0) translateX(-97.14%)`
    }

    // Mobile vertical arrow nocked onto rotated horizontal bowstring (pointing straight down)
    const mobileArrow = mobileArrowWrapRef.current
    const mobileBow = mobileBowRef.current
    const timelineEl = timelineRef.current
    if (mobileArrow && mobileBow && timelineEl && !isDesktop) {
      const tRect = timelineEl.getBoundingClientRect()
      const bRect = mobileBow.getBoundingClientRect()
      const bowTop = bRect.top - tRect.top
      // Bow center sits inside rotated 58px height; nock pulls upward (-pullPx)
      const nockY = bowTop + 21 - pullPx
      const tipY = nockY + 62
      mobileArrow.style.opacity = '1'
      mobileArrow.style.transform = `translate3d(-50%, ${tipY}px, 0) rotate(90deg) translateX(-33px)`
    }
  }, [])

  const setConnectors = useCallback(
    (p0: number, p1: number, p2: number, p3: number) => {
      const vals = [p0, p1, p2, p3]
      vals.forEach((v, idx) => {
        const el = connectorFillRefs.current[idx]
        if (el) el.style.transform = `scaleX(${clamp01(v)})`
      })
    },
    [],
  )

  const alignDesktopAxis = useCallback(() => {
    const timelineEl = timelineRef.current
    const bowWrap = bowWrapRef.current
    const arrowWrap = arrowWrapRef.current
    if (!timelineEl || !bowWrap || !arrowWrap) return null

    const tRect = timelineEl.getBoundingClientRect()
    const stepX: number[] = []
    let axisY = 52

    for (let i = 0; i < railRefs.current.length; i++) {
      const rail = railRefs.current[i]
      if (!rail) return null
      const r = rail.getBoundingClientRect()
      stepX.push(r.left - tRect.left + 4)
      if (i === 0) axisY = r.top - tRect.top + r.height / 2
    }

    const lastRail = railRefs.current[railRefs.current.length - 1]
    const endX = lastRail
      ? lastRail.getBoundingClientRect().right - tRect.left - 4
      : stepX[stepX.length - 1]

    bowWrap.style.top = `${axisY}px`
    arrowWrap.style.top = `${axisY}px`

    return { axisY, stepX, endX }
  }, [])

  const resetReadyPose = useCallback(() => {
    stopRaf()
    phaseRef.current = 'ready'
    pullRef.current = 0
    setIsDraggingUI(false)
    setIsFlyingUI(false)
    trailRef.current?.setAttribute('stroke-opacity', '0')
    mobileTrailRef.current?.setAttribute('stroke-opacity', '0')
    alignDesktopAxis()
    applyBowVisuals(0)
  }, [alignDesktopAxis, applyBowVisuals, stopRaf])

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )

    if (reducedMotionQuery.matches) {
      setConnectors(1, 1, 1, 1)
    } else {
      setConnectors(0, 0, 0, 0)
    }

    alignDesktopAxis()
    applyBowVisuals(0)

    function handleResize() {
      alignDesktopAxis()
      if (phaseRef.current === 'ready') {
        applyBowVisuals(0)
      }
    }

    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      stopRaf()
      window.removeEventListener('resize', handleResize)
    }
  }, [alignDesktopAxis, applyBowVisuals, setConnectors, stopRaf])

  const springBack = useCallback(
    (fromPull: number) => {
      stopRaf()
      phaseRef.current = 'rebounding'
      setIsDraggingUI(false)
      let start = 0

      function tick(now: number) {
        if (!start) start = now
        const p = clamp01((now - start) / 280)
        const currentPull = fromPull * (1 - easeOutCubic(p))
        pullRef.current = currentPull
        applyBowVisuals(currentPull)

        if (p < 1) {
          rafRef.current = window.requestAnimationFrame(tick)
        } else {
          resetReadyPose()
        }
      }

      rafRef.current = window.requestAnimationFrame(tick)
    },
    [applyBowVisuals, resetReadyPose, stopRaf],
  )

  const launchArrow = useCallback(
    (releasePull: number) => {
      if (phaseRef.current === 'flying') return

      stopRaf()
      phaseRef.current = 'flying'
      setIsDraggingUI(false)
      setIsFlyingUI(true)
      setHasShot(true)
      setAnnouncement(
        'Arrow launched across Understand, Explore, Build, and Improve.',
      )

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (reducedMotion) {
        setReachedStep(3)
        setActiveStep(-1)
        setConnectors(1, 1, 1, 1)
        phaseRef.current = 'ready'
        setIsFlyingUI(false)
        return
      }

      const isDesktopStart = window.innerWidth >= 1024
      setReachedStep(-1)
      setActiveStep(-1)
      setBrokenLines([false, false, false, false])
      setConnectors(0, 0, 0, 0)

      let startTime = 0
      let lastReached = -1
      let lastActive = -1
      const brokenSoFar = [false, false, false, false]

      function syncStep(reached: number, active: number) {
        if (reached !== lastReached) {
          lastReached = reached
          setReachedStep(reached)
        }
        if (active !== lastActive) {
          lastActive = active
          setActiveStep(active)
        }
      }

      function updateStringVibration(elapsed: number) {
        if (elapsed <= 520) {
          const vp = elapsed / 520
          const vibr = Math.exp(-vp * 5.6) * Math.cos(vp * Math.PI * 5)
          const pullNow = releasePull * vibr
          const pullVb = (pullNow / BOW_W) * 42
          const tipShift = pullVb * 0.22
          const tipX = 15 - tipShift
          const midX = 15 - pullVb
          const strD = `M ${tipX} 6 L ${midX} 34 L ${tipX} 62`
          stringRef.current?.setAttribute('d', strD)
          mobileStringRef.current?.setAttribute('d', strD)
          tensionRef.current?.setAttribute('stroke-opacity', '0')
          mobileTensionRef.current?.setAttribute('stroke-opacity', '0')
        } else {
          const rest = 'M 15 6 L 15 34 L 15 62'
          stringRef.current?.setAttribute('d', rest)
          mobileStringRef.current?.setAttribute('d', rest)
        }
      }

      // ---- MOBILE: vertical downward arrow breaking all 4 divider lines sequentially ----
      if (!isDesktopStart) {
        const timelineEl = timelineRef.current
        const mobileBow = mobileBowRef.current
        const mobileArrow = mobileArrowWrapRef.current
        if (!timelineEl || !mobileBow || !mobileArrow) {
          resetReadyPose()
          return
        }

        function mobileTick(now: number) {
          if (!startTime) startTime = now
          const elapsed = Math.min(MOBILE_TOTAL_MS, now - startTime)
          updateStringVibration(elapsed)

          const tRect = timelineEl!.getBoundingClientRect()
          const bRect = mobileBow!.getBoundingClientRect()
          const railY = railRefs.current.map((el) => {
            if (!el) return 0
            const r = el.getBoundingClientRect()
            return r.top - tRect.top + r.height / 2
          })

          const startTipY = bRect.top - tRect.top + 21 - releasePull + 62
          const endTipY = railY[railY.length - 1] + 54

          if (elapsed <= MOBILE_FLIGHT_MS) {
            const rawP = clamp01(elapsed / MOBILE_FLIGHT_MS)
            const p = rawP * 0.9 + easeInOutSine(rawP) * 0.1
            const tipY = startTipY + (endTipY - startTipY) * p

            mobileArrow!.style.opacity = '1'
            mobileArrow!.style.transform = `translate3d(-50%, ${tipY}px, 0) rotate(90deg) translateX(-33px)`
            mobileTrailRef.current?.setAttribute(
              'stroke-opacity',
              `${Math.sin(p * Math.PI) * 0.42}`,
            )

            // Crack & split each horizontal divider line right as the arrowhead impacts it
            let changed = false
            let reached = -1
            for (let i = 0; i < railY.length; i++) {
              if (tipY >= railY[i]) {
                reached = i
                if (!brokenSoFar[i]) {
                  brokenSoFar[i] = true
                  changed = true
                  // Trigger subtle outward graphite/ink fragment burst via Web Animations API
                  fragmentRefs.current[i].forEach((el, fIdx) => {
                    if (!el || typeof el.animate !== 'function') return
                    const frag = INK_FRAGMENTS[fIdx]
                    el.animate(
                      [
                        {
                          transform: 'translate(-50%, -50%) translate3d(0, 0, 0) rotate(0deg) scale(1)',
                          opacity: 0.95,
                        },
                        {
                          transform: `translate(-50%, -50%) translate3d(${frag.dx * 0.6}px, ${frag.dy * 0.45}px, 0) rotate(${frag.rot * 0.6}deg) scale(0.95)`,
                          opacity: 0.8,
                          offset: 0.4,
                        },
                        {
                          transform: `translate(-50%, -50%) translate3d(${frag.dx}px, ${frag.dy}px, 0) rotate(${frag.rot}deg) scale(0.5)`,
                          opacity: 0,
                        },
                      ],
                      {
                        duration: 500,
                        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                        fill: 'forwards',
                      },
                    )
                  })
                }
              }
            }
            if (changed) {
              setBrokenLines([...brokenSoFar])
            }
            syncStep(reached, reached)
          } else if (elapsed <= MOBILE_FLIGHT_MS + MOBILE_HOLD_MS) {
            // Arrow clears line 04 and gently fades out while all 4 broken lines remain visible
            const fadeOut = clamp01(
              (elapsed - MOBILE_FLIGHT_MS) / 280,
            )
            mobileArrow!.style.opacity = `${1 - fadeOut}`
            mobileTrailRef.current?.setAttribute('stroke-opacity', '0')
            syncStep(3, 3)
          } else {
            // Smoothly heal all 4 divider lines and fade arrow back onto bowstring
            const resetT = clamp01(
              (elapsed - MOBILE_FLIGHT_MS - MOBILE_HOLD_MS) / MOBILE_RESET_MS,
            )
            if (resetT > 0.05 && brokenSoFar.some(Boolean)) {
              for (let i = 0; i < 4; i++) brokenSoFar[i] = false
              setBrokenLines([false, false, false, false])
            }
            syncStep(3, -1)
            mobileArrow!.style.transform = `translate3d(-50%, ${bRect.top - tRect.top + 21 + 62}px, 0) rotate(90deg) translateX(-33px)`
            mobileArrow!.style.opacity = `${easeOutCubic(resetT)}`
          }

          if (elapsed < MOBILE_TOTAL_MS) {
            rafRef.current = window.requestAnimationFrame(mobileTick)
          } else {
            phaseRef.current = 'ready'
            setIsFlyingUI(false)
            setAnnouncement('Reached Improve. Pull the bowstring again to replay.')
            pullRef.current = 0
            applyBowVisuals(0)
          }
        }

        rafRef.current = window.requestAnimationFrame(mobileTick)
        return
      }

      // ---- DESKTOP: unchanged continuous horizontal arrow flight ----
      function desktopTick(now: number) {
        if (!startTime) startTime = now
        const elapsed = Math.min(TOTAL_SHOT_MS, now - startTime)
        updateStringVibration(elapsed)

        if (elapsed <= FLIGHT_DURATION_MS) {
          const rawP = clamp01(elapsed / FLIGHT_DURATION_MS)
          const p = rawP * 0.86 + easeInOutSine(rawP) * 0.14

          const axis = alignDesktopAxis()
          const arrowWrap = arrowWrapRef.current
          const trailEl = trailRef.current
          if (axis && arrowWrap) {
            const startTip = BOW_NOCK_X - releasePull + 66
            const tipX = startTip + (axis.endX - startTip) * p

            arrowWrap.style.opacity = '1'
            arrowWrap.style.transform = `translate3d(${tipX}px, -50%, 0) translateX(-97.14%)`
            trailEl?.setAttribute(
              'stroke-opacity',
              `${Math.sin(p * Math.PI) * 0.42}`,
            )

            let reached = -1
            for (let i = 0; i < axis.stepX.length; i++) {
              if (tipX >= axis.stepX[i]) reached = i
            }
            syncStep(reached, reached)

            const c0 = clamp01(
              (tipX - axis.stepX[0]) / Math.max(1, axis.stepX[1] - axis.stepX[0]),
            )
            const c1 = clamp01(
              (tipX - axis.stepX[1]) / Math.max(1, axis.stepX[2] - axis.stepX[1]),
            )
            const c2 = clamp01(
              (tipX - axis.stepX[2]) / Math.max(1, axis.stepX[3] - axis.stepX[2]),
            )
            const c3 = clamp01(
              (tipX - axis.stepX[3]) / Math.max(1, axis.endX - axis.stepX[3]),
            )
            setConnectors(c0, c1, c2, c3)
          }
        } else if (elapsed <= FLIGHT_DURATION_MS + RESET_HOLD_MS) {
          setConnectors(1, 1, 1, 1)
          syncStep(3, 3)
          trailRef.current?.setAttribute('stroke-opacity', '0')
        } else {
          const fadeT = clamp01(
            (elapsed - FLIGHT_DURATION_MS - RESET_HOLD_MS) / RESET_FADE_MS,
          )
          syncStep(3, -1)
          trailRef.current?.setAttribute('stroke-opacity', '0')
          if (arrowWrapRef.current) {
            if (fadeT < 0.5) {
              arrowWrapRef.current.style.opacity = `${1 - fadeT * 2}`
            } else {
              const returnOpacity = (fadeT - 0.5) * 2
              const restTip = BOW_NOCK_X + 66
              arrowWrapRef.current.style.transform = `translate3d(${restTip}px, -50%, 0) translateX(-97.14%)`
              arrowWrapRef.current.style.opacity = `${returnOpacity}`
            }
          }
        }

        if (elapsed < TOTAL_SHOT_MS) {
          rafRef.current = window.requestAnimationFrame(desktopTick)
        } else {
          phaseRef.current = 'ready'
          setIsFlyingUI(false)
          setAnnouncement('Reached Improve. Pull the bowstring again to replay.')
          trailRef.current?.setAttribute('stroke-opacity', '0')
          pullRef.current = 0
          applyBowVisuals(0)
        }
      }

      rafRef.current = window.requestAnimationFrame(desktopTick)
    },
    [alignDesktopAxis, applyBowVisuals, resetReadyPose, setConnectors, stopRaf],
  )

  const triggerKeyboardShot = useCallback(() => {
    if (phaseRef.current === 'flying' || phaseRef.current === 'dragging') return
    stopRaf()
    phaseRef.current = 'dragging'
    setIsDraggingUI(true)
    setHasShot(true)

    let start = 0
    function drawTick(now: number) {
      if (!start) start = now
      const p = clamp01((now - start) / 560)
      const pull = easeInOutSine(p) * (MAX_PULL_PX * 0.9)
      pullRef.current = pull
      applyBowVisuals(pull)

      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(drawTick)
      } else {
        launchArrow(pull)
      }
    }

    rafRef.current = window.requestAnimationFrame(drawTick)
  }, [applyBowVisuals, launchArrow, stopRaf])

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (phaseRef.current === 'flying' || phaseRef.current === 'rebounding') {
      return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)

    dragPointerIdRef.current = event.pointerId
    dragStartRef.current = { x: event.clientX, y: event.clientY }
    phaseRef.current = 'dragging'
    pullRef.current = 0
    setIsDraggingUI(true)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    if (
      phaseRef.current !== 'dragging' ||
      dragPointerIdRef.current !== event.pointerId
    ) {
      return
    }

    event.preventDefault()
    const isDesktop = window.innerWidth >= 1024
    const backwardDx = dragStartRef.current.x - event.clientX
    // On mobile's horizontal downward-aiming bow, accept BOTH pulling left or pulling up!
    const backwardDy = dragStartRef.current.y - event.clientY
    const rawPull = isDesktop ? backwardDx : Math.max(backwardDx, backwardDy)
    const pull = clamp(rawPull, 0, MAX_PULL_PX)

    pullRef.current = pull
    applyBowVisuals(pull)
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (dragPointerIdRef.current !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    dragPointerIdRef.current = null
    const releasedPull = pullRef.current

    if (releasedPull >= MIN_LAUNCH_PULL_PX) {
      launchArrow(releasedPull)
    } else {
      springBack(releasedPull)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      triggerKeyboardShot()
    }
  }

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-heading"
      className="scroll-mt-20 overflow-x-clip border-t border-border"
    >
      <div className="container-editorial py-20 sm:py-24 lg:py-28">
        {/* Section header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-2.5 font-hand text-2xl leading-none text-ink">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>{eyebrow}</span>
            </p>

            <ScrollWriteHeading
              id="process-heading"
              order={2}
              className="mt-4 font-serif text-[clamp(2.25rem,4.6vw,3.75rem)] font-normal leading-[1.06] tracking-[-0.02em] text-charcoal"
              lines={[
                [
                  { text: 'From ', color: 'charcoal' },
                  { text: 'curiosity', italic: true, color: 'ink' },
                  { text: ' to', color: 'charcoal' },
                ],
                [
                  { text: 'something ', color: 'charcoal' },
                  {
                    text: 'real',
                    italic: true,
                    color: 'ink',
                    underline: true,
                  },
                  { text: '.', color: 'charcoal' },
                ],
              ]}
            />

            <p className="mt-5 max-w-[58ch] font-sans text-base leading-[1.7] text-muted sm:text-[1.0625rem]">
              {paragraph}
            </p>
          </div>

          <p className="font-hand text-2xl leading-none text-ink/80 lg:pb-1">
            {annotation}
          </p>
        </div>

        {/* Screen-reader live status */}
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>

        {/* Desktop interactive cue (unchanged) */}
        <div className="mt-12 hidden items-center gap-4 lg:flex">
          <p
            className={`font-hand text-xl leading-none text-ink transition-opacity duration-500 motion-reduce:animate-none ${
              hasShot
                ? 'opacity-45'
                : 'opacity-90 [animation:pulse_2.6s_ease-in-out_infinite]'
            }`}
          >
            {hasShot
              ? 'Pull again to replay →'
              : 'Pull the string & release to shoot →'}
          </p>
        </div>

        {/* Four-stage editorial timeline */}
        <div ref={timelineRef} className="relative mt-10 lg:mt-8 lg:pl-28">
          {/* ---- MOBILE/TABLET: horizontal bow rotated 90° centered above Step 01 ---- */}
          <div className="mb-14 flex flex-col items-center gap-2 lg:hidden">
            <div ref={mobileBowRef} className="relative">
              <button
                type="button"
                disabled={isFlyingUI}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown}
                aria-label="Pull and release the bowstring to shoot downward through the process steps"
                className={`relative flex h-[84px] w-[124px] touch-none select-none items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60 ${
                  isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div className="rotate-90">
                  <EditorialBow
                    stringRef={mobileStringRef}
                    upperLimbRef={mobileUpperRef}
                    lowerLimbRef={mobileLowerRef}
                    tensionRef={mobileTensionRef}
                    className="h-[104px] w-[64px] text-ink"
                  />
                </div>
              </button>
            </div>

            <p
              className={`text-center font-sans text-xs text-muted transition-opacity duration-500 motion-reduce:animate-none ${
                hasShot
                  ? 'opacity-50'
                  : 'opacity-90 [animation:pulse_2.6s_ease-in-out_infinite]'
              }`}
            >
              {isFlyingUI
                ? 'Follow the arrow…'
                : 'Pull & release to shoot'}
            </p>
          </div>

          {/* ---- MOBILE/TABLET: vertical arrow travelling straight down center axis ---- */}
          <div
            ref={mobileArrowWrapRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 z-20 will-change-transform motion-reduce:hidden lg:hidden"
            style={{
              transform: 'translate3d(-50%, 96px, 0) rotate(90deg) translateX(-33px)',
            }}
          >
            <EditorialArrow
              trailRef={mobileTrailRef}
              className="h-[14px] w-[70px] overflow-visible text-ink"
            />
          </div>

          {/* ---- DESKTOP: unchanged vertical bow in left gutter ---- */}
          <div
            ref={bowWrapRef}
            className="absolute left-0 z-30 hidden lg:block"
            style={{ top: '52px', transform: 'translate3d(0, -50%, 0)' }}
          >
            <button
              type="button"
              disabled={isFlyingUI}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              aria-label="Pull the bowstring left and release to launch the arrow across all four steps"
              className={`relative flex h-[108px] w-[72px] touch-none select-none items-center justify-start rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default ${
                isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <EditorialBow
                stringRef={stringRef}
                upperLimbRef={upperLimbRef}
                lowerLimbRef={lowerLimbRef}
                tensionRef={tensionRef}
                className="h-[94px] w-[58px] text-ink"
              />
            </button>
          </div>

          {/* ---- DESKTOP: unchanged horizontal arrow ---- */}
          <div
            ref={arrowWrapRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 z-20 hidden will-change-transform motion-reduce:hidden lg:block"
            style={{ top: '52px', transform: 'translate3d(0, -50%, 0)' }}
          >
            <EditorialArrow
              trailRef={trailRef}
              className="h-[14px] w-[70px] overflow-visible text-ink"
            />
          </div>

          <ol className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-10 md:gap-y-12 lg:grid-cols-4 lg:gap-7">
            {stages.map((stage, index) => {
              const isLast = index === stages.length - 1
              const isReached = reachedStep >= index
              const isCurrent = activeStep === index
              const isBroken = brokenLines[index]

              return (
                <li key={stage.number} className="group flex min-w-0 flex-col">
                  {/* Numeral paired with small technical illustration */}
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`origin-left font-serif text-[clamp(2.75rem,3.8vw,3.5rem)] font-normal leading-none tracking-[-0.02em] transition-[color,transform,opacity] duration-500 ease-out motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none group-hover:scale-[1.03] group-hover:text-charcoal ${
                        isCurrent
                          ? 'scale-[1.04] text-charcoal opacity-100'
                          : isReached
                            ? 'text-ink opacity-100'
                            : 'text-ink opacity-75'
                      }`}
                    >
                      {stage.number}
                    </span>

                    <ProcessIllustration
                      id={stage.illustration}
                      className={`h-9 w-16 shrink-0 transition-[color,transform,opacity] duration-500 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:-rotate-3 group-hover:text-ink ${
                        isCurrent
                          ? '-translate-y-0.5 text-ink opacity-100'
                          : isReached
                            ? 'text-ink/85 opacity-100'
                            : 'text-ink/60 opacity-80'
                      }`}
                    />
                  </div>

                  {/* Connector rail */}
                  <div
                    ref={(el) => {
                      railRefs.current[index] = el
                    }}
                    aria-hidden="true"
                    className="relative mt-4 flex h-3 items-center"
                  >
                    {/* MOBILE/TABLET: split-able horizontal divider line + subtle graphite fragments */}
                    <div className="relative flex h-px w-full items-center lg:hidden">
                      <span
                        className="h-px flex-1 origin-left bg-ink/55 transition-[transform,opacity] duration-300 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none"
                        style={{
                          transform: isBroken
                            ? 'translate3d(-12px, 1px, 0) rotate(2.2deg)'
                            : 'translate3d(0, 0, 0) rotate(0deg)',
                          opacity: isBroken ? 0.72 : 1,
                        }}
                      />
                      <span
                        className="h-px flex-1 origin-right bg-ink/55 transition-[transform,opacity] duration-300 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none"
                        style={{
                          transform: isBroken
                            ? 'translate3d(12px, 1px, 0) rotate(-2.2deg)'
                            : 'translate3d(0, 0, 0) rotate(0deg)',
                          opacity: isBroken ? 0.72 : 1,
                        }}
                      />

                      {/* Tiny subtle ink/graphite fragments bursting outward on impact */}
                      {INK_FRAGMENTS.map((frag, fragIdx) => (
                        <span
                          key={fragIdx}
                          ref={(el) => {
                            if (!fragmentRefs.current[index]) {
                              fragmentRefs.current[index] = []
                            }
                            fragmentRefs.current[index][fragIdx] = el
                          }}
                          className={`pointer-events-none absolute top-1/2 left-1/2 rounded-full opacity-0 ${frag.color} motion-reduce:hidden`}
                          style={{
                            width: `${frag.w}px`,
                            height: `${frag.h}px`,
                          }}
                        />
                      ))}
                    </div>

                    {/* DESKTOP: unchanged continuous horizontal connector rail */}
                    <div className="hidden w-full items-center gap-2 lg:flex">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full border transition-[background-color,border-color,transform] duration-400 motion-reduce:scale-100 motion-reduce:transition-none group-hover:border-ink group-hover:bg-ink ${
                          isCurrent
                            ? 'scale-125 border-accent bg-accent'
                            : isReached
                              ? 'border-ink bg-ink'
                              : 'border-ink/55 bg-paper'
                        }`}
                      />
                      <div className="relative flex h-px flex-1 items-center bg-border/80">
                        <span
                          ref={(el) => {
                            connectorFillRefs.current[index] = el
                          }}
                          className="absolute inset-0 origin-left bg-ink/75"
                          style={{ transform: 'scaleX(0)' }}
                        />
                      </div>
                      {isLast && (
                        <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
                          {isReached && (
                            <span className="absolute inset-0 rounded-full bg-accent/45 motion-reduce:hidden [animation:ping_2.8s_cubic-bezier(0,0,0.2,1)_infinite]" />
                          )}
                          <span
                            className={`relative h-1.5 w-1.5 rounded-full transition-colors duration-400 ${
                              isReached ? 'bg-accent' : 'bg-ink/40'
                            }`}
                          />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stage heading & handwritten subtitle */}
                  <div className="mt-5 flex items-baseline justify-between gap-2">
                    <h3
                      className={`font-serif text-[1.85rem] font-normal leading-tight transition-colors duration-400 ${
                        isCurrent ? 'text-ink' : 'text-charcoal'
                      }`}
                    >
                      {stage.title}
                    </h3>
                    <span className="font-hand text-lg leading-none text-ink/75">
                      {stage.note}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mt-3 max-w-[34ch] font-sans text-sm leading-[1.7] text-muted sm:text-[0.95rem]">
                    {stage.description}
                  </p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
