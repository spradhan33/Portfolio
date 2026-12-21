interface BowProps {
  className?: string
  stringRef: React.RefObject<SVGPathElement | null>
  upperLimbRef: React.RefObject<SVGPathElement | null>
  lowerLimbRef: React.RefObject<SVGPathElement | null>
  tensionRef?: React.RefObject<SVGPathElement | null>
}

/**
 * Refined hand-drawn vertical recurve bow in portfolio ink blue.
 * Centered vertically around y = 34 so it aligns precisely with the
 * horizontal Process connector rail. Limb, string, and tension paths
 * accept refs so drag flexing updates directly at 60fps with zero re-renders.
 */
export function EditorialBow({
  className = '',
  stringRef,
  upperLimbRef,
  lowerLimbRef,
  tensionRef,
}: BowProps) {
  return (
    <svg
      viewBox="0 0 42 68"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Subtle tension stress arc shown while the string is pulled */}
      <path
        ref={tensionRef}
        d="M 29 22 C 33 28, 33 40, 29 46"
        stroke="var(--color-accent)"
        strokeOpacity="0"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeDasharray="2 2.5"
      />

      {/* Dynamic bowstring (pulled left on draw, straight at rest) */}
      <path
        ref={stringRef}
        d="M 15 6 L 15 34 L 15 62"
        stroke="currentColor"
        strokeOpacity="0.72"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Upper recurve limb */}
      <path
        ref={upperLimbRef}
        d="M 27 34 C 31 24, 30 14, 19 8 C 17 7, 15.6 6.4, 15 6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Lower recurve limb */}
      <path
        ref={lowerLimbRef}
        d="M 27 34 C 31 44, 30 54, 19 60 C 17 61, 15.6 61.6, 15 62"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Delicate center grip wrap */}
      <rect
        x="24.9"
        y="29"
        width="4.2"
        height="10"
        rx="1.4"
        fill="var(--color-paper)"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <line
        x1="25.3"
        y1="32.2"
        x2="28.7"
        y2="32.2"
        stroke="var(--color-accent)"
        strokeWidth="0.95"
      />
      <line
        x1="25.3"
        y1="35.8"
        x2="28.7"
        y2="35.8"
        stroke="var(--color-accent)"
        strokeWidth="0.95"
      />
    </svg>
  )
}

interface ArrowProps {
  className?: string
  trailRef?: React.RefObject<SVGLineElement | null>
}

/**
 * Slender, hand-drawn editorial arrow pointing right.
 * Arrowhead tip sits precisely at viewBox (68, 7) on the connector axis (y = 7).
 */
export function EditorialArrow({ className = '', trailRef }: ArrowProps) {
  return (
    <svg
      viewBox="0 0 70 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Subtle whisper motion trail shown only while travelling */}
      <line
        ref={trailRef}
        x1="-22"
        y1="7"
        x2="2"
        y2="7"
        stroke="currentColor"
        strokeOpacity="0"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />

      {/* Fine tapered shaft */}
      <line
        x1="4"
        y1="7"
        x2="62"
        y2="7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Minimal hand-drawn fletching feathers */}
      <path
        d="M 10 7 L 4 3.2 M 14.5 7 L 9 3.4 M 10 7 L 4 10.8 M 14.5 7 L 9 10.6"
        stroke="currentColor"
        strokeOpacity="0.8"
        strokeWidth="1.05"
        strokeLinecap="round"
      />

      {/* Crisp ink arrowhead pointing right */}
      <path
        d="M 59 3.4 L 68 7 L 59 10.6 L 61.2 7 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}
