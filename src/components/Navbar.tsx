import { Menu, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NAV_ITEMS, SITE_BRAND, type NavItem } from '../data/navigation'

const STICKY_HEADER_HEIGHT = 64

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeId, setActiveId] = useState<NavItem['id']>('home')
  const toggleButtonRef = useRef<HTMLButtonElement>(null)
  const navListRef = useRef<HTMLUListElement>(null)
  const linkRefs = useRef<Map<NavItem['id'], HTMLAnchorElement>>(new Map())
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const clickedTargetRef = useRef<NavItem['id'] | null>(null)

  // Track the active section reliably with IntersectionObserver + edge guards.
  // Using threshold: 0 with a fixed reading band below the sticky header ensures
  // both tall sections (About on mobile) and shorter sections (Process on 1080p)
  // are never skipped and never flicker between adjacent sections.
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null)

    if (sections.length === 0) return

    const intersectingIds = new Set<NavItem['id']>()

    function resolveActiveSection(): NavItem['id'] {
      const scrollY = window.scrollY
      const vh = window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      // Hard top guard: always highlight Home at the top of the page
      if (scrollY <= 24) {
        return sections[0].id as NavItem['id']
      }

      // Hard bottom guard: only highlight Contact when truly at the bottom
      if (docHeight > vh + 80 && scrollY + vh >= docHeight - 16) {
        return sections[sections.length - 1].id as NavItem['id']
      }

      // Reading line sits comfortably below the sticky header
      const triggerY = STICKY_HEADER_HEIGHT + Math.min(vh * 0.28, 190)

      // Prefer sections currently intersecting the IntersectionObserver band;
      // break ties deterministically by picking the last section whose top
      // has reached the reading line.
      const candidates =
        intersectingIds.size > 0
          ? sections.filter((s) => intersectingIds.has(s.id as NavItem['id']))
          : sections

      let chosen = sections[0].id as NavItem['id']
      let foundBelowLine = false

      for (const section of candidates) {
        if (section.getBoundingClientRect().top <= triggerY) {
          chosen = section.id as NavItem['id']
          foundBelowLine = true
        }
      }

      if (!foundBelowLine) {
        // Fallback if the observer band sits just between boundaries
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= triggerY) {
            chosen = section.id as NavItem['id']
          }
        }
      }

      return chosen
    }

    function syncActive() {
      const targetId = clickedTargetRef.current
      if (targetId) {
        const targetEl = document.getElementById(targetId)
        if (!targetEl) {
          clickedTargetRef.current = null
        } else {
          const top = targetEl.getBoundingClientRect().top
          const atTopEdge = targetId === 'home' && window.scrollY <= 24
          const atBottomEdge =
            targetId === 'contact' &&
            window.scrollY + window.innerHeight >=
              document.documentElement.scrollHeight - 20
          // Release lock as soon as smooth scrolling reaches the clicked section
          if (atTopEdge || atBottomEdge || Math.abs(top - 80) <= 32) {
            clickedTargetRef.current = null
          } else {
            return
          }
        }
      }

      const nextId = resolveActiveSection()
      setActiveId((prev) => (prev === nextId ? prev : nextId))
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as NavItem['id']
          if (entry.isIntersecting) {
            intersectingIds.add(id)
          } else {
            intersectingIds.delete(id)
          }
        }
        syncActive()
      },
      {
        rootMargin: `-${STICKY_HEADER_HEIGHT + 1}px 0px -55% 0px`,
        threshold: 0,
      },
    )

    sections.forEach((section) => observer.observe(section))

    let rafId: number | null = null
    function handleScroll() {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        syncActive()
      })
    }

    function handleScrollEnd() {
      clickedTargetRef.current = null
      syncActive()
    }

    function handleManualInput() {
      clickedTargetRef.current = null
    }

    // Immediate initial sync (handles direct visits like /#about)
    syncActive()

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    window.addEventListener('scrollend', handleScrollEnd)
    window.addEventListener('wheel', handleManualInput, { passive: true })
    window.addEventListener('touchmove', handleManualInput, { passive: true })
    window.addEventListener('keydown', handleManualInput)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      window.removeEventListener('scrollend', handleScrollEnd)
      window.removeEventListener('wheel', handleManualInput)
      window.removeEventListener('touchmove', handleManualInput)
      window.removeEventListener('keydown', handleManualInput)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  // Smoothly slide the single thin blue underline to the active desktop link
  useLayoutEffect(() => {
    function positionIndicator() {
      const listEl = navListRef.current
      const indicatorEl = indicatorRef.current
      const activeEl = linkRefs.current.get(activeId)
      if (!listEl || !indicatorEl || !activeEl) return

      const listRect = listEl.getBoundingClientRect()
      const linkRect = activeEl.getBoundingClientRect()
      const left = linkRect.left - listRect.left
      const width = linkRect.width

      indicatorEl.style.width = `${width}px`
      indicatorEl.style.transform = `translate3d(${left}px, 0, 0)`
      indicatorEl.style.opacity = width > 0 ? '1' : '0'
    }

    positionIndicator()

    window.addEventListener('resize', positionIndicator, { passive: true })
    if ('fonts' in document) {
      document.fonts
        .ready
        .then(positionIndicator)
        .catch(() => {})
    }

    return () => {
      window.removeEventListener('resize', positionIndicator)
    }
  }, [activeId])

  // Close the mobile menu on Escape and return focus to the menu button
  useEffect(() => {
    if (!isMenuOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        toggleButtonRef.current?.focus()
      }
    }

    function handleResize() {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [isMenuOpen])

  function handleNavClick(id: NavItem['id']) {
    clickedTargetRef.current = id
    setActiveId(id)
    setIsMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-paper/90 backdrop-blur-sm">
      <div className="container-editorial flex h-16 items-center justify-between gap-4">
        {/* Wordmark + handwritten accent */}
        <div className="flex min-w-0 items-baseline gap-3">
          <a
            href="#home"
            onClick={() => handleNavClick('home')}
            className="font-serif text-2xl leading-none tracking-[-0.01em] text-charcoal transition-colors hover:text-ink"
          >
            {SITE_BRAND.wordmark}
            <span className="text-accent">.</span>
          </a>
          <span
            aria-hidden="true"
            className="hidden font-hand text-lg leading-none text-ink sm:inline"
          >
            {SITE_BRAND.accentNote}
          </span>
        </div>

        {/* Desktop navigation — single sliding active blue underline, separate from hover */}
        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul ref={navListRef} className="relative flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id
              return (
                <li key={item.id}>
                  <a
                    ref={(el) => {
                      if (el) {
                        linkRefs.current.set(item.id, el)
                      } else {
                        linkRefs.current.delete(item.id)
                      }
                    }}
                    href={item.href}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`inline-block py-1 font-sans text-sm transition-colors duration-200 ${
                      isActive
                        ? 'font-medium text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}

            {/* Shared animated blue underline driven strictly by activeId */}
            <li
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 left-0"
            >
              <span
                ref={indicatorRef}
                className="pointer-events-none block h-px w-0 bg-ink opacity-0 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              />
            </li>
          </ul>
        </nav>

        {/* Mobile menu toggle button */}
        <button
          ref={toggleButtonRef}
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={
            isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border text-charcoal transition-colors duration-200 hover:border-ink hover:text-ink md:hidden"
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile dropdown navigation */}
      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-4rem)] w-full overflow-y-auto border-t border-border bg-paper md:hidden"
        >
          <div className="container-editorial py-4">
            <p className="mb-3 font-hand text-lg text-ink sm:hidden">
              {SITE_BRAND.accentNote}
            </p>
            <ul className="divide-y divide-border/70">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex items-center justify-between py-3 font-sans text-base transition-colors ${
                        isActive
                          ? 'font-medium text-ink'
                          : 'text-charcoal hover:text-ink'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-accent"
                        />
                      )}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>
      )}
    </header>
  )
}
