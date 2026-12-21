import type { ProjectPreviewId } from '../data/projects'

interface ProjectPreviewProps {
  previewId: ProjectPreviewId
  featured?: boolean
}

function DiagramShell({
  label,
  children,
}: {
  label: string
  featured?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full min-h-[11rem] flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-ink/[0.025] p-4 sm:min-h-[12rem]"
    >
      {/* Subtle dotted inner sheet */}
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(circle, var(--color-border) 0.9px, transparent 1.1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-sans text-[11px] font-medium tracking-[0.06em] text-muted">
          {label}
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
      </div>

      <div className="relative z-10 my-3 flex flex-1 items-center justify-center">
        {children}
      </div>
    </div>
  )
}

function DiagramNode({
  title,
  meta,
  accent = false,
}: {
  title: string
  meta?: string
  accent?: boolean
}) {
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-center ${
        accent
          ? 'border-ink/40 bg-paper text-ink'
          : 'border-border bg-paper/95 text-charcoal'
      }`}
    >
      <p className="font-sans text-[11px] font-medium leading-tight">{title}</p>
      {meta && (
        <p className="mt-0.5 font-sans text-[10px] leading-tight text-muted">
          {meta}
        </p>
      )}
    </div>
  )
}

function Connector() {
  return <span className="h-px w-4 shrink-0 bg-ink/35 sm:w-5" />
}

export function ProjectPreview({ previewId, featured }: ProjectPreviewProps) {
  switch (previewId) {
    case 'skin-disease':
      return (
        <DiagramShell label="Pipeline · EfficientNetB0" featured={featured}>
          <div className="flex w-full flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-1.5 sm:gap-2">
              <DiagramNode title="Input" meta="224 × 224" />
              <Connector />
              <DiagramNode title="EfficientNet" meta="Transfer" accent />
              <Connector />
              <DiagramNode title="7 Classes" meta="+ Info" />
            </div>
            <div className="grid w-full max-w-[16rem] grid-cols-7 gap-1.5 pt-1">
              {[0.92, 0.25, 0.18, 0.12, 0.34, 0.15, 0.1].map((opacity, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="flex h-10 w-full items-end overflow-hidden rounded-sm border border-border/80 bg-paper">
                    <div
                      className={i === 0 ? 'w-full bg-ink' : 'w-full bg-ink/35'}
                      style={{ height: `${Math.round(opacity * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DiagramShell>
      )

    case 'ai-interviewer':
      return (
        <DiagramShell label="Workflow · LangGraph" featured={featured}>
          <div className="flex w-full flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-1.5 sm:gap-2">
              <DiagramNode title="PDF" meta="Resume" />
              <Connector />
              <DiagramNode title="Skills" meta="LLM Parse" />
              <Connector />
              <DiagramNode title="Q Loop" meta="10 Qs" accent />
            </div>
            <svg
              viewBox="0 0 180 28"
              fill="none"
              className="h-6 w-44 text-ink/40"
              focusable="false"
            >
              <path
                d="M142 4 C142 20, 90 22, 90 22 C90 22, 38 20, 38 14"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                strokeLinecap="round"
              />
              <circle cx="142" cy="4" r="2.2" fill="currentColor" />
            </svg>
            <div className="flex items-center gap-2">
              <DiagramNode title="Live Score" meta="out of 10" />
              <Connector />
              <DiagramNode title="Feedback Report" accent />
            </div>
          </div>
        </DiagramShell>
      )

    case 'study-hub':
      return (
        <DiagramShell label="Tracker · 75-Day Logbook" featured={featured}>
          <div className="w-full max-w-[16rem] rounded-lg border border-border bg-paper p-3">
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 40 }).map((_, index) => {
                const isDone = index < 23
                const isToday = index === 23
                return (
                  <span
                    key={index}
                    className={`aspect-square rounded-[3px] border ${
                      isToday
                        ? 'border-accent bg-accent'
                        : isDone
                          ? 'border-ink/20 bg-ink/80'
                          : 'border-border/80 bg-paper'
                    }`}
                  />
                )
              })}
            </div>
          </div>
        </DiagramShell>
      )

    case 'simple-langchain':
      return (
        <DiagramShell label="Chain · Prompt Template" featured={featured}>
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <DiagramNode title="Cuisine" meta="Select" />
            <Connector />
            <DiagramNode title="Prompt" meta="Gemini LLM" accent />
            <Connector />
            <DiagramNode title="Output" meta="Name + 5" />
          </div>
        </DiagramShell>
      )

    case 'nlp-studio':
      return (
        <DiagramShell label="Pipeline · Text Steps" featured={featured}>
          <div className="flex w-full max-w-[15rem] flex-col gap-2">
            {[
              { name: 'Tokenize & Clean' },
              { name: 'Stem & Lemmatize' },
              { name: 'BoW / TF-IDF Vectors' },
            ].map((row, idx) => (
              <div
                key={row.name}
                className={`flex items-center justify-between rounded-lg border px-3 py-1.5 ${
                  idx === 2
                    ? 'border-ink/40 bg-paper text-ink'
                    : 'border-border bg-paper/90 text-charcoal'
                }`}
              >
                <span className="font-sans text-[11px] font-medium">
                  {row.name}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    idx === 2 ? 'bg-accent' : 'bg-ink/35'
                  }`}
                />
              </div>
            ))}
          </div>
        </DiagramShell>
      )

    case 'toxic-comment':
      return (
        <DiagramShell label="Classifier · LSTM" featured={featured}>
          <div className="flex w-full max-w-[15.5rem] flex-col items-center gap-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <DiagramNode title="Comment" />
              <Connector />
              <DiagramNode title="LSTM" accent />
              <Connector />
              <DiagramNode title="Score" meta="0 → 1" />
            </div>
            <div className="flex w-full items-center gap-1 rounded-full border border-border bg-paper p-1">
              <span className="h-2 w-2/3 rounded-full bg-ink/80" />
              <span className="h-2 w-1/3 rounded-full bg-accent/65" />
            </div>
            <div className="flex w-full justify-between font-sans text-[10px] text-muted">
              <span>Non-Toxic</span>
              <span>Toxic</span>
            </div>
          </div>
        </DiagramShell>
      )

    case 'sentiment-rnn':
      return (
        <DiagramShell label="Bands · Simple RNN" featured={featured}>
          <div className="flex w-full max-w-[16rem] flex-col gap-3">
            <div className="flex items-center justify-center gap-1.5">
              <DiagramNode title="Review" meta="IMDB" />
              <Connector />
              <DiagramNode title="Simple RNN" accent />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-md border border-border bg-paper px-2 py-1.5 text-center font-sans text-[10px] text-muted">
                Negative
              </div>
              <div className="rounded-md border border-ink/25 bg-paper px-2 py-1.5 text-center font-sans text-[10px] font-medium text-ink">
                Neutral
              </div>
              <div className="rounded-md border border-ink bg-ink px-2 py-1.5 text-center font-sans text-[10px] font-medium text-paper">
                Positive
              </div>
            </div>
          </div>
        </DiagramShell>
      )

    case 'churn-prediction':
      return (
        <DiagramShell label="Architecture · ANN" featured={featured}>
          <svg
            viewBox="0 0 210 100"
            fill="none"
            className="h-24 w-48 text-ink"
            focusable="false"
          >
            {/* Connections */}
            {[20, 50, 80].flatMap((y1) =>
              [15, 38, 62, 85].map((y2) => (
                <line
                  key={`${y1}-${y2}`}
                  x1="36"
                  y1={y1}
                  x2="105"
                  y2={y2}
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="1"
                />
              )),
            )}
            {[15, 38, 62, 85].flatMap((y1) =>
              [35, 65].map((y2) => (
                <line
                  key={`h-${y1}-${y2}`}
                  x1="105"
                  y1={y1}
                  x2="174"
                  y2={y2}
                  stroke="currentColor"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
              )),
            )}
            {/* Input nodes */}
            {[20, 50, 80].map((y) => (
              <circle
                key={`i-${y}`}
                cx="36"
                cy={y}
                r="6"
                fill="var(--color-paper)"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            ))}
            {/* Hidden nodes */}
            {[15, 38, 62, 85].map((y) => (
              <circle
                key={`h-${y}`}
                cx="105"
                cy={y}
                r="6"
                fill="var(--color-paper)"
                stroke="currentColor"
                strokeOpacity="0.85"
                strokeWidth="1.3"
              />
            ))}
            {/* Output nodes */}
            <circle
              cx="174"
              cy="35"
              r="6.5"
              fill="var(--color-ink)"
              stroke="var(--color-ink)"
              strokeWidth="1.3"
            />
            <circle
              cx="174"
              cy="65"
              r="6.5"
              fill="var(--color-paper)"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
            />
          </svg>
        </DiagramShell>
      )
  }
}
