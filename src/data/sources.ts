import type { Source } from './types'

/**
 * Every source the site cites, keyed by id. Content refers to sources by these ids.
 * Ids, titles and URLs follow docs/research.md §0 (checked 2026-12-19). Two URLs are adjusted: `st-1999` uses https
 * (the http page answers the same over https) and `iesl-tunnel` has its spaces percent-encoded. Research sources that
 * no content cites (ad-night, st-may3, ad-oct5, ad-oct12, dm-selfies, and the osm URL template) are left out.
 */
export const sources = {
  'wp-list': {
    id: 'wp-list',
    title: 'List of railway stations in Sri Lanka by line (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/List_of_railway_stations_in_Sri_Lanka_by_line',
  },
  'si-list': {
    id: 'si-list',
    title: 'ශ්‍රී ලංකාවේ දුම්රිය මාර්ගය අනූව දුම්රිය ස්ථාන ලැයිස්තුව (Sinhala Wikipedia)',
    url: 'https://si.wikipedia.org/wiki/ශ්‍රී_ලංකාවේ_දුම්රිය_මාර්ගය_අනූව_දුම්රිය_ස්ථාන_ලැයිස්තුව',
  },
  'wp-main': {
    id: 'wp-main',
    title: 'Main Line (Sri Lanka) (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Main_Line_(Sri_Lanka)',
  },
  'wp-nine': {
    id: 'wp-nine',
    title: 'Nine Arch Bridge (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Nine_Arch_Bridge',
  },
  'wp-demo': {
    id: 'wp-demo',
    title: 'Demodara railway station (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Demodara_railway_station',
  },
  'wp-tun': {
    id: 'wp-tun',
    title: 'Pattipola Tunnel (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Pattipola_Tunnel',
  },
  'wp-ppl': {
    id: 'wp-ppl',
    title: 'Pattipola railway station (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Pattipola_railway_station',
  },
  'wp-ppl-v': {
    id: 'wp-ppl-v',
    title: 'Pattipola (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Pattipola',
  },
  'wp-noa': {
    id: 'wp-noa',
    title: 'Nanu Oya railway station (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Nanu_Oya_railway_station',
  },
  'wp-bad-st': {
    id: 'wp-bad-st',
    title: 'Badulla railway station (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Badulla_railway_station',
  },
  'wp-bad': {
    id: 'wp-bad',
    title: 'Badulla (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Badulla',
  },
  'wp-ella': {
    id: 'wp-ella',
    title: 'Ella, Sri Lanka (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Ella,_Sri_Lanka',
  },
  'wp-ne': {
    id: 'wp-ne',
    title: 'Nuwara Eliya (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Nuwara_Eliya',
  },
  'wp-amb': {
    id: 'wp-amb',
    title: 'Ambewela (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Ambewela',
  },
  'wp-hp': {
    id: 'wp-hp',
    title: 'Horton Plains National Park (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Horton_Plains_National_Park',
  },
  'wp-stmark': {
    id: 'wp-stmark',
    title: 'St. Mark\'s Church, Badulla (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/St._Mark%27s_Church,_Badulla',
  },
  'wp-muth': {
    id: 'wp-muth',
    title: 'Muthiyangana Raja Maha Vihara (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Muthiyangana_Raja_Maha_Vihara',
  },
  'wp-dun': {
    id: 'wp-dun',
    title: 'Dunhinda Falls (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Dunhinda_Falls',
  },
  'wp-cit': {
    id: 'wp-cit',
    title: 'Ceylon Citizenship Act (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Ceylon_Citizenship_Act',
  },
  'wp-itamil': {
    id: 'wp-itamil',
    title: 'Indian Tamils of Sri Lanka (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Indian_Tamils_of_Sri_Lanka',
  },
  'ta-noa': {
    id: 'ta-noa',
    title: 'நானு ஓயா (Tamil Wikipedia)',
    url: 'https://ta.wikipedia.org/wiki/நானு_ஓயா',
  },
  'ta-ella': {
    id: 'ta-ella',
    title: 'எல்லை (இலங்கை) (Tamil Wikipedia)',
    url: 'https://ta.wikipedia.org/wiki/எல்லை_(இலங்கை)',
  },
  'ta-demo': {
    id: 'ta-demo',
    title: 'தெமோதரை (Tamil Wikipedia)',
    url: 'https://ta.wikipedia.org/wiki/தெமோதரை',
  },
  'ta-ohiya': {
    id: 'ta-ohiya',
    title: 'ஒய்ய (Tamil Wikipedia)',
    url: 'https://ta.wikipedia.org/wiki/ஒய்ய',
  },
  'ta-udu': {
    id: 'ta-udu',
    title: 'உடுவரை (Tamil Wikipedia)',
    url: 'https://ta.wikipedia.org/wiki/உடுவரை',
  },
  'ta-rail': {
    id: 'ta-rail',
    title: 'இலங்கை தொடருந்து போக்குவரத்து (Tamil Wikipedia)',
    url: 'https://ta.wikipedia.org/wiki/இலங்கை_தொடருந்து_போக்குவரத்து',
  },
  'tamilmirror-2024': {
    id: 'tamilmirror-2024',
    title: 'நானுஓயா வரை மட்டுமே ரயில்கள் ஓடும் (Tamil Mirror, 26 Nov 2024)',
    url: 'https://www.tamilmirror.lk/மலையகம்/நானுஓயா-வரை-மட்டுமே-ரயில்கள்-ஓடும்/76-347786',
  },
  'st-1999': {
    id: 'st-1999',
    title: 'Train to Badulla, Aryadasa Ratnasinghe (Sunday Times, 13 Jun 1999)',
    url: 'https://www.sundaytimes.lk/990613/plus12.html',
  },
  'so-2009': {
    id: 'so-2009',
    title: 'Cameos of the past: First train on line to Badulla from Colombo, K. G. H. Munidasa (Sunday Observer, 1 Feb 2009)',
    url: 'https://archives.sundayobserver.lk/2009/02/01/foc13.asp',
  },
  'fibis': {
    id: 'fibis',
    title: 'Ceylon Government Railway (FIBIS wiki)',
    url: 'https://wiki.fibis.org/w/Ceylon_Government_Railway',
  },
  'newsin': {
    id: 'newsin',
    title: 'The quaint history of Ceylon General Railway, Lopamudra Maitra Bajpai (NewsIn.Asia, 6 Apr 2018)',
    url: 'https://newsin.asia/the-quaint-history-of-ceylon-general-railway/',
  },
  'lankapradeepa': {
    id: 'lankapradeepa',
    title: 'Demodara Railway Station and Loop (Lankapradeepa, Nov 2023)',
    url: 'https://www.lankapradeepa.com/2023/11/demodara-loop.html',
  },
  'elanka-demo': {
    id: 'elanka-demo',
    title: 'Demodara Railway Loop, engineering marvel of Colonial Era, Arundathie Abeysinghe (eLanka, updated 7 Feb 2024)',
    url: 'https://www.elanka.com.au/demodara-railway-loop-engineering-marvel-of-colonial-era-by-arundathie-abeysinghe/',
  },
  'st-tunnel': {
    id: 'st-tunnel',
    title: 'Chugging down memory track to \'Summit Tunnel\', Pattipola, Eng. Priyal de Silva (Sunday Times, 28 Feb 2021)',
    url: 'https://www.sundaytimes.lk/210228/plus/chugging-down-memory-track-to-summit-tunnel-pattipola-433514.html',
  },
  'iesl-tunnel': {
    id: 'iesl-tunnel',
    title: '40th Anniversary: Post Permanent Remedial Measures to Pattipola Summit Tunnel No 18, Eng. Priyal de Silva (IESL SLEN 52, Mar 2021)',
    url: 'https://iesl.lk/SLEN/52/Pattipola%20Summit%20Tunnel%20No%2018%20-%2040th%20Anniversary.php',
  },
  'dm-nine-2024': {
    id: 'dm-nine-2024',
    title: 'Heavy influx of tourists to nine arch bridge (Daily Mirror, 22 Aug 2024)',
    url: 'https://dailymirror.lk/amp/breaking-news/Heavy-influx-of-tourists-to-nine-arch-bridge/108-290088',
  },
  'ad-leak': {
    id: 'ad-leak',
    title: 'Water leak on Nine Arch Bridge in Ella? (Ada Derana, 4 May 2025)',
    url: 'https://www.adaderana.lk/news/108032/water-leak-on-nine-arch-bridge-in-ella',
  },
  'nf-ditwah': {
    id: 'nf-ditwah',
    title: 'Devastating Cyclone Ditwah Disrupts Railways, Roads, and Power Supply In Sri Lanka (News 1st, 28 Nov 2025)',
    url: 'https://english.newsfirst.lk/2025/11/28/devastating-cyclone-ditwah-disrupts-railways-roads-and-power-supply-in-sri-lanka',
  },
  'nf-allstop': {
    id: 'nf-allstop',
    title: 'Extreme Weather Grounds Trains, Essential Travel Only (News 1st, 28 Nov 2025)',
    url: 'https://www.newsfirst.lk/2025/11/28/extreme-weather-grounds-trains%e2%80%94essential-travel-only',
  },
  'st-ruins': {
    id: 'st-ruins',
    title: 'Railways in ruins after Ditwah, Rekha Fonseka (Sunday Times, 7 Dec 2025)',
    url: 'https://www.sundaytimes.lk/251207/news/railways-in-ruins-after-ditwah-623042.html',
  },
  'nf-amb': {
    id: 'nf-amb',
    title: 'Train services restored on Badulla-Ambewela and Eastern lines (News 1st, 20 Dec 2025)',
    url: 'https://english.newsfirst.lk/2025/12/20/train-services-restored-on-badulla-ambewela-and-eastern-lines',
  },
  'dm-ditwah': {
    id: 'dm-ditwah',
    title: 'How Cyclone Ditwah stole the beauty of upcountry railway line, Shantha Chandrasiri (Daily Mirror, 29 Dec 2025)',
    url: 'https://www.dailymirror.lk/news-features/How-Cyclone-Ditwah-stole-the-beauty-of-upcountry-railway-line/131-328878',
  },
  'st-may10': {
    id: 'st-may10',
    title: 'Upcountry railway line on a slow lifeline to recovery (Sunday Times, 10 May 2026)',
    url: 'https://www.sundaytimes.lk/260510/news/upcountry-railway-line-on-a-slow-lifeline-to-recovery-641509.html',
  },
  'nf-jun18': {
    id: 'nf-jun18',
    title: 'Upcountry Rail Services Restored Between Nanu Oya and Badulla (News 1st, 18 Jun 2026)',
    url: 'https://newsfirst.lk/2026/06/18/upcountry-rail-services-restored-between-nanu-oya-and-badulla',
  },
  'nf-jun20': {
    id: 'nf-jun20',
    title: 'Badulla–Nanu Oya Train Services Resume Today (News 1st, 20 Jun 2026)',
    url: 'https://newsfirst.lk/2026/06/20/badullananu-oya-train-services-resume-today',
  },
  'hiru-jun20': {
    id: 'hiru-jun20',
    title: 'Train operations resume between Nanu Oya and Ambewela (Hiru News, 20 Jun 2026)',
    url: 'https://hirunews.lk/en/473018/nanuoya-ambewela-train-service-resumes-after-7-months',
  },
  'st-aug': {
    id: 'st-aug',
    title: 'Main line railway repairs heading for year-end finish (Sunday Times, 2 Aug 2026)',
    url: 'https://www.sundaytimes.lk/260802/news/main-line-railway-repairs-heading-for-year-end-finish-651004.html',
  },
  'nw-sep28': {
    id: 'nw-sep28',
    title: 'Colombo Fort–Peradeniya/Gampola train services to resume Oct. 2 (Newswire, 28 Sep 2026)',
    url: 'https://www.newswire.lk/2026/09/28/peradeniya-gampola-train-services-to-resume-oct-2/',
  },
  'ad-oct2': {
    id: 'ad-oct2',
    title: '\'Podi Menike\' train reaches Peradeniya after Cyclone Ditwah disruption (Ada Derana, 2 Oct 2026)',
    url: 'https://adaderana.lk/news/cmuqnnqne000s356ph09dejzr',
  },
  'nw-oct25': {
    id: 'nw-oct25',
    title: 'Train services between Rambukkana and Peradeniya-Gampola suspended until further notice (Newswire, 25 Oct 2026)',
    url: 'https://www.newswire.lk/t1nc',
  },
  'ad-budget': {
    id: 'ad-budget',
    title: 'President says train services will reach Kandy by first quarter of 2027 (Ada Derana, 12 Nov 2026)',
    url: 'https://adaderana.lk/news/251545',
  },
  'nw-dec4': {
    id: 'nw-dec4',
    title: 'Train services to Badulla expected to resume by January 15 (Newswire, 4 Dec 2026)',
    url: 'https://www.newswire.lk/hl1m',
  },
  'ft-dec5': {
    id: 'ft-dec5',
    title: 'Badulla rail services to resume by 15 January (Daily FT, 5 Dec 2026)',
    url: 'https://www.ft.lk/news/Badulla-rail-services-to-resume-by-15-January/56-801075',
  },
  'ad-dec8': {
    id: 'ad-dec8',
    title: 'Landslides disrupt train services on up-country railway line (Ada Derana, 8 Dec 2026)',
    url: 'https://adaderana.lk/news/252967',
  },
  'ad-dec9': {
    id: 'ad-dec9',
    title: 'Train services between Nanu Oya and Badulla resume following earth slip (Ada Derana, 9 Dec 2026)',
    url: 'https://adaderana.lk/news/253019',
  },
  'morning-dec9': {
    id: 'morning-dec9',
    title: 'Train services between Nanu Oya and Badulla return to normal (The Morning, 9 Dec 2026)',
    url: 'https://www.themorning.lk/articles/lWUe59WoGk278XLHrKpt',
  },
  'ct-dec14': {
    id: 'ct-dec14',
    title: 'Sri Lanka by Train: A First-Timer\'s Guide to Colombo, Kandy and Ella (Colombo Telegraph, 14 Dec 2026)',
    url: 'https://www.colombotelegraph.com/index.php/sri-lanka-by-train-a-first-timers-guide-to-colombo-kandy-and-ella/',
  },
  'slrf': {
    id: 'slrf',
    title: 'Is the Train Running? Sri Lanka Railway Line Status Today (SL Railway Forum, updated 19 Dec 2026 10:56)',
    url: 'https://www.slrailwayforum.com/guides/train-status',
  },
  'serendib': {
    id: 'serendib',
    title: 'Nanu Oya to Ella Train: Times, Status, Tickets (Serendib Atlas, updated 27 Oct 2026)',
    url: 'https://serendibatlas.com/guides/nanu-oya-to-ella-train',
  },
  'gecko-kandy': {
    id: 'gecko-kandy',
    title: 'Kandy to Nuwara Eliya from 3h (2026) (Gecko Routes)',
    url: 'https://www.geckoroutes.com/sri-lanka/kandy-to-nuwara-eliya/',
  },
  'gecko-col': {
    id: 'gecko-col',
    title: 'Colombo to Nuwara Eliya from 4.5h (2026) (Gecko Routes)',
    url: 'https://www.geckoroutes.com/sri-lanka/colombo-to-nuwara-eliya/',
  },
  'seat61': {
    id: 'seat61',
    title: 'Train from Colombo to Tea Country on Sri Lanka Railways (Seat61, updated 10 Jun 2026)',
    url: 'https://www.seat61.com/SriLanka.htm',
  },
  'salt': {
    id: 'salt',
    title: 'Kandy to Ella train (Salt in our Hair)',
    url: 'https://www.saltinourhair.com/sri-lanka/kandy-ella-train/',
  },
  'resp': {
    id: 'resp',
    title: 'Sri Lanka train journeys (Responsible Travel)',
    url: 'https://www.responsibletravel.com/holidays/railway-journeys/travel-guide/sri-lanka',
  },
  'slr-book': {
    id: 'slr-book',
    title: 'Sri Lanka Railway Online seats booking (official)',
    url: 'https://seatreservation.railway.gov.lk/mtktwebslr/',
  },
  'slr-faq': {
    id: 'slr-faq',
    title: 'Sri Lanka Railway Online seats booking: FAQ (official)',
    url: 'https://seatreservation.railway.gov.lk/mtktwebslr/faq',
  },
  'ad-1971': {
    id: 'ad-1971',
    title: 'Railway Dept. introduces hotline to obtain info & lodge complaints (Ada Derana, 13 Jul 2022)',
    url: 'https://adaderana.lk/news/83612/railway-dept-introduces-hotline-to-obtain-info-lodge-complaints',
  },
  'dm-footboard': {
    id: 'dm-footboard',
    title: 'No footboard riding allowed, no liability for accidents: Railways Department (Daily Mirror, 25 Apr 2024)',
    url: 'https://www.dailymirror.lk/front-page/No-footboard-riding-allowed-no-liability-for-accidents-Railways-Department/238-281346',
  },
  'dm-death': {
    id: 'dm-death',
    title: 'Russian tourist dies after falling from Badulla-Colombo train when taking selfie (Daily Mirror, 19 Feb 2025)',
    url: 'https://www.dailymirror.lk/breaking-news/Russian-tourist-dies-after-falling-from-Badulla-Colombo-train-when-taking-selfie/108-302727',
  },
  'st-selfie': {
    id: 'st-selfie',
    title: 'Selfie \'death-traps\' on the upcountry railway need addressing, say tourist guides (Sunday Times, 2 Mar 2025)',
    url: 'https://www.sundaytimes.lk/250302/news/selfie-death-traps-on-the-upcountry-railway-need-addressing-say-tourist-guides-589262.html',
  },
  'ctt-bad': {
    id: 'ctt-bad',
    title: 'Badulla climate: seasons, when to go (Climates to Travel)',
    url: 'https://climatestotravel.com/climate/sri-lanka/badulla',
  },
  'ctt-ne': {
    id: 'ctt-ne',
    title: 'Nuwara Eliya climate: seasons, when to go (Climates to Travel)',
    url: 'https://climatestotravel.com/climate/sri-lanka/nuwara-eliya',
  },
  'exeter': {
    id: 'exeter',
    title: 'Sri Lanka: Taking Tea (University of Exeter)',
    url: 'https://takingtea.exeter.ac.uk/histories/sri-lanka/',
  },
  'caravan': {
    id: 'caravan',
    title: 'A museum for Sri Lanka\'s Malaiyaha Tamils, Smriti Daniel (The Caravan, 1 May 2017)',
    url: 'https://hindi.caravanmagazine.in/lede/museum-sri-lanka-malaiyaha-tamils',
  },
  'jamhoor': {
    id: 'jamhoor',
    title: '200 Years of Malaiyaha Tamil Labour in Sri Lanka, SALAM & Maynmai (Jamhoor)',
    url: 'https://www.jamhoor.org/read/200-years-of-malaiyaha-tamil-labour-in-sri-lanka',
  },
  'amnesty': {
    id: 'amnesty',
    title: 'Sri Lanka: Malaiyaha Tamil workers in private tea estates suffer serious labour abuses (Amnesty International, 27 May 2026)',
    url: 'https://www.amnesty.org/en/latest/news/2026/05/sri-lanka-malaiyaha-tamil-workers-in-private-tea-estates-suffer-serious-labour-abuses-new-report/',
  },
  'sjp-ella': {
    id: 'sjp-ella',
    title: 'Exploring Sustainable Ecotourism Practices in Ella, Badulla, D.L.N.K. Munasinghe (Proc. 30th Forestry and Environment Symposium, Univ. of Sri Jayewardenepura, 11 Mar 2026)',
    url: 'https://journals.sjp.ac.lk/index.php/fesympo/article/view/8845',
  },
  'st-meekiri': {
    id: 'st-meekiri',
    title: 'Creating bonds within the country and beyond, Kumudini Hettiarachchi (Sunday Times, 20 Oct 2024)',
    url: 'https://www.sundaytimes.lk/241020/plus/creating-bonds-within-the-country-and-beyond-574432.html',
  },
  'wp-nanuoya': {
    id: 'wp-nanuoya',
    title: 'Nanu Oya (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Nanu_Oya',
  },
  // Added in the stage 9 fact check (2026-12-20); see docs/fact-check.md.
  'wp-ohiya': {
    id: 'wp-ohiya',
    title: 'Ohiya (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Ohiya',
  },
  'st-horton': {
    id: 'st-horton',
    title: 'Clarion call to protect vulnerable Horton Plains NP, Kumudini Hettiarachchi (Sunday Times, 5 Jul 2026)',
    url: 'https://www.sundaytimes.lk/260705/news/clarion-call-to-protect-vulnerable-horton-plains-np-648223.html',
  },
} as const satisfies Record<string, Source>

export type SourceId = keyof typeof sources

export const sourceById = (id: string): Source | undefined => (sources as Record<string, Source>)[id]
