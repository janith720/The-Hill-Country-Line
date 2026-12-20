'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T, useT } from '@/lib/i18n'
import { LangSwitch } from './LangSwitch'
import { ThemeSwitch } from './ThemeSwitch'
import { TicketLink } from './TicketLink'

const LINKS: { href: Route; label: Localized }[] = [
  { href: '/', label: ui.nav.ride },
  { href: '/map', label: ui.nav.map },
  { href: '/how-it-was-built', label: ui.nav.built },
  { href: '/plan', label: ui.nav.plan },
]

/**
 * The site header (PROMPT.md §3): name, the four links, the ticket with its stamp count, the language switch, and on
 * reading pages the light/dark switch. On phones the links and the light/dark switch fold into a menu. On the ride it
 * is always dark, hides while scrolling down and comes back on scroll up or keyboard focus.
 */
export function Header() {
  const pathname = usePathname()
  const isRide = pathname === '/'
  const t = useT()
  const headerRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  // The menu belongs to the page it was opened on, so a route change closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  // Hide on scroll down, show on scroll up (ride only). Written to the DOM, never React state per frame.
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    if (!isRide) {
      el.dataset.hidden = 'false'
      return
    }
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const dy = y - last
      if (Math.abs(dy) < 6) return
      el.dataset.hidden = dy > 0 && y > 80 ? 'true' : 'false'
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      el.dataset.hidden = 'false'
    }
  }, [isRide])

  // Menu: focus the first link on open, Escape or a click outside closes it.
  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpenOn(null)
      buttonRef.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && e.target instanceof Node && !headerRef.current.contains(e.target)) setOpenOn(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const dark = isRide
  return (
    <>
      <a href="#main" className="skip-link">
        <T value={ui.skipToContent} />
      </a>
      <header
        ref={headerRef}
        data-hidden="false"
        data-ride={isRide ? 'true' : 'false'}
        className={`site-header fixed inset-x-0 top-0 z-40 ${
          dark ? 'bg-night/70 text-cream' : 'bg-surface/85 text-text'
        } backdrop-blur-md`}
      >
        <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-1 px-2 sm:gap-2 sm:px-5">
          <Link
            href="/"
            aria-label={t(ui.homeLabel)}
            className="flex min-h-11 items-center gap-2 rounded-md px-1 font-display text-xl leading-none"
          >
            <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" className="shrink-0">
              <path d="M1 15h20M3 15V9a8 6 0 0 1 16 0v6" fill="none" stroke="var(--brass)" strokeWidth="1.6" />
            </svg>
            <span lang="en">Udarata</span>
            <span lang="si" className="hidden font-display text-lg leading-none lg:inline">
              උඩරට
            </span>
          </Link>

          <nav aria-label={t(ui.nav.label)} className="order-last md:order-none md:ml-4">
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpenOn(open ? null : pathname)}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-md md:hidden"
            >
              <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
                {open ? (
                  <path d="M4 1l14 14M18 1L4 15" stroke="currentColor" strokeWidth="1.6" />
                ) : (
                  <path d="M1 2h20M1 8h20M1 14h20" stroke="currentColor" strokeWidth="1.6" />
                )}
              </svg>
              <span className="sr-only">
                <T value={ui.nav.menu} />
              </span>
            </button>
            <div
              id="site-menu"
              ref={panelRef}
              className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-14 flex-col gap-1 border-t border-brass/40 px-3 pb-4 pt-2 shadow-lg md:static md:flex md:flex-row md:items-center md:border-0 md:p-0 md:shadow-none ${
                dark ? 'bg-night md:bg-transparent' : 'bg-surface md:bg-transparent'
              }`}
            >
              <ul className="flex flex-col md:flex-row md:items-center md:gap-1">
                {LINKS.map((l) => {
                  const current = l.href === '/' ? isRide : pathname.startsWith(l.href)
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        aria-current={current ? 'page' : undefined}
                        onClick={() => setOpenOn(null)}
                        className={`flex min-h-11 items-center rounded-md px-2 text-base md:text-sm ${
                          dark ? 'text-cream/85 hover:text-cream' : 'text-text-soft hover:text-text'
                        } aria-[current=page]:underline decoration-brass decoration-2 underline-offset-[6px]`}
                      >
                        <T value={l.label} />
                      </Link>
                    </li>
                  )
                })}
              </ul>
              {!isRide && (
                <div className="md:ml-2">
                  <ThemeSwitch />
                </div>
              )}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <TicketLink dark={dark} />
            <LangSwitch dark={dark} />
          </div>
        </div>
      </header>
    </>
  )
}
