import type { ProcessIllustrationId } from '../data/process'
import '../styles/process-icons.css'

interface IllustrationProps {
  id: ProcessIllustrationId
  className?: string
}

/**
 * Four unique, continuously looping inline SVG illustrations matching the
 * editorial notebook palette (navy ink, muted grey, subtle coral accent).
 * Run automatically on page load, independent of scroll/hover/clicks,
 * while respecting prefers-reduced-motion.
 */
export function ProcessIllustration({ id, className = '' }: IllustrationProps) {
  switch (id) {
    case 'understand':
      return (
        <svg
          viewBox="0 0 64 42"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`pi-understand overflow-visible ${className}`}
        >
          {/* Minimal rounded problem document */}
          <rect
            x="10"
            y="7"
            width="38"
            height="28"
            rx="4"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <line
            x1="17"
            y1="15"
            x2="34"
            y2="15"
            stroke="var(--color-muted)"
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            className="pi-doc-focus"
            x1="17"
            y1="21"
            x2="41"
            y2="21"
            stroke="var(--color-muted)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <line
            x1="17"
            y1="27"
            x2="31"
            y2="27"
            stroke="var(--color-muted)"
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Subtle scanning highlight bar */}
          <rect
            className="pi-doc-sheen"
            x="25"
            y="9"
            width="7"
            height="24"
            rx="2"
            fill="var(--color-accent)"
          />

          {/* Magnifying glass continuously scanning left ↔ right */}
          <g className="pi-glass">
            <circle
              cx="34"
              cy="20"
              r="7.8"
              fill="var(--color-paper)"
              fillOpacity="0.55"
              stroke="currentColor"
              strokeWidth="1.45"
            />
            <path
              d="M 30.2 17.2 A 5 5 0 0 1 35 14.8"
              stroke="currentColor"
              strokeOpacity="0.4"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <line
              x1="39.8"
              y1="25.8"
              x2="46.2"
              y2="32.2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )

    case 'explore':
      return (
        <svg
          viewBox="0 0 64 42"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`pi-explore overflow-visible ${className}`}
        >
          {/* Quiet dotted reference orbit */}
          <ellipse
            cx="32"
            cy="21"
            rx="23"
            ry="13.5"
            stroke="var(--color-muted)"
            strokeOpacity="0.28"
            strokeWidth="0.95"
            strokeDasharray="2.5 3"
          />

          {/* Connecting lines continuously drawing & glowing */}
          <path
            className="pi-edge pi-edge-1"
            pathLength="100"
            d="M 14 26 L 28 12"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            className="pi-edge pi-edge-2"
            pathLength="100"
            d="M 28 12 L 49 18"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            className="pi-edge pi-edge-3"
            pathLength="100"
            d="M 49 18 L 35 31"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            className="pi-edge pi-edge-4"
            pathLength="100"
            d="M 35 31 L 14 26"
            stroke="var(--color-muted)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Breathing coral glow behind focal node */}
          <circle
            className="pi-glow-ring"
            cx="28"
            cy="12"
            r="6.2"
            fill="var(--color-accent)"
          />

          {/* Nodes pulsing sequentially */}
          <circle
            className="pi-node pi-node-1"
            cx="14"
            cy="26"
            r="2.9"
            fill="var(--color-paper)"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <circle
            className="pi-node pi-node-2"
            cx="28"
            cy="12"
            r="3.2"
            fill="var(--color-accent)"
          />
          <circle
            className="pi-node pi-node-3"
            cx="49"
            cy="18"
            r="2.9"
            fill="var(--color-paper)"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <circle
            className="pi-node pi-node-4"
            cx="35"
            cy="31"
            r="2.6"
            fill="var(--color-paper)"
            stroke="var(--color-muted)"
            strokeWidth="1.25"
          />
        </svg>
      )

    case 'build':
      return (
        <svg
          viewBox="0 0 64 42"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`pi-build overflow-visible ${className}`}
        >
          {/* Left angle bracket breathing subtly */}
          <path
            className="pi-bracket-l"
            d="M 16 11 L 7 21 L 16 31"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right angle bracket breathing subtly */}
          <path
            className="pi-bracket-r"
            d="M 48 11 L 57 21 L 48 31"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Central code lines typing & resetting continuously */}
          <path
            className="pi-code-stroke pi-code-1"
            pathLength="100"
            d="M 22 15 H 42"
            stroke="var(--color-muted)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            className="pi-code-stroke pi-code-2"
            pathLength="100"
            d="M 22 21 H 38"
            stroke="var(--color-accent)"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          <path
            className="pi-code-stroke pi-code-3"
            pathLength="100"
            d="M 22 27 H 33"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'improve':
      return (
        <svg
          viewBox="0 0 64 42"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`pi-improve overflow-visible ${className}`}
        >
          {/* Subtle inner guide circle */}
          <circle
            cx="32"
            cy="21"
            r="7.2"
            stroke="var(--color-muted)"
            strokeOpacity="0.28"
            strokeWidth="0.95"
            strokeDasharray="2 2.4"
          />

          {/* Continuously rotating circular arrow */}
          <g className="pi-loop-group">
            <path
              d="M 43.2 12.6 A 14 14 0 1 0 45.2 25.8"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 38.6 9.8 L 43.8 12.8 L 39.2 16.4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Subtle pulsing coral accent dot */}
          <circle
            className="pi-coral-pulse"
            cx="32"
            cy="21"
            r="3"
            fill="var(--color-accent)"
          />
          <circle cx="32" cy="21" r="2.8" fill="var(--color-accent)" />
        </svg>
      )
  }
}

interface StageConnectorProps {
  className?: string
  drawn?: boolean
  delayMs?: number
}

/**
 * Subtle hand-drawn horizontal connector drawn between stages on desktop.
 * Keeps the line flexible and the arrowhead at true 1:1 aspect ratio.
 */
export function StageConnector({
  className = '',
  drawn = true,
  delayMs = 0,
}: StageConnectorProps) {
  return (
    <span className={`flex items-center ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 120 12"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className="h-2.5 flex-1"
      >
        <path
          d="M1 6.8C34 4.2 78 4.4 119 6.2"
          pathLength="100"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 100,
            strokeDashoffset: drawn ? 0 : 100,
            transition: 'stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            transitionDelay: `${delayMs}ms`,
          }}
          className="motion-reduce:[stroke-dashoffset:0!important] motion-reduce:transition-none"
        />
      </svg>
      <svg
        viewBox="0 0 10 10"
        fill="none"
        aria-hidden="true"
        focusable="false"
        style={{
          opacity: drawn ? 1 : 0,
          transform: drawn ? 'translateX(0)' : 'translateX(-4px)',
          transition:
            'opacity 220ms ease-out, transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          transitionDelay: drawn ? `${delayMs + 310}ms` : '0ms',
        }}
        className="-ml-1.5 h-2.5 w-2.5 shrink-0 motion-reduce:[opacity:1!important] motion-reduce:transform-none motion-reduce:transition-none"
      >
        <path
          d="M2.5 1.8L7.5 5L2.5 8.2"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
