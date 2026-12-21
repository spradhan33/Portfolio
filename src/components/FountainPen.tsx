import { useId } from 'react'

interface FountainPenProps {
  className?: string
}

/**
 * Detailed editorial fountain pen SVG angled at ~45° for natural writing.
 * Exact nib tip rests at viewBox coordinate (12, 120) so positioning the
 * container with translate(-9%, -91%) aligns the ink tip directly on text.
 */
export function FountainPen({ className = '' }: FountainPenProps) {
  const uid = useId().replace(/:/g, '')
  const barrelId = `fp-barrel-${uid}`
  const gripId = `fp-grip-${uid}`
  const goldId = `fp-gold-${uid}`
  const nibId = `fp-nib-${uid}`
  const nibDarkId = `fp-nib-dark-${uid}`

  return (
    <svg
      viewBox="0 0 132 132"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        {/* Deep blue-black lacquer barrel gradient */}
        <linearGradient
          id={barrelId}
          x1="0"
          y1="-8"
          x2="0"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0e1330" />
          <stop offset="28%" stopColor="#26337a" />
          <stop offset="48%" stopColor="#3c4da0" />
          <stop offset="68%" stopColor="#1b2560" />
          <stop offset="100%" stopColor="#0c1028" />
        </linearGradient>

        {/* Satin charcoal grip section */}
        <linearGradient
          id={gripId}
          x1="0"
          y1="-6"
          x2="0"
          y2="6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#111115" />
          <stop offset="35%" stopColor="#32333b" />
          <stop offset="70%" stopColor="#16161a" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>

        {/* Warm champagne gold trim */}
        <linearGradient
          id={goldId}
          x1="0"
          y1="-7"
          x2="0"
          y2="7"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8d6e3a" />
          <stop offset="30%" stopColor="#f0dca8" />
          <stop offset="55%" stopColor="#cfa968" />
          <stop offset="85%" stopColor="#9c7b43" />
          <stop offset="100%" stopColor="#6f5529" />
        </linearGradient>

        {/* Brushed metallic nib */}
        <linearGradient
          id={nibId}
          x1="0"
          y1="-5"
          x2="26"
          y2="5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f4e6bf" />
          <stop offset="35%" stopColor="#d4b170" />
          <stop offset="68%" stopColor="#b99352" />
          <stop offset="100%" stopColor="#8a6b35" />
        </linearGradient>

        <linearGradient
          id={nibDarkId}
          x1="0"
          y1="0"
          x2="24"
          y2="6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e8d6a4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#7b5f2e" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Soft contact shadow on paper below the pen */}
      <ellipse
        cx="26"
        cy="121.5"
        rx="18"
        ry="2.6"
        fill="rgba(22, 22, 26, 0.14)"
      />

      {/* Translate origin to nib tip (12, 120) and angle pen up-right at -45° */}
      <g transform="translate(12, 120) rotate(-45)">
        {/* Subtle drop shadow behind barrel */}
        <path
          d="M28 5.2 L126 6.2 C131 6.2 136 5.2 139 2.4 C139.6 1.8 139.6 1.2 139 0.8 L30 0.8 Z"
          fill="rgba(22, 22, 26, 0.08)"
          transform="translate(2, 5)"
        />

        {/* Nib shadow edge */}
        <path
          d="M0 0 L15 -4.2 L24 -5.4 L27 -3.4 L27 3.4 L24 5.4 L15 4.2 Z"
          fill={`url(#${nibId})`}
          stroke="#75592a"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />

        {/* Engraved nib shoulder shading */}
        <path
          d="M0.4 0 L16 0.2 L26.5 3.1 L24 5.1 L15 3.9 Z"
          fill={`url(#${nibDarkId})`}
        />

        {/* Nib center tine slit & breather hole */}
        <line
          x1="0.8"
          y1="0"
          x2="15.8"
          y2="0"
          stroke="#1b2560"
          strokeWidth="0.65"
          strokeLinecap="round"
        />
        <circle cx="16.2" cy="0" r="1.25" fill="#1b2560" />

        {/* Subtle engraved nib filigree lines */}
        <path
          d="M18.6 -2.4 C20.4 -2.2 21.8 -1.4 22.8 -0.6 M18.6 2.4 C20.4 2.2 21.8 1.4 22.8 0.6"
          stroke="#6d5326"
          strokeWidth="0.5"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Wet ink tip dot right at (0, 0) */}
        <circle cx="0.6" cy="0" r="1.15" fill="#1b2560" />

        {/* Gold collar between nib and grip */}
        <rect
          x="26.5"
          y="-4.6"
          width="2.8"
          height="9.2"
          rx="0.8"
          fill={`url(#${goldId})`}
        />

        {/* Satin charcoal grip section */}
        <path
          d="M29.2 -4.7 C35 -5.4 42 -5.9 48.5 -5.8 L48.5 5.8 C42 5.9 35 5.4 29.2 4.7 Z"
          fill={`url(#${gripId})`}
        />
        {/* Grip specular highlight */}
        <path
          d="M31 -2.4 L47 -2.7"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.8"
          strokeLinecap="round"
        />

        {/* Fine gold section ring */}
        <rect
          x="48.5"
          y="-6.1"
          width="2.2"
          height="12.2"
          rx="0.5"
          fill={`url(#${goldId})`}
        />

        {/* Main deep blue-black lacquer barrel */}
        <path
          d="M50.7 -6.1 L122 -5.6 C130 -5.5 136 -3.8 138.6 -1.6 C139.6 -0.7 139.6 0.7 138.6 1.6 C136 3.8 130 5.5 122 5.6 L50.7 6.1 Z"
          fill={`url(#${barrelId})`}
        />

        {/* Cylindrical barrel sheen */}
        <path
          d="M53 -2.9 L126 -2.5"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M53 -1.2 L119 -1"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="0.6"
          strokeLinecap="round"
        />

        {/* Twin gold cap bands */}
        <rect
          x="61"
          y="-6"
          width="2.4"
          height="12"
          rx="0.4"
          fill={`url(#${goldId})`}
        />
        <rect
          x="64.8"
          y="-5.95"
          width="1.2"
          height="11.9"
          rx="0.3"
          fill={`url(#${goldId})`}
        />

        {/* Subtle gold pocket clip along top side */}
        <path
          d="M121 -5.6 L121 -8.1 L85 -8.5 C83 -8.5 82 -7.7 82 -7.1 C82 -6.5 83 -6.1 84.4 -6.1 L121 -5.6 Z"
          fill={`url(#${goldId})`}
          opacity="0.95"
        />

        {/* Gold finial ring at end of barrel */}
        <rect
          x="128"
          y="-4.6"
          width="1.8"
          height="9.2"
          rx="0.4"
          fill={`url(#${goldId})`}
        />
      </g>
    </svg>
  )
}
