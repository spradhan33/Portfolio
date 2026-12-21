import { useId } from 'react'

interface PencilCursorProps {
  className?: string
}

/**
 * Compact, realistic HB graphite sketching pencil angled at ~45°.
 * Graphite tip sits precisely at viewBox coordinate (10, 122) so positioning
 * with translate(-7.58%, -92.42%) locks the pencil point onto the drawn stroke.
 */
export function PencilCursor({ className = '' }: PencilCursorProps) {
  const uid = useId().replace(/:/g, '')
  const bodyId = `pc-body-${uid}`
  const woodId = `pc-wood-${uid}`
  const ferruleId = `pc-ferrule-${uid}`

  return (
    <svg
      viewBox="0 0 132 132"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        {/* Warm matte graphite/charcoal hexagonal barrel */}
        <linearGradient
          id={bodyId}
          x1="0"
          y1="-6"
          x2="0"
          y2="6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2c2b2f" />
          <stop offset="32%" stopColor="#5a5652" />
          <stop offset="68%" stopColor="#38363a" />
          <stop offset="100%" stopColor="#1c1b1e" />
        </linearGradient>

        {/* Natural sharpened cedar wood cone */}
        <linearGradient
          id={woodId}
          x1="0"
          y1="-5"
          x2="0"
          y2="5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#b89062" />
          <stop offset="45%" stopColor="#e8cfa6" />
          <stop offset="100%" stopColor="#9f774c" />
        </linearGradient>

        {/* Brushed muted brass ferrule */}
        <linearGradient
          id={ferruleId}
          x1="0"
          y1="-6"
          x2="0"
          y2="6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8f7854" />
          <stop offset="40%" stopColor="#dfd0b0" />
          <stop offset="80%" stopColor="#a78d64" />
          <stop offset="100%" stopColor="#6f5c3e" />
        </linearGradient>
      </defs>

      {/* Soft contact shadow on drawing paper */}
      <ellipse
        cx="22"
        cy="123"
        rx="14"
        ry="2.2"
        fill="rgba(22, 22, 26, 0.14)"
      />

      <g transform="translate(10, 122) rotate(-45)">
        {/* Sharpened wood cone */}
        <path
          d="M0 0 L24 -5.4 L26 0 L24 5.4 Z"
          fill={`url(#${woodId})`}
          stroke="#7d5d39"
          strokeWidth="0.45"
        />

        {/* Dark HB graphite point */}
        <path d="M0 0 L8.5 -2 L8.5 2 Z" fill="#1e1e22" />

        {/* Hexagonal pencil barrel facets */}
        <rect x="24" y="-5.6" width="84" height="11.2" fill={`url(#${bodyId})`} />
        <line
          x1="24"
          y1="-2"
          x2="108"
          y2="-2"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.7"
        />
        <line
          x1="24"
          y1="2.2"
          x2="108"
          y2="2.2"
          stroke="rgba(0,0,0,0.25)"
          strokeWidth="0.7"
        />

        {/* Brass ferrule with subtle crimp ridges */}
        <rect
          x="108"
          y="-5.7"
          width="11"
          height="11.4"
          rx="0.6"
          fill={`url(#${ferruleId})`}
        />
        <line x1="111.5" y1="-5.5" x2="111.5" y2="5.5" stroke="#6f5c3e" strokeWidth="0.6" />
        <line x1="115" y1="-5.5" x2="115" y2="5.5" stroke="#6f5c3e" strokeWidth="0.6" />

        {/* Warm muted cream-clay eraser */}
        <path
          d="M119 -5.2 L126 -5.2 C128.8 -5.2 130.5 -3 130.5 0 C130.5 3 128.8 5.2 126 5.2 L119 5.2 Z"
          fill="#c98d7b"
        />
      </g>
    </svg>
  )
}
