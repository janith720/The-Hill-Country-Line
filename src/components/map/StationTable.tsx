import { roundElevation, roundKm } from '@/data/line'
import { ui } from '@/data/ui'
import { T } from '@/lib/i18n'
import { mapStations } from '@/lib/mapGeo'
import { formatInt } from '@/lib/rideHud'

/** Every station on the map as an accessible table (PROMPT.md §9, §15): name, height, distance and its place in the ride. */
export function StationTable() {
  return (
    <div className="map-table-wrap">
      <table className="map-table">
        <caption>
          <T value={ui.map.tableCaption} />
        </caption>
        <thead>
          <tr>
            <th scope="col">
              <T value={ui.map.colName} />
            </th>
            <th scope="col" className="num">
              <T value={ui.map.colElev} />
            </th>
            <th scope="col" className="num">
              <T value={ui.map.colKm} />
            </th>
            <th scope="col">
              <T value={ui.map.colRide} />
            </th>
          </tr>
        </thead>
        <tbody>
          {mapStations.map((s) => (
            <tr key={s.id} data-kind={s.kind}>
              <th scope="row">
                <T value={s.name} />
              </th>
              <td className="num">{formatInt(roundElevation(s.elevation))}</td>
              <td className="num">{s.km === null ? <T value={ui.map.branch} /> : formatInt(roundKm(s.km))}</td>
              <td>
                <T value={s.kind === 'stop' ? ui.map.kindStop : s.kind === 'pass' ? ui.map.kindPass : ui.map.kindLater} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
