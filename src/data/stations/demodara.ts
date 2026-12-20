// Sinhala needs a native reader's check.
import { stopFigures } from '../line'
import type { Station } from '../types'

export const demodara: Station = {
  slug: 'demodara',
  name: { en: 'Demodara', si: 'දෙමෝදර', ta: 'தெமோதரை' },
  ...stopFigures('demodara'),
  tagline: {
    en: 'The station that sits on top of its own tunnel.',
    si: 'තමන්ගේම උමඟ උඩ තියෙන දුම්රිය ස්ථානය.',
  },
  story: [
    {
      en: 'Below Ella the line has to lose height in a hurry, and the railway allowed no gradient steeper than 1 in 44: one foot of rise in every 44 feet. Heading straight down the valley was out.',
      si: 'ඇල්ලෙන් පහළට එද්දී පාරට ඉක්මනින් උස අඩු කරගන්න වෙනවා. ඒත් දුම්රිය දෙපාර්තමේන්තුව 44න් 1කට වඩා බෑවුම් පාරවල් හදන්න ඉඩ දුන්නේ නැහැ. ඒ කියන්නේ අඩි 44ක් යද්දී අඩියකට වඩා නගින්න බැහැ. කෙළින්ම නිම්නයට බහින එක එහෙම බැරි වුණා.',
    },
    {
      en: 'So the line ties itself in a knot. A train calls at Demodara, runs on around the hill on a loop of about 900 m, then passes through a tunnel directly beneath the station it has just left. The loop is popularly known as the Demodara getaya.',
      si: 'ඉතින් පාර ගැටයක් ගහගත්තා. කෝච්චිය දෙමෝදර ස්ථානයට ඇවිත්, මීටර් 900ක් විතර දිග වටයකින් කන්ද වටේ ගිහින්, ඊට පස්සේ ඒ ස්ථානයටම කෙළින්ම යටින් තියෙන උමඟකින් යනවා. මේ වටය ප්‍රසිද්ධ "දෙමෝදර ගැටය" කියලා.',
    },
    {
      en: 'Demodara station opened on 21 March 1921. The Nine Arch Bridge is here too, on the stretch from Ella. Sources disagree on the tunnel\'s length: 320 m in some, about 127 m in another.',
      si: 'දෙමෝදර ස්ථානය විවෘත වුණේ 1921 මාර්තු 21 වෙනිදා. ආරුක්කු නවයේ පාලම තියෙන්නෙත් දෙමෝදර, ඇල්ලේ ඉඳන් එන කොටසේ. උමඟේ දිග ගැන මූලාශ්‍ර එකඟ නැහැ: සමහර ඒවා මීටර් 320ක් කියනවා, තවත් එකක් මීටර් 127ක් විතර කියනවා.',
    },
    {
      en: 'Wikipedia says Demodara is considered the only spiral loop with a station right above its tunnel. How the loop was thought up is a legend: the engineer D. J. Wimalasurendra is said to have watched an estate supervisor unwind and re-tie his turban.',
      si: 'උමඟකට හරියටම උඩින් ස්ථානයක් තියෙන එකම සර්පිලාකාර වටය මේක කියලා සලකනවා කියලා විකිපීඩියාව කියනවා. මේ වටය හිතට ආවේ කොහොමද කියන කතාව ජනප්‍රවාදයක්: ඉංජිනේරු ඩී. ජේ. විමලසුරේන්ද්‍ර, වතු කංකානම් කෙනෙක් තලප්පාව ලිහලා ආයෙත් ඔතනවා බලාගෙන ඉඳලා මේ අදහස ගත්තා කියලා කියනවා.',
    },
  ],
  surprise: {
    text: {
      en: 'From inside the train you cannot see the loop properly, one writer says. It shows best from higher ground, such as a nearby hill.',
      si: 'කෝච්චිය ඇතුළේ ඉඳන් මේ වටය හරියට පේන්නේ නැහැ කියලා එක ලේඛකයෙක් කියනවා. ඒක හොඳටම පේන්නේ උස තැනක ඉඳන්, ළඟ තියෙන කන්දක් වගේ.',
    },
    kind: 'fact',
    sources: ['elanka-demo'],
    attribution: { en: 'Arundathie Abeysinghe, eLanka', si: 'අරුන්දතී අබේසිංහ, eLanka' },
  },
  windowView: [
    {
      text: {
        en: 'The Nine Arch Bridge, crossed just before Demodara when you come from Ella.',
        si: 'ඇල්ලේ ඉඳන් එද්දී දෙමෝදරට ටිකකට කලින් හම්බවෙන ආරුක්කු නවයේ පාලම.',
      },
      sources: ['wp-nine'],
    },
    {
      text: {
        en: 'Soon after Demodara, the tunnel that runs beneath the station you have just left.',
        si: 'දෙමෝදරෙන් ටිකකට පස්සේ, ඔබ දැන් පහු කරපු ස්ථානයටම යටින් යන උමඟ.',
      },
      sources: ['wp-demo', 'so-2009'],
    },
    {
      text: {
        en: 'Tea estates on the slopes, as along much of the upcountry line.',
        si: 'බෑවුම් වල තේ වතු, උඩරට මාර්ගයේ ගොඩක් තැන්වල වගේම.',
      },
      sources: ['dm-ditwah'],
    },
  ],
  // No local food for Demodara was found in an opened source (research.md §9), so `food` is left out.
  nearby: [
    {
      name: { en: 'Nine Arch Bridge', si: 'ආරුක්කු නවයේ පාලම' },
      text: {
        en: 'Nine spans of stone, brick and cement on a curve, 91 m long and 24 m high, on the line between Ella and Demodara.',
        si: 'ඇල්ල සහ දෙමෝදර අතර, වංගුවක් උඩ ගල්, ගඩොල් සහ සිමෙන්ති වලින් හදපු ආරුක්කු නවයක්. මීටර් 91ක් දිගයි, මීටර් 24ක් උසයි.',
      },
      sources: ['wp-nine'],
    },
  ],
  themeId: 'jungle',
  photos: [],
  sources: ['wp-list', 'wp-demo', 'so-2009', 'st-1999', 'lankapradeepa', 'elanka-demo', 'wp-nine', 'dm-ditwah', 'si-list', 'ta-demo'],
  claims: [
    {
      text: {
        en: 'The steepest gradient the Ceylon Government Railway allowed was 1 in 44, which is why the line could not go straight down.',
        si: 'ලංකා රජයේ දුම්රිය සේවය ඉඩ දුන්න උපරිම බෑවුම 44න් 1යි. පාරට කෙළින්ම පහළට යන්න බැරි වුණේ ඒ නිසා.',
      },
      kind: 'fact',
      sources: ['wp-demo', 'st-1999', 'lankapradeepa'],
    },
    {
      text: {
        en: 'The line circles a hill on a loop of about 900 m and passes through a tunnel directly beneath Demodara station.',
        si: 'මීටර් 900ක් විතර වටයකින් කන්ද වටේ යන පාර දෙමෝදර ස්ථානයට කෙළින්ම යටින් තියෙන උමඟකින් යනවා.',
      },
      kind: 'fact',
      sources: ['wp-demo', 'so-2009', 'lankapradeepa'],
    },
    {
      text: {
        en: 'The loop is popularly known as the Demodara getaya.',
        si: 'මේ වටය ප්‍රසිද්ධ "දෙමෝදර ගැටය" කියලා.',
      },
      kind: 'fact',
      sources: ['lankapradeepa'],
    },
    {
      text: {
        en: 'Demodara station opened on 21 March 1921 (Wikipedia). Lankapradeepa says the first train arrived that day.',
        si: 'දෙමෝදර ස්ථානය විවෘත වුණේ 1921 මාර්තු 21 වෙනිදා (විකිපීඩියා). පළමු කෝච්චිය ආවේ ඒ දවසේ කියලා ලංකාප්‍රදීප කියනවා.',
      },
      kind: 'fact',
      sources: ['wp-demo', 'lankapradeepa'],
    },
    {
      text: {
        en: 'Sources differ on the tunnel\'s length: 320 m (Wikipedia, eLanka) or 126.79 m (Lankapradeepa).',
        si: 'උමඟේ දිග ගැන මූලාශ්‍ර එකඟ නැහැ: මීටර් 320 (විකිපීඩියා, eLanka), නැත්නම් මීටර් 126.79 (ලංකාප්‍රදීප).',
      },
      kind: 'disputed',
      paragraph: 2,
      sources: ['wp-demo', 'elanka-demo', 'lankapradeepa'],
    },
    {
      text: {
        en: 'The engineer D. J. Wimalasurendra is said to have got the idea from watching an estate supervisor (a kangany) re-tie his turban.',
        si: 'ඉංජිනේරු ඩී. ජේ. විමලසුරේන්ද්‍රට මේ අදහස ආවේ වතු කංකානම් කෙනෙක් තලප්පාව ආයෙත් ඔතනවා දැකලා කියලා කියනවා.',
      },
      kind: 'legend',
      paragraph: 3,
      sources: ['wp-demo', 'elanka-demo'],
    },
    {
      text: {
        en: 'Wikipedia says Demodara is "considered" the only spiral loop in the world with a station exactly over its tunnel.',
        si: 'උමඟකට හරියටම උඩින් ස්ථානයක් තියෙන, ලෝකයේ එකම සර්පිලාකාර වටය දෙමෝදර කියලා "සලකනවා" කියලා විකිපීඩියාව කියනවා.',
      },
      // An attributed claim, not a dispute between sources: it is stated as what Wikipedia and eLanka say, so it carries
      // the attribution and no badge (the paragraph's only badge is the turban legend's).
      kind: 'fact',
      sources: ['wp-demo', 'elanka-demo'],
      attribution: {
        en: 'Wikipedia says it is "considered" the only one; eLanka attributes the "only one in the world" line to tourists.',
        si: 'විකිපීඩියාව කියන්නේ එහෙම "සලකනවා" කියලා. "ලෝකයේ එකම" කියන කතාව සංචාරකයින්ගේ කියලා eLanka කියනවා.',
      },
    },
  ],
}
