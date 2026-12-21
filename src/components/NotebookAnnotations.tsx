interface AnnotationProps {
  className?: string
}

/**
 * Subtle hand-drawn underline inspired by a fountain-pen stroke.
 * Uses currentColor so its ink or accent shade is controlled via Tailwind classes.
 */
export function HandUnderline({ className = '' }: AnnotationProps) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M3 10.2C48 5.1 112 2.9 169 4.4C188 4.9 205 6.4 217 8.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/**
 * Restrained curved margin arrow used to connect a handwritten note to the copy.
 */
export function MarginArrow({ className = '' }: AnnotationProps) {
  return (
    <svg
      viewBox="0 0 96 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M90 8C72 28 42 36 10 30"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M17 24L8.5 29.8L15.5 37"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
