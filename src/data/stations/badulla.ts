// Sinhala needs a native reader's check.
import { stopFigures } from '../line'
import type { Station } from '../types'

export const badulla: Station = {
  slug: 'badulla',
  name: { en: 'Badulla', si: 'බදුල්ල', ta: 'பதுளை' },
  ...stopFigures('badulla'),
  tagline: {
    en: 'End of the line since 1924, and a town far older than its railway.',
    si: '1924 ඉඳන් පාරේ අවසානය. දුම්රියට වඩා ගොඩක් පරණ නගරයක්.',
  },
  story: [
    {
      en: 'Badulla is where the Main Line ends. Passenger trains first ran here on 5 February 1924, and the station was formally opened on 5 April that year. It has three platforms and a turntable for engines.',
      si: 'ප්‍රධාන මාර්ගය ඉවර වෙන්නේ බදුල්ලෙන්. මෙතනට මුලින්ම මගී කෝච්චි ආවේ 1924 පෙබරවාරි 5 වෙනිදා. ස්ථානය නිල වශයෙන් විවෘත කළේ ඒ අවුරුද්දේම අප්‍රේල් 5 වෙනිදා. වේදිකා තුනකුයි, එන්ජින් හරවන කැරකෙන වේදිකාවකුයි මෙහි තියෙනවා.',
    },
    {
      en: 'The town is far older than the railway. It is the capital of Uva Province and was once the seat of a local prince under the Kandyan king, though it stayed an isolated village until British roads arrived from Kandy and Nuwara Eliya in the mid-1800s.',
      si: 'නගරය දුම්රියට වඩා ගොඩක් පරණයි. ඌව පළාතේ අගනුවර මේක. එක කාලයක මහනුවර රජුට යටත් ප්‍රාදේශීය කුමාරයෙකුගේ මූලස්ථානය වුණා. ඒත් 1800 ගණන් වල මැද භාගයේ මහනුවර සහ නුවරඑළිය ඉඳන් ඉංග්‍රීසීන් පාරවල් හදනකල් මේක හුදෙකලා ගමක් විතරයි.',
    },
    {
      en: "In the centre stands the Muthiyangana Raja Maha Vihara, one of the sixteen sacred places of Sri Lankan Buddhism. Tradition says the Buddha came here. St Mark's Church was consecrated in 1857, and the old Welekade Market building dates from 1889.",
      si: 'නගර මැද තියෙනවා මුතියංගන රජ මහා විහාරය. සොළොස්මස්ථානයෙන් එකක් මේක. බුදුරජාණන් වහන්සේ මෙහි වැඩම කළා කියලා සම්ප්‍රදාය කියනවා. ශාන්ත මාක් දේවස්ථානය කැප කළේ 1857 දී. පරණ වෙලේකඩේ වෙළෙඳපොළ ගොඩනැගිල්ල හැදුවේ 1889 දී.',
    },
    {
      en: 'If you ride to the end, give the town an afternoon. Dunhinda Falls, 64 m high, is about 5 to 6 km to the north.',
      si: 'අන්තිම නැවතුම දක්වාම එනවා නම්, නගරයට හවසක් වෙන් කරන්න. මීටර් 64ක් උස දුන්හිඳ ඇල්ල තියෙන්නේ උතුරු පැත්තට කිලෝමීටර් 5-6ක් විතර දුරින්.',
    },
  ],
  surprise: {
    text: {
      en: "St Mark's Church was built in memory of Major Thomas William Rogers, a Government Agent said to have shot at least 1,400 elephants. He was killed by lightning at Haputale in 1845.",
      si: 'ශාන්ත මාක් දේවස්ථානය හැදුවේ දිසාපති මේජර් තෝමස් විලියම් රොජර්ස් සිහිපත් කරන්න. ඔහු අවම වශයෙන් අලි 1,400ක් වෙඩි තියලා මැරුවා කියලා කියනවා. 1845 දී හපුතලේදී ඔහු මැරුණේ හෙණ වැදිලා.',
    },
    kind: 'fact',
    sources: ['wp-stmark'],
  },
  windowView: [
    {
      text: {
        en: 'Uduwara and Hali-Ela, the last two stations before the end.',
        si: 'අවසානයට කලින් තියෙන අන්තිම ස්ථාන දෙක, උඩුවර සහ හාලි-ඇල.',
      },
      sources: ['wp-list'],
    },
    {
      text: {
        en: 'The line still falling: Badulla is the lowest of the five stops, more than 1,200 m below Pattipola.',
        si: 'තාමත් පහළට බහින පාර. නැවතුම් පහෙන් පහත්ම බදුල්ල, පට්ටිපොලට වඩා මීටර් 1,200කටත් වඩා පහළින්.',
      },
      sources: ['wp-list'],
    },
    {
      text: {
        en: 'The turntable for engines, at the station where the line ends.',
        si: 'පාර ඉවර වෙන ස්ථානයේ තියෙන, එන්ජින් හරවන කැරකෙන වේදිකාව.',
      },
      sources: ['wp-bad-st'],
    },
  ],
  // No Badulla-specific food was found in an opened source (research.md §9), so `food` is left out.
  nearby: [
    {
      name: { en: 'Dunhinda Falls', si: 'දුන්හිඳ ඇල්ල' },
      text: {
        en: "A 64 m fall on the Badulu Oya, about 5 to 6 km north of town and about 1 km along a footpath. Fullest from November to March. The name comes from the Sinhala 'dun', mist or smoke, for the spray at its foot.",
        si: 'බදුලු ඔයේ තියෙන මීටර් 64ක් උස ඇල්ලක්. නගරයේ ඉඳන් උතුරට කිලෝමීටර් 5-6ක් විතර, ඊට පස්සේ කිලෝමීටරයක් විතර අඩිපාරේ යන්න ඕනේ. වතුර වැඩිපුරම තියෙන්නේ නොවැම්බර් ඉඳන් මාර්තු වෙනකල්. නමේ "දුන්" කියන්නේ මීදුමට හරි දුමට; ඇල්ල පාමුල තියෙන දිය පොද නිසා.',
      },
      sources: ['wp-dun'],
    },
    {
      name: { en: 'Muthiyangana Raja Maha Vihara', si: 'මුතියංගන රජ මහා විහාරය' },
      text: {
        en: 'In the town centre; one of the sixteen sacred places.',
        si: 'නගර මැද; සොළොස්මස්ථානයෙන් එකක්.',
      },
      sources: ['wp-muth', 'wp-bad'],
    },
    {
      name: { en: "St Mark's Church", si: 'ශාන්ත මාක් දේවස්ථානය' },
      text: {
        en: 'Consecrated in 1857; the bell tower was added in 1921. Church and tower have been protected monuments since 2008.',
        si: '1857 දී කැප කළා. සීනු කුළුණ එකතු කළේ 1921 දී. 2008 ඉඳන් දේවස්ථානයයි කුළුණයි ආරක්ෂිත ස්මාරක.',
      },
      sources: ['wp-stmark'],
    },
  ],
  themeId: 'dusk',
  photos: [],
  sources: ['wp-list', 'wp-bad-st', 'so-2009', 'wp-bad', 'wp-muth', 'wp-stmark', 'wp-dun', 'si-list', 'tamilmirror-2024'],
  claims: [
    {
      text: {
        en: 'Passenger trains reached Badulla on 5 February 1924; the station was officially opened on 5 April 1924.',
        si: 'මගී කෝච්චි බදුල්ලට ආවේ 1924 පෙබරවාරි 5 වෙනිදා. ස්ථානය නිල වශයෙන් විවෘත කළේ 1924 අප්‍රේල් 5 වෙනිදා.',
      },
      kind: 'fact',
      sources: ['wp-bad-st', 'so-2009'],
    },
    {
      text: {
        en: 'Badulla station has three platforms and a turntable for engines.',
        si: 'බදුල්ල ස්ථානයේ වේදිකා තුනකුයි එන්ජින් හරවන කැරකෙන වේදිකාවකුයි තියෙනවා.',
      },
      kind: 'fact',
      sources: ['wp-bad-st'],
    },
    {
      text: {
        en: 'Badulla is the capital of Uva Province, was once the seat of a local prince under the Kandyan king, and stayed isolated until British roads arrived in the mid-1800s.',
        si: 'බදුල්ල ඌව පළාතේ අගනුවරයි. එක කාලයක මහනුවර රජුට යටත් ප්‍රාදේශීය කුමාරයෙකුගේ මූලස්ථානය වුණා. 1800 ගණන් වල මැද ඉංග්‍රීසි පාරවල් එනකල් හුදෙකලාව තිබුණා.',
      },
      kind: 'fact',
      sources: ['wp-bad'],
    },
    {
      text: {
        en: 'Muthiyangana Raja Maha Vihara is one of the Solosmasthana, the sixteen sacred places.',
        si: 'මුතියංගන රජ මහා විහාරය සොළොස්මස්ථානයෙන් එකක්.',
      },
      kind: 'fact',
      sources: ['wp-bad', 'wp-muth'],
    },
    {
      text: {
        en: 'Tradition says the Buddha visited, and a local chief, Indaka, enshrined relics he was given in a stupa here. The site is not in the main chronicles.',
        si: 'බුදුරජාණන් වහන්සේ මෙහි වැඩම කළ බවත්, ප්‍රාදේශීය නායකයෙකු වූ ඉන්දක තමන්ට ලැබුණ ධාතු මෙහි ස්තූපයක තැන්පත් කළ බවත් සම්ප්‍රදාය කියනවා. ප්‍රධාන වංශකතා වල මේ ස්ථානය සඳහන් වෙන්නේ නැහැ.',
      },
      kind: 'legend',
      paragraph: 2,
      sources: ['wp-muth'],
    },
    {
      text: {
        en: "St Mark's Church was consecrated on 25 April 1857.",
        si: 'ශාන්ත මාක් දේවස්ථානය කැප කළේ 1857 අප්‍රේල් 25 වෙනිදා.',
      },
      kind: 'fact',
      sources: ['wp-stmark'],
    },
    {
      text: {
        en: 'The old Welekade Market building was built in 1889.',
        si: 'පරණ වෙලේකඩේ වෙළෙඳපොළ ගොඩනැගිල්ල හැදුවේ 1889 දී.',
      },
      kind: 'fact',
      sources: ['wp-bad'],
    },
  ],
}
