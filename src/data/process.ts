export type ProcessIllustrationId =
  | 'understand'
  | 'explore'
  | 'build'
  | 'improve'

export interface ProcessStage {
  number: string
  title: string
  description: string
  note: string
  illustration: ProcessIllustrationId
}

export const PROCESS_CONTENT = {
  eyebrow: 'How I work',
  annotation: 'A learning loop, not a rigid checklist.',
  paragraph:
    'I enjoy understanding problems, exploring ideas, experimenting with technology, and turning what I learn into practical solutions.',
  stages: [
    {
      number: '01',
      title: 'Understand',
      description:
        'I start by understanding the problem, identifying its requirements, and breaking it into smaller, manageable parts.',
      note: 'Ask first',
      illustration: 'understand',
    },
    {
      number: '02',
      title: 'Explore',
      description:
        'I research possible approaches, study relevant technologies, and explore the concepts behind a potential solution.',
      note: 'Read & compare',
      illustration: 'explore',
    },
    {
      number: '03',
      title: 'Build',
      description:
        'I experiment with code, develop models or applications, and turn ideas into working implementations.',
      note: 'Make it real',
      illustration: 'build',
    },
    {
      number: '04',
      title: 'Improve',
      description:
        'I evaluate the results, identify limitations, debug issues, and refine the solution through continuous learning.',
      note: 'Refine & repeat',
      illustration: 'improve',
    },
  ] satisfies ProcessStage[],
} as const
