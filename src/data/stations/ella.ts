// Sinhala needs a native reader's check.
import { stopFigures } from '../line'
import type { Station } from '../types'

export const ella: Station = {
  slug: 'ella',
  name: { en: 'Ella', si: 'ඇල්ල', ta: 'எல்ல' },
  ...stopFigures('ella'),
  tagline: {
    en: 'A small village the world found, a walk from the Nine Arch Bridge.',
    si: 'ලෝකයම හොයාගත්ත පොඩි ගමක්. ආරුක්කු නවයේ පාලමට ඇවිදලා යන්න පුළුවන් දුරින්.',
  },
  story: [
    {
      en: 'Ella takes its name from the Sinhala word for a waterfall. The station opened in July 1918. In 2012 about two thirds of the people in the wider Ella division were Sinhalese and about a quarter Malaiyaha Tamil.',
      si: 'ඇල්ල කියන නම ආවේ දිය ඇල්ලට කියන සිංහල වචනයෙන්. දුම්රිය ස්ථානය විවෘත කළේ 1918 ජූලි මාසයේ. 2012 ගණන් හැටියට ඇල්ල ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ ජනතාවගෙන් තුනෙන් දෙකක් විතර සිංහල, හතරෙන් එකක් විතර මලයහ දෙමළ.',
    },
    {
      en: 'For years thousands of visitors came by train to see the Nine Arch Bridge, which stands on the stretch towards Demodara. In August 2024 locals put the heavy crowds there down to rising arrivals and the school holidays. If you walk out to it, keep to the paths and off the rails.',
      si: 'අවුරුදු ගාණක් තිස්සේ දහස් ගණන් සංචාරකයෝ කෝච්චියේ ඇල්ලට ආවේ දෙමෝදර පැත්තට යන කොටසේ තියෙන ආරුක්කු නවයේ පාලම බලන්න. 2024 අගෝස්තුවේ එතන තිබුණ තදබදයට ගම්වාසීන් හේතු කිව්වේ සංචාරකයෝ වැඩි වීමයි, පාසල් නිවාඩුවයි. පාලමට ඇවිදලා යනවා නම්, පීලි උඩින් නොගිහින් අඩිපාරේම යන්න.',
    },
    {
      en: 'Tourism has changed the village. A 2026 study that spoke with 160 people found new livelihoods: guesthouses, homestays, cafés, guiding and transport. It also found crowding at Ella Rock and the bridge, poor waste management and weak oversight.',
      si: 'සංචාරක ව්‍යාපාරය ගම වෙනස් කළා. 2026 දී මිනිස්සු 160 දෙනෙක් එක්ක කතා කරපු අධ්‍යයනයකින් පෙනුණා අලුත් ජීවනෝපාය ඇති වුණ බව: ගෙස්ට් හවුස්, හෝම්ස්ටේ, කැෆේ, මඟ පෙන්වීම, ප්‍රවාහනය. ඒ වගේම ඇල්ල ගලේයි පාලමේයි තදබදය, කුණු කළමනාකරණයේ අඩුපාඩු, දුර්වල පාලනයත් ඒකෙන් හොයාගත්තා.',
    },
    {
      en: 'When the cyclone stopped the trains in late 2025, the tourist trains to Ella stopped with them.',
      si: '2025 අග කුණාටුවෙන් කෝච්චි නැවතුණාම ඇල්ලට සංචාරකයෝ ගෙනාපු කෝච්චිත් නැවතුණා.',
    },
  ],
  surprise: {
    text: {
      en: "Ella's station is older than the Nine Arch Bridge. It opened in July 1918; the bridge was finished in 1919 or 1921, depending on which source you trust.",
      si: 'ඇල්ල දුම්රිය ස්ථානය ආරුක්කු නවයේ පාලමට වඩා පරණයි. ස්ථානය විවෘත කළේ 1918 ජූලි මාසයේ. පාලම ඉවර කළේ 1919 දීද 1921 දීද කියන එක ඔබ විශ්වාස කරන මූලාශ්‍රය අනුව වෙනස්.',
    },
    kind: 'fact',
    sources: ['wp-ella', 'wp-nine', 'dm-nine-2024'],
  },
  windowView: [
    {
      text: {
        en: 'Travelling towards Badulla, two travel guides suggest a seat on the left for the stretch from Nanu Oya to Ella. The line twists, so the views swap sides.',
        si: 'බදුල්ල පැත්තට යනකොට, නානුඔයේ සිට ඇල්ල දක්වා කොටසට වම් පැත්තේ ආසනයක් ගන්න කියලා සංචාරක මාර්ගෝපදේශ දෙකක් කියනවා. පාර දඟර ගහන නිසා දර්ශන එක පැත්තකින් අනිත් පැත්තට මාරු වෙනවා.',
      },
      side: 'left',
      sources: ['salt', 'resp'],
    },
    {
      text: {
        en: 'Ella Rock and, south-east of town, Little Adam\'s Peak (1,141 m).',
        si: 'ඇල්ල ගල, සහ නගරයට ගිනිකොන දෙසින් පුංචි ශ්‍රී පාදය (මීටර් 1,141).',
      },
      sources: ['wp-ella'],
    },
    {
      text: {
        en: 'Guesthouses, homestays and cafés around the village: the livelihoods tourism brought.',
        si: 'ගම වටේ ගෙස්ට් හවුස්, හෝම්ස්ටේ, කැෆේ: සංචාරක ව්‍යාපාරය ගෙනාපු ජීවනෝපාය.',
      },
      sources: ['sjp-ella'],
    },
  ],
  food: {
    name: { en: 'Curd and treacle', si: 'මී කිරි සහ කිතුල් පැණි' },
    text: {
      en: "Buffalo-milk curd with kitul treacle. On Ella's Main Street one shop sells it frozen, with treacle tapped in Lunugala, also in Badulla District.",
      si: 'මී හරක් කිරි වලින් හදන මී කිරි, කිතුල් පැණි එක්ක. ඇල්ලේ ප්‍රධාන වීදියේ එක කඩයක මේක අයිස් කරලා විකුණනවා. පැණි මදින්නේ බදුලු දිස්ත්‍රික්කයේම ලුණුගල.',
    },
    sources: ['st-meekiri'],
  },
  nearby: [
    {
      name: { en: "Little Adam's Peak", si: 'පුංචි ශ්‍රී පාදය' },
      text: {
        en: 'A hill south-east of town, 1,141 m high.',
        si: 'නගරයට ගිනිකොන දෙසින් තියෙන, මීටර් 1,141ක් උස කන්දක්.',
      },
      sources: ['wp-ella'],
    },
    {
      name: { en: 'Ella Rock', si: 'ඇල්ල ගල' },
      text: {
        en: 'A climb above the village, and one of the places the 2026 study found crowded.',
        si: 'ගමට උඩින් තියෙන නැගුමක්. 2026 අධ්‍යයනයේදී තදබදය වැඩියි කියලා පෙන්නපු තැනකුත් මේක.',
      },
      sources: ['wp-ella', 'sjp-ella'],
    },
    {
      name: { en: 'Ravana Ella', si: 'රාවණා ඇල්ල' },
      text: {
        en: 'A 25 m waterfall about 6 km from Ella.',
        si: 'ඇල්ලේ ඉඳන් කිලෝමීටර් 6ක් විතර දුරින් තියෙන, මීටර් 25ක් උස දිය ඇල්ලක්.',
      },
      sources: ['wp-ella'],
    },
  ],
  themeId: 'gold',
  photos: [],
  sources: ['wp-list', 'wp-ella', 'wp-nine', 'dm-nine-2024', 'sjp-ella', 'dm-ditwah', 'salt', 'resp', 'st-meekiri', 'si-list', 'ta-ella'],
  claims: [
    {
      text: {
        en: "Ella's name comes from the Sinhala word for a waterfall.",
        si: 'ඇල්ල කියන නම ආවේ දිය ඇල්ලට කියන සිංහල වචනයෙන්.',
      },
      kind: 'fact',
      sources: ['wp-ella'],
    },
    {
      text: {
        en: 'Ella station opened in July 1918.',
        si: 'ඇල්ල දුම්රිය ස්ථානය විවෘත කළේ 1918 ජූලි මාසයේ.',
      },
      kind: 'fact',
      sources: ['wp-ella'],
    },
    {
      text: {
        en: 'In 2012 the Ella division had about 66.7% Sinhalese and 26.5% Indian (Malaiyaha) Tamil residents.',
        si: '2012 දී ඇල්ල කොට්ඨාසයේ ජනතාවගෙන් 66.7%ක් විතර සිංහල, 26.5%ක් ඉන්දියානු (මලයහ) දෙමළ.',
      },
      kind: 'fact',
      sources: ['wp-ella'],
    },
    {
      text: {
        en: 'In August 2024 locals blamed heavy crowds at the bridge on rising arrivals and school holidays.',
        si: '2024 අගෝස්තුවේ පාලමේ තදබදයට ගම්වාසීන් හේතු කිව්වේ සංචාරකයෝ වැඩි වීමයි පාසල් නිවාඩුවයි.',
      },
      kind: 'fact',
      sources: ['dm-nine-2024'],
    },
    {
      text: {
        en: "A 2026 study of 160 participants found tourism brought new incomes, but also crowding, poor waste management and weak governance in Ella.",
        si: 'සහභාගිවන්නන් 160ක් එක්ක කරපු 2026 අධ්‍යයනයකින් පෙනුණා සංචාරක ව්‍යාපාරය ඇල්ලට අලුත් ආදායම් ගෙනාවත්, තදබදය, කුණු කළමනාකරණයේ අඩුපාඩු, දුර්වල පාලනයත් ඇති කළ බව.',
      },
      kind: 'fact',
      sources: ['sjp-ella'],
    },
    {
      text: {
        en: 'The cyclone shutdown stopped the trains that had brought thousands of foreign tourists to Ella.',
        si: 'ඇල්ලට විදේශ සංචාරකයෝ දහස් ගණනක් ගෙනාපු කෝච්චි කුණාටුවෙන් පස්සේ නැවතුණා.',
      },
      kind: 'fact',
      sources: ['dm-ditwah'],
    },
  ],
}
