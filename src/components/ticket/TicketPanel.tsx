'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { stopStations } from '@/data/line'
import { site } from '@/data/site'
import type { Localized } from '@/data/types'
import { ui } from '@/data/ui'
import { T, useLang, useT } from '@/lib/i18n'
import {
  cleanTicketNameInput,
  resetTicket,
  setTicketName,
  STAMP_TOTAL,
  useStamps,
  useTicketName,
} from '@/lib/stamps'
import { formatIsoDate } from '@/lib/status'
import { fillTemplate, pick } from '@/lib/text'
import type { TicketData, TicketSize } from '@/lib/ticketDraw'
import { canShareFiles, renderTicketPng, saveBlob, TICKET_FILE } from '@/lib/ticketPng'
import { StampMark, TicketOrnament } from './StampMark'

const noSubscribe = () => () => {}

/** Today's date in the visitor's calendar as YYYY-MM-DD; '' on the server and during hydration (§19). */
function todayIso(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const first = stopStations[0]!
const last = stopStations[stopStations.length - 1]!
/** The route in all three scripts, from line.ts. */
const route = {
  en: `${first.name.en} → ${last.name.en}`,
  si: `${first.name.si} → ${last.name.si}`,
  ta: `${first.name.ta ?? ''} → ${last.name.ta ?? ''}`,
}

/**
 * My Ticket (PROMPT.md §12): the souvenir card with the visitor's name, the route, the date it was made and the five
 * stamps; the name field; downloads in two sizes (drawn on an offscreen 2D canvas by src/lib/ticketDraw.ts); Web
 * Share where files can be shared; and "Start again" with an inline confirm. Everything stays in localStorage.
 */
export function TicketPanel() {
  const lang = useLang()
  const t = useT()
  const { stamps, count } = useStamps()
  const storedName = useTicketName()
  const [draft, setDraft] = useState<string | null>(null)
  const name = draft ?? storedName
  const today = useSyncExternalStore(noSubscribe, todayIso, () => '')
  const date = today ? formatIsoDate(today) : null
  const shareable = useSyncExternalStore(noSubscribe, canShareFiles, () => false)
  const [busy, setBusy] = useState<TicketSize | 'share' | null>(null)
  const [failed, setFailed] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState<Localized | null>(null)
  const keepRef = useRef<HTMLButtonElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const nameId = useId()
  const hintId = useId()

  const refocusStart = useRef(false)

  // The confirm step takes focus on its safe choice when it opens, and gives it back to "Start again" when it closes.
  useEffect(() => {
    if (confirming) keepRef.current?.focus()
    else if (refocusStart.current) {
      refocusStart.current = false
      startRef.current?.focus()
    }
  }, [confirming])

  const collected = new Set(stamps)
  const shownName = name.trim()

  function ticketData(): TicketData {
    const l = (v: Localized) => pick(v, lang).text
    return {
      header: ui.ticket.header.en,
      headerSi: ui.ticket.header.si,
      routeEn: route.en,
      routeSi: route.si,
      routeTa: route.ta,
      nameLabel: l(ui.ticket.name),
      name: shownName,
      dateLabel: l(ui.ticket.made),
      date: date ? l(date) : '',
      souvenirEn: ui.ticket.souvenir.en,
      souvenirSi: ui.ticket.souvenir.si,
      footer: site.siteName.en,
      stamps: stopStations.map((s) => ({ slug: s.slug!, name: s.name.en, collected: collected.has(s.slug!) })),
    }
  }

  async function download(size: TicketSize) {
    setBusy(size)
    setFailed(false)
    try {
      saveBlob(await renderTicketPng(size, ticketData()), TICKET_FILE[size])
    } catch {
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  async function share() {
    setBusy('share')
    setFailed(false)
    try {
      const blob = await renderTicketPng('story', ticketData())
      const file = new File([blob], TICKET_FILE.story, { type: 'image/png' })
      await navigator.share({ files: [file], title: site.siteName.en, text: t(ui.ticket.shareText) })
    } catch (e) {
      // Closing the share sheet is not a failure.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  function clearAll() {
    resetTicket()
    setDraft(null)
    refocusStart.current = true
    setConfirming(false)
    setMessage(ui.ticket.cleared)
  }

  return (
    <div className="ticket-panel">
      {/* The card: buff, ink and brass, the same in light and dark mode. */}
      <figure className="ticket-figure">
        <div className="ticket-card" data-testid="ticket-card">
          <p className="ticket-header" lang="en">
            {ui.ticket.header.en}
          </p>
          <p className="ticket-header-si" lang="si">
            {ui.ticket.header.si}
          </p>
          <div className="ticket-rule ticket-rule--double" aria-hidden="true" />
          <TicketOrnament />
          <div className="ticket-route">
            <p lang="en" className="ticket-route-en">
              {route.en}
            </p>
            <p lang="si" className="ticket-route-si">
              {route.si}
            </p>
            <p lang="ta" className="ticket-route-ta">
              {route.ta}
            </p>
          </div>
          <div className="ticket-rule" aria-hidden="true" />
          <dl className="ticket-fields">
            <div>
              <dt className="ticket-label">
                <T value={ui.ticket.name} />
              </dt>
              <dd className="ticket-name" data-testid="ticket-name">
                {shownName || '\u00a0'}
              </dd>
            </div>
            <div>
              <dt className="ticket-label">
                <T value={ui.ticket.made} />
              </dt>
              <dd className="ticket-date" data-testid="ticket-date">
                {date ? <T value={date} /> : '\u00a0'}
              </dd>
            </div>
          </dl>
          <ul className="ticket-stamps">
            {stopStations.map((s) => {
              const slug = s.slug!
              const has = collected.has(slug)
              const label = fillTemplate(has ? ui.ticket.collected : ui.ticket.notCollected, { name: s.name.en })
              const labelSi = fillTemplate(has ? ui.ticket.collected : ui.ticket.notCollected, { name: s.name.si })
              const text: Localized = { en: label.en, si: labelSi.si }
              return (
                <li key={slug} data-stamp={slug} data-collected={has}>
                  {has ? (
                    <span className="ticket-stamp">
                      <StampMark slug={slug} name={s.name.en} collected />
                      <T value={text} className="sr-only" />
                    </span>
                  ) : (
                    <Link href={`/station/${slug}` as Route} className="ticket-stamp ticket-stamp--todo" aria-label={t(text)}>
                      <StampMark slug={slug} name={s.name.en} collected={false} />
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="ticket-rule ticket-rule--double" aria-hidden="true" />
          <p className="ticket-souvenir" lang="en">
            {ui.ticket.souvenir.en}
          </p>
          <p className="ticket-souvenir-si" lang="si">
            {ui.ticket.souvenir.si}
          </p>
        </div>
        <figcaption className="ticket-count">
          <strong data-testid="ticket-count">
            <T value={fillTemplate(ui.ticket.count, { n: count })} />
          </strong>{' '}
          <T value={count === STAMP_TOTAL ? ui.ticket.allCollected : ui.ticket.collectHint} className="ticket-count-hint" />
        </figcaption>
      </figure>

      <div className="ticket-controls">
        <div className="ticket-name-field">
          <label htmlFor={nameId}>
            <T value={ui.ticket.nameInput} />
          </label>
          <input
            id={nameId}
            type="text"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={hintId}
            value={name}
            onChange={(e) => {
              const v = cleanTicketNameInput(e.target.value)
              setDraft(v)
              setTicketName(v)
            }}
            onBlur={() => setDraft(null)}
          />
          <T as="small" value={ui.ticket.nameHint} id={hintId} className="ticket-hint" />
        </div>

        <section aria-labelledby="keep-h" className="ticket-keep">
          <h2 id="keep-h" className="station-h3">
            <T value={ui.ticket.keep} />
          </h2>
          <div className="ticket-buttons">
            <button type="button" className="btn-primary" onClick={() => download('story')} disabled={busy !== null}>
              <DownloadIcon />
              <T value={ui.ticket.story} />
            </button>
            <button type="button" className="btn-outline" onClick={() => download('square')} disabled={busy !== null}>
              <DownloadIcon />
              <T value={ui.ticket.square} />
            </button>
            {shareable && (
              <button type="button" className="btn-outline" onClick={share} disabled={busy !== null}>
                <T value={ui.ticket.share} />
              </button>
            )}
          </div>
          <p className="ticket-status" role="status" aria-live="polite">
            {busy ? <T value={ui.ticket.making} /> : failed ? <T value={ui.ticket.failed} /> : message ? <T value={message} /> : null}
          </p>
        </section>

        <div className="ticket-reset">
          {confirming ? (
            <div role="group" aria-labelledby="reset-q" className="ticket-confirm">
              <T as="p" value={ui.ticket.confirm} id="reset-q" />
              <div className="ticket-buttons">
                <button type="button" className="btn-danger" onClick={clearAll}>
                  <T value={ui.ticket.confirmYes} />
                </button>
                <button
                  ref={keepRef}
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    refocusStart.current = true
                    setConfirming(false)
                  }}
                >
                  <T value={ui.ticket.confirmNo} />
                </button>
              </div>
            </div>
          ) : (
            <button
              ref={startRef}
              type="button"
              className="btn-text"
              onClick={() => {
                setMessage(null)
                setConfirming(true)
              }}
            >
              <T value={ui.ticket.startAgain} />
            </button>
          )}
          <T as="p" value={ui.ticket.privacy} className="ticket-privacy" />
        </div>
      </div>
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.5v9M4 7l4 4 4-4M2 14.5h12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
