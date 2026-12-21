import { GraduationCap } from 'lucide-react'
import { ScrollWriteHeading } from '../components/ScrollWrite'
import { SkillsGlobe } from '../components/SkillsGlobe'
import { PROFILE } from '../data/profile'

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 border-t border-border"
    >
      <div className="container-editorial py-20 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Main editorial narrative column */}
          <div className="min-w-0 lg:col-span-7">
            <p className="inline-flex items-center gap-2.5 font-hand text-2xl leading-none text-ink">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>{PROFILE.about.eyebrow}</span>
            </p>

            <ScrollWriteHeading
              id="about-heading"
              order={1}
              className="mt-4 font-serif text-[clamp(2.25rem,4.6vw,3.75rem)] font-normal leading-[1.06] tracking-[-0.02em] text-charcoal"
              lines={[
                [
                  { text: 'Curious', italic: true, color: 'ink' },
                  { text: ' by nature.', color: 'charcoal' },
                ],
                [
                  { text: 'Driven by ', color: 'charcoal' },
                  {
                    text: 'learning',
                    italic: true,
                    color: 'ink',
                    underline: true,
                  },
                  { text: '.', color: 'charcoal' },
                ],
              ]}
            />

            <div className="mt-8 max-w-[60ch] space-y-5 font-sans text-base leading-[1.75] text-muted sm:text-[1.0625rem]">
              {PROFILE.about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Right notebook column — education, current focus, handwritten note */}
          <div className="min-w-0 lg:col-span-5 lg:border-l lg:border-border/80 lg:pl-10 lg:pt-2">
            {/* Education details */}
            <div className="border-t border-border pt-6 lg:border-t-0 lg:pt-0">
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.04em] text-ink/80">
                <GraduationCap
                  className="h-4 w-4 shrink-0 text-ink"
                  aria-hidden="true"
                />
                <span>Education</span>
              </div>

              <dl className="mt-5 divide-y divide-border/70 border-y border-border/70">
                <div className="py-4">
                  <dt className="font-sans text-xs text-muted">Institution</dt>
                  <dd className="mt-1 font-serif text-2xl leading-snug text-charcoal">
                    {PROFILE.education.college}
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="font-sans text-xs text-muted">Degree</dt>
                  <dd className="mt-1 font-sans text-sm font-medium text-charcoal sm:text-[0.95rem]">
                    {PROFILE.education.degreeLabel}
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="font-sans text-xs text-muted">Current CGPA</dt>
                  <dd className="mt-1 font-sans text-sm font-medium text-ink sm:text-[0.95rem]">
                    {PROFILE.education.cgpa}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Current learning focus — interactive 3D rotating skills globe */}
            <div className="mt-9">
              <p className="text-xs font-medium tracking-[0.04em] text-ink/80">
                Currently Exploring
              </p>
              <div className="mt-4">
                <SkillsGlobe />
              </div>
            </div>

            {/* Handwritten closing annotation */}
            <p className="mt-10 font-hand text-2xl leading-snug text-ink sm:text-[1.65rem]">
              &ldquo;{PROFILE.about.note}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
