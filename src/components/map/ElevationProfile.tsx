'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { roundElevation, roundKm } from '@/data/line'
import { ui } from '@/data/ui'
import { T, useLang, useT } from '@/lib/i18n'
import {
  createProfileScale,
  nearestByKm,
  profileLine,
  profileStations,
  stepStation,
} from '@/lib/mapGeo'
import { selectMapStation, useMapSelection } from '@/lib/mapStore'
import { formatInt } from '@/lib/rideHud'
import { fillTemplate, pick } from '@/lib/text'

/**
 * The large elevation profile on /map (PROMPT.md §9): height against distance from Colombo Fort for every main-line
 * station, the ride's section in brass and the "coming later" part faint and dashed, with labelled axes. Each station
 * is a focusable point (one tab stop; the arrow keys, Home and End move between stations). Hovering, focusing or
 * dragging along it selects the nearest station, which moves the pin on the 3D map and fills the station panel; a
 * selection made on the map moves the profile's marker. The SVG is drawn at its real width, so its text stays legible.
 */

const later = profileStations.filter((s) => s.kind === 'later')
const ride = profileStations.filter((s) => s.kind !== 'later')
const laterLine = [...later, ride[0]!]

export function ElevationProfile() {
  const selected = useMapSelection()
  const lang = useLang()
  const t = useT()
  const wrap = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const points = useRef(new Map<string, SVGGElement>())
  const keyMoved = useRef(false)
  const dragging = useRef(false)
  const [width, setWidth] = useState(1000)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry?.contentRect.width ?? 0)
      if (w > 0) setWidth(Math.max(300, w))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // After an arrow key, focus follows the selection (roving tab stop).
  useEffect(() => {
    if (!keyMoved.current) return
    keyMoved.current = false
    points.current.get(selected)?.focus()
  }, [selected])

  const narrow = width < 640
  const height = narrow ? 300 : 400
  const sc = useMemo(
    () => createProfileScale(width, height, narrow ? { left: 66, right: 14, bottom: 60 } : {}),
    [width, height, narrow],
  )
  const ridePath = profileLine(ride, sc)
  const laterPath = profileLine(laterLine, sc)
  const area = `${ridePath} L${sc.x(ride[ride.length - 1]!.km).toFixed(1)} ${sc.y(0)} L${sc.x(ride[0]!.km).toFixed(1)} ${sc.y(0)} Z`
  const sel = profileStations.find((s) => s.id === selected)
  const name = (s: (typeof profileStations)[number]) => pick(s.name, lang).text

  const pickAt = (e: PointerEvent<SVGRectElement>) => {
    const el = svg.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) * sc.width) / rect.width
    selectMapStation(nearestByKm(profileStations, sc.kmAtX(x)).id)
  }

  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    let next: string | undefined
    if (step) next = stepStation(profileStations, selected, step).id
    else if (e.key === 'Home') next = profileStations[0]!.id
    else if (e.key === 'End') next = profileStations[profileStations.length - 1]!.id
    else if (e.key === 'PageUp' || e.key === 'PageDown') next = stepStation(profileStations, selected, e.key === 'PageUp' ? 5 : -5).id
    if (!next) return
    e.preventDefault()
    keyMoved.current = true
    selectMapStation(next)
  }

  const breakX = sc.x(sc.breakKm)
  const baseY = sc.y(0)

  return (
    <div ref={wrap} className="map-profile">
      <svg
        ref={svg}
        viewBox={`0 0 ${sc.width} ${sc.height}`}
        width="100%"
        height={sc.height}
        className="map-profile-svg"
        aria-labelledby="profile-h"
        aria-describedby="profile-hint"
      >
        {/* Height grid and axis. */}
        <g className="map-axis" aria-hidden="true">
          {sc.elevTicks.map((m) => (
            <g key={m}>
              <line x1={sc.left} x2={sc.width - sc.right} y1={sc.y(m)} y2={sc.y(m)} className={m === 0 ? 'map-axis-base' : 'map-grid'} />
              <text x={sc.left - 8} y={sc.y(m)} dy="0.32em" textAnchor="end">
                {formatInt(m)}
              </text>
            </g>
          ))}
          {sc.kmTicks.map((k) => (
            <g key={k}>
              <line x1={sc.x(k)} x2={sc.x(k)} y1={baseY} y2={baseY + 6} className="map-axis-base" />
              <text x={sc.x(k)} y={baseY + 20} textAnchor="middle">
                {k}
              </text>
            </g>
          ))}
          {/* Where the distance scale changes, marked on the axis. */}
          <line x1={breakX} x2={breakX} y1={sc.top} y2={baseY} className="map-break" />
          <path d={`M${breakX - 6} ${baseY + 4} l5 -8 M${breakX + 1} ${baseY + 4} l5 -8`} className="map-axis-base" />
          <text x={breakX + 6} y={baseY - 8} className="map-break-label">
            {t(ui.map.scaleBreak)} →
          </text>
          <text x={(sc.left + sc.width - sc.right) / 2} y={sc.height - 8} textAnchor="middle" className="map-axis-title">
            {t(ui.map.axisKm)}
          </text>
          <text
            transform={`translate(${narrow ? 12 : 14} ${(sc.top + baseY) / 2}) rotate(-90)`}
            textAnchor="middle"
            className="map-axis-title"
          >
            {t(ui.map.axisElev)}
          </text>
        </g>

        <g aria-hidden="true">
          <path d={area} className="map-profile-area" />
          <path d={laterPath} className="map-profile-later" />
          <path d={ridePath} className="map-profile-ride" />
          {sel && (
            <line x1={sc.x(sel.km)} x2={sc.x(sel.km)} y1={sc.y(sel.elevation)} y2={baseY} className="map-profile-guide" />
          )}
        </g>

        {/* Hover and drag: the nearest station. Touch scrolls vertically as usual. */}
        <rect
          x={sc.left}
          y={sc.top}
          width={sc.width - sc.left - sc.right}
          height={baseY - sc.top}
          className="map-profile-hit"
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse' || dragging.current) pickAt(e)
          }}
          onPointerDown={(e) => {
            dragging.current = true
            pickAt(e)
          }}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          onPointerLeave={() => (dragging.current = false)}
        />

        <g role="group" aria-label={t(ui.map.profileLabel)} onKeyDown={onKey}>
          {profileStations.map((s) => {
            const x = sc.x(s.km)
            const y = sc.y(s.elevation)
            const on = s.id === selected
            const label = t(
              fillTemplate(ui.map.point, {
                name: name(s),
                h: formatInt(roundElevation(s.elevation)),
                k: formatInt(roundKm(s.km)),
              }),
            )
            return (
              <g
                key={s.id}
                ref={(el) => {
                  if (el) points.current.set(s.id, el)
                  else points.current.delete(s.id)
                }}
                role="button"
                tabIndex={on ? 0 : -1}
                aria-pressed={on}
                aria-label={label}
                data-station={s.id}
                className="map-point"
                data-kind={s.kind}
                onFocus={() => selectMapStation(s.id)}
                onClick={() => selectMapStation(s.id)}
              >
                <circle cx={x} cy={y} r={on ? 11 : 0} className="map-point-ring" />
                <circle cx={x} cy={y} r={s.kind === 'stop' ? 6.5 : 4.5} className="map-point-dot" />
              </g>
            )
          })}
        </g>

        {/* Names: the five stops (where there is room) and the selected station. */}
        <g aria-hidden="true" className="map-point-labels">
          {profileStations
            .filter((s) => (s.kind === 'stop' && !narrow) || s.id === selected)
            .map((s) => (
              <text
                key={s.id}
                x={sc.x(s.km)}
                y={sc.y(s.elevation) - 18}
                textAnchor={sc.x(s.km) > sc.width - 70 ? 'end' : sc.x(s.km) < sc.left + 50 ? 'start' : 'middle'}
                className={s.id === selected ? 'map-point-name is-selected' : 'map-point-name'}
                lang={pick(s.name, lang).lang}
              >
                {name(s)}
              </text>
            ))}
        </g>
      </svg>
      <T as="p" id="profile-hint" value={ui.map.profileHint} className="map-profile-hint" />
    </div>
  )
}
