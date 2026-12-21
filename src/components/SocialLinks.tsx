import { SOCIAL_LINKS, type SocialBrandId } from '../data/contact'
import '../styles/social-links.css'

interface SocialLinksProps {
  variant?: 'contact' | 'footer'
  className?: string
}

function BrandMark({
  id,
  className = '',
}: {
  id: SocialBrandId
  className?: string
}) {
  switch (id) {
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
          className={`sl-icon-github ${className}`}
        >
          <path d="M12 1.75A10.25 10.25 0 0 0 8.76 21.72c.51.1.7-.22.7-.49v-1.72c-2.85.62-3.45-1.37-3.45-1.37-.46-1.18-1.14-1.49-1.14-1.49-.93-.64.07-.62.07-.62 1.03.07 1.57 1.06 1.57 1.06.91 1.57 2.4 1.12 2.98.85.09-.66.36-1.12.65-1.37-2.27-.26-4.66-1.14-4.66-5.06 0-1.12.4-2.03 1.05-2.75-.1-.26-.46-1.3.1-2.71 0 0 .86-.28 2.82 1.05a9.77 9.77 0 0 1 5.14 0c1.96-1.33 2.82-1.05 2.82-1.05.56 1.41.2 2.45.1 2.71.66.72 1.05 1.63 1.05 2.75 0 3.93-2.39 4.8-4.67 5.05.37.32.69.94.69 1.9v2.82c0 .27.19.6.7.49A10.25 10.25 0 0 0 12 1.75Z" />
        </svg>
      )

    case 'linkedin':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
          className={`sl-icon-linkedin ${className}`}
        >
          <path d="M19.5 3h-15A1.5 1.5 0 0 0 3 4.5v15A1.5 1.5 0 0 0 4.5 21h15a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 19.5 3ZM8.34 18.34H5.67V9.75h2.67v8.59ZM7 8.58a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1Zm11.34 9.76h-2.67v-4.18c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.21v4.25h-2.67V9.75h2.56v1.17h.04a2.81 2.81 0 0 1 2.53-1.39c2.7 0 3.2 1.78 3.2 4.09v4.72Z" />
        </svg>
      )

    case 'email':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`sl-icon-email ${className}`}
        >
          <rect
            x="2.75"
            y="5.25"
            width="18.5"
            height="13.5"
            rx="2.6"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <path
            d="m3.6 6.8 7.36 5.64a1.7 1.7 0 0 0 2.08 0L20.4 6.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="19.2"
            cy="5.8"
            r="2"
            fill="var(--color-accent)"
            className="sl-accent-dot"
          />
        </svg>
      )

    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`sl-icon-instagram ${className}`}
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5.2"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle
            cx="12"
            cy="12"
            r="4.1"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle
            cx="17.2"
            cy="6.8"
            r="1.15"
            fill="var(--color-accent)"
            className="sl-accent-dot"
          />
        </svg>
      )
  }
}

export function SocialLinks({
  variant = 'contact',
  className = '',
}: SocialLinksProps) {
  const isFooter = variant === 'footer'
  const buttonSize = isFooter ? 'h-9 w-9' : 'h-10 w-10'
  const iconSize = isFooter ? 'h-[17px] w-[17px]' : 'h-[18px] w-[18px]'

  return (
    <ul
      aria-label="Social links"
      className={`flex flex-wrap items-center ${isFooter ? 'gap-2' : 'gap-2.5'} ${className}`}
    >
      {SOCIAL_LINKS.map((item) => {
        if (!item.href) return null

        return (
          <li key={item.id}>
            <a
              href={item.href}
              aria-label={item.ariaLabel}
              title={item.label}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className={`group inline-flex ${buttonSize} items-center justify-center rounded-full border border-border bg-paper text-ink transition-[transform,border-color,color,background-color] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none hover:-translate-y-0.5 hover:scale-105 hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
            >
              <BrandMark id={item.id} className={iconSize} />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
