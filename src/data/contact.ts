export type SocialBrandId = 'github' | 'linkedin' | 'email' | 'instagram'

export interface SocialLinkItem {
  id: SocialBrandId
  label: string
  href: string | null
  ariaLabel: string
  external?: boolean
}

export const CONTACT_CONTENT = {
  eyebrow: "Let's connect",
  paragraph:
    "I'm always interested in connecting with people, discussing ideas, and exploring opportunities to learn and build meaningful things together.",
  closingNote: 'Looking forward to hearing from you.',
  email: 'satyabratapradhan97531@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/satyabrata-pradhan-ba0a51294/',
  linkedinLabel: 'linkedin.com/in/satyabrata-pradhan-ba0a51294',
  githubUrl: 'https://github.com/spradhan33',
  githubLabel: 'github.com/spradhan33',
} as const

/**
 * Shared social links used in both the Contact section and Footer.
 */
export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'github',
    label: 'GitHub',
    href: CONTACT_CONTENT.githubUrl,
    ariaLabel: 'Visit GitHub profile',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: CONTACT_CONTENT.linkedinUrl,
    ariaLabel: 'Visit LinkedIn profile',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    href: `mailto:${CONTACT_CONTENT.email}`,
    ariaLabel: 'Send an email to Satyabrata Pradhan',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/satyabrata_pradhan._06/',
    ariaLabel: 'Visit Instagram profile',
    external: true,
  },
]
