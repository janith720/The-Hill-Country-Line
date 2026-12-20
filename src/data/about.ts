// Sinhala needs a native reader's check.
import type { SourceId } from './sources'
import type { Localized } from './types'

/**
 * The About page (PROMPT.md §13): why the site exists, what is real and what is stylised, how claims are marked, every
 * source, the credits, the independence statement and how to send a correction. Personal details come from site.ts
 * and are hidden while empty. `{n}`-style placeholders are filled at render time.
 */
export const about = {
  title: { en: 'About Udarata', si: 'උඩරට ගැන' },
  lede: {
    en: 'An interactive ride on the hill country line, from Nanu Oya to Badulla, with the facts behind it and their sources.',
    si: 'නානුඔයේ ඉඳන් බදුල්ලට කඳුකර දුම්රිය මගේ යන්න පුළුවන් අන්තර්ක්\u200Dරියාකාරී ගමනක්, ඒ පිටිපස්සේ තියෙන කරුණු සහ ඒවායේ මූලාශ්\u200Dර එක්ක.',
  },

  why: {
    title: { en: 'Why this exists', si: 'මේක හැදුවේ ඇයි' },
    body: [
      {
        en: 'The line from Nanu Oya to Badulla climbs to the highest railway station in Sri Lanka, passes beneath itself at Demodara and crosses the Nine Arch Bridge. This site lets you ride it from anywhere: scroll, and the train carries you down through the tea country to the end of the line.',
        si: 'නානුඔයේ ඉඳන් බදුල්ලට යන පාර ලංකාවේ උසම දුම්රිය ස්ථානය දක්වා නගිනවා, දෙමෝදරදී තමන්ටම යටින් යනවා, ආරුක්කු නවයේ පාලමත් පනිනවා. මේ වෙබ් අඩවියෙන් ඔබට ඕනෑම තැනක ඉඳන් ඒ ගමන යන්න පුළුවන්: පහළට යනකොට කෝච්චිය ඔබව තේ වතු මැදින් පාරේ අන්තිමට අරන් යනවා.',
      },
      {
        en: 'Along the way it tells you what is known about the places it passes, who built the line and who worked the estates around it, and it says plainly where the record is thin. Then it helps you plan the real trip.',
        si: 'අතරමග, පහු කරන තැන් ගැන දන්න දේ, පාර හැදුවේ කවුද, වටේ වතු වල වැඩ කළේ කවුද කියන එක කියනවා. ලේඛන මදි තැන් ගැන ඒකත් කෙළින්ම කියනවා. අන්තිමට ඇත්ත ගමන සැලසුම් කරන්න උදව් කරනවා.',
      },
    ] satisfies Localized[],
  },

  real: {
    title: { en: 'What is real and what is stylised', si: 'ඇත්ත මොකක්ද, හැඩගස්වපු දේ මොකක්ද' },
    body: [
      {
        en: 'The 3D world is a stylised compression of the real route. It is far shorter than the {km} km of real track, the hills are simplified, and the trees, tunnels and stations are drawn by hand rather than taken from surveys.',
        si: 'ත්\u200Dරිමාණ ලෝකය කියන්නේ ඇත්ත මාර්ගය හකුළලා හැඩගස්වපු එකක්. ඇත්ත පීලි පාරේ කිලෝමීටර් {km}ට වඩා ගොඩක් කෙටියි. කඳු සරල කරලා. ගස්, උමං, ස්ථාන අතින් ඇඳපු ඒවා, මිනුම් වලින් ගත්ත ඒවා නෙවෙයි.',
      },
      {
        en: 'The heights, distances and places on screen are real. They come from the station table, with straight-line steps between stations, and never from the 3D scene. Every station, stop or pass-through, is in its real order.',
        si: 'තිරයේ පේන උස, දුර සහ තැන් ඇත්ත ඒවා. ඒවා ගන්නේ ස්ථාන වගුවෙන්, ස්ථාන දෙකක් අතර කෙළින් රේඛාවකින් ගණන් හදලා. කවදාවත් ත්\u200Dරිමාණ දර්ශනයෙන් නෙවෙයි. නවතින ස්ථානත්, නොනවත්වා යන ස්ථානත් හැම එකක්ම ඇත්ත පිළිවෙළටමයි.',
      },
      {
        en: 'On the route map, heights are exaggerated three times so the hills can be seen at that size. The bridge, the loop and the tunnels are drawn to tell their story, not to scale.',
        si: 'මාර්ග සිතියමේ කඳු පේන්න උස තුන් ගුණයක් වැඩි කරලා තියෙනවා. පාලම, වටය සහ උමං ඇඳලා තියෙන්නේ ඒවායේ කතාව කියන්න, පරිමාණයට නෙවෙයි.',
      },
      {
        en: 'Sources differ slightly on some distances: Badulla, for example, is also given as 292.3 km from Colombo Fort. We use the Wikipedia list of stations on the Main Line throughout.',
        si: 'සමහර දුර ගැන මූලාශ්\u200Dර පොඩ්ඩක් වෙනස්: උදාහරණයක් විදිහට, බදුල්ල කොළඹ කොටුවේ ඉඳන් කිලෝමීටර් 292.3ක් කියලත් කියනවා. අපි හැම තැනම පාවිච්චි කරන්නේ ප්\u200Dරධාන මාර්ගයේ ස්ථාන ගැන විකිපීඩියා ලැයිස්තුව.',
      },
    ] satisfies Localized[],
  },

  marks: {
    title: { en: 'How facts, disputes and legends are marked', si: 'කරුණු, මතභේද, ජනප්\u200Dරවාද ලකුණු කරන හැටි' },
    facts: {
      en: 'Every statement of fact has at least one source, listed with it. Facts carry no badge.',
      si: 'හැම කරුණකටම අඩුම තරමේ එක මූලාශ්\u200Dරයක් තියෙනවා, ඒක ළඟින්ම දාලා. කරුණු වලට ලේබලයක් නැහැ.',
    },
    disputed: {
      en: 'Where sources disagree, we say so, give both versions and add a badge, like this:',
      si: 'මූලාශ්\u200Dර එකඟ නැති තැන්වල අපි ඒක කියනවා, දෙපැත්තම දෙනවා, මෙහෙම ලේබලයකුත් දානවා:',
    },
    legend: {
      en: 'Where people tell a story that has no documented evidence, we still tell it, and label it:',
      si: 'ලියවිලි සාක්ෂි නැති, මිනිස්සු කියන කතාවක් නම්, අපි ඒකත් කියනවා, ඒත් ලේබලයක් දානවා:',
    },
    attributed: {
      en: "Claims that are someone's opinion or a popular saying are credited to whoever makes them. Plain safety advice is our own and carries no source. Where we could not confirm something, we say so rather than guess.",
      si: 'කෙනෙක්ගේ මතයක් හරි ජනප්\u200Dරිය කියමනක් හරි නම්, ඒක කියන කෙනාගේ නමින්ම දානවා. සරල ආරක්ෂක උපදෙස් අපේම ඒවා, ඒවට මූලාශ්\u200Dර නැහැ. තහවුරු කරගන්න බැරි වුණොත්, අනුමාන කරන්නේ නැතුව ඒක කියනවා.',
    },
  },

  sources: {
    title: { en: 'Sources', si: 'මූලාශ්\u200Dර' },
    intro: {
      en: 'Everything the site cites, {n} sources in all, grouped by subject. Each link opens the original page in a new tab.',
      si: 'වෙබ් අඩවියේ සඳහන් කරන හැම මූලාශ්\u200Dරයක්ම, ඔක්කොම {n}ක්, මාතෘකාව අනුව. හැම සබැඳියක්ම මුල් පිටුව අලුත් ටැබ් එකක අරිනවා.',
    },
  },

  credits: {
    title: { en: 'Credits', si: 'ස්තුතිය' },
    fonts: { en: 'Fonts', si: 'අකුරු' },
    fontsNote: {
      en: 'All four are released under the SIL Open Font License 1.1 and served through Google Fonts.',
      si: 'මේ හතරම SIL Open Font License 1.1 යටතේ නිකුත් කරලා, Google Fonts හරහා ලැබෙනවා.',
    },
    software: { en: 'Software', si: 'මෘදුකාංග' },
    softwareNote: {
      en: 'The site is built with these open-source projects, under the licences shown.',
      si: 'මේ වෙබ් අඩවිය හැදුවේ මේ විවෘත මූලාශ්\u200Dර ව්\u200Dයාපෘති වලින්, පෙන්නලා තියෙන බලපත්\u200Dර යටතේ.',
    },
    data: { en: 'Map data', si: 'සිතියම් දත්ත' },
    dataNote: {
      en: 'Station positions on the route map come from OpenStreetMap, © OpenStreetMap contributors, available under the Open Database License.',
      si: 'මාර්ග සිතියමේ ස්ථාන පිහිටීම් ගත්තේ OpenStreetMap එකෙන්, © OpenStreetMap දායකයෝ, Open Database License යටතේ.',
    },
    madeBy: { en: 'Made by {name}.', si: 'හැදුවේ {name}.' },
    elsewhere: { en: 'Elsewhere', si: 'වෙනත් තැන්වල' },
    repo: { en: 'Source code', si: 'මූලාශ්\u200Dර කේතය' },
  },

  independence: {
    title: { en: 'Independence', si: 'ස්වාධීනත්වය' },
    body: {
      en: 'It uses no railway logo or crest, and the souvenir ticket is not valid for travel. For anything official, use the Sri Lanka Railways booking site or call 1971.',
      si: 'දුම්රිය සේවයේ ලාංඡනයක් හරි සලකුණක් හරි පාවිච්චි කරන්නේ නැහැ. සිහිවටන ටිකට් එක ගමන් කරන්න වලංගු නැහැ. නිල දෙයක් සඳහා ශ්\u200Dරී ලංකා දුම්රිය සේවයේ ආසන වෙන් කරන වෙබ් අඩවිය පාවිච්චි කරන්න, නැත්නම් 1971ට කතා කරන්න.',
    },
  },

  corrections: {
    title: { en: 'How to send a correction', si: 'නිවැරදි කිරීමක් එවන හැටි' },
    intro: {
      en: 'If you spot a mistake, a broken link, a missing source or a Sinhala or Tamil spelling that is wrong, we would like to know. Please say which page, what is wrong and, if you can, where the right answer is written down.',
      si: 'වැරැද්දක්, වැඩ නොකරන සබැඳියක්, නැති මූලාශ්\u200Dරයක්, නැත්නම් වැරදි සිංහල හරි දෙමළ හරි අක්ෂර වින්\u200Dයාසයක් දැක්කොත් අපිට කියන්න. මොන පිටුවද, මොකක්ද වැරැද්ද, පුළුවන් නම් හරි උත්තරය ලියවිලා තියෙන තැනත් කියන්න.',
    },
    noContact: {
      en: 'Corrections are welcome. A contact link will appear here when the site launches.',
      si: 'නිවැරදි කිරීම් සාදරයෙන් පිළිගන්නවා. වෙබ් අඩවිය එළිදක්වනකොට සම්බන්ධ වෙන්න සබැඳියක් මෙතන දානවා.',
    },
    contact: { en: 'Send a correction', si: 'නිවැරදි කිරීමක් එවන්න' },
    repo: { en: 'Or open an issue on the project’s code page', si: 'නැත්නම් ව්\u200Dයාපෘතියේ කේත පිටුවේ ගැටලුවක් විවෘත කරන්න' },
    sinhala: {
      en: 'The Sinhala text is still waiting for a check by a native reader, so corrections to it are especially welcome.',
      si: 'සිංහල පාඨය තාම සිංහල කතා කරන කියවන්නෙක් බලලා නැහැ. ඒ නිසා ඒකට නිවැරදි කිරීම් විශේෂයෙන්ම සාදරයෙන් පිළිගන්නවා.',
    },
  },

  next: { en: 'Ride the line', si: 'දුම්රියේ යන්න' },
}

/** Every source, grouped by subject for the About page and CREDITS.md. A test checks each id appears exactly once. */
export const sourceGroups: { title: Localized; ids: SourceId[] }[] = [
  {
    title: { en: 'The line and its stations', si: 'මාර්ගය සහ ස්ථාන' },
    ids: [
      'wp-list',
      'si-list',
      'wp-main',
      'wp-noa',
      'wp-nanuoya',
      'wp-ppl',
      'wp-ppl-v',
      'wp-tun',
      'wp-demo',
      'wp-bad-st',
      'ta-rail',
      'ta-noa',
      'ta-ella',
      'ta-demo',
      'ta-ohiya',
      'ta-udu',
    ],
  },
  {
    title: { en: 'History and engineering', si: 'ඉතිහාසය සහ ඉංජිනේරු වැඩ' },
    ids: ['st-1999', 'so-2009', 'fibis', 'newsin', 'lankapradeepa', 'elanka-demo', 'st-tunnel', 'iesl-tunnel', 'wp-nine', 'ad-leak'],
  },
  {
    title: { en: 'The people of the estates', si: 'වතු වල මිනිස්සු' },
    ids: ['exeter', 'caravan', 'jamhoor', 'amnesty', 'wp-cit', 'wp-itamil'],
  },
  {
    title: { en: 'Places along the way', si: 'අතරමග තැන්' },
    ids: ['wp-ne', 'wp-amb', 'wp-hp', 'st-horton', 'wp-ohiya', 'wp-ella', 'sjp-ella', 'st-meekiri', 'wp-bad', 'wp-stmark', 'wp-muth', 'wp-dun'],
  },
  {
    title: { en: 'The cyclone, the repairs and the line status', si: 'කුණාටුව, අලුත්වැඩියාව සහ මාර්ගයේ තත්ත්වය' },
    ids: [
      'tamilmirror-2024',
      'nf-ditwah',
      'nf-allstop',
      'st-ruins',
      'nf-amb',
      'dm-ditwah',
      'st-may10',
      'nf-jun18',
      'nf-jun20',
      'hiru-jun20',
      'st-aug',
      'nw-sep28',
      'ad-oct2',
      'nw-oct25',
      'ad-budget',
      'nw-dec4',
      'ft-dec5',
      'ad-dec8',
      'ad-dec9',
      'morning-dec9',
      'slrf',
    ],
  },
  {
    title: { en: 'Travel, booking and safety', si: 'ගමන, ටිකට් සහ ආරක්ෂාව' },
    ids: [
      'ct-dec14',
      'serendib',
      'gecko-kandy',
      'gecko-col',
      'seat61',
      'salt',
      'resp',
      'slr-book',
      'slr-faq',
      'ad-1971',
      'ctt-ne',
      'ctt-bad',
      'dm-nine-2024',
      'dm-footboard',
      'dm-death',
      'st-selfie',
    ],
  },
]

/** The fonts, all SIL Open Font License 1.1 (PROMPT.md §16). */
export const fontCredits = [
  { name: 'Yaldevi', use: { en: 'headings and signs', si: 'මාතෘකා සහ පුවරු' }, url: 'https://fonts.google.com/specimen/Yaldevi' },
  { name: 'Geist', use: { en: 'body text', si: 'ඉංග්\u200Dරීසි පාඨය' }, url: 'https://fonts.google.com/specimen/Geist' },
  {
    name: 'Noto Sans Sinhala',
    use: { en: 'Sinhala text', si: 'සිංහල පාඨය' },
    url: 'https://fonts.google.com/noto/specimen/Noto+Sans+Sinhala',
  },
  {
    name: 'Noto Sans Tamil',
    use: { en: 'Tamil names', si: 'දෙමළ නම්' },
    url: 'https://fonts.google.com/noto/specimen/Noto+Sans+Tamil',
  },
] as const satisfies readonly { name: string; use: Localized; url: string }[]

export const FONT_LICENSE = { name: 'SIL Open Font License 1.1', url: 'https://openfontlicense.org' } as const

/** Runtime software and licences, as given in each package's package.json in node_modules. */
export const softwareCredits = [
  { name: 'Next.js', license: 'MIT', url: 'https://nextjs.org' },
  { name: 'React', license: 'MIT', url: 'https://react.dev' },
  { name: 'three.js', license: 'MIT', url: 'https://threejs.org' },
  { name: 'React Three Fiber', license: 'MIT', url: 'https://github.com/pmndrs/react-three-fiber' },
  { name: 'drei', license: 'MIT', url: 'https://github.com/pmndrs/drei' },
  { name: 'postprocessing', license: 'Zlib', url: 'https://github.com/pmndrs/postprocessing' },
  { name: 'React Postprocessing', license: 'MIT', url: 'https://github.com/pmndrs/react-postprocessing' },
  { name: 'Motion', license: 'MIT', url: 'https://motion.dev' },
  { name: 'Tailwind CSS', license: 'MIT', url: 'https://tailwindcss.com' },
] as const
