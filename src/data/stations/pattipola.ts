// Sinhala needs a native reader's check.
// The Tamil name பட்டிப்பொலை is weakly sourced (one Tamil Wikipedia photo caption, ta-ohiya): check it against the
// station board with a native reader.
import { stopFigures } from '../line'
import type { Station } from '../types'

export const pattipola: Station = {
  slug: 'pattipola',
  name: { en: 'Pattipola', si: 'පට්ටිපොල', ta: 'பட்டிப்பொலை' },
  ...stopFigures('pattipola'),
  tagline: {
    en: 'The top of the line: the highest railway station in Sri Lanka.',
    si: 'පාරේ උඩම තැන: ලංකාවේ උසම දුම්රිය ස්ථානය.',
  },
  story: [
    {
      en: 'Pattipola is the highest railway station in Sri Lanka. It opened in 1893 and is still a small place: one platform, a loop siding, and a village of about 2,000 people (a 2015 figure), most of it in Badulla District.',
      si: 'පට්ටිපොල තමයි ලංකාවේ උසම දුම්රිය ස්ථානය. ඒක විවෘත කළේ 1893 දී. අදටත් පොඩි තැනක්: එක වේදිකාවයි, එක ලූප් පීලියයි, 2015 ගණන් හැටියට දෙදහසක් විතර මිනිස්සු ඉන්න ගමකුයි. ගමෙන් වැඩි කොටස තියෙන්නේ බදුලු දිස්ත්‍රික්කයේ.',
    },
    {
      en: 'About 3 km on, towards Ohiya, the line enters Tunnel No. 18, the Summit Tunnel. At about 322 m it is the highest railway tunnel in the country and the third longest. It also marks the border between Central and Uva provinces.',
      si: 'ඔහිය පැත්තට කිලෝමීටර් තුනක් විතර ගියාම කෝච්චිය අංක 18 උමඟට, ඒ කියන්නේ සමිට් උමඟට, ඇතුළු වෙනවා. මීටර් 322ක් විතර දිග මේ උමඟ රටේ උසම දුම්රිය උමඟයි, දිගින් තුන්වෙනියයි. මධ්‍යම සහ ඌව පළාත් අතර මායිමත් මේකමයි.',
    },
    {
      en: 'The engineer who led its repair in 1981 wrote that rain can be falling at the Colombo end while the Badulla end is in sun. You go in on one side of the hills and come out on the other.',
      si: '1981 දී උමඟ අලුත්වැඩියා කරපු ඉංජිනේරුවා ලියලා තියෙනවා, කොළඹ පැත්තේ කෙළවරේ වැහි වැටෙද්දී බදුල්ල පැත්තේ කෙළවරේ අව්ව තියෙන්න පුළුවන් කියලා. කඳු වැටියේ එක පැත්තකින් ඇතුළු වෙලා අනිත් පැත්තෙන් එළියට එනවා.',
    },
    {
      en: "Close by is Horton Plains, with the island's most extensive remaining cloud forest and wide montane grassland. A road runs from Pattipola station to the park's entry gate.",
      si: 'ළඟින්ම තියෙන්නේ හෝර්ටන් තැන්න. දිවයිනේ ඉතුරු වෙලා තියෙන ලොකුම වලාකුළු වනාන්තරයයි, පළල් කඳුකර තණබිම්යි එතන තියෙනවා. පට්ටිපොල ස්ථානයේ ඉඳන් වනෝද්‍යානයට ඇතුළු වෙන දොරටුවට පාරක් යනවා.',
    },
  ],
  surprise: {
    text: {
      en: 'In 1951 part of the Summit Tunnel caved in after a small charge was set to shift a boulder. For 30 years trains ran under stopgap arches made from rails, and passengers were warned to keep heads and hands inside.',
      si: '1951 දී ගලක් අයින් කරන්න තියපු පොඩි පුපුරණ ද්‍රව්‍යයකින් පස්සේ සමිට් උමඟේ කොටසක් කඩාගෙන වැටුණා. අවුරුදු 30ක්ම කෝච්චි ගියේ පීලි වලින් හදපු තාවකාලික ආරුක්කු යටින්. ඔළුවයි අතයි ඇතුළට ගන්න කියලා මගීන්ට අනතුරු අඟවලා තිබුණා.',
    },
    kind: 'fact',
    sources: ['st-tunnel', 'iesl-tunnel'],
  },
  windowView: [
    {
      text: {
        en: 'Open grassland and dairy farms around Ambewela, the highest and widest grassland in Sri Lanka.',
        si: 'අඹේවෙල අවට විවෘත තණබිම් සහ කිරි ගොවිපළ. ලංකාවේ උසම, පළලම තණබිම මේක.',
      },
      sources: ['wp-amb'],
    },
    {
      text: {
        en: 'Mist. The engineer who worked here in 1981 found Pattipola in thick mist by 5 p.m.',
        si: 'මීදුම. 1981 දී මෙහි වැඩ කරපු ඉංජිනේරුවා දැක්කා හවස 5 වෙද්දී පට්ටිපොල ඝන මීදුමකින් වැහිලා.',
      },
      sources: ['st-tunnel'],
    },
    {
      text: {
        en: 'The dark of the Summit Tunnel, and beyond it the Uva side of the hills.',
        si: 'සමිට් උමඟේ අඳුර, ඊට එහායින් කඳු වල ඌව පැත්ත.',
      },
      sources: ['st-tunnel'],
    },
  ],
  food: {
    name: { en: 'Ambewela milk', si: 'අඹේවෙල කිරි' },
    text: {
      en: "Fresh milk from the dairy farms of Ambewela, the station before Pattipola, where Ayrshire and Friesian herds graze. The country's only milk powder factory is in the area.",
      si: 'පට්ටිපොලට කලින් ස්ථානය වන අඹේවෙල කිරි ගොවිපළ වලින් එන අලුත් කිරි. එහේ ඉන්නේ අයර්ෂයර් සහ ෆ්‍රීසියන් ගව රංචු. රටේ තියෙන එකම කිරිපිටි කර්මාන්තශාලාවත් මේ ප්‍රදේශයේ.',
    },
    sources: ['wp-amb'],
  },
  nearby: [
    {
      name: { en: 'Horton Plains National Park', si: 'හෝර්ටන් තැන්න ජාතික වනෝද්‍යානය' },
      text: {
        en: "Cloud forest and high grassland, with World's End (an 870 m drop), Baker's Falls and sambar deer. Part of the Central Highlands World Heritage Site since 2010.",
        si: 'වලාකුළු වනාන්තරයයි උස් තණබිම්යි. මීටර් 870ක් පහළට කැපිච්ච ලෝකාන්තය, බේකර්ස් ඇල්ල, ගෝනුන් මෙහි තියෙනවා. 2010 ඉඳන් "මධ්‍යම කඳුකරය" ලෝක උරුම භූමියේ කොටසක්.',
      },
      sources: ['wp-hp'],
    },
    {
      name: { en: 'Ambewela farms', si: 'අඹේවෙල ගොවිපළ' },
      text: {
        en: 'Dairy country on the highest, widest grassland in Sri Lanka, one station back down the line.',
        si: 'ලංකාවේ උසම, පළලම තණබිම් වල කිරි ගොවිපළ. පාරේ එක ස්ථානයක් ආපස්සට.',
      },
      sources: ['wp-amb'],
    },
    {
      name: { en: 'Ohiya', si: 'ඔහිය', ta: 'ஒய்ய' },
      text: {
        en: 'The next station: the third highest in the country, and a gateway to Horton Plains.',
        si: 'ඊළඟ ස්ථානය. රටේ උසින් තුන්වෙනි දුම්රිය ස්ථානය, හෝර්ටන් තැන්නට යන දොරටුවක්.',
      },
      sources: ['wp-ohiya'],
    },
  ],
  themeId: 'cloud',
  photos: [],
  sources: ['wp-list', 'wp-ppl', 'wp-ppl-v', 'wp-tun', 'st-tunnel', 'iesl-tunnel', 'wp-hp', 'wp-amb', 'wp-ohiya', 'st-horton', 'ta-ohiya', 'si-list'],
  claims: [
    {
      text: {
        en: 'Pattipola is the highest railway station in Sri Lanka.',
        si: 'පට්ටිපොල ලංකාවේ උසම දුම්රිය ස්ථානයයි.',
      },
      kind: 'fact',
      sources: ['wp-ppl', 'wp-ppl-v'],
    },
    {
      text: {
        en: 'The station opened in 1893.',
        si: 'ස්ථානය විවෘත කළේ 1893 දී.',
      },
      kind: 'fact',
      sources: ['wp-ppl'],
    },
    {
      text: {
        en: 'Tunnel No. 18, the Summit Tunnel, is about 322 m long: the highest railway tunnel in Sri Lanka and the third longest.',
        si: 'අංක 18 උමඟ, සමිට් උමඟ, මීටර් 322ක් විතර දිගයි. ලංකාවේ උසම දුම්රිය උමඟයි, දිගින් තුන්වෙනියයි.',
      },
      kind: 'fact',
      sources: ['wp-tun'],
    },
    {
      text: {
        en: 'The tunnel marks the boundary between Central and Uva provinces.',
        si: 'මේ උමඟ මධ්‍යම සහ ඌව පළාත් අතර මායිම.',
      },
      kind: 'fact',
      sources: ['st-tunnel', 'iesl-tunnel'],
    },
    {
      text: {
        en: 'The engineer who led the 1981 repair wrote that the weather can differ at the two ends of the tunnel.',
        si: '1981 අලුත්වැඩියාව කරපු ඉංජිනේරුවා ලියලා තියෙනවා උමඟේ කෙළවර දෙකේ කාලගුණය වෙනස් වෙන්න පුළුවන් කියලා.',
      },
      kind: 'fact',
      sources: ['st-tunnel'],
    },
    {
      text: {
        en: "Horton Plains holds the island's most extensive remaining cloud forest.",
        si: 'දිවයිනේ ඉතුරු වෙලා තියෙන ලොකුම වලාකුළු වනාන්තරය තියෙන්නේ හෝර්ටන් තැන්නේ.',
      },
      kind: 'fact',
      sources: ['wp-hp'],
    },
    {
      text: {
        en: "A road runs from Pattipola station to the Horton Plains park's entry gate.",
        si: 'පට්ටිපොල දුම්රිය ස්ථානයේ ඉඳන් හෝර්ටන් තැන්න වනෝද්‍යානයේ දොරටුවට පාරක් යනවා.',
      },
      kind: 'fact',
      sources: ['st-horton'],
    },
  ],
}
