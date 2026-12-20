// Sinhala needs a native reader's check: these are interface strings in natural, spoken-style Sinhala.
import type { Localized } from './types'

/**
 * Interface strings (buttons, labels, navigation) in English and Sinhala. Content lives in the other data files.
 * `{n}` marks a number filled in at render time (see `fillTemplate` in `src/lib/i18n.tsx`).
 */
export const ui = {
  skipToContent: { en: 'Skip to content', si: 'අන්තර්ගතයට යන්න' },
  homeLabel: { en: 'Udarata, back to the ride', si: 'උඩරට, ආපහු ගමනට' },

  nav: {
    label: { en: 'Main', si: 'ප්‍රධාන' },
    ride: { en: 'Ride', si: 'ගමන' },
    map: { en: 'Map', si: 'සිතියම' },
    built: { en: 'How It Was Built', si: 'හැදුවේ කොහොමද' },
    plan: { en: 'Plan Your Trip', si: 'ගමන සැලසුම් කරන්න' },
    menu: { en: 'Menu', si: 'මෙනුව' },
  },

  ticketLabel: { en: 'Ticket: {n} of 5 stamps', si: 'ටිකට් එක: මුද්‍රා 5න් {n}ක්' },

  language: { en: 'Language', si: 'භාෂාව' },

  readingTheme: {
    label: { en: 'Reading theme', si: 'කියවන පාට' },
    system: { en: 'Auto', si: 'ස්වයං' },
    light: { en: 'Light', si: 'එළිය' },
    dark: { en: 'Dark', si: 'අඳුරු' },
  },

  footer: {
    independent: {
      en: 'An independent project. Not affiliated with Sri Lanka Railways.',
      si: 'ස්වාධීන ව්‍යාපෘතියක්. ශ්‍රී ලංකා දුම්රිය සේවයට සම්බන්ධ නැහැ.',
    },
    about: { en: 'About', si: 'අපි ගැන' },
    corrections: { en: 'Spotted a mistake? Corrections', si: 'වැරැද්දක් දැක්කද? නිවැරදි කිරීම්' },
  },

  scrollHint: { en: 'Scroll to ride', si: 'ගමන යන්න පහළට යන්න' },

  sign: {
    height: { en: '{n} m above sea level', si: 'මුහුදු මට්ටමේ ඉඳන් මීටර් {n}' },
    distance: { en: '{n} km from Colombo Fort', si: 'කොළඹ කොටුවේ ඉඳන් කිලෝමීටර් {n}' },
    /** The same two figures, short, for the compact sign on phones. */
    short: { en: '{h} m · {k} km from Colombo', si: 'මීටර් {h} · කොළඹ ඉඳන් කි.මී. {k}' },
    stepOff: { en: 'Step off here', si: 'මෙතන බහින්න' },
  },

  strip: {
    label: { en: 'Route', si: 'මාර්ගය' },
    profile: { en: 'Elevation profile, Nanu Oya to Badulla', si: 'නානුඔයේ ඉඳන් බදුල්ලට උස වෙනස් වෙන හැටි' },
    altitude: { en: 'Altitude', si: 'උස' },
    fromColombo: { en: 'from Colombo Fort', si: 'කොළඹ කොටුවේ ඉඳන්' },
    next: { en: 'Next', si: 'ඊළඟට' },
    endOfLine: { en: 'End of the line', si: 'පාරේ අන්තිම' },
    cooler: { en: 'about {n}°C cooler than sea level (estimate)', si: 'මුහුදු මට්ටමට වඩා {n}°C විතර සීතලයි (ඇස්තමේන්තුවක්)' },
  },

  arriving: { en: 'Arriving at {name}, {n} m', si: '{name} ළඟට එනවා, මීටර් {n}' },

  controls: {
    label: { en: 'Ride controls', si: 'ගමනේ පාලන' },
    view: { en: 'View', si: 'පේන විදිහ' },
    outside: { en: 'Outside', si: 'එළියෙන්' },
    window: { en: 'Window', si: 'ජනේලෙන්' },
    doorway: { en: 'Doorway', si: 'දොරෙන්' },
    sitBack: { en: 'Sit back', si: 'හාන්සි වෙන්න' },
    night: { en: 'Night train', si: 'රෑ කෝච්චිය' },
    sound: { en: 'Sound', si: 'ශබ්දය' },
    calm: { en: 'Calm ride', si: 'සන්සුන් ගමන' },
  },

  /** The two small notes on the ride (PROMPT.md §7, §10); at most one shows at a time. */
  notes: {
    label: { en: 'Ride note', si: 'ගමනේ සටහන' },
    calm: { en: 'Calm ride is on. Switch to the full ride?', si: 'සන්සුන් ගමන දාලා තියෙන්නේ. සම්පූර්ණ ගමනට මාරු වෙනවද?' },
    calmSwitch: { en: 'Switch to the full ride', si: 'සම්පූර්ණ ගමනට මාරු වෙන්න' },
    night: { en: 'It’s night in the hills. Take the night train?', si: 'කඳුකරේ දැන් රෑ. රෑ කෝච්චියේ යනවද?' },
    yes: { en: 'Yes', si: 'ඔව්' },
    notNow: { en: 'Not now', si: 'දැන් නෙවෙයි' },
    dismiss: { en: 'Close', si: 'වහන්න' },
  },

  end: {
    title: { en: 'End of the line.', si: 'පාර ඉවරයි.' },
    ticket: { en: 'Get your ticket', si: 'ඔබේ ටිකට් එක ගන්න' },
    plan: { en: 'Plan the real trip', si: 'ඇත්ත ගමන සැලසුම් කරන්න' },
  },

  myTicket: { en: 'My Ticket', si: 'මගේ ටිකට් එක' },

  nextStep: { en: 'Next step', si: 'ඊළඟ පියවර' },

  /** Station pages (PROMPT.md §8). */
  station: {
    story: { en: 'The story', si: 'කතාව' },
    surprise: { en: 'One surprising thing', si: 'පුදුම හිතෙන එක දෙයක්' },
    window: { en: 'From the window', si: 'ජනේලෙන් එළියට' },
    sideLeft: { en: 'Left side, travelling towards Badulla', si: 'වම් පැත්ත, බදුල්ල පැත්තට යනකොට' },
    sideRight: { en: 'Right side, travelling towards Badulla', si: 'දකුණු පැත්ත, බදුල්ල පැත්තට යනකොට' },
    photos: { en: 'Photos', si: 'ඡායාරූප' },
    photoCredit: { en: 'Photo: {name}', si: 'ඡායාරූපය: {name}' },
    food: { en: 'Something to eat', si: 'කන්න දෙයක්' },
    nearby: { en: 'Nearby', si: 'ළඟපාත' },
    sources: { en: 'Sources ({n})', si: 'මූලාශ්\u200Dර ({n})' },
    newTab: { en: '(opens in a new tab)', si: '(අලුත් ටැබ් එකක ඇරෙනවා)' },
    returnToTrain: { en: 'Return to the train', si: 'ආපහු කෝච්චියට' },
    previous: { en: 'Previous station', si: 'කලින් ස්ථානය' },
    next: { en: 'Next station', si: 'ඊළඟ ස්ථානය' },
    stations: { en: 'Stations', si: 'ස්ථාන' },
  },

  /** Badges for claims that are not plain facts (PROMPT.md §4). Facts carry no badge. */
  claim: {
    disputed: { en: 'Disputed', si: 'මතභේද' },
    legend: { en: 'Legend', si: 'ජනප්\u200Dරවාදය' },
    disputedHint: { en: 'Sources disagree on this.', si: 'මේ ගැන මූලාශ්\u200Dර එකඟ නැහැ.' },
    legendHint: {
      en: 'A story people tell, with no documented evidence.',
      si: 'මිනිස්සු කියන කතාවක්. ලියවිලි සාක්ෂි නැහැ.',
    },
  },

  notFound: {
    title: { en: 'This train doesn’t stop here', si: 'මේ කෝච්චිය මෙතන නවතින්නේ නැහැ' },
    body: {
      en: 'There is no page at this address. The ride is still waiting at the platform.',
      si: 'මේ ලිපිනයේ පිටුවක් නැහැ. ගමන තාම වේදිකාවේ බලාගෙන ඉන්නවා.',
    },
    back: { en: 'Back to the ride', si: 'ආපහු ගමනට' },
  },

  /** The route map (PROMPT.md §9). */
  map: {
    title: { en: 'Route map', si: 'මාර්ග සිතියම' },
    lede: {
      en: 'The Main Line from Colombo Fort into the hills. The part this ride follows, Nanu Oya to Badulla, is drawn in brass; the rest is still to come.',
      si: 'කොළඹ කොටුවේ ඉඳන් කඳුකරයට යන ප්‍රධාන මාර්ගය. මේ ගමන යන නානුඔයේ ඉඳන් බදුල්ලට කොටස පිත්තල පාටින් ඇඳලා තියෙනවා. අනිත් කොටස තාම එන්න තියෙනවා.',
    },
    exaggeration: {
      en: 'Heights exaggerated 3×. An illustration, not a survey.',
      si: 'උස තුන් ගුණයක් වැඩි කරලා පෙන්නනවා. මේක නිදර්ශනයක්, මිනුම් සිතියමක් නෙවෙයි.',
    },
    comingLater: { en: 'Coming later', si: 'පස්සේ එනවා' },
    orbit: { en: 'Turn the map', si: 'සිතියම කරකවන්න' },
    orbitHint: {
      en: 'Drag to turn the map, or pick a station on the profile below.',
      si: 'සිතියම කරකවන්න අදින්න, නැත්නම් පහළ තියෙන උස රූපයෙන් ස්ථානයක් තෝරන්න.',
    },
    loading: { en: 'Loading the 3D map…', si: 'ත්‍රිමාණ සිතියම එනවා…' },
    noWebgl: {
      en: 'The 3D map needs WebGL, which this browser does not offer. The profile and the table below show everything it does.',
      si: 'ත්‍රිමාණ සිතියමට WebGL ඕනේ, මේ බ්‍රවුසරයේ ඒක නැහැ. සිතියමේ තියෙන හැම දෙයක්ම පහළ උස රූපයේයි වගුවේයි තියෙනවා.',
    },
    profileTitle: { en: 'Elevation profile', si: 'උස වෙනස් වෙන හැටි' },
    profileHint: {
      en: 'Height against distance from Colombo Fort, for every station. Hover, drag along the line or use the arrow keys to pick a station. The distance scale widens at Nanu Oya.',
      si: 'හැම ස්ථානයකම උස, කොළඹ කොටුවේ ඉඳන් දුරට එක්ක. ස්ථානයක් තෝරන්න මවුසය ගෙනියන්න, රේඛාව දිගේ අදින්න, නැත්නම් ඊතල යතුරු පාවිච්චි කරන්න. නානුඔයේ ඉඳන් දුර පරිමාණය පළල් වෙනවා.',
    },
    profileLabel: { en: 'Stations on the elevation profile', si: 'උස රූපයේ ස්ථාන' },
    axisKm: { en: 'Distance from Colombo Fort (km)', si: 'කොළඹ කොටුවේ ඉඳන් දුර (කි.මී.)' },
    axisElev: { en: 'Height above sea level (m)', si: 'මුහුදු මට්ටමේ ඉඳන් උස (මී.)' },
    scaleBreak: { en: 'scale widens', si: 'පරිමාණය පළල් වෙනවා' },
    point: { en: '{name}: {h} m, {k} km', si: '{name}: මීටර් {h}, කි.මී. {k}' },
    selected: { en: 'Selected station', si: 'තෝරපු ස්ථානය' },
    height: { en: 'Height', si: 'උස' },
    distance: { en: 'From Colombo Fort', si: 'කොළඹ කොටුවේ ඉඳන්' },
    metres: { en: '{n} m', si: 'මීටර් {n}' },
    km: { en: '{n} km', si: 'කි.මී. {n}' },
    passLine: {
      en: 'The train passes through without stopping in this ride.',
      si: 'මේ ගමනේදී කෝච්චිය මෙතන නවතින්නේ නැතුව යනවා.',
    },
    laterLine: {
      en: 'Coming later: this part of the line is not in the ride yet.',
      si: 'පස්සේ එනවා: මාර්ගයේ මේ කොටස තාම ගමනට එකතු කරලා නැහැ.',
    },
    spurLine: {
      en: 'On the Matale branch, a short spur off Peradeniya Junction. Coming later.',
      si: 'මාතලේ මාර්ගයේ, පේරාදෙණිය හන්දියෙන් බෙදෙන කෙටි අත්තක. පස්සේ එනවා.',
    },
    branch: { en: 'Matale branch', si: 'මාතලේ මාර්ගය' },
    rideFrom: { en: 'Ride from here', si: 'මෙතන ඉඳන් යන්න' },
    tableTitle: { en: 'All the stations', si: 'හැම ස්ථානයක්ම' },
    tableCaption: {
      en: 'Every station on the map, Colombo Fort to Badulla. Heights are rounded to the metre and distances to the kilometre.',
      si: 'සිතියමේ හැම ස්ථානයක්ම, කොළඹ කොටුවේ ඉඳන් බදුල්ලට. උස මීටරයට, දුර කිලෝමීටරයට වටයලා.',
    },
    colName: { en: 'Station', si: 'ස්ථානය' },
    colElev: { en: 'Height (m)', si: 'උස (මී.)' },
    colKm: { en: 'From Colombo Fort (km)', si: 'කොළඹ කොටුවේ ඉඳන් (කි.මී.)' },
    colRide: { en: 'In this ride', si: 'මේ ගමනේ' },
    kindStop: { en: 'Stop', si: 'නවතිනවා' },
    kindPass: { en: 'Passes through', si: 'නොනවත්වා යනවා' },
    kindLater: { en: 'Coming later', si: 'පස්සේ එනවා' },
    sourceNote: {
      en: 'Heights and distances, including the "coming later" stations, are from the same Wikipedia list of stations on the Main Line, checked in December 2026. Positions are approximate, from OpenStreetMap.',
      si: '"පස්සේ එන" ස්ථාන එක්කම උසයි දුරයි ගත්තේ ප්‍රධාන මාර්ගයේ ස්ථාන ගැන එකම විකිපීඩියා ලැයිස්තුවෙන්, 2026 දෙසැම්බරයේ බලලා. ස්ථාන පිහිටීම් OpenStreetMap එකෙන් ගත්ත ආසන්න ඒවා.',
    },
    osm: { en: 'OpenStreetMap contributors', si: 'OpenStreetMap දායකයෝ' },
    next: { en: 'Ride the line', si: 'දුම්රියේ යන්න' },
  },

  /** How It Was Built (PROMPT.md §9). */
  built: {
    title: { en: 'How it was built', si: 'මේක හැදුවේ කොහොමද' },
    lede: {
      en: 'How the line was taken down the hills, what is known and what is only told about its bridge, who did the work, and how it was mended after the cyclone.',
      si: 'පාර කඳු වලින් පහළට ගත්ත හැටි, පාලම ගැන දන්න දේයි කියන දේයි, වැඩ කළේ කවුද, කුණාටුවෙන් පස්සේ ආයෙත් හැදුව හැටි.',
    },
    chapter: { en: 'Chapter {n}', si: 'පරිච්ඡේදය {n}' },
    loopSlider: { en: 'Run the train round the loop', si: 'කෝච්චිය වටය වටේ යවන්න' },
    orbit: { en: 'Turn the model', si: 'මාදිලිය කරකවන්න' },
    loopFigure: { en: 'A model of the Demodara loop on a cut-away hill', si: 'කපලා පෙන්නන කන්දක් උඩ දෙමෝදර වටයේ මාදිලියක්' },
    bridgeFigure: { en: 'A model of the Nine Arch Bridge', si: 'ආරුක්කු නවයේ පාලමේ මාදිලියක්' },
    loopAtStation: { en: 'At Demodara, on the upper line', si: 'දෙමෝදර, උඩ පාරේ' },
    loopAtCircling: { en: 'Circling the hill, losing height', si: 'උස අඩු කරගෙන කන්ද වටේ යනවා' },
    loopAtTunnel: { en: 'In the tunnel, beneath the station', si: 'උමඟේ, ස්ථානයට යටින්' },
    loopAtOut: { en: 'Out of the tunnel, below the station', si: 'උමඟෙන් එළියට, ස්ථානයට පහළින්' },
    modelHint: {
      en: 'Drag the model to turn it. The hill clears while the train is in the tunnel.',
      si: 'කරකවන්න මාදිලිය අදින්න. කෝච්චිය උමඟේ ඉන්නකොට කන්ද විනිවිද පේනවා.',
    },
    noWebgl: {
      en: 'The 3D model needs WebGL, which this browser does not offer. The steps beside it tell the same story.',
      si: 'ත්‍රිමාණ මාදිලියට WebGL ඕනේ, මේ බ්‍රවුසරයේ ඒක නැහැ. ඒ ළඟ තියෙන පියවර වලින් එකම කතාව කියනවා.',
    },
    loading: { en: 'Loading the model…', si: 'මාදිලිය එනවා…' },
    legendTitle: { en: 'The story people tell', si: 'මිනිස්සු කියන කතාව' },
    records: { en: 'What the records show', si: 'ලේඛන වල තියෙන දේ' },
    told: { en: 'What people tell', si: 'මිනිස්සු කියන දේ' },
    bridgeHint: {
      en: 'As you scroll, the bridge goes up: piers, then arches, then the deck, then a train.',
      si: 'පහළට යනකොට පාලම හැදෙනවා: කුළුණු, ඊට පස්සේ ආරුක්කු, ඊට පස්සේ පාලම් තලය, අන්තිමට කෝච්චියක්.',
    },
    footnote: { en: 'Source {n}: {title}', si: 'මූලාශ්‍රය {n}: {title}' },
    timeline: { en: 'Timeline', si: 'කාල රේඛාව' },
    next: { en: 'Plan the real trip', si: 'ඇත්ත ගමන සැලසුම් කරන්න' },
  },

  /** Plan Your Trip (PROMPT.md §11). Never call the status "live". */
  plan: {
    title: { en: 'Plan your trip', si: 'ගමන සැලසුම් කරන්න' },
    lede: {
      en: 'Is the line running, how to get to it, and how to ride it safely. For times and fares we send you to the railway, because they change.',
      si: 'පාරේ කෝච්චි යනවද, එතනට යන්නේ කොහොමද, ආරක්ෂිතව යන්නේ කොහොමද. වෙලාවල් සහ ගාස්තු වෙනස් වෙන නිසා ඒවා බලන්න අපි ඔබව දුම්රිය සේවයට යොමු කරනවා.',
    },
    statusTitle: { en: 'Is the train running?', si: 'කෝච්චි යනවද?' },
    statusIntro: {
      en: 'The Main Line from Colombo Fort to Badulla, section by section. We check this by hand from news reports and travel sites.',
      si: 'කොළඹ කොටුවේ ඉඳන් බදුල්ලට ප්\u200Dරධාන මාර්ගය, කොටසින් කොටස. අපි මේක පුවත් වාර්තා සහ සංචාරක වෙබ් අඩවි බලලා අතින් යාවත්කාලීන කරනවා.',
    },
    lastChecked: { en: 'Last checked: {date}', si: 'අන්තිමට බැලුවේ: {date}' },
    stale: {
      en: 'This may be out of date. Call Sri Lanka Railways on 1971 before you travel.',
      si: 'මේ තොරතුරු පරණ වෙන්න පුළුවන්. ගමන යන්න කලින් ශ්\u200Dරී ලංකා දුම්රිය සේවයට 1971 අංකයෙන් කතා කරන්න.',
    },
    call: { en: 'Call 1971', si: '1971ට කතා කරන්න' },
    diagram: { en: 'Line status, Colombo Fort to Badulla', si: 'කොළඹ කොටුවේ ඉඳන් බදුල්ලට මාර්ගයේ තත්ත්වය' },
    section: { en: '{from} to {to}', si: '{from} සිට {to} දක්වා' },
    thisRide: { en: 'The section in this ride', si: 'මේ ගමනේ කොටස' },
    statusSources: { en: 'Where this comes from', si: 'මේ තොරතුරු ආවේ කොහෙන්ද' },
    contents: { en: 'On this page', si: 'මේ පිටුවේ' },
    ownAdvice: { en: 'Our own advice', si: 'අපේම උපදෙස්' },
    safetyNote: {
      en: 'Plain advice from us, and what the railway and guides say.',
      si: 'අපේ සරල උපදෙස්, සහ දුම්රිය සේවයයි මඟ පෙන්වන්නෝයි කියන දේ.',
    },
    next: { en: 'Ride the line first', si: 'මුලින්ම දුම්රියේ යන්න' },
    ticket: { en: 'Get your ticket', si: 'ඔබේ ටිකට් එක ගන්න' },
  },

  /** My Ticket (PROMPT.md §12). A souvenir, never a travel ticket. */
  ticket: {
    title: { en: 'My ticket', si: 'මගේ ටිකට් එක' },
    lede: {
      en: 'A souvenir of the ride. Step off at each of the five stations to collect its stamp, then keep a copy.',
      si: 'ගමනේ සිහිවටනයක්. ස්ථාන පහේම බැහැලා ඒ ඒ ස්ථානයේ මුද්\u200Dරාව එකතු කරගන්න. ඊට පස්සේ පිටපතක් තියාගන්න.',
    },
    card: { en: 'Your souvenir ticket', si: 'ඔබේ සිහිවටන ටිකට් එක' },
    header: { en: 'Udarata · The Hill Country Line', si: 'උඩරට දුම්රිය මග' },
    name: { en: 'Name', si: 'නම' },
    made: { en: 'Made on', si: 'හැදුවේ' },
    souvenir: { en: 'Souvenir · not valid for travel', si: 'සිහිවටනයක් · ගමන් කරන්න වලංගු නැහැ' },
    nameInput: { en: 'Your name on the ticket (optional)', si: 'ටිකට් එකේ ඔබේ නම (ඕනේ නම් විතරක්)' },
    nameHint: { en: 'Up to 24 characters.', si: 'අකුරු 24ක් දක්වා.' },
    count: { en: '{n} of 5 stamps', si: 'මුද්\u200Dරා 5න් {n}ක්' },
    allCollected: { en: 'All five stamps: you rode the whole line.', si: 'මුද්\u200Dරා පහම තියෙනවා: ඔබ මුළු පාරම ආවා.' },
    collectHint: {
      en: 'Faint stamps are still to collect. Each one links to its station.',
      si: 'බොඳ මුද්\u200Dරා තාම එකතු කරන්න තියෙනවා. හැම එකක්ම ඒ ස්ථානයට යොමු කරනවා.',
    },
    notCollected: { en: 'Not yet collected: visit {name}', si: 'තාම එකතු කරලා නැහැ: {name} බලන්න යන්න' },
    collected: { en: 'Collected: {name}', si: 'එකතු කළා: {name}' },
    keep: { en: 'Keep a copy', si: 'පිටපතක් තියාගන්න' },
    story: { en: 'Download for a story (1080 × 1920)', si: 'ස්ටෝරි එකකට බාගන්න (1080 × 1920)' },
    square: { en: 'Download square (1080 × 1080)', si: 'හතරැස්ව බාගන්න (1080 × 1080)' },
    share: { en: 'Share', si: 'බෙදාගන්න' },
    shareText: { en: 'My souvenir ticket from Udarata', si: 'උඩරට ගමනේ මගේ සිහිවටන ටිකට් එක' },
    making: { en: 'Making the picture…', si: 'පින්තූරය හදනවා…' },
    failed: {
      en: 'Sorry, the picture could not be made in this browser.',
      si: 'සමාවෙන්න, මේ බ්\u200Dරවුසරයේ පින්තූරය හදන්න බැරි වුණා.',
    },
    startAgain: { en: 'Start again', si: 'ආයෙත් මුල ඉඳන්' },
    confirm: { en: 'Clear all your stamps and your name?', si: 'ඔබේ මුද්\u200Dරා සහ නම ඔක්කොම මකන්නද?' },
    confirmYes: { en: 'Yes, clear them', si: 'ඔව්, මකන්න' },
    confirmNo: { en: 'Keep them', si: 'එපා, තියාගන්න' },
    cleared: { en: 'Your ticket is blank again.', si: 'ඔබේ ටිකට් එක ආයෙත් හිස්.' },
    privacy: {
      en: 'Your stamps and name stay on this device. Nothing is sent anywhere.',
      si: 'ඔබේ මුද්\u200Dරායි නමයි තියෙන්නේ මේ උපාංගයේ විතරයි. කිසිම දෙයක් කොහෙටවත් යවන්නේ නැහැ.',
    },
    next: { en: 'Plan the real trip', si: 'ඇත්ත ගමන සැලසුම් කරන්න' },
  },
} as const satisfies Record<string, Localized | Record<string, Localized>>
