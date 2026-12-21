import { ArrowUpRight, ExternalLink, GitBranch } from 'lucide-react'
import type { Project } from '../data/projects'
import { ProjectPreview } from './ProjectPreview'

interface ProjectCardProps {
  project: Project
  depth: number
  isInteractive: boolean
}

const LAYER_SURFACE_CLASS: Record<number, string> = {
  0: 'bg-[#fbf8f2] border-ink/25 shadow-[0_20px_42px_-24px_rgba(27,37,96,0.22),0_4px_14px_-6px_rgba(22,22,26,0.1)]',
  1: 'bg-[#f4efe4] border-border shadow-[0_14px_30px_-22px_rgba(27,37,96,0.18),0_2px_8px_-4px_rgba(22,22,26,0.08)]',
  2: 'bg-[#ede6d7] border-border shadow-[0_10px_24px_-20px_rgba(22,22,26,0.16)]',
  3: 'bg-[#e7dfd0] border-border/90 shadow-none',
}

export function ProjectCard({
  project,
  depth,
  isInteractive,
}: ProjectCardProps) {
  const surfaceClass =
    LAYER_SURFACE_CLASS[depth] ?? LAYER_SURFACE_CLASS[3]

  return (
    <article
      className={`flex h-full flex-col justify-center rounded-2xl border p-5 transition-[background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none sm:p-6 lg:p-7 ${surfaceClass}`}
    >
      {/* Compact two-column layout on desktop, stacked on mobile */}
      <div className="grid flex-1 grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-7">
        {/* Project details */}
        <div className="flex h-full min-w-0 flex-col lg:col-span-7">
          <p className="font-sans text-xs font-medium tracking-[0.04em] text-ink/80">
            {project.subtitle}
          </p>

          <h3 className="mt-1.5 font-serif text-[clamp(1.7rem,2.6vw,2.25rem)] font-normal leading-[1.08] tracking-[-0.015em] text-charcoal">
            {project.title}
          </h3>

          <p className="mt-3 max-w-[52ch] font-sans text-sm leading-[1.64] text-muted">
            {project.description}
          </p>

          {/* Technology tags */}
          <ul
            aria-label={`${project.title} technology stack`}
            className="mt-4 flex flex-wrap gap-1.5"
          >
            {project.techStack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-border bg-paper/90 px-2.5 py-0.5 font-sans text-[11px] leading-snug text-charcoal/90"
              >
                {tech}
              </li>
            ))}
          </ul>

          {/* Action links pinned cleanly to bottom */}
          <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isInteractive ? undefined : -1}
              className="btn btn-primary !px-4 !py-2.5 !text-[0.84rem]"
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View on GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isInteractive ? undefined : -1}
                className="btn btn-secondary !px-4 !py-2.5 !text-[0.84rem]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>

        {/* Conceptual project visual */}
        <div className="min-w-0 lg:col-span-5">
          <ProjectPreview previewId={project.previewId} />
        </div>
      </div>
    </article>
  )
}
