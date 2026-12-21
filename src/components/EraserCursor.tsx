import { useId } from 'react'

interface EraserCursorProps {
  className?: string
}

/**
 * Compact, realistic editorial block eraser angled slightly for sweeping motion.
 * Erasing corner sits precisely at viewBox coordinate (24, 58) so positioning
 * with translate(-25%, -80.56%) locks the rubber edge onto the erase path.
 */
export function EraserCursor({ className = '' }: EraserCursorProps) {
  const uid = useId().replace(/:/g, '')
  const rubberId = `er-rubber-${uid}`
  const sleeveId = `er-sleeve-${uid}`

  return (
    <svg
      viewBox="0 0 96 72"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        {/* Warm ivory vinyl eraser block */}
        <linearGradient
          id={rubberId}
          x1="0"
          y1="0"
          x2="0"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fbf8f2" />
          <stop offset="55%" stopColor="#ece4d4" />
          <stop offset="100%" stopColor="#d2c6b2" />
        </linearGradient>

        {/* Deep blue-black paper sleeve echoing portfolio ink */}
        <linearGradient
          id={sleeveId}
          x1="0"
          y1="0"
          x2="0"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#26337a" />
          <stop offset="45%" stopColor="#1b2560" />
          <stop offset="100%" stopColor="#11173b" />
        </linearGradient>
      </defs>

      {/* Soft contact shadow on paper */}
      <ellipse
        cx="46"
        cy="60"
        rx="28"
        ry="3.6"
        fill="rgba(22, 22, 26, 0.14)"
      />

      {/* Angled eraser block anchored near bottom-left edge (24, 58) */}
      <g transform="translate(24, 58) rotate(-26)">
        {/* Exposed soft vinyl tip */}
        <rect
          x="0"
          y="-22"
          width="24"
          height="22"
          rx="3"
          fill={`url(#${rubberId})`}
          stroke="#b9ab94"
          strokeWidth="0.7"
        />
        {/* Subtle rubbed graphite tint at tip edge */}
        <path
          d="M 1.5 -19 C 3 -12, 2.5 -6, 1.5 -2"
          stroke="rgba(22, 22, 26, 0.22)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Cardboard ink-blue sleeve */}
        <rect
          x="18"
          y="-23"
          width="40"
          height="24"
          rx="2.5"
          fill={`url(#${sleeveId})`}
        />
        {/* Sleeve top edge highlight */}
        <line
          x1="20"
          y1="-20"
          x2="56"
          y2="-20"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        {/* Minimal gold/paper trim band */}
        <rect x="23" y="-23" width="2.2" height="24" fill="#d8c092" opacity="0.9" />
      </g>
    </svg>
  )
}
