import { ArrowUp } from 'lucide-react'
import { SITE_BRAND } from '../data/navigation'
import { SocialLinks } from './SocialLinks'

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="container-editorial flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-sans text-sm text-muted">
            © 2026 {SITE_BRAND.wordmark} Pradhan
          </p>
          <span aria-hidden="true" className="font-hand text-lg text-ink">
            {SITE_BRAND.accentNote}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 sm:gap-6">
          <SocialLinks variant="footer" />

          <a
            href="#home"
            className="inline-flex w-fit items-center gap-1.5 font-sans text-sm text-muted transition-colors duration-200 hover:text-ink"
          >
            <span>Back to top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
