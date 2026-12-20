// Sinhala needs a native reader's check.
import { site } from './site'
import type { RideCaption, RideSegment, StationMoment } from './types'

/**
 * The ride's scroll segments, from the PROMPT.md §6 pacing table (s ranges and themes). The s -> u mapping itself lives
 * in `src/lib/pacing.ts`; keep the two in step.
 */
export const rideSegments: readonly RideSegment[] = [
  { id: 'title', sStart: 0, sEnd: 0.06, themeFrom: 'mist', themeTo: 'mist', note: 'Title. Train waiting at Nanu Oya' },
  { id: 'climb', sStart: 0.06, sEnd: 0.16, themeFrom: 'mist', themeTo: 'cloud', note: 'The climb through tea and pine' },
  { id: 'pattipola', sStart: 0.16, sEnd: 0.2, themeFrom: 'cloud', themeTo: 'cloud', note: 'Pattipola, the top of the line' },
  { id: 'tunnel', sStart: 0.2, sEnd: 0.26, themeFrom: 'tunnel', themeTo: 'ridge', note: 'Summit Tunnel: darkness, then light' },
  { id: 'ridges', sStart: 0.26, sEnd: 0.42, themeFrom: 'ridge', themeTo: 'gold', note: 'Ohiya, Idalgashinna, Haputale' },
  { id: 'ella', sStart: 0.42, sEnd: 0.47, themeFrom: 'gold', themeTo: 'gold', note: 'Ella' },
  { id: 'bridge', sStart: 0.47, sEnd: 0.6, themeFrom: 'jungle', themeTo: 'jungle', note: 'The Nine Arch Bridge' },
  { id: 'arrive-demodara', sStart: 0.6, sEnd: 0.63, themeFrom: 'jungle', themeTo: 'jungle', note: 'Arriving at Demodara' },
  { id: 'demodara', sStart: 0.63, sEnd: 0.67, themeFrom: 'jungle', themeTo: 'jungle', note: 'Demodara' },
  { id: 'loop', sStart: 0.67, sEnd: 0.84, themeFrom: 'jungle', themeTo: 'sunset', note: 'Around the loop and beneath the station' },
  { id: 'valley', sStart: 0.84, sEnd: 0.95, themeFrom: 'sunset', themeTo: 'sunset', note: 'Down the valley as lamps come on' },
  { id: 'badulla', sStart: 0.95, sEnd: 1, themeFrom: 'dusk', themeTo: 'dusk', note: 'Badulla. End of the line' },
]

/**
 * Ride captions, one at a time (ranges never overlap), at most 35 English words. Small gaps between ranges let one
 * caption fade before the next. No caption inside the Summit Tunnel (about s 0.205-0.245): darkness, no text.
 * `nightText` replaces `text` on the Night train where the day caption mentions daylight or a distant view.
 */
export const rideCaptions: readonly RideCaption[] = [
  {
    id: 'title',
    sStart: 0,
    sEnd: 0.06,
    stationSlug: 'nanu-oya',
    heading: site.siteName,
    text: {
      en: 'Nanu Oya to Badulla: up into the cloud, then down to the end of the line.',
      si: 'නානුඔයේ සිට බදුල්ලට: උඩට, වලාකුළු අතරට, ඊට පස්සේ පාර ඉවර වෙන තැනට.',
    },
  },
  {
    id: 'climb',
    sStart: 0.065,
    sEnd: 0.155,
    text: {
      en: "The climb begins. Past Perakumpura, where the cyclone washed the track away, then up across Ambewela's open grassland towards the top of the line.",
      si: 'නැග්ම පටන් ගන්නවා. කුණාටුවෙන් පීලි පාර සේදිලා ගිය පැරකුම්පුර පහු කරලා, අඹේවෙල විවෘත තණබිම් හරහා පාරේ උඩම තැනට.',
    },
    nightText: {
      en: 'The climb begins in the dark. Past Perakumpura, where the cyclone washed the track away, and on up towards the highest station in the country.',
      si: 'අඳුරේම නැග්ම පටන් ගන්නවා. කුණාටුවෙන් පීලි පාර සේදිලා ගිය පැරකුම්පුර පහු කරලා, රටේ උසම දුම්රිය ස්ථානය දිහාවට.',
    },
    claimKind: 'fact',
    sources: ['hiru-jun20', 'nf-jun18', 'wp-amb'],
  },
  {
    id: 'pattipola',
    sStart: 0.16,
    sEnd: 0.2,
    stationSlug: 'pattipola',
    text: {
      en: 'Pattipola, the highest railway station in Sri Lanka. Just ahead, the Summit Tunnel takes the line from Central Province into Uva.',
      si: 'පට්ටිපොල, ලංකාවේ උසම දුම්රිය ස්ථානය. ටිකක් එහායින් සමිට් උමඟ හරහා පාර මධ්‍යම පළාතේ ඉඳන් ඌවට යනවා.',
    },
    claimKind: 'fact',
    sources: ['wp-ppl', 'st-tunnel'],
  },
  {
    id: 'tunnel-exit',
    sStart: 0.245,
    sEnd: 0.29,
    text: {
      en: 'Out the other side, into Uva. The engineer who repaired this tunnel in 1981 wrote that it can rain at one end while the sun shines at the other.',
      si: 'අනිත් පැත්තෙන් එළියට, ඌවට. 1981 දී මේ උමඟ අලුත්වැඩියා කරපු ඉංජිනේරුවා ලිව්වා එක කෙළවරක වහිද්දී අනිත් කෙළවරේ අව්ව තියෙන්න පුළුවන් කියලා.',
    },
    nightText: {
      en: 'Out the other side, into Uva. The engineer who repaired this tunnel in 1981 wrote that the weather can change from one end to the other.',
      si: 'අනිත් පැත්තෙන් එළියට, ඌවට. 1981 දී මේ උමඟ අලුත්වැඩියා කරපු ඉංජිනේරුවා ලිව්වා උමඟේ කෙළවර දෙකේ කාලගුණය වෙනස් වෙන්න පුළුවන් කියලා.',
    },
    claimKind: 'fact',
    sources: ['st-tunnel'],
  },
  {
    id: 'ridges',
    sStart: 0.295,
    sEnd: 0.365,
    text: {
      en: 'Ohiya, the third highest station, then Idalgashinna and Haputale. The line keeps to the ridges now, and on a clear day the hills fall away in long blue layers.',
      si: 'රටේ උසින් තුන්වෙනි ස්ථානය වන ඔහිය, ඊට පස්සේ ඉදල්ගස්හින්න, හපුතලේ. දැන් පාර යන්නේ කඳු මුදුන් දිගේ. පැහැදිලි දවසක කඳු පේළි නිල් පාටට දිගට දිගට පේනවා.',
    },
    nightText: {
      en: 'Ohiya, the third highest station, then Idalgashinna and Haputale. The line keeps to the ridges now; below, a few lamps mark the estate houses on the slopes.',
      si: 'රටේ උසින් තුන්වෙනි ස්ථානය වන ඔහිය, ඊට පස්සේ ඉදල්ගස්හින්න, හපුතලේ. දැන් පාර යන්නේ කඳු මුදුන් දිගේ. පහළ බෑවුම් වල වතු ගෙවල් වල ලාම්පු කීපයක් පේනවා.',
    },
    claimKind: 'fact',
    sources: ['wp-ohiya'],
  },
  {
    id: 'bandarawela',
    sStart: 0.37,
    sEnd: 0.415,
    text: {
      en: 'Bandarawela. The rails reached here in 1894, though one source says 1893. Ella is next.',
      si: 'බණ්ඩාරවෙල. පීලි පාර මෙතනට ආවේ 1894 දී, එක මූලාශ්‍රයක් 1893 කිව්වත්. ඊළඟට ඇල්ල.',
    },
    claimKind: 'disputed',
    sources: ['wp-main', 'fibis', 'st-1999', 'wp-noa'],
  },
  {
    id: 'ella',
    sStart: 0.42,
    sEnd: 0.47,
    stationSlug: 'ella',
    text: {
      en: 'Ella. The name comes from the Sinhala word for a waterfall. The station opened in July 1918, before the bridge just down the line was finished.',
      si: 'ඇල්ල. නම ආවේ දිය ඇල්ලට කියන සිංහල වචනයෙන්. ස්ථානය විවෘත කළේ 1918 ජූලි මාසයේ, පාරේ ටිකක් එහායින් තියෙන පාලම ඉවර කරන්න කලින්.',
    },
    claimKind: 'fact',
    sources: ['wp-ella', 'wp-nine', 'dm-nine-2024'],
  },
  {
    id: 'bridge',
    sStart: 0.48,
    sEnd: 0.595,
    text: {
      en: 'The Nine Arch Bridge: nine spans on a curve, 91 m long and 24 m high. Sources disagree on when it was finished, 1919 or 1921.',
      si: 'ආරුක්කු නවයේ පාලම: වංගුවක් උඩ ආරුක්කු නවයක්, මීටර් 91ක් දිගයි, මීටර් 24ක් උසයි. ඒක ඉවර කළේ 1919 දීද 1921 දීද කියන එක ගැන මූලාශ්‍ර එකඟ නැහැ.',
    },
    claimKind: 'disputed',
    sources: ['wp-nine', 'dm-nine-2024', 'ad-leak'],
  },
  {
    id: 'arrive-demodara',
    sStart: 0.6,
    sEnd: 0.63,
    text: {
      en: 'Coming into Demodara. Remember this station: soon you will pass right underneath it.',
      si: 'දෙමෝදරට ළං වෙනවා. මේ ස්ථානය මතක තියාගන්න: තව ටිකකින් ඔබ මේකටම යටින් යනවා.',
    },
    claimKind: 'fact',
    sources: ['wp-demo', 'so-2009'],
  },
  {
    id: 'demodara',
    sStart: 0.635,
    sEnd: 0.67,
    stationSlug: 'demodara',
    text: {
      en: 'Demodara. The railway allowed no gradient steeper than 1 in 44, so instead of dropping straight down, the line loops around the hill.',
      si: 'දෙමෝදර. දුම්රිය සේවය 44න් 1කට වඩා බෑවුම් වැඩි පාරවල් හදන්න ඉඩ දුන්නේ නැහැ. ඒ නිසා කෙළින්ම පහළට බහින්නේ නැතුව පාර කන්ද වටේ කැරකෙනවා.',
    },
    claimKind: 'fact',
    sources: ['wp-demo', 'st-1999', 'lankapradeepa'],
  },
  {
    id: 'loop',
    sStart: 0.675,
    sEnd: 0.775,
    text: {
      en: 'Around the loop: about 900 m of track circling the hill. One writer says you cannot really see its shape from inside the train.',
      si: 'වටය වටේ: කන්ද වටේ කැරකෙන මීටර් 900ක් විතර පීලි පාර. කෝච්චිය ඇතුළේ ඉඳන් මේකේ හැඩය හරියට පේන්නේ නැහැ කියලා එක ලේඛකයෙක් කියනවා.',
    },
    claimKind: 'fact',
    sources: ['wp-demo', 'lankapradeepa', 'elanka-demo'],
  },
  {
    id: 'beneath',
    sStart: 0.78,
    sEnd: 0.84,
    text: {
      en: 'Now beneath the station you just left. Sources disagree on how long this tunnel is: 320 m, or about 127 m.',
      si: 'දැන් ඔබ යන්නේ ටිකකට කලින් පහු කරපු ස්ථානයටම යටින්. මේ උමඟේ දිග ගැන මූලාශ්‍ර එකඟ නැහැ: මීටර් 320ක්, නැත්නම් මීටර් 127ක් විතර.',
    },
    claimKind: 'disputed',
    sources: ['wp-demo', 'elanka-demo', 'lankapradeepa'],
  },
  {
    id: 'valley',
    sStart: 0.845,
    sEnd: 0.945,
    text: {
      en: 'Down the valley past Uduwara and Hali-Ela as the lamps come on. Badulla, the lowest stop of the ride, is close.',
      si: 'ලාම්පු පත්තු වෙද්දී උඩුවර, හාලි-ඇල පහු කරලා නිම්නයට බහිනවා. මේ ගමනේ පහත්ම නැවතුම, බදුල්ල, ළඟයි.',
    },
    nightText: {
      en: 'Down the valley past Uduwara and Hali-Ela, towards the lamps of the town. Badulla, the lowest stop of the ride, is close.',
      si: 'උඩුවර, හාලි-ඇල පහු කරලා, නගරයේ ලාම්පු දිහාවට නිම්නයට බහිනවා. මේ ගමනේ පහත්ම නැවතුම, බදුල්ල, ළඟයි.',
    },
    claimKind: 'fact',
    sources: ['wp-list'],
  },
  {
    id: 'badulla',
    sStart: 0.95,
    sEnd: 1,
    stationSlug: 'badulla',
    text: {
      en: 'Badulla. End of the line. Trains have come this far since 1924. Get your ticket.',
      si: 'බදුල්ල. පාර ඉවරයි. 1924 ඉඳන් කෝච්චි මෙතන දක්වා එනවා. ඔබේ ටිකට් එක ගන්න.',
    },
    claimKind: 'fact',
    sources: ['wp-bad-st', 'so-2009'],
  },
]

/** The dwell window at each stop (§6 pacing table), with the one line of story on the station sign. */
export const stationMoments: readonly StationMoment[] = [
  {
    slug: 'nanu-oya',
    sStart: 0,
    sEnd: 0.06,
    line: {
      en: 'The station for Nuwara Eliya. Trains first arrived here on 20 May 1885.',
      si: 'නුවරඑළියට යන අය බහින ස්ථානය. මෙතනට මුලින්ම කෝච්චි ආවේ 1885 මැයි 20 වෙනිදා.',
    },
    kind: 'fact',
    sources: ['wp-noa', 'so-2009', 'serendib'],
  },
  {
    slug: 'pattipola',
    sStart: 0.16,
    sEnd: 0.2,
    line: {
      en: 'The highest railway station in Sri Lanka, just before the Summit Tunnel.',
      si: 'ලංකාවේ උසම දුම්රිය ස්ථානය, සමිට් උමඟට ටිකකට කලින්.',
    },
    kind: 'fact',
    sources: ['wp-ppl', 'wp-tun'],
  },
  {
    slug: 'ella',
    sStart: 0.42,
    sEnd: 0.47,
    line: {
      en: 'A village named for a waterfall. The Nine Arch Bridge is on the line ahead, towards Demodara.',
      si: 'දිය ඇල්ලක නම ලැබුණ ගමක්. ආරුක්කු නවයේ පාලම තියෙන්නේ ඉස්සරහට, දෙමෝදර පැත්තට යන පාරේ.',
    },
    kind: 'fact',
    sources: ['wp-ella', 'wp-nine'],
  },
  {
    slug: 'demodara',
    sStart: 0.63,
    sEnd: 0.67,
    line: {
      en: 'The line circles this hill, then runs through a tunnel right beneath the station.',
      si: 'පාර මේ කන්ද වටේ කැරකිලා, ස්ථානයට කෙළින්ම යටින් තියෙන උමඟකින් යනවා.',
    },
    kind: 'fact',
    sources: ['wp-demo', 'so-2009', 'lankapradeepa'],
  },
  {
    slug: 'badulla',
    sStart: 0.95,
    sEnd: 1,
    line: {
      en: 'End of the line since 1924, in the capital of Uva Province.',
      si: '1924 ඉඳන් පාරේ අවසානය, ඌව පළාතේ අගනුවර.',
    },
    kind: 'fact',
    sources: ['wp-bad-st', 'wp-bad'],
  },
]
