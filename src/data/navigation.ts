export interface NavItem {
  id: 'home' | 'about' | 'process' | 'work' | 'contact'
  label: string
  href: `#${NavItem['id']}`
}

export const SITE_BRAND = {
  wordmark: 'Satyabrata',
  accentNote: 'Portfolio 2026',
} as const

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'process', label: 'Process', href: '#process' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]
