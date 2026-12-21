import { Brain, Coffee, Database, GitFork, Network } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface SkillNode {
  id: string
  label: string
  shortLabel: string
  lat: number
  lon: number
  icon: 'brain' | 'network' | 'coffee' | 'database' | 'gitfork'
}

const SKILL_NODES: SkillNode[] = [
  {
    id: 'ai-ml',
    label: 'Artificial Intelligence & Machine Learning',
    shortLabel: 'AI & ML',
    lat: 22,
    lon: 78,
    icon: 'brain',
  },
  {
    id: 'deep-learning',
    label: 'Deep Learning & Neural Networks',
    shortLabel: 'Deep Learning',
    lat: 48,
    lon: 14,
    icon: 'network',
  },
  {
    id: 'java',
    label: 'Java Programming',
    shortLabel: 'Java',
    lat: 39,
    lon: -96,
    icon: 'coffee',
  },
  {
    id: 'sql',
    label: 'SQL & Database Management',
    shortLabel: 'SQL & DBMS',
    lat: 34,
    lon: 136,
    icon: 'database',
  },
  {
    id: 'dsa',
    label: 'Data Structures & Problem Solving',
    shortLabel: 'DSA',
    lat: -16,
    lon: -54,
    icon: 'gitfork',
  },
]

// Subtle simplified geographic continent outlines [lat, lon]
const CONTINENTS: [number, number][][] = [
  // North America
  [
    [70, -162], [70, -135], [66, -110], [60, -95], [52, -78], [46, -62],
    [35, -75], [25, -81], [29, -95], [20, -97], [15, -88], [9, -78],
    [16, -93], [22, -106], [32, -117], [46, -124], [58, -137], [62, -155],
    [66, -166], [70, -162],
  ],
  // Greenland
  [
    [82, -32], [78, -18], [68, -26], [60, -44], [66, -54], [76, -64], [82, -46],
    [82, -32],
  ],
  // South America
  [
    [11, -74], [8, -60], [0, -50], [-6, -35], [-16, -39], [-24, -44],
    [-35, -56], [-48, -66], [-55, -68], [-46, -75], [-30, -72], [-18, -71],
    [-4, -81], [4, -77], [11, -74],
  ],
  // Europe
  [
    [36, -9], [43, -9], [48, -4], [53, 5], [59, 6], [64, 10], [70, 22],
    [68, 34], [58, 30], [50, 38], [45, 29], [40, 26], [38, 15], [43, 8],
    [36, -5], [36, -9],
  ],
  // Africa
  [
    [35, -6], [37, 10], [31, 32], [18, 40], [11, 51], [2, 46], [-12, 40],
    [-25, 34], [-34, 24], [-34, 18], [-22, 14], [-8, 12], [5, 8], [5, -4],
    [14, -17], [24, -15], [35, -6],
  ],
  // Asia
  [
    [40, 27], [46, 40], [58, 32], [68, 42], [72, 78], [71, 118], [66, 168],
    [54, 142], [44, 134], [38, 128], [32, 121], [22, 114], [12, 109], [3, 102],
    [14, 98], [22, 90], [14, 80], [8, 77], [22, 68], [25, 56], [14, 44],
    [28, 34], [40, 27],
  ],
  // Japan (minimal editorial mark)
  [
    [44, 142], [39, 141], [34, 136], [31, 130], [35, 133], [40, 140], [44, 142],
  ],
  // Australia
  [
    [-12, 131], [-14, 142], [-22, 149], [-32, 152], [-38, 146], [-34, 136],
    [-34, 116], [-23, 114], [-15, 123], [-12, 131],
  ],
]

// Subtle great-circle links connecting adjacent focus areas
const ARC_PAIRS: [number, number][] = [
  [0, 1],
  [0, 3],
  [1, 2],
  [2, 4],
  [1, 4],
]

const DEG2RAD = Math.PI / 180
const IDLE_SPEED = 0.0028 // gentle serene auto-rotation (rad/frame)
const INITIAL_YAW = -1.25 // starts showcasing India, Europe, Africa & East Asia
const INITIAL_PITCH = 0.34 // slight refined axial tilt

function latLonToVec3(lat: number, lon: number) {
  const phi = (90 - lat) * DEG2RAD
  const theta = lon * DEG2RAD
  return {
    x: Math.sin(phi) * Math.sin(theta),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.cos(theta),
  }
}

function projectPoint(
  v: { x: number; y: number; z: number },
  yaw: number,
  pitch: number,
  radius: number,
  cx: number,
  cy: number,
) {
  // Rotate around Y axis (longitude/yaw)
  const cosY = Math.cos(yaw)
  const sinY = Math.sin(yaw)
  const x1 = v.x * cosY + v.z * sinY
  const z1 = -v.x * sinY + v.z * cosY

  // Rotate around X axis (latitude/pitch)
  const cosP = Math.cos(pitch)
  const sinP = Math.sin(pitch)
  const y2 = v.y * cosP - z1 * sinP
  const z2 = v.y * sinP + z1 * cosP

  return {
    sx: cx + x1 * radius,
    sy: cy - y2 * radius,
    z: z2,
  }
}

function SkillIcon({
  name,
  className = '',
}: {
  name: SkillNode['icon']
  className?: string
}) {
  switch (name) {
    case 'brain':
      return <Brain className={className} aria-hidden="true" />
    case 'network':
      return <Network className={className} aria-hidden="true" />
    case 'coffee':
      return <Coffee className={className} aria-hidden="true" />
    case 'database':
      return <Database className={className} aria-hidden="true" />
    case 'gitfork':
      return <GitFork className={className} aria-hidden="true" />
  }
}

function normalizeAngleDelta(current: number, target: number) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

export function SkillsGlobe() {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([])

  const yawRef = useRef(INITIAL_YAW)
  const pitchRef = useRef(INITIAL_PITCH)
  const velXRef = useRef(IDLE_SPEED)
  const velYRef = useRef(0)
  const isDraggingRef = useRef(false)
  const pointerIdRef = useRef<number | null>(null)
  const lastPointerRef = useRef({ x: 0, y: 0 })
  const targetAnglesRef = useRef<{ yaw: number; pitch: number } | null>(null)
  const inViewRef = useRef(true)

  const [activeId, setActiveId] = useState<string | null>(null)
  const activeIdRef = useRef<string | null>(null)
  const [labelAnchor, setLabelAnchor] = useState<{
    x: number
    y: number
    side: 'left' | 'right'
    size: number
  } | null>(null)

  useEffect(() => {
    activeIdRef.current = activeId
  }, [activeId])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const skillVecs = SKILL_NODES.map((node) => latLonToVec3(node.lat, node.lon))
    const continentVecs = CONTINENTS.map((ring) =>
      ring.map(([lat, lon]) => latLonToVec3(lat, lon)),
    )

    let size = 280
    let rafId: number | null = null
    let lastTime = 0

    function resizeCanvas() {
      const rect = stage!.getBoundingClientRect()
      size = Math.max(200, Math.min(rect.width || 280, 340))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(size * dpr)
      canvas!.height = Math.round(size * dpr)
      canvas!.style.width = `${size}px`
      canvas!.style.height = `${size}px`
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function drawGraticule(yaw: number, pitch: number, radius: number, cx: number, cy: number) {
      // Longitude meridians every 30°
      for (let lon = -180; lon < 180; lon += 30) {
        ctx!.beginPath()
        let prevFront = false
        let started = false
        for (let lat = -90; lat <= 90; lat += 6) {
          const p = projectPoint(latLonToVec3(lat, lon), yaw, pitch, radius, cx, cy)
          const front = p.z >= 0
          if (!started || front !== prevFront) {
            if (started) {
              ctx!.strokeStyle = prevFront
                ? 'rgba(27, 37, 96, 0.16)'
                : 'rgba(27, 37, 96, 0.055)'
              ctx!.lineWidth = prevFront ? 0.75 : 0.6
              ctx!.stroke()
            }
            ctx!.beginPath()
            ctx!.moveTo(p.sx, p.sy)
            started = true
            prevFront = front
          } else {
            ctx!.lineTo(p.sx, p.sy)
          }
        }
        ctx!.strokeStyle = prevFront
          ? 'rgba(27, 37, 96, 0.16)'
          : 'rgba(27, 37, 96, 0.055)'
        ctx!.lineWidth = prevFront ? 0.75 : 0.6
        ctx!.stroke()
      }

      // Latitude parallels every 30°
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx!.beginPath()
        let prevFront = false
        let started = false
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = projectPoint(latLonToVec3(lat, lon), yaw, pitch, radius, cx, cy)
          const front = p.z >= 0
          if (!started || front !== prevFront) {
            if (started) {
              ctx!.strokeStyle = prevFront
                ? lat === 0
                  ? 'rgba(27, 37, 96, 0.24)'
                  : 'rgba(27, 37, 96, 0.14)'
                : 'rgba(27, 37, 96, 0.05)'
              ctx!.lineWidth = lat === 0 && prevFront ? 0.95 : 0.65
              ctx!.stroke()
            }
            ctx!.beginPath()
            ctx!.moveTo(p.sx, p.sy)
            started = true
            prevFront = front
          } else {
            ctx!.lineTo(p.sx, p.sy)
          }
        }
        ctx!.strokeStyle = prevFront
          ? lat === 0
            ? 'rgba(27, 37, 96, 0.24)'
            : 'rgba(27, 37, 96, 0.14)'
          : 'rgba(27, 37, 96, 0.05)'
        ctx!.lineWidth = lat === 0 && prevFront ? 0.95 : 0.65
        ctx!.stroke()
      }
    }

    function drawContinents(yaw: number, pitch: number, radius: number, cx: number, cy: number) {
      for (const ring of continentVecs) {
        ctx!.beginPath()
        let drawing = false
        for (let i = 0; i < ring.length; i++) {
          const p = projectPoint(ring[i], yaw, pitch, radius, cx, cy)
          if (p.z >= -0.02) {
            if (!drawing) {
              ctx!.moveTo(p.sx, p.sy)
              drawing = true
            } else {
              ctx!.lineTo(p.sx, p.sy)
            }
          } else if (drawing) {
            drawing = false
          }
        }
        ctx!.fillStyle = 'rgba(27, 37, 96, 0.13)'
        ctx!.strokeStyle = 'rgba(27, 37, 96, 0.34)'
        ctx!.lineWidth = 0.95
        ctx!.lineJoin = 'round'
        ctx!.fill()
        ctx!.stroke()
      }
    }

    function drawArcs(yaw: number, pitch: number, radius: number, cx: number, cy: number) {
      ctx!.save()
      ctx!.setLineDash([2.5, 3.5])
      ctx!.lineWidth = 0.9

      for (const [aIdx, bIdx] of ARC_PAIRS) {
        const a = skillVecs[aIdx]
        const b = skillVecs[bIdx]
        ctx!.beginPath()
        let drawing = false
        const steps = 28
        for (let s = 0; s <= steps; s++) {
          const t = s / steps
          // Spherical linear blend with tiny altitude lift for graceful editorial arc
          let x = a.x + (b.x - a.x) * t
          let y = a.y + (b.y - a.y) * t
          let z = a.z + (b.z - a.z) * t
          const len = Math.hypot(x, y, z) || 1
          const lift = 1 + Math.sin(t * Math.PI) * 0.11
          x = (x / len) * lift
          y = (y / len) * lift
          z = (z / len) * lift

          const p = projectPoint({ x, y, z }, yaw, pitch, radius, cx, cy)
          if (p.z >= -0.05) {
            if (!drawing) {
              ctx!.moveTo(p.sx, p.sy)
              drawing = true
            } else {
              ctx!.lineTo(p.sx, p.sy)
            }
          } else {
            drawing = false
          }
        }
        ctx!.strokeStyle = 'rgba(255, 90, 54, 0.28)'
        ctx!.stroke()
      }

      ctx!.restore()
    }

    function render(now: number) {
      const dt = lastTime ? Math.min(48, now - lastTime) : 16.67
      lastTime = now
      const factor = dt / 16.67

      const reducedMotion = reducedMotionQuery.matches

      // Physics: target focus glide, user drag, inertia decay, or calm idle rotation
      if (!isDraggingRef.current) {
        const target = targetAnglesRef.current
        if (target) {
          const dYaw = normalizeAngleDelta(yawRef.current, target.yaw)
          const dPitch = target.pitch - pitchRef.current
          yawRef.current += dYaw * 0.12 * factor
          pitchRef.current += dPitch * 0.12 * factor
          if (Math.abs(dYaw) < 0.008 && Math.abs(dPitch) < 0.008) {
            targetAnglesRef.current = null
            velXRef.current = reducedMotion ? 0 : IDLE_SPEED * 0.4
            velYRef.current = 0
          }
        } else if (!reducedMotion) {
          // Smoothly damp velocity back down toward gentle idle rotation
          velXRef.current += (IDLE_SPEED - velXRef.current) * 0.045 * factor
          velYRef.current *= Math.pow(0.92, factor)
          yawRef.current += velXRef.current * factor
          pitchRef.current = Math.max(
            -0.82,
            Math.min(0.82, pitchRef.current + velYRef.current * factor),
          )
        }
      }

      const yaw = yawRef.current
      const pitch = pitchRef.current
      const cx = size / 2
      const cy = size / 2
      const radius = size * 0.42

      ctx!.clearRect(0, 0, size, size)

      // Subtle grounded shadow beneath sphere
      ctx!.save()
      const shadowGrad = ctx!.createRadialGradient(
        cx,
        cy + radius + 12,
        radius * 0.08,
        cx,
        cy + radius + 12,
        radius * 0.72,
      )
      shadowGrad.addColorStop(0, 'rgba(27, 37, 96, 0.14)')
      shadowGrad.addColorStop(1, 'rgba(27, 37, 96, 0)')
      ctx!.fillStyle = shadowGrad
      ctx!.beginPath()
      ctx!.ellipse(cx, cy + radius + 12, radius * 0.72, radius * 0.14, 0, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()

      // Sphere base fill (warm parchment cartographer globe)
      const sphereGrad = ctx!.createRadialGradient(
        cx - radius * 0.34,
        cy - radius * 0.34,
        radius * 0.12,
        cx,
        cy,
        radius,
      )
      sphereGrad.addColorStop(0, '#fdfbf6')
      sphereGrad.addColorStop(0.55, '#f2ecdf')
      sphereGrad.addColorStop(0.88, '#e3dac8')
      sphereGrad.addColorStop(1, '#d3c8b2')

      ctx!.save()
      ctx!.beginPath()
      ctx!.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx!.fillStyle = sphereGrad
      ctx!.fill()
      ctx!.clip()

      // Render graticule & continents strictly clipped to the sphere
      drawGraticule(yaw, pitch, radius, cx, cy)
      drawContinents(yaw, pitch, radius, cx, cy)

      // Subtle rim vignette shading for convincing 3D curvature
      const rimGrad = ctx!.createRadialGradient(
        cx - radius * 0.15,
        cy - radius * 0.15,
        radius * 0.55,
        cx,
        cy,
        radius,
      )
      rimGrad.addColorStop(0, 'rgba(27, 37, 96, 0)')
      rimGrad.addColorStop(1, 'rgba(27, 37, 96, 0.16)')
      ctx!.fillStyle = rimGrad
      ctx!.beginPath()
      ctx!.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()

      // Crisp navy ink outer border
      ctx!.beginPath()
      ctx!.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx!.strokeStyle = 'rgba(27, 37, 96, 0.38)'
      ctx!.lineWidth = 1.15
      ctx!.stroke()

      // Delicate connecting arcs around the globe
      drawArcs(yaw, pitch, radius, cx, cy)

      // Project & position interactive marker pins + subtle glowing canvas halos
      const pulse = reducedMotion ? 0.5 : (Math.sin(now * 0.0032) + 1) / 2
      let activeOverlay: {
        x: number
        y: number
        side: 'left' | 'right'
        size: number
      } | null = null

      for (let i = 0; i < SKILL_NODES.length; i++) {
        const node = SKILL_NODES[i]
        const p = projectPoint(skillVecs[i], yaw, pitch, radius, cx, cy)
        const isFront = p.z > 0.02
        const isActive = activeIdRef.current === node.id

        if (isFront) {
          // Soft glowing beacon halo
          const haloRadius = (isActive ? 15 : 10) + pulse * 3.5
          const haloGrad = ctx!.createRadialGradient(
            p.sx,
            p.sy,
            2,
            p.sx,
            p.sy,
            haloRadius,
          )
          haloGrad.addColorStop(
            0,
            isActive ? 'rgba(255, 90, 54, 0.42)' : 'rgba(255, 90, 54, 0.25)',
          )
          haloGrad.addColorStop(1, 'rgba(255, 90, 54, 0)')
          ctx!.fillStyle = haloGrad
          ctx!.beginPath()
          ctx!.arc(p.sx, p.sy, haloRadius, 0, Math.PI * 2)
          ctx!.fill()
        }

        const pin = pinRefs.current[i]
        if (pin) {
          const depthAlpha = p.z <= 0.02 ? 0 : Math.min(1, p.z * 2.2 + 0.15)
          pin.style.transform = `translate3d(${p.sx}px, ${p.sy}px, 0) translate(-50%, -50%) scale(${isActive ? 1.16 : 0.92 + p.z * 0.12})`
          pin.style.opacity = `${depthAlpha}`
          pin.style.pointerEvents = isFront ? 'auto' : 'none'
          pin.style.zIndex = isActive ? '30' : `${Math.round(10 + p.z * 10)}`
        }

        if (isActive && isFront) {
          activeOverlay = {
            x: p.sx,
            y: p.sy,
            side: p.sx >= cx ? 'left' : 'right',
            size,
          }
        }
      }

      if (activeOverlay) {
        setLabelAnchor((prev) => {
          if (
            prev &&
            Math.abs(prev.x - activeOverlay!.x) < 0.8 &&
            Math.abs(prev.y - activeOverlay!.y) < 0.8 &&
            prev.side === activeOverlay!.side
          ) {
            return prev
          }
          return activeOverlay
        })
      } else {
        setLabelAnchor((prev) => (prev === null ? null : null))
      }

      if (inViewRef.current) {
        rafId = window.requestAnimationFrame(render)
      } else {
        rafId = null
      }
    }

    function startLoop() {
      if (rafId !== null) return
      lastTime = 0
      rafId = window.requestAnimationFrame(render)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting)
        inViewRef.current = visible
        if (visible) startLoop()
      },
      { threshold: 0.05 },
    )
    observer.observe(stage)

    resizeCanvas()
    startLoop()

    window.addEventListener('resize', resizeCanvas, { passive: true })
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button')) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    event.currentTarget.setPointerCapture(event.pointerId)
    pointerIdRef.current = event.pointerId
    isDraggingRef.current = true
    targetAnglesRef.current = null
    lastPointerRef.current = { x: event.clientX, y: event.clientY }
    velXRef.current = 0
    velYRef.current = 0
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDraggingRef.current || pointerIdRef.current !== event.pointerId) {
      return
    }

    const dx = event.clientX - lastPointerRef.current.x
    const dy = event.clientY - lastPointerRef.current.y
    lastPointerRef.current = { x: event.clientX, y: event.clientY }

    const sensitivity = 0.0085
    const deltaYaw = dx * sensitivity
    const deltaPitch = dy * sensitivity

    yawRef.current += deltaYaw
    pitchRef.current = Math.max(
      -0.82,
      Math.min(0.82, pitchRef.current + deltaPitch),
    )

    velXRef.current = velXRef.current * 0.55 + deltaYaw * 0.45
    velYRef.current = velYRef.current * 0.55 + deltaPitch * 0.45
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    pointerIdRef.current = null
    isDraggingRef.current = false
  }

  function focusSkill(node: SkillNode) {
    setActiveId(node.id)
    // Smoothly rotate globe to face the selected skill node
    targetAnglesRef.current = {
      yaw: -node.lon * DEG2RAD,
      pitch: Math.max(-0.65, Math.min(0.65, node.lat * DEG2RAD)),
    }
  }

  const activeNode = SKILL_NODES.find((node) => node.id === activeId) ?? null

  return (
    <div className="flex flex-col items-center lg:items-start">
      {/* Interactive 3D orthographic canvas globe */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseLeave={() => setActiveId(null)}
        role="group"
        aria-label="Interactive rotating globe of areas currently being explored. Drag to rotate or use the buttons below."
        className="relative flex w-full max-w-[300px] cursor-grab touch-none select-none items-center justify-center active:cursor-grabbing sm:max-w-[320px]"
      >
        <div className="relative">
          <canvas ref={canvasRef} className="block" />

          {/* Interactive skill marker pins positioned directly at 3D projected coordinates */}
          {SKILL_NODES.map((node, index) => {
            const isActive = activeId === node.id
            return (
              <button
                key={node.id}
                ref={(el) => {
                  pinRefs.current[index] = el
                }}
                type="button"
                aria-label={node.label}
                aria-pressed={isActive}
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => focusSkill(node)}
                onBlur={() => setActiveId(null)}
                onClick={() => focusSkill(node)}
                className={`absolute top-0 left-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-[background-color,border-color,color,box-shadow] duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  isActive
                    ? 'border-accent bg-accent text-paper shadow-[0_6px_18px_-4px_rgba(255,90,54,0.5)]'
                    : 'border-ink/40 bg-paper/95 text-ink shadow-[0_4px_10px_-4px_rgba(27,37,96,0.3)] hover:border-accent hover:text-accent'
                }`}
              >
                <SkillIcon name={node.icon} className="h-3.5 w-3.5" />
              </button>
            )
          })}

          {/* Connecting leader line + elegant floating skill label on hover/tap/focus */}
          {activeNode && labelAnchor && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-40"
            >
              <svg
                width={labelAnchor.size}
                height={labelAnchor.size}
                aria-hidden="true"
                focusable="false"
                className="pointer-events-none absolute inset-0"
              >
                <line
                  x1={labelAnchor.x}
                  y1={labelAnchor.y}
                  x2={
                    labelAnchor.side === 'left'
                      ? Math.max(18, labelAnchor.x - 36)
                      : Math.min(labelAnchor.size - 18, labelAnchor.x + 36)
                  }
                  y2={Math.max(20, labelAnchor.y - 26)}
                  stroke="var(--color-accent)"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
              </svg>

              <div
                style={{
                  left:
                    labelAnchor.side === 'left'
                      ? `${Math.max(6, Math.min(labelAnchor.size - 170, labelAnchor.x - 176))}px`
                      : `${Math.max(6, Math.min(labelAnchor.size - 170, labelAnchor.x + 24))}px`,
                  top: `${Math.max(6, labelAnchor.y - 54)}px`,
                }}
                className="absolute w-[166px] rounded-xl border border-ink/25 bg-[#fbf8f2]/95 px-3 py-2 shadow-[0_10px_26px_-14px_rgba(27,37,96,0.28)] backdrop-blur-sm"
              >
                <div className="flex items-center gap-1.5 text-accent">
                  <SkillIcon name={activeNode.icon} className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-sans text-[11px] font-medium leading-tight text-ink">
                    {activeNode.label}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compact accessible keyboard/tap legend to rotate directly to any skill */}
      <ul
        aria-label="Explore skills on the globe"
        className="mt-4 flex flex-wrap justify-center gap-1.5 lg:justify-start"
      >
        {SKILL_NODES.map((node) => {
          const isActive = activeId === node.id
          return (
            <li key={node.id}>
              <button
                type="button"
                onClick={() => focusSkill(node)}
                onMouseEnter={() => focusSkill(node)}
                onMouseLeave={() => setActiveId(null)}
                aria-pressed={isActive}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-[11px] transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  isActive
                    ? 'border-ink bg-ink text-paper'
                    : 'border-border bg-paper/90 text-charcoal/90 hover:border-ink/50 hover:text-ink'
                }`}
              >
                <SkillIcon name={node.icon} className="h-3 w-3 shrink-0" />
                <span>{node.shortLabel}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
