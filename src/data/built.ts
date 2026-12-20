// Sinhala needs a native reader's check.
import type { BuiltChapter, TimelineItem } from './types'

/** The four chapters of /how-it-was-built (PROMPT.md §9). Every paragraph is a claim with a kind and sources. */
export const builtChapters: readonly BuiltChapter[] = [
  {
    id: 'loop',
    title: { en: 'The loop that passes under itself', si: 'තමන්ටම යටින් යන වටය' },
    lede: {
      en: 'How do you take a train down a hillside that is too steep for it? At Demodara, the answer was to tie the line in a knot.',
      si: 'කෝච්චියකට බහින්න බැරි තරම් බෑවුම් කන්දකින් ඒක පහළට ගන්නේ කොහොමද? දෙමෝදරදී උත්තරය වුණේ පාරේ ගැටයක් ගහන එක.',
    },
    steps: [
      {
        label: { en: 'The problem', si: 'ප්‍රශ්නය' },
        claim: {
          text: {
            en: 'Below Ella the line has to lose a lot of height, but the railway allowed no gradient steeper than 1 in 44: one foot of rise in every 44 feet. Going straight down was not possible.',
            si: 'ඇල්ලෙන් පහළට පාරට ගොඩක් උස අඩු කරගන්න වෙනවා. ඒත් දුම්රිය සේවය 44න් 1කට වඩා බෑවුම් වැඩි පාරවල් හදන්න ඉඩ දුන්නේ නැහැ, ඒ කියන්නේ අඩි 44කට අඩියක් විතරයි. කෙළින්ම පහළට බහින එක කරන්න බැරි වුණා.',
          },
          kind: 'fact',
          sources: ['wp-demo', 'st-1999', 'lankapradeepa'],
        },
      },
      {
        label: { en: 'The idea', si: 'අදහස' },
        claim: {
          text: {
            en: 'Instead, the line circles a hill and loses height as it goes. A newspaper report from 1892 already described a planned "Demodera Loop" on the extension towards Bandarawela.',
            si: 'ඒ වෙනුවට පාර කන්දක් වටේ කැරකිලා, යන ගමන් උස අඩු කරගන්නවා. 1892 පත්තර වාර්තාවක, බණ්ඩාරවෙල දිහාවට දිගු කරන පාරේ සැලසුම් කරපු "Demodera Loop" එක ගැන ඒ වෙද්දීත් විස්තර කරලා තිබුණා.',
          },
          kind: 'fact',
          sources: ['st-1999'],
        },
      },
      {
        label: { en: 'The result', si: 'ප්‍රතිඵලය' },
        claim: {
          text: {
            en: 'Trains call at Demodara, run around the hill on about 900 m of track, then pass through a tunnel directly beneath the station. The station opened on 21 March 1921.',
            si: 'කෝච්චි දෙමෝදර ස්ථානයට ඇවිත්, මීටර් 900ක් විතර පාරකින් කන්ද වටේ ගිහින්, ඊට පස්සේ ස්ථානයට කෙළින්ම යටින් තියෙන උමඟකින් යනවා. ස්ථානය විවෘත වුණේ 1921 මාර්තු 21 වෙනිදා.',
          },
          kind: 'fact',
          sources: ['wp-demo', 'so-2009', 'lankapradeepa'],
        },
      },
    ],
    body: [
      {
        text: {
          en: 'Sources differ on the length of the tunnel: 320 m in Wikipedia and eLanka, 126.79 m (416 ft) in Lankapradeepa. We give both.',
          si: 'උමඟේ දිග ගැන මූලාශ්‍ර එකඟ නැහැ: විකිපීඩියාවේ සහ eLanka වල මීටර් 320යි, ලංකාප්‍රදීප වල මීටර් 126.79යි (අඩි 416). අපි දෙකම දෙනවා.',
        },
        kind: 'disputed',
        sources: ['wp-demo', 'elanka-demo', 'lankapradeepa'],
      },
      {
        text: {
          en: 'It is often called the only loop of its kind in the world. That is a claim to weigh, not a finding: Wikipedia says only that it is "considered" the only spiral loop with a station exactly over its tunnel.',
          si: 'ලෝකයේ මේ වගේ එකම වටය මේක කියලා නිතර කියනවා. ඒක සොයාගැනීමක් නෙවෙයි, කියමනක්: විකිපීඩියාව කියන්නේ උමඟකට හරියටම උඩින් ස්ථානයක් තියෙන එකම සර්පිලාකාර වටය මේක කියලා "සලකනවා" කියලා විතරයි.',
        },
        // Attributed, not disputed: the attribution names who says it (stage 9 fact check).
        kind: 'fact',
        sources: ['wp-demo', 'elanka-demo'],
        attribution: {
          en: 'Wikipedia ("considered"); eLanka credits the "only one" line to tourists.',
          si: 'විකිපීඩියාව ("සලකනවා"); "එකම" කියන කතාව සංචාරකයින්ගේ කියලා eLanka කියනවා.',
        },
      },
    ],
    legend: {
      text: {
        en: 'The story goes that the engineer D. J. Wimalasurendra got the idea from watching an estate supervisor, a kangany, unwind and re-tie his turban. We could not find a written record behind the story.',
        si: 'කතාව හැටියට ඉංජිනේරු ඩී. ජේ. විමලසුරේන්ද්‍රට මේ අදහස ආවේ වතු කංකානම් කෙනෙක් තලප්පාව ලිහලා ආයෙත් ඔතනවා බලාගෙන ඉද්දී. මේ කතාවට පදනම් වෙන ලිඛිත වාර්තාවක් අපිට හොයාගන්න බැරි වුණා.',
      },
      kind: 'legend',
      sources: ['wp-demo', 'elanka-demo'],
    },
    sources: ['wp-demo', 'so-2009', 'st-1999', 'lankapradeepa', 'elanka-demo'],
  },
  {
    id: 'nine-arches',
    title: { en: 'Nine arches', si: 'ආරුක්කු නවය' },
    lede: {
      en: 'The best-known bridge in the country stands at Demodara, on the stretch from Ella. Some of what is said about it is on record, and some is not.',
      si: 'රටේ වැඩියෙන්ම ප්‍රසිද්ධ පාලම තියෙන්නේ දෙමෝදර, ඇල්ලේ ඉඳන් එන කොටසේ. ඒ ගැන කියන දේවල් සමහරක් ලේඛන වල තියෙනවා, සමහරක් නැහැ.',
    },
    records: [
      {
        text: {
          en: '91 m (300 ft) long, 24 m (80 ft) high and 7.6 m (25 ft) wide, with nine spans and one track, built of stone, brick and cement for a nine-degree curve on a steep gradient.',
          si: 'මීටර් 91ක් (අඩි 300) දිගයි, මීටර් 24ක් (අඩි 80) උසයි, මීටර් 7.6ක් (අඩි 25) පළලයි. ආරුක්කු නවයයි, පීලි පාර එකයි. අංශක නවයක වංගුවකට, බෑවුම් පාරකට ගල්, ගඩොල්, සිමෙන්ති වලින් හැදුවා.',
        },
        kind: 'fact',
        sources: ['wp-nine', 'dm-nine-2024'],
      },
      {
        text: {
          en: 'Design is credited to Harold Cuthbert Marwood, the engineer in charge of that section for the Ceylon Government Railway, with the work approved by M. Cole Bowen, Chief Construction Engineer.',
          si: 'නිර්මාණය කළේ ලංකා රජයේ දුම්රිය සේවයේ ඒ කොටස භාරව හිටපු ඉංජිනේරු හැරල්ඩ් කත්බට් මාවුඩ් කියලා සලකනවා. වැඩේට අනුමැතිය දුන්නේ ප්‍රධාන ඉදිකිරීම් ඉංජිනේරු එම්. කෝල් බෝවන්.',
        },
        kind: 'fact',
        sources: ['wp-nine'],
      },
      {
        text: {
          en: 'Marwood wrote a report, "Construction of a Concrete Railway Viaduct in Ceylon". References date it 1922 or 1923, and we could not open the original.',
          si: 'මාවුඩ් "Construction of a Concrete Railway Viaduct in Ceylon" කියලා වාර්තාවක් ලිව්වා. මූලාශ්‍ර වල ඒකේ දිනය 1922 හෝ 1923 විදිහට තියෙනවා. මුල් පිටපත අපිට විවෘත කරගන්න බැරි වුණා.',
        },
        kind: 'disputed',
        sources: ['wp-nine'],
      },
      {
        text: {
          en: 'It has been a protected archaeological monument since a gazette notice of 1 February 2023.',
          si: '2023 පෙබරවාරි 1 ගැසට් නිවේදනයකින් පස්සේ මේක ආරක්ෂිත පුරාවිද්‍යා ස්මාරකයක්.',
        },
        kind: 'fact',
        sources: ['wp-nine'],
      },
    ],
    told: [
      {
        text: {
          en: 'Folklore credits a local builder, P. K. Appuhami, with advising the British engineers. There is no documented evidence for it.',
          si: 'ජනප්‍රවාද වල කියන්නේ පී. කේ. අප්පුහාමි කියන දේශීය ඉදිකිරීම් කරුවෙක් ඉංග්‍රීසි ඉංජිනේරුවන්ට උපදෙස් දුන්නා කියලා. ඒකට ලේඛනගත සාක්ෂියක් නැහැ.',
        },
        kind: 'legend',
        sources: ['wp-nine'],
      },
      {
        text: {
          en: 'Popular accounts say the steel meant for the bridge went to the First World War, so it was built of stone, brick and cement with no steel except the rails and their fastenings.',
          si: 'පාලමට ගෙන්නපු වානේ පළමු ලෝක යුද්ධයට ගියා, ඒ නිසා පීලි සහ ඒවායේ සවිකිරීම් හැර කිසිම වානේ නැතුව ගල්, ගඩොල්, සිමෙන්ති වලින් හැදුවා කියලා ජනප්‍රිය කතාවල කියනවා.',
        },
        kind: 'disputed',
        sources: ['wp-nine'],
        attribution: {
          en: 'Popular accounts; Wikipedia reports it as a rumour.',
          si: 'ජනප්‍රිය කතා; විකිපීඩියාව මේක කටකතාවක් විදිහට වාර්තා කරනවා.',
        },
      },
      {
        text: {
          en: 'People call it "the Bridge in the Sky".',
          si: 'මිනිස්සු මේකට "අහසේ පාලම" කියලත් කියනවා.',
        },
        kind: 'fact',
        sources: ['wp-nine', 'ad-leak'],
      },
    ],
    body: [
      {
        text: {
          en: 'When was it finished? Wikipedia gives 1919; the Daily Mirror (2024) and Ada Derana (2025) give 1921. Sources disagree, so we show both.',
          si: 'ඉවර කළේ කවදාද? විකිපීඩියාව 1919 කියනවා. ඩේලි මිරර් (2024) සහ අද දෙරණ (2025) 1921 කියනවා. මූලාශ්‍ර එකඟ නැති නිසා අපි දෙකම පෙන්නනවා.',
        },
        kind: 'disputed',
        sources: ['wp-nine', 'dm-nine-2024', 'ad-leak'],
      },
      {
        text: {
          en: 'In May 2025 a water leak was reported on the bridge during heavy rain, and the railway said nearby unauthorised building would be looked into.',
          si: '2025 මැයි මාසයේ තද වැස්සකදී පාලමේ වතුර කාන්දුවක් වාර්තා වුණා. ළඟ තියෙන අනවසර ඉදිකිරීම් ගැන සොයා බලනවා කියලා දුම්රිය සේවය කිව්වා.',
        },
        kind: 'fact',
        sources: ['ad-leak'],
      },
    ],
    sources: ['wp-nine', 'dm-nine-2024', 'ad-leak'],
  },
  {
    id: 'people',
    title: {
      en: 'The people who built it and the people it carried',
      si: 'මේක හදපු මිනිස්සු, මේකෙන් ගෙනිච්ච මිනිස්සු',
    },
    lede: {
      en: 'The railway was built to carry coffee, and then tea, from the hills to Colombo. This is what the sources tell us about the people behind that work, and what they leave out.',
      si: 'මේ දුම්රිය හැදුවේ කඳුකරයේ ඉඳන් කොළඹට කෝපි, පස්සේ තේ, ගෙනියන්න. ඒ වැඩේ පිටිපස්සේ හිටපු මිනිස්සු ගැන මූලාශ්‍ර කියන දේත්, නොකියන දේත් මේ.',
    },
    body: [
      {
        text: {
          en: 'Planters asked for the line, and it was built mainly to carry estate produce to Colombo: coffee first, then tea.',
          si: 'මේ පාර ඉල්ලුවේ වතු හිමියෝ. ඒක හැදුවේ ප්‍රධාන වශයෙන් වතු නිෂ්පාදන කොළඹට ගෙනියන්න: මුලින් කෝපි, පස්සේ තේ.',
        },
        kind: 'fact',
        sources: ['wp-main', 'st-1999'],
      },
      {
        text: {
          en: 'The Colombo to Kandy section was cut by about 3,000 men. Local labour was scarce, so many workers were brought from south India. Malaria and cholera killed many of them; one history says malaria was so bad along the route that many lives were lost. We found no count.',
          si: 'කොළඹ සිට මහනුවර දක්වා කොටස කැපුවේ මිනිස්සු 3,000ක් විතර. දේශීය කම්කරුවෝ හිඟ නිසා ගොඩක් දෙනෙක්ව දකුණු ඉන්දියාවෙන් ගෙනාවා. මැලේරියාවෙනුයි කොලරාවෙනුයි ඔවුන්ගෙන් ගොඩක් දෙනෙක් මැරුණා. මැලේරියාව නිසා මාර්ගය දිගේ ගොඩක් ජීවිත නැති වුණා කියලා එක ඉතිහාසයක තියෙනවා. ගණනක් අපිට හම්බ වුණේ නැහැ.',
        },
        kind: 'fact',
        sources: ['newsin', 'fibis'],
      },
      {
        text: {
          en: 'The Nanu Oya to Badulla section, the part this site follows, was built by the Ceylon Government Railway with its own workforce and took about 40 years. We could not find a reliable record of who those workers were or how many died, so we do not guess.',
          si: 'මේ වෙබ් අඩවිය යන නානුඔය සිට බදුල්ල දක්වා කොටස හැදුවේ ලංකා රජයේ දුම්රිය සේවයේම සේවකයෝ. ඒකට අවුරුදු 40ක් විතර ගියා. ඒ කම්කරුවෝ කවුද, කී දෙනෙක් මැරුණද කියලා විශ්වාස කරන්න පුළුවන් වාර්තාවක් අපිට හොයාගන්න බැරි වුණා. ඒ නිසා අපි අනුමාන කරන්නේ නැහැ.',
        },
        kind: 'fact',
        sources: ['so-2009'],
      },
      {
        text: {
          en: 'The tea was picked by Malaiyaha (Up-Country) Tamils, descendants of south Indian workers whom the British brought over from the early 19th century. Recruitment from Tirunelveli, Tiruchi, Madurai and Tanjore is recorded from 1827, and one history places indentured migration between the 1830s and the 1930s.',
          si: 'තේ කැඩුවේ මලයහ (උඩරට) දෙමළ ජනතාව. ඔවුන් 19වෙනි සියවසේ මුල ඉඳන් ඉංග්‍රීසීන් දකුණු ඉන්දියාවෙන් ගෙනාපු කම්කරුවන්ගේ පරම්පරාව. තිරුනෙල්වේලි, තිරුච්චි, මදුරෛ, තංජාවූර් වලින් කම්කරුවන් බඳවා ගත්ත බව 1827 ඉඳන් වාර්තා වෙනවා. එක ඉතිහාසයක හැටියට ගිවිසුම් කම්කරු සංක්‍රමණය සිද්ධ වුණේ 1830 ගණන් වල ඉඳන් 1930 ගණන් වෙනකල්.',
        },
        kind: 'fact',
        sources: ['amnesty', 'exeter', 'wp-itamil'],
      },
      {
        text: {
          en: 'Recruits landed at Mannar and walked inland, about 238 km by one account, through camps at Kurunegala and Matale. Many died on the way or in their first months. Historians at Exeter estimate that 20 to 40 per cent died on the walk; an advocacy account puts deaths on the journeys between 1823 and 1849 at 160,000. These are estimates, not counts.',
          si: 'බඳවා ගත්ත අය මන්නාරමට ගොඩ බැහැලා, කුරුණෑගල සහ මාතලේ කඳවුරු හරහා රට ඇතුළට ඇවිද්දා. එක වාර්තාවක හැටියට ඒ කිලෝමීටර් 238ක් විතර. ගොඩක් දෙනෙක් අතරමගදී, නැත්නම් මුල් මාස කීපයේදී මැරුණා. පාගමනේදී 20%ත් 40%ත් අතර ප්‍රමාණයක් මැරුණා කියලා එක්සිටර් විශ්වවිද්‍යාලයේ ඉතිහාසඥයෝ ඇස්තමේන්තු කරනවා. 1823ත් 1849ත් අතර ගමන් වලදී 160,000ක් මැරුණා කියලා අයිතිවාසිකම් වෙනුවෙන් ලියන වාර්තාවක් කියනවා. මේවා ඇස්තමේන්තු, ගණන් කිරීම් නෙවෙයි.',
        },
        kind: 'fact',
        sources: ['exeter', 'caravan', 'wp-itamil', 'jamhoor'],
        attribution: {
          en: 'Estimates: University of Exeter (20-40%); Jamhoor, an advocacy publication (160,000).',
          si: 'ඇස්තමේන්තු: එක්සිටර් විශ්වවිද්‍යාලය (20-40%); අයිතිවාසිකම් වෙනුවෙන් ලියන Jamhoor (160,000).',
        },
      },
      {
        text: {
          en: 'Workers were recruited and managed by a kangany, a foreman who also handled their debts. Many arrived already owing money, and the system worked as debt bondage.',
          si: 'කම්කරුවන්ව බඳවා ගත්තෙත්, පාලනය කළෙත් කංකානම්. ඔහු ඔවුන්ගේ ණය ගනුදෙනුත් බැලුවා. ගොඩක් දෙනෙක් ලංකාවට එද්දීම ණයකාරයෝ. ඒ ක්‍රමය ණය වහල්භාවයක් විදිහට ක්‍රියාත්මක වුණා.',
        },
        kind: 'fact',
        sources: ['exeter', 'jamhoor'],
      },
      {
        text: {
          en: 'Coffee rust, first identified in 1869, halved coffee output by the 1880s. Tea, which James Taylor began growing at Loolecondera in 1867, took its place. Tea needs work all year round, so the workforce became permanent.',
          si: '1869 දී මුලින්ම හඳුනාගත්ත කෝපි කොළ මලකඩ රෝගය නිසා 1880 ගණන් වෙද්දී කෝපි අස්වැන්න භාගයකින් අඩු වුණා. 1867 දී ජේම්ස් ටේලර් ලූල්කඳුරේ වවන්න පටන් ගත්ත තේ ඒ තැන ගත්තා. තේ වලට අවුරුද්ද පුරාම වැඩ ඕනේ. ඒ නිසා කම්කරුවෝ ස්ථිරව නතර වුණා.',
        },
        kind: 'fact',
        sources: ['exeter', 'jamhoor'],
      },
      {
        text: {
          en: 'Families lived in line rooms. The Tea Plantation Workers\' Museum in Gampola, founded in 2007, is housed in five line rooms about a hundred years old. Each is windowless, about 10 by 12 feet, and was once home to a whole family.',
          si: 'පවුල් ජීවත් වුණේ ලයින් කාමර වල. 2007 දී ගම්පොළ පිහිටුවපු තේ වතු කම්කරු කෞතුකාගාරය තියෙන්නේ අවුරුදු සීයක් විතර පරණ ලයින් කාමර පහක. එක කාමරයක ජනේලයක් නැහැ, අඩි 10ට 12ක් විතර. එක කාලයක එක කාමරයක මුළු පවුලක්ම හිටියා.',
        },
        kind: 'fact',
        sources: ['caravan'],
      },
      {
        text: {
          en: 'After independence, the Ceylon Citizenship Act of 1948 and two laws passed in 1949 left more than 700,000 people stateless and took away their vote; other sources give different totals. In the 1952 election, no one from the community was elected.',
          si: 'නිදහසින් පස්සේ, 1948 ලංකා පුරවැසිභාවය පනතයි 1949 සම්මත කරපු නීති දෙකයි නිසා 700,000කට වඩා මිනිස්සු රටක් නැති අය වුණා, ඡන්දයත් අහිමි වුණා. වෙනත් මූලාශ්‍ර වෙනත් ගණන් දෙනවා. 1952 මැතිවරණයේදී ඒ ප්‍රජාවෙන් කවුරුවත් තේරී පත් වුණේ නැහැ.',
        },
        kind: 'fact',
        sources: ['wp-cit'],
      },
      {
        text: {
          en: 'Under the 1964 Sirima-Shastri pact and a 1974 follow-up, several hundred thousand people were sent to India. Citizenship for those who stayed came in stages, finally through a 2003 law. Figures differ from source to source.',
          si: '1964 සිරිමා-ශාස්ත්‍රී ගිවිසුමෙනුයි 1974 ඊළඟ ගිවිසුමෙනුයි ලක්ෂ ගණනක් මිනිස්සු ඉන්දියාවට යැව්වා. නතර වුණ අයට පුරවැසිභාවය ලැබුණේ අදියර වශයෙන්, අන්තිමට 2003 නීතියකින්. ගණන් මූලාශ්‍රයෙන් මූලාශ්‍රයට වෙනස්.',
        },
        kind: 'fact',
        sources: ['wp-cit', 'wp-itamil', 'caravan', 'exeter'],
      },
      {
        text: {
          en: 'This is not only history. In May 2026 Amnesty International reported abuses matching forced-labour indicators on 45 private tea estates. That report covers Galle and Matara in the south, not the hills this line runs through.',
          si: 'මේක ඉතිහාසය විතරක් නෙවෙයි. 2026 මැයි මාසයේ ඇම්නෙස්ටි ඉන්ටර්නැෂනල් පෞද්ගලික තේ වතු 45ක බලහත්කාර ශ්‍රමයේ ලක්ෂණ වලට ගැළපෙන අපයෝජන වාර්තා කළා. ඒ වාර්තාව ගාල්ල, මාතර කියන දකුණේ ප්‍රදේශ ගැන. මේ දුම්රිය යන කඳුකරය ගැන නෙවෙයි.',
        },
        kind: 'fact',
        sources: ['amnesty'],
      },
      {
        text: {
          en: 'The tea this railway carried down to Colombo was picked by these workers and their families.',
          si: 'මේ දුම්රියෙන් කොළඹට ගෙනිච්ච තේ කැඩුවේ මේ කම්කරුවෝයි ඔවුන්ගේ පවුල් වලුයි.',
        },
        kind: 'fact',
        sources: ['wp-main', 'st-1999', 'exeter'],
      },
    ],
    sources: [
      'wp-main',
      'st-1999',
      'newsin',
      'fibis',
      'so-2009',
      'amnesty',
      'exeter',
      'wp-itamil',
      'caravan',
      'jamhoor',
      'wp-cit',
    ],
  },
  {
    id: 'repair',
    title: { en: 'Cut and repaired', si: 'කැඩුණා, ආයෙත් හැදුවා' },
    lede: {
      en: 'In late November 2025 Cyclone Ditwah tore through the hill country line. This is how it was cut, and how it was put back together.',
      si: '2025 නොවැම්බර් අග දිට්වා සුළි කුණාටුව කඳුකර දුම්රිය මාර්ගය කඩාගෙන ගියා. ඒක කැඩුණ හැටියි, ආයෙත් හැදුව හැටියි මේ.',
    },
    body: [
      {
        text: {
          en: 'On 28 November 2025, as the cyclone hit, the railway first said upcountry trains would run only as far as Rambukkana. The same day it suspended almost every service on the island.',
          si: '2025 නොවැම්බර් 28 කුණාටුව එද්දී, උඩරට කෝච්චි රඹුක්කන දක්වා විතරක් යනවා කියලා දුම්රිය සේවය මුලින් කිව්වා. ඒ දවසේම දිවයින පුරාම වගේ සේවා නතර කළා.',
        },
        kind: 'fact',
        sources: ['nf-ditwah', 'nf-allstop'],
      },
      {
        text: {
          en: 'Tunnels were damaged and 39 trains were stranded on the upcountry line. The Black Bridge over the Mahaweli at Peradeniya was wrecked, and an official said about 70 per cent of the network\'s length was affected.',
          si: 'උමං වලට හානි වුණා, උඩරට මාර්ගයේ කෝච්චි 39ක් හිරවුණා. පේරාදෙණියේ මහවැලි ගඟ හරහා තිබුණ කළු පාලම විනාශ වුණා. ජාලයේ දිගෙන් 70%ක් විතර බලපෑමට ලක් වුණා කියලා නිලධාරියෙක් කිව්වා.',
        },
        kind: 'fact',
        sources: ['st-ruins', 'dm-ditwah'],
      },
      {
        text: {
          en: 'Counts of the damage vary: officials spoke of 32 locations on the Upcountry and Matale lines, while a railway engineer counted 198. The cost was put at possibly more than US$300 million.',
          si: 'හානි වුණ තැන් ගණන ගැන එකඟතාවයක් නැහැ: උඩරට සහ මාතලේ මාර්ග වල තැන් 32ක් කියලා නිලධාරීන් කිව්වා, දුම්රිය ඉංජිනේරුවෙක් තැන් 198ක් ගණන් කළා. වියදම ඇමරිකානු ඩොලර් මිලියන 300 ඉක්මවන්න පුළුවන් කියලා කිව්වා.',
        },
        kind: 'disputed',
        sources: ['st-may10', 'st-aug'],
      },
      {
        text: {
          en: 'Badulla to Ambewela reopened on 20 December 2025, after 23 days. Between Ambewela and Nanu Oya, a landslide at Perakumpura had washed away about 120 feet of track near the 134th mile post.',
          si: 'බදුල්ල සිට අඹේවෙල දක්වා කොටස දින 23කට පස්සේ 2025 දෙසැම්බර් 20 ආයෙත් විවෘත කළා. අඹේවෙල සහ නානුඔය අතර, 134 වෙනි සැතපුම් කණුව ළඟ පැරකුම්පුරේ නායයෑමකින් අඩි 120ක් විතර පීලි පාර සේදිලා ගිහින් තිබුණා.',
        },
        kind: 'fact',
        sources: ['nf-amb', 'nf-jun18', 'hiru-jun20'],
      },
      {
        text: {
          en: 'The National Building Research Institute and a private firm rebuilt the site under railway engineers. Nanu Oya to Badulla reopened on Saturday 20 June 2026, after about seven months.',
          si: 'දුම්රිය ඉංජිනේරුවන්ගේ අධීක්ෂණය යටතේ ජාතික ගොඩනැගිලි පර්යේෂණ ආයතනයයි පෞද්ගලික සමාගමකුයි ඒ තැන ආයෙත් හැදුවා. මාස හතකට විතර පස්සේ, 2026 ජූනි 20 සෙනසුරාදා නානුඔය සිට බදුල්ල දක්වා කොටස ආයෙත් විවෘත කළා.',
        },
        kind: 'fact',
        sources: ['nf-jun18', 'nf-jun20', 'hiru-jun20'],
      },
      {
        text: {
          en: 'Below Nanu Oya the work goes on. Colombo to Peradeniya and Gampola reopened on 2 October 2026, but Rambukkana to Peradeniya and Gampola was suspended again on 25 October after a landslide near Kadigamuwa became active.',
          si: 'නානුඔයෙන් පහළ වැඩ තාම ඉවර නැහැ. කොළඹ සිට පේරාදෙණිය සහ ගම්පොළ දක්වා 2026 ඔක්තෝබර් 2 ආයෙත් විවෘත කළා. ඒත් කඩිගමුව ළඟ නායයෑමක් ආයෙත් සක්‍රීය වුණ නිසා ඔක්තෝබර් 25 රඹුක්කන සිට පේරාදෙණිය සහ ගම්පොළ දක්වා සේවා ආයෙත් නතර කළා.',
        },
        kind: 'fact',
        sources: ['nw-sep28', 'ad-oct2', 'nw-oct25'],
      },
      {
        text: {
          en: 'On the afternoon of 8 December 2026, heavy rain brought earth down onto the track between Nanu Oya and Ambewela, near the cyclone landslide. The Udarata Menike was held for about two hours while Nanu Oya maintenance staff cleared it, and services were back to normal by the next day.',
          si: '2026 දෙසැම්බර් 8 හවස, තද වැස්ස නිසා නානුඔය සහ අඹේවෙල අතර, කුණාටුවේ නායයෑම් තැනට ළඟ, පීලි පාරට පස් කඩාගෙන වැටුණා. නානුඔය නඩත්තු සේවකයෝ ඒක අයින් කරනකල් උඩරට මැණිකේ පැය දෙකක් විතර නතර කරලා තිබ්බා. ඊළඟ දවස වෙද්දී සේවා සාමාන්‍ය තත්ත්වයට ආවා.',
        },
        kind: 'fact',
        sources: ['ad-dec8', 'ad-dec9', 'morning-dec9'],
      },
    ],
    link: { href: '/plan#status', label: { en: 'Is the train running now?', si: 'දැන් කෝච්චි යනවද?' } },
    sources: [
      'nf-ditwah',
      'nf-allstop',
      'st-ruins',
      'dm-ditwah',
      'st-may10',
      'st-aug',
      'nf-amb',
      'nf-jun18',
      'nf-jun20',
      'hiru-jun20',
      'nw-sep28',
      'ad-oct2',
      'nw-oct25',
      'ad-dec8',
      'ad-dec9',
      'morning-dec9',
    ],
  },
]

/** The history timeline (PROMPT.md §9). Nawalapitiya and Bandarawela are disputed. */
export const timeline: readonly TimelineItem[] = [
  {
    year: 1864,
    text: {
      en: 'The first train runs on 27 December, from Colombo to Ambepussa.',
      si: 'දෙසැම්බර් 27 වෙනිදා කොළඹ සිට අඹේපුස්ස දක්වා පළමු කෝච්චිය දුවනවා.',
    },
    kind: 'fact',
    sources: ['wp-main', 'so-2009'],
  },
  {
    year: 1867,
    text: {
      en: 'The line reaches Kandy. Sources give different days in April for the first train.',
      si: 'පාර මහනුවරට ළඟා වෙනවා. පළමු කෝච්චිය ආපු අප්‍රේල් දිනය මූලාශ්‍ර වල වෙනස්.',
    },
    kind: 'fact',
    sources: ['fibis', 'ta-rail', 'so-2009'],
  },
  {
    year: 1874,
    text: {
      en: 'The line reaches Nawalapitiya, by most accounts. One history says the section was completed in 1884.',
      si: 'ගොඩක් මූලාශ්‍ර වල හැටියට පාර නාවලපිටියට ළඟා වෙනවා. එක ඉතිහාසයක් කියන්නේ ඒ කොටස ඉවර වුණේ 1884 දී කියලා.',
    },
    kind: 'disputed',
    sources: ['wp-main', 'st-1999', 'fibis'],
  },
  {
    year: 1885,
    text: {
      en: 'Trains reach Nanu Oya on 20 May, at the end of a section from Hatton. It stays the end of the line until the line is carried on towards Bandarawela.',
      si: 'මැයි 20 හැටන් ඉඳන් එන කොටසේ අන්තිමට කෝච්චි නානුඔයට එනවා. පාර බණ්ඩාරවෙල දිහාවට දිගු කරනකල් පාරේ කෙළවර ඒක.',
    },
    kind: 'fact',
    sources: ['wp-noa', 'so-2009', 'wp-main', 'fibis'],
  },
  {
    year: 1894,
    text: {
      en: 'The line reaches Bandarawela, through the new Summit Tunnel. One source dates the extension to 1893.',
      si: 'අලුත් සමිට් උමඟ හරහා පාර බණ්ඩාරවෙලට ළඟා වෙනවා. එක මූලාශ්‍රයක් මේ දිගුව 1893 කියනවා.',
    },
    kind: 'disputed',
    sources: ['wp-main', 'fibis', 'st-1999', 'wp-noa', 'wp-tun'],
  },
  {
    year: 1921,
    text: {
      en: 'Demodara station, on the loop, opens on 21 March.',
      si: 'මාර්තු 21 වටය උඩ තියෙන දෙමෝදර ස්ථානය විවෘත වෙනවා.',
    },
    kind: 'fact',
    sources: ['wp-demo', 'lankapradeepa'],
  },
  {
    year: 1924,
    text: {
      en: 'Passenger trains reach Badulla on 5 February; the station is officially opened on 5 April.',
      si: 'පෙබරවාරි 5 මගී කෝච්චි බදුල්ලට එනවා. අප්‍රේල් 5 ස්ථානය නිල වශයෙන් විවෘත කරනවා.',
    },
    kind: 'fact',
    sources: ['wp-bad-st', 'so-2009'],
  },
  {
    year: 2025,
    text: {
      en: 'Cyclone Ditwah wrecks much of the network in late November. Trains stop across the hill country.',
      si: 'නොවැම්බර් අග දිට්වා සුළි කුණාටුව ජාලයෙන් ලොකු කොටසක් විනාශ කරනවා. කඳුකරය පුරා කෝච්චි නවතිනවා.',
    },
    kind: 'fact',
    sources: ['nf-ditwah', 'st-ruins', 'dm-ditwah'],
  },
  {
    year: 2026,
    text: {
      en: 'Nanu Oya to Badulla runs again from 20 June. An earth slip on 8 December holds a train for about two hours.',
      si: 'ජූනි 20 ඉඳන් නානුඔය සිට බදුල්ල දක්වා ආයෙත් කෝච්චි දුවනවා. දෙසැම්බර් 8 පස් කඩාගෙන වැටීමකින් කෝච්චියක් පැය දෙකක් විතර නතර වෙනවා.',
    },
    kind: 'fact',
    sources: ['nf-jun20', 'nf-jun18', 'ad-dec8', 'ad-dec9'],
  },
]
