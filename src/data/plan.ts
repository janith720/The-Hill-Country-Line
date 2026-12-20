// Sinhala needs a native reader's check.
import type { PlanSection } from './types'

/**
 * Plan Your Trip (PROMPT.md §11), shown after the line status. No timetables or fares: they change, so we link out.
 * Items with `sources: []` are plain advice from us, not sourced facts.
 */
export const planSections: readonly PlanSection[] = [
  {
    id: 'reach',
    title: { en: 'Getting to Nanu Oya', si: 'නානුඔයට යන හැටි' },
    items: [
      {
        text: {
          en: 'While the line below Nanu Oya is closed, trains from Colombo and Kandy do not get through, so you will need to reach Nanu Oya by road. Check the status above first.',
          si: 'නානුඔයෙන් පහළ පාර වහලා තියෙන කාලේ කොළඹ, මහනුවර ඉඳන් කෝච්චි එන්නේ නැහැ. ඒ නිසා නානුඔයට පාරෙන් යන්න වෙනවා. මුලින්ම උඩ තියෙන තත්ත්වය බලන්න.',
        },
        sources: ['slrf', 'ct-dec14'],
      },
      {
        text: {
          en: 'Nanu Oya is the station for Nuwara Eliya. Sources put the town 6 to 10 km away; it is about 20 minutes by tuk-tuk.',
          si: 'නුවරඑළියට යන අය බහින්නේ නානුඔයෙන්. නගරයට කිලෝමීටර් 6ත් 10ත් අතර දුරක් තියෙනවා කියලා මූලාශ්‍ර කියනවා. ත්‍රීවීලරයකින් විනාඩි 20ක් විතර.',
        },
        sources: ['serendib', 'seat61', 'wp-ne', 'ct-dec14', 'gecko-kandy'],
      },
      {
        text: {
          en: "From Kandy, buses leave the Goods Shed bus stand for Nuwara Eliya through the day and take about four hours. A taxi is quicker, at about three. A travel writer advises a car or bus from Kandy rather than counting on a tight connection.",
          si: 'මහනුවර ගුඩ්ස් ෂෙඩ් බස් නැවතුම්පොළේ ඉඳන් දවස පුරාම නුවරඑළියට බස් යනවා, පැය හතරක් විතර යනවා. ටැක්සියකින් පැය තුනක් විතර. මහනුවර ඉඳන් කාර් එකකින් හරි බස් එකකින් හරි යන්න, නානුඔයේ කෝච්චි සම්බන්ධතා ගැන විශ්වාසය තියන්න එපා කියලා එක ලේඛකයෙක් උපදෙස් දෙනවා.',
        },
        sources: ['gecko-kandy', 'ct-dec14'],
      },
      {
        text: {
          en: 'From Colombo, SLTB route 79 runs from the Central Bus Stand to Nuwara Eliya and takes about six hours.',
          si: 'කොළඹ මධ්‍යම බස් නැවතුම්පොළේ ඉඳන් නුවරඑළියට ලංගම 79 මාර්ගයේ බස් යනවා. පැය හයක් විතර යනවා.',
        },
        sources: ['gecko-col'],
      },
      {
        text: {
          en: 'At Nanu Oya, taxis and tuk-tuks wait at the station, and local buses to Nuwara Eliya stop about 50 m away.',
          si: 'නානුඔය ස්ථානයේ ටැක්සි, ත්‍රීවීලර් බලාගෙන ඉන්නවා. නුවරඑළියට යන ලෝකල් බස් නවතින්නේ මීටර් 50ක් විතර එහායින්.',
        },
        sources: ['seat61', 'gecko-kandy'],
      },
      {
        text: {
          en: 'We do not publish bus or train times. Check them locally or call 1971 before you set out.',
          si: 'අපි බස් හෝ කෝච්චි වෙලාවන් පළ කරන්නේ නැහැ. පිටත් වෙන්න කලින් ප්‍රදේශයෙන් අහගන්න, නැත්නම් 1971ට කතා කරන්න.',
        },
        sources: [],
      },
    ],
  },
  {
    id: 'classes',
    title: { en: 'Classes, and what they are like', si: 'පන්ති, ඒවා කොහොමද' },
    items: [
      {
        text: {
          en: 'Since June 2026, every Nanu Oya to Badulla train has first and second class with reserved seats.',
          si: '2026 ජූනි ඉඳන් නානුඔය-බදුල්ල හැම කෝච්චියකම වෙන් කරපු ආසන එක්ක පළමු සහ දෙවන පන්ති තියෙනවා.',
        },
        sources: ['nf-jun18'],
      },
      {
        text: {
          en: 'First-class observation car: reserved seats facing big rear windows that look back down the track. Old but comfortable, not always air-conditioned, usually sold out, and no catering.',
          si: 'පළමු පන්තියේ නිරීක්ෂණ මැදිරිය: පිටිපස්සේ ලොකු ජනේල දිහාවට හරවපු වෙන් කරපු ආසන, පීලි පාර දිගේ ආපස්සට බලන්න. පරණයි, ඒත් පහසුයි. හැම එකකම වායුසමීකරණ නැහැ. ගොඩක් වෙලාවට ටිකට් ඉවරයි. කෑම බීම නැහැ.',
        },
        sources: ['seat61'],
      },
      {
        text: {
          en: 'First-class air-conditioned: one reserved car on the newer blue trains, with reclining seats but small windows that limit the view.',
          si: 'පළමු පන්තියේ වායුසමීකරණ මැදිරිය: අලුත් නිල් කෝච්චි වල එක වෙන් කරපු මැදිරියක්. පස්සට නවන්න පුළුවන් ආසන, ඒත් පොඩි ජනේල නිසා දර්ශනය සීමිතයි.',
        },
        sources: ['seat61'],
      },
      {
        text: {
          en: 'Second class reserved has comfortable seats and big windows that open, and sells out early on hill-country trains. Second class unreserved is bought on the day and is crowded; expect to stand.',
          si: 'දෙවන පන්තියේ වෙන් කරපු ආසන පහසුයි, අරින්න පුළුවන් ලොකු ජනේල තියෙනවා. කඳුකර කෝච්චි වල ඉක්මනට ඉවර වෙනවා. වෙන් නොකරපු දෙවන පන්තියේ ටිකට් ගන්නේ ඒ දවසේම. සෙනඟ වැඩියි, හිටගෙන යන්න වෙන්න පුළුවන්.',
        },
        sources: ['seat61'],
      },
      {
        text: {
          en: 'Third class has 3+2 seating in older carriages. Unreserved third is often packed; reserved third has no one standing.',
          si: 'තුන්වන පන්තියේ පරණ මැදිරි වල 3+2 විදිහට ආසන. වෙන් නොකරපු තුන්වන පන්තිය ගොඩක් වෙලාවට පිරිලා. වෙන් කරපු තුන්වන පන්තියේ හිටගෙන යන අය නැහැ.',
        },
        sources: ['seat61'],
      },
      {
        text: {
          en: 'The Ella Odyssey is a tourist train with air-conditioning, a buffet and photo stops, including one at the Nine Arch Bridge. It runs on certain days only; check before you plan around it.',
          si: 'ඇල්ල ඔඩිසි කියන්නේ වායුසමීකරණ, බුෆේ කෑම සහ ඡායාරූප ගන්න නැවතුම් තියෙන සංචාරක කෝච්චියක්. ආරුක්කු නවයේ පාලමෙත් නවතිනවා. දුවන්නේ සමහර දවස් වල විතරයි, ඒ නිසා සැලසුම් කරන්න කලින් බලන්න.',
        },
        sources: ['resp', 'slrf', 'serendib'],
      },
    ],
  },
  {
    id: 'side',
    title: { en: 'Which side to sit on', si: 'වාඩි වෙන්න හොඳ පැත්ත' },
    items: [
      {
        text: {
          en: 'Travelling towards Badulla, two travel guides suggest the left side from Nanu Oya to Ella. The line twists, so the views swap sides along the way.',
          si: 'බදුල්ල පැත්තට යනකොට, නානුඔයේ සිට ඇල්ල දක්වා වම් පැත්ත හොඳයි කියලා සංචාරක මාර්ගෝපදේශ දෙකක් කියනවා. පාර දඟර ගහන නිසා දර්ශන අතරමග පැති මාරු වෙනවා.',
        },
        side: 'left',
        sources: ['salt', 'resp'],
      },
      {
        text: {
          en: 'From Ella to Badulla we could not confirm which side is better, so we do not suggest one.',
          si: 'ඇල්ලේ සිට බදුල්ල දක්වා කොයි පැත්ත හොඳද කියලා අපිට තහවුරු කරගන්න බැරි වුණා. ඒ නිසා අපි පැත්තක් යෝජනා කරන්නේ නැහැ.',
        },
        sources: [],
      },
      {
        text: {
          en: 'The observation car faces backwards, so you watch the line unroll behind you.',
          si: 'නිරීක්ෂණ මැදිරිය හරවලා තියෙන්නේ පිටිපස්සට. ඒ නිසා ඔබ බලන්නේ ගෙවිලා යන පාර දිහා.',
        },
        sources: ['seat61'],
      },
    ],
  },
  {
    id: 'months',
    title: { en: 'Best months', si: 'යන්න හොඳම මාස' },
    items: [
      {
        text: {
          en: 'Around Nuwara Eliya, on the western side, it is wettest from October to December and driest from January to March. June to August brings frequent rain and cloud with the southwest monsoon.',
          si: 'බටහිර පැත්තේ නුවරඑළිය අවට වැඩියෙන්ම වහින්නේ ඔක්තෝබර් සිට දෙසැම්බර් දක්වා. වියළිම කාලය ජනවාරි සිට මාර්තු දක්වා. ජූනි සිට අගෝස්තු දක්වා නිරිතදිග මෝසමත් එක්ක නිතර වැස්සයි වලාකුළුයි.',
        },
        sources: ['ctt-ne'],
      },
      {
        text: {
          en: 'Around Badulla, on the eastern side, the main rains come from October to January with the northeast monsoon; June to August and February to March are drier.',
          si: 'නැගෙනහිර පැත්තේ බදුල්ල අවට ප්‍රධාන වැස්ස එන්නේ ඔක්තෝබර් සිට ජනවාරි දක්වා, ඊසාන මෝසමත් එක්ක. ජූනි සිට අගෝස්තු දක්වායි, පෙබරවාරි සිට මාර්තු දක්වායි වියළියි.',
        },
        sources: ['ctt-bad'],
      },
      {
        text: {
          en: 'So February and March are the one stretch of the year that is fairly dry at both ends of the ride.',
          si: 'ඉතින් ගමනේ කෙළවර දෙකේම තරමක් වියළි අවුරුද්දේ එකම කාලය පෙබරවාරියයි මාර්තුවයි.',
        },
        sources: ['ctt-ne', 'ctt-bad'],
      },
      {
        text: {
          en: 'On Horton Plains, near Pattipola, mist can hang about most of the day in the wet season; January to March is drier.',
          si: 'පට්ටිපොල ළඟ හෝර්ටන් තැන්නේ වැහි කාලයේ දවසේ වැඩි වෙලාවක් මීදුම තියෙන්න පුළුවන්. ජනවාරි සිට මාර්තු දක්වා වියළියි.',
        },
        sources: ['wp-hp'],
      },
    ],
  },
  {
    id: 'bridge',
    title: { en: 'Seeing the Nine Arch Bridge safely', si: 'ආරුක්කු නවයේ පාලම ආරක්ෂිතව බලන්න' },
    items: [
      {
        text: {
          en: 'The bridge is on the line between Ella and Demodara. It is a working railway bridge with one track, and trains still cross it.',
          si: 'පාලම තියෙන්නේ ඇල්ල සහ දෙමෝදර අතර පාරේ. මේක එක පීලි පාරක් තියෙන, තාමත් කෝච්චි යන පාලමක්.',
        },
        sources: ['wp-nine'],
      },
      {
        text: {
          en: 'Watch from the hillside and the paths around it, well back from the rails. Do not stand on the bridge for a photo.',
          si: 'පීලි වලින් හොඳටම ඈත් වෙලා, කන්දේ බෑවුමේ හරි වටේ තියෙන අඩිපාරවල හරි ඉඳන් බලන්න. ෆොටෝ එකක් ගන්න පාලම උඩ හිටගන්න එපා.',
        },
        sources: [],
      },
      {
        text: {
          en: 'It gets crowded: in August 2024 locals blamed heavy crowds on rising arrivals and school holidays. Early or quiet days are easier.',
          si: 'මෙතන සෙනඟ පිරෙනවා: 2024 අගෝස්තුවේ තදබදයට ගම්වාසීන් හේතු කිව්වේ සංචාරකයෝ වැඩි වීමයි පාසල් නිවාඩුවයි. උදේ පාන්දර හරි සෙනඟ අඩු දවසක හරි යන එක ලේසියි.',
        },
        sources: ['dm-nine-2024'],
      },
      {
        text: {
          en: 'If you would rather see it from the train, the Ella Odyssey makes a photo stop at the bridge.',
          si: 'කෝච්චියේ ඉඳන්ම බලන්න කැමති නම්, ඇල්ල ඔඩිසි කෝච්චිය ඡායාරූප ගන්න පාලමේ නවතිනවා.',
        },
        sources: ['resp'],
      },
    ],
  },
  {
    id: 'booking',
    title: { en: 'Booking', si: 'ටිකට් වෙන් කරගන්න' },
    items: [
      {
        text: {
          en: 'Book reserved seats on the official Sri Lanka Railways site. Bookings open 30 days ahead, you can book up to 5 seats at a time, and you need an NIC or passport number.',
          si: 'වෙන් කරපු ආසන ගන්න ශ්‍රී ලංකා දුම්රිය සේවයේ නිල වෙබ් අඩවිය පාවිච්චි කරන්න. දින 30කට කලින් වෙන් කරන්න පුළුවන්. එක වරකට ආසන 5ක් දක්වා. ජාතික හැඳුනුම්පත් අංකය හෝ ගමන් බලපත්‍ර අංකය ඕනේ.',
        },
        sources: ['slr-book', 'slr-faq'],
      },
      {
        text: {
          en: 'The railway has warned foreign visitors about unofficial booking websites. Use the official one.',
          si: 'නිල නොවන ටිකට් වෙබ් අඩවි ගැන දුම්රිය සේවය විදේශිකයින්ට අනතුරු අඟවලා තියෙනවා. නිල අඩවියම පාවිච්චි කරන්න.',
        },
        sources: ['ct-dec14'],
      },
      {
        text: {
          en: 'For times, fares and reservations, call the Sri Lanka Railways hotline on 1971. It answers in Sinhala, Tamil and English.',
          si: 'වෙලාවන්, ගාස්තු, ආසන වෙන් කිරීම් ගැන දැනගන්න ශ්‍රී ලංකා දුම්රිය සේවයේ 1971 ක්ෂණික ඇමතුම් අංකයට කතා කරන්න. සිංහල, දෙමළ, ඉංග්‍රීසි තුනෙන්ම උත්තර දෙනවා.',
        },
        sources: ['slr-faq', 'ad-1971'],
      },
    ],
    links: [
      {
        label: { en: 'Official seat booking (Sri Lanka Railways)', si: 'නිල ආසන වෙන් කිරීම (ශ්‍රී ලංකා දුම්රිය සේවය)' },
        url: 'https://seatreservation.railway.gov.lk',
      },
      { label: { en: 'Call 1971', si: '1971ට කතා කරන්න' }, url: 'tel:1971' },
    ],
  },
  {
    id: 'safety',
    title: { en: 'Staying safe, and being a good guest', si: 'ආරක්ෂිතව යන්න, හොඳ අමුත්තෙක් වෙන්න' },
    items: [
      {
        text: {
          en: "Don't hang out of the doors or ride on the footboard. The Railways Department says footboard riding is strictly prohibited and that it accepts no liability.",
          si: 'දොරෙන් එළියට එල්ලිලා යන්න එපා, පඩිපෙළේ යන්නත් එපා. පඩිපෙළේ යන එක තදින්ම තහනම් බවත්, ඒකට කිසිම වගකීමක් බාර ගන්නේ නැති බවත් දුම්රිය දෙපාර්තමේන්තුව කියනවා.',
        },
        sources: ['dm-footboard'],
      },
      {
        text: {
          en: 'Guides warn that rocks and trees stand close to the track, and a newspaper found no clear warning signs at dangerous spots, tunnels included. In February 2025 a visitor riding on the footboard between Badulla and Hali-Ela hit a rock and was killed.',
          si: 'පීලි පාරට ළඟින්ම ගල් සහ ගස් තියෙනවා කියලා මඟ පෙන්වන්නෝ අනතුරු අඟවනවා. උමං ඇතුළු අනතුරුදායක තැන්වල පැහැදිලි අනතුරු ඇඟවීමේ පුවරු නැහැ කියලා පත්තරයක් වාර්තා කළා. 2025 පෙබරවාරියේ බදුල්ල සහ හාලි-ඇල අතර පඩිපෙළේ එල්ලිලා ගිය සංචාරිකාවක් ගලක වැදිලා මැරුණා.',
        },
        sources: ['st-selfie', 'dm-death'],
      },
      {
        text: {
          en: "Don't walk along the track, and don't stand on a bridge for a photo. Trains are heavy and cannot stop quickly.",
          si: 'පීලි පාර දිගේ ඇවිදින්න එපා. ෆොටෝ එකක් ගන්න පාලමක් උඩ හිටගන්නත් එපා. කෝච්චි බරයි, ඉක්මනට නවත්තන්න බැහැ.',
        },
        sources: [],
      },
      {
        text: {
          en: "Stations and estates are people's homes and places of work. Keep to public paths and keep your voice down near houses.",
          si: 'දුම්රිය ස්ථානයි වතුයි කියන්නේ මිනිස්සු ජීවත් වෙන, වැඩ කරන තැන්. පොදු අඩිපාරවල්වලම යන්න, ගෙවල් ළඟ හෙමින් කතා කරන්න.',
        },
        sources: [],
      },
      {
        text: {
          en: 'Ask before you photograph anyone, including tea pluckers at work, and take no for an answer.',
          si: 'වැඩ කරන තේ දළු නෙළන අය ඇතුළුව, කාගේ හරි ෆොටෝ එකක් ගන්න කලින් අහන්න. බැහැ කිව්වොත් ඒක පිළිගන්න.',
        },
        sources: [],
      },
    ],
  },
]
