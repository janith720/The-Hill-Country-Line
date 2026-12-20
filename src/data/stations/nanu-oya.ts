// Sinhala needs a native reader's check.
import { stopFigures } from '../line'
import type { Station } from '../types'

export const nanuOya: Station = {
  slug: 'nanu-oya',
  name: { en: 'Nanu Oya', si: 'නානුඔය', ta: 'நானுஓயா' },
  ...stopFigures('nanu-oya'),
  tagline: {
    en: 'The stop for Nuwara Eliya, and where this ride begins.',
    si: 'නුවරඑළියට යන අය බහින තැන. මේ ගමන පටන් ගන්නෙත් මෙතනින්.',
  },
  story: [
    {
      en: "Nanu Oya is the station for Nuwara Eliya, the hill town a short ride up the road. It shares its name with a stream, the Nanu Oya, which rises on Pidurutalagala, the island's highest mountain. In 1873 it was dammed to make Lake Gregory.",
      si: 'නානුඔය කියන්නේ නුවරඑළියට යන අය බහින දුම්රිය ස්ථානය. නගරයට තියෙන්නේ පාරේ පොඩි දුරක් විතරයි. නානුඔය කියන දියපාරටත් තියෙන්නේ මේ නමමයි. ඒක පටන් ගන්නේ රටේ උසම කන්ද වන පිදුරුතලාගලෙන්. 1873 දී ඒ ඔය හරහා වේල්ලක් බැඳලා ග්‍රෙගරි වැව හැදුවා.',
    },
    {
      en: 'Trains first arrived on 20 May 1885, at the end of a section from Hatton, and they went no further until the line was carried on towards Bandarawela in the 1890s. From 1903 a narrow-gauge branch climbed from here to Nuwara Eliya and on to Ragala. It was closed after a decision in 1948, and its rails were taken up.',
      si: 'මෙතනට මුලින්ම කෝච්චියක් ආවේ 1885 මැයි 20 වෙනිදා, හැටන් ඉඳන් එන කොටසේ අන්තිම නැවතුම විදිහට. 1890 ගණන් වල පාර බණ්ඩාරවෙල දිහාවට දිගු කරනකල් කෝච්චි මෙතනින් එහාට ගියේ නැහැ. 1903 ඉඳන් පටු මාර්ගයක් මෙතන ඉඳන් නුවරඑළියටත්, එතනින් රාගලටත් නැග්ගා. 1948 ගත්ත තීරණයකින් පස්සේ ඒක වැහුවා, පීලිත් ගලවලා අයින් කළා.',
    },
    {
      en: "Look at the slopes as you leave. Nuwara Eliya is counted as the country's most important tea district: tea on the steeper slopes, and terraces of potatoes, carrots and leeks in between.",
      si: 'පිටත් වෙද්දී බෑවුම් දිහා බලන්න. නුවරඑළිය සලකන්නේ රටේ වැදගත්ම තේ දිස්ත්‍රික්කය හැටියට. වැඩිපුර බෑවුම් තැන්වල තේ, ඒ අතරේ අර්තාපල්, කැරට්, ලීක්ස් වවන පඩිපෙළ කොටු.',
    },
    {
      en: 'After Cyclone Ditwah, Nanu Oya was the end of the line once more. A washout near Perakumpura cut the line to Badulla for seven months, until 20 June 2026.',
      si: 'දිට්වා සුළි කුණාටුවෙන් පස්සේ නානුඔය ආයෙත් පාරේ කෙළවර වුණා. පැරකුම්පුර ළඟ පාර සේදිලා ගිය නිසා බදුල්ලට යන මාර්ගය මාස හතක් කැපිලා තිබුණා, 2026 ජූනි 20 වෙනකල්.',
    },
  ],
  surprise: {
    text: {
      en: 'For seven months after Cyclone Ditwah, no train left Nanu Oya for Badulla. Just down the line, near Perakumpura, a landslide had washed away about 120 feet of track.',
      si: 'දිට්වා සුළි කුණාටුවෙන් පස්සේ මාස හතක්ම නානුඔයෙන් බදුල්ලට එක කෝච්චියක්වත් ගියේ නැහැ. ටිකක් එහායින්, පැරකුම්පුර ළඟ, නායයෑමකින් අඩි 120ක් විතර පීලි පාර සම්පූර්ණයෙන්ම සේදිලා ගිහින් තිබුණා.',
    },
    kind: 'fact',
    sources: ['nf-jun18', 'hiru-jun20'],
  },
  windowView: [
    {
      text: {
        en: 'Tea on the steeper slopes around Nuwara Eliya, with terraced vegetable plots in between.',
        si: 'නුවරඑළිය අවට වැඩිපුර බෑවුම් තැන්වල තේ, ඒ අතරේ පඩිපෙළට හදපු එළවළු කොටු.',
      },
      sources: ['wp-ne'],
    },
    {
      text: {
        en: 'The rebuilt stretch at Perakumpura, between Nanu Oya and Ambewela, where the cyclone washed the track away.',
        si: 'නානුඔය සහ අඹේවෙල අතර, පැරකුම්පුරේ අලුතෙන් හදපු කොටස. කුණාටුවෙන් පීලි පාර සේදිලා ගියේ මෙතන.',
      },
      sources: ['hiru-jun20', 'nf-jun18'],
    },
    {
      text: {
        en: "The hills above Nuwara Eliya, among them Pidurutalagala, the island's highest mountain.",
        si: 'නුවරඑළියට උඩින් තියෙන කඳු. රටේ උසම කන්ද වන පිදුරුතලාගලත් ඒ අතර.',
      },
      sources: ['wp-ne', 'wp-nanuoya'],
    },
  ],
  // No local food for Nanu Oya was found in a good source (research.md §5), so `food` is left out.
  nearby: [
    {
      name: { en: 'Lake Gregory', si: 'ග්‍රෙගරි වැව' },
      text: {
        en: 'Made in 1873 by damming the Nanu Oya stream. People go boating on it.',
        si: '1873 දී නානුඔය හරහා වේල්ලක් බැඳලා හදපු වැව. බෝට්ටු පදින්න පුළුවන්.',
      },
      sources: ['wp-ne', 'wp-nanuoya'],
    },
    {
      name: { en: 'Victoria Park', si: 'වික්ටෝරියා උද්‍යානය' },
      text: {
        en: 'A park in Nuwara Eliya known to birdwatchers; the Indian blue robin is one of the birds seen there.',
        si: 'කුරුල්ලන් බලන අය අතර ප්‍රසිද්ධ නුවරඑළියේ උද්‍යානයක්. ඉන්දියානු නිල් රොබින් (Indian blue robin) වගේ කුරුල්ලෝ මෙහෙදී දකින්න පුළුවන්.',
      },
      sources: ['wp-ne'],
    },
    {
      name: { en: 'Hakgala Botanical Garden', si: 'හක්ගල උද්භිද උද්‍යානය' },
      text: {
        en: 'A botanical garden on the road from Nuwara Eliya towards Badulla.',
        si: 'නුවරඑළියේ ඉඳන් බදුල්ල පැත්තට යන පාරේ තියෙන උද්භිද උද්‍යානයක්.',
      },
      sources: ['wp-ne'],
    },
  ],
  themeId: 'mist',
  photos: [],
  sources: ['wp-list', 'wp-noa', 'so-2009', 'wp-main', 'fibis', 'wp-ne', 'wp-nanuoya', 'nf-jun18', 'hiru-jun20', 'si-list', 'ta-noa', 'tamilmirror-2024'],
  claims: [
    {
      text: {
        en: 'Trains first reached Nanu Oya on 20 May 1885, at the end of a section from Hatton. It stayed the end of the line until the extension towards Bandarawela (1893 or 1894, sources differ).',
        si: 'නානුඔයට මුලින්ම කෝච්චි ආවේ 1885 මැයි 20 වෙනිදා, හැටන් ඉඳන් එන කොටසේ අන්තිම නැවතුම විදිහට. බණ්ඩාරවෙල දිහාවට පාර දිගු කරනකල් (1893 හෝ 1894, මූලාශ්‍ර එකඟ නැහැ) පාරේ කෙළවර ඒක.',
      },
      kind: 'fact',
      sources: ['wp-noa', 'so-2009', 'wp-main', 'fibis'],
    },
    {
      text: {
        en: 'From 1903 Nanu Oya was the junction for a narrow-gauge branch to Nuwara Eliya and Ragala, closed after a 1948 decision.',
        si: '1903 ඉඳන් නුවරඑළියටයි රාගලටයි ගිය පටු මාර්ගය පටන් ගත්තේ නානුඔයෙන්. 1948 ගත්ත තීරණයකින් පස්සේ ඒක වැහුවා.',
      },
      kind: 'fact',
      sources: ['wp-noa', 'fibis'],
    },
    {
      text: {
        en: 'The Nanu Oya stream rises on Pidurutalagala and was dammed in 1873 to make Lake Gregory.',
        si: 'නානුඔය පටන් ගන්නේ පිදුරුතලාගලෙන්. 1873 දී ඒක හරහා වේල්ලක් බැඳලා ග්‍රෙගරි වැව හැදුවා.',
      },
      kind: 'fact',
      sources: ['wp-nanuoya'],
    },
    {
      text: {
        en: "Nuwara Eliya is described as the country's most important tea district.",
        si: 'නුවරඑළිය රටේ වැදගත්ම තේ දිස්ත්‍රික්කය හැටියට හඳුන්වනවා.',
      },
      kind: 'fact',
      sources: ['wp-ne'],
    },
    {
      text: {
        en: 'A washout near Perakumpura cut Nanu Oya off from Badulla until 20 June 2026.',
        si: 'පැරකුම්පුර ළඟ පාර සේදිලා ගිය නිසා 2026 ජූනි 20 වෙනකල් නානුඔයෙන් බදුල්ලට මාර්ගය කැපිලා තිබුණා.',
      },
      kind: 'fact',
      sources: ['nf-jun18', 'hiru-jun20'],
    },
  ],
}
