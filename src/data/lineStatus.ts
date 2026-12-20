// Sinhala needs a native reader's check.
import { sources, type SourceId } from './sources'
import type { LineStatus } from './types'

/**
 * Train status, edited by hand (PROMPT.md §11). Update `checkedOn` every time you check.
 * Never call this "live". Checked 2026-12-19 (docs/research.md §4) and re-checked for all four sections on 2026-12-20
 * (docs/fact-check.md): no change found, and no newer report than slrf (19 Dec) and the 13 Dec Colombo Telegraph guide.
 * No official Sri Lanka Railways notice for these December 2026 closures could be found; the status page cited below
 * gives none either.
 */
const statusSources: SourceId[] = ['slrf', 'ct-dec14', 'nw-oct25', 'ad-dec9', 'ft-dec5', 'nw-dec4', 'ad-budget']

export const lineStatus: LineStatus = {
  checkedOn: '2026-12-20',
  sections: [
    { from: 'Colombo Fort', to: 'Rambukkana', state: 'running' },
    { from: 'Rambukkana', to: 'Kandy', state: 'closed' },
    { from: 'Kandy', to: 'Nanu Oya', state: 'closed' },
    { from: 'Nanu Oya', to: 'Badulla', state: 'running' },
  ],
  note: {
    en: 'Officials told a parliamentary committee on 2 December 2026 that Badulla services should return to normal by 15 January 2027. The 2027 Budget speech on 12 November gave a later timeline: trains to Kandy in early 2027 and full service to Badulla by mid-2027. These are targets, not confirmed dates.',
    si: '2026 දෙසැම්බර් 2 වෙනිදා පාර්ලිමේන්තු කාරක සභාවකට නිලධාරීන් කිව්වා, 2027 ජනවාරි 15 වෙද්දී බදුල්ලට සේවා සාමාන්‍ය තත්ත්වයට එයි කියලා. නොවැම්බර් 12 වෙනිදා 2027 අයවැය කතාවේ ඊට වඩා පස්සේ කාලයක් කිව්වා: 2027 මුල මහනුවරට කෝච්චි, 2027 මැද වෙද්දී බදුල්ලට සම්පූර්ණ සේවාව. මේවා ඉලක්ක විතරයි, තහවුරු කරපු දින නෙවෙයි.',
  },
  sources: statusSources.map((id) => ({ title: sources[id].title, url: sources[id].url })),
}
