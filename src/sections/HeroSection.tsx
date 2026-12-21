import { ArrowDownRight } from 'lucide-react'
import { HandUnderline, MarginArrow } from '../components/NotebookAnnotations'
import { PortraitSketch } from '../components/PortraitSketch'
import { ScrollWriteHeading } from '../components/ScrollWrite'
import { PROFILE } from '../data/profile'
import { HOME_SIGNATURE_LINE } from '../data/signaturePaths'

export function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      className="relative scroll-mt-20"
    >
      <div className="container-editorial flex min-h-[calc(100svh-4rem)] items-center py-14 sm:py-20 lg:py-24">
        <div className="grid w-full grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Primary editorial column */}
          <div className="min-w-0 lg:col-span-8">
            {/* Handwritten greeting */}
            <p className="inline-flex items-center gap-2.5 font-hand text-2xl leading-none text-ink sm:text-[1.75rem]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>{PROFILE.greeting}</span>
            </p>

            {/* Main heading — handwritten cursive signature written stroke-by-stroke */}
            <ScrollWriteHeading
              id="home-heading"
              order={0}
              as="h1"
              className="mt-3 font-serif text-[clamp(3.75rem,11vw,8.5rem)] font-normal leading-[1] tracking-[-0.03em] text-charcoal sm:mt-4"
              svgClassName="block h-[1.22em] w-auto max-w-full overflow-visible"
              customLines={[HOME_SIGNATURE_LINE]}
              lines={[
                [
                  { text: PROFILE.firstName, color: 'charcoal' },
                  { text: '.', color: 'accent' },
                ],
              ]}
            />

            {/* Supporting tagline */}
            <p className="mt-5 font-serif text-[clamp(1.7rem,3.2vw,2.75rem)] font-normal leading-[1.15] tracking-[-0.015em] text-charcoal sm:mt-6">
              Building{' '}
              <span className="relative inline-block italic text-ink">
                practical AI
                <HandUnderline className="pointer-events-none absolute -bottom-0.5 left-0 h-2 w-full text-accent/75" />
              </span>
              <br className="hidden sm:inline" />{' '}
              that solves real-world problems.
            </p>

            {/* Supporting professional positioning */}
            <p className="mt-6 border-l-2 border-accent/70 pl-3.5 font-sans text-sm font-medium leading-relaxed text-ink sm:mt-7 sm:text-[0.95rem]">
              {PROFILE.positioning}
            </p>

            {/* Short introduction */}
            <p className="mt-5 max-w-[58ch] font-sans text-base leading-[1.7] text-muted sm:text-[1.0625rem]">
              {PROFILE.introduction}
            </p>

            {/* CTA navigation links */}
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4">
              <a href="#work" className="btn btn-primary">
                <span>Explore My Work</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#about" className="btn btn-secondary">
                More About Me
              </a>
            </div>

            {/* Quiet mobile/tablet margin note */}
            <p className="mt-10 font-hand text-xl text-ink/80 lg:hidden">
              {PROFILE.education.degree} · {PROFILE.education.college} ·{' '}
              {PROFILE.education.graduation}
            </p>
          </div>

          {/* Right editorial margin — academic note + scroll-drawn portrait sketch */}
          <aside
            aria-label="Academic note and portrait"
            className="w-full lg:col-span-4 lg:flex lg:flex-col lg:justify-between lg:border-l lg:border-border/80 lg:py-2 lg:pl-8"
          >
            <div className="hidden space-y-3 lg:block">
              <p className="font-hand text-2xl leading-snug text-ink">
                {PROFILE.education.college}
              </p>
              <p className="font-sans text-sm leading-relaxed text-muted">
                {PROFILE.education.degree}
                <br />
                {PROFILE.education.graduation}
              </p>
              <MarginArrow className="mt-2 h-10 w-24 -translate-x-2 text-ink/45" />
            </div>

            <div data-slot="portrait-sketch-stage" className="lg:mt-6">
              <PortraitSketch className="mx-auto max-w-[320px] lg:mx-0 lg:max-w-none" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
