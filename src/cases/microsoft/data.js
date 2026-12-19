/**
 * Microsoft case study dataset: 50 years of growth and the decisions behind it
 * --------------------------------------------------------------
 * Money in USD millions unless stated (early years carry decimals: 0.016005 = $16,005).
 * 1975-1981: calendar-year sales from Microsoft's own "History of Microsoft" series.
 * 1982 onward: fiscal years ending 30 June, from annual reports and Form 10-Ks.
 * Where a later filing restated a year, the later filing is used (see `notes`).
 * Every figure points at an entry in `sources`. Derived numbers are computed, never typed in.
 * This module is code-split: it downloads only when the workspace opens.
 */

export const meta = {
  company: 'Microsoft Corporation',
  ticker: 'NASDAQ: MSFT',
  title: '50 years of growth and the decisions behind it',
  question:
    'How did a two-person BASIC licensing partnership become a $331.8B-a-year company, and which decisions (including the expensive mistakes) explain each step?',
  asOf: 'Fiscal 1975 to fiscal 2026 (year ended 30 June 2026)',
  lastReviewed: 'December 2026',
}

/* ---------- Revenue and net income (USD millions) ---------- */
// [year, revenue, netIncome|null, basis, sourceId(s)]
const RAW = [
  [1975, 0.016005, null, 'cy', 'h1975'],
  [1976, 0.022496, null, 'cy', 'h1976'],
  [1977, 0.381715, null, 'cy', 'h1977'],
  [1978, 1.355655, null, 'cy', 'h1978'],
  [1979, 2.390145, null, 'cy', 'h1979'],
  [1980, 8.0, null, 'cy', 'h1980'],
  [1981, 17.331, null, 'cy', 'h1981'],
  [1982, 24.486, 3.507, 'fy', 'ar86'],
  [1983, 50.065, 6.487, 'fy', 'ar86'],
  [1984, 97.479, 15.88, 'fy', 'ar86'],
  [1985, 140.417, 24.101, 'fy', 'ar86'],
  [1986, 197.514, 39.254, 'fy', 'ar86'],
  [1987, 345.9, 71.9, 'fy', 'wired98,arincen'],
  [1988, 590.8, 123.9, 'fy', 'wired98,arincen'],
  [1989, 804.5, 170.5, 'fy', 'wired98,arincen'],
  [1990, 1183, 279, 'fy', 'fy94'],
  [1991, 1843, 463, 'fy', 'fy94'],
  [1992, 2759, 708, 'fy', 'fy94'],
  [1993, 3753, 953, 'fy', 'fy94'],
  [1994, 4649, 1146, 'fy', 'fy94'],
  [1995, 6075, 1453, 'fy', 'ar99'],
  [1996, 9050, 2195, 'fy', 'ar00'],
  [1997, 11936, 3454, 'fy', 'ar00'],
  [1998, 15262, 4490, 'fy', 'ar00'],
  [1999, 19747, 7785, 'fy', 'ar00'],
  [2000, 22956, 9421, 'fy', 'ar02'],
  [2001, 25296, 7346, 'fy', 'ar05'],
  [2002, 28365, 5355, 'fy', 'ar05'],
  [2003, 32187, 7531, 'fy', 'ar05'],
  [2004, 36835, 8168, 'fy', 'ar05'],
  [2005, 39788, 12254, 'fy', 'ar05'],
  [2006, 44282, 12599, 'fy', 'ar10'],
  [2007, 51122, 14065, 'fy', 'ar10'],
  [2008, 60420, 17681, 'fy', 'ar10'],
  [2009, 58437, 14569, 'fy', 'ar10'],
  [2010, 62484, 18760, 'fy', 'ar10'],
  [2011, 69943, 23150, 'fy', 'ar15'],
  [2012, 73723, 16978, 'fy', 'ar15'],
  [2013, 77849, 21863, 'fy', 'ar15'],
  [2014, 86833, 22074, 'fy', 'ar15'],
  [2015, 93580, 12193, 'fy', 'ar15'],
  [2016, 91154, 20539, 'fy', 'ar20'],
  [2017, 96571, 25489, 'fy', 'ar20'],
  [2018, 110360, 16571, 'fy', 'ar20'],
  [2019, 125843, 39240, 'fy', 'ar20'],
  [2020, 143015, 44281, 'fy', 'ar20'],
  [2021, 168088, 61271, 'fy', 'ar22'],
  [2022, 198270, 72738, 'fy', 'ar22'],
  [2023, 211915, 72361, 'fy', 'ar25'],
  [2024, 245122, 88136, 'fy', 'ar25'],
  [2025, 281724, 101832, 'fy', 'ar26'],
  [2026, 331839, 133749, 'fy', 'ar26,fy26pr'],
]

export const income = RAW.map(([year, revenue, netIncome, basis, src]) => ({ year, revenue, netIncome, basis, src: src.split(',') }))
export const YEARS = income.map((r) => String(r.year))
export const byYear = Object.fromEntries(income.map((r) => [r.year, r]))

/* ---------- Full-time employees (headcount at year end) ---------- */
export const employees = [
  [1976, 6, 'h1976'], [1977, 9, 'h1977'], [1978, 13, 'h1978'], [1979, 28, 'h1979'], [1980, 40, 'h1980'],
  [1982, 220, 'h1982'],
  [1986, 1153, 'wired98'], [1987, 1816, 'wired98'], [1988, 2793, 'wired98'], [1989, 4037, 'wired98'],
  [1990, 5635, 'wired98'], [1991, 8266, 'wired98'], [1992, 11542, 'wired98'], [1993, 14430, 'wired98'],
  [1994, 15257, 'wired98'], [1995, 17801, 'k95'], [1996, 20561, 'wired98'], [1997, 22276, 'wired98'],
  [1998, 27320, 'wired98'], [2000, 39100, 'k00'], [2005, 61000, 'ar05emp'], [2007, 79000, 'ar07emp'],
  [2008, 91000, 'ar08emp'], [2010, 89000, 'ar10emp'], [2012, 94000, 'ar12emp'], [2015, 118000, 'ar15'],
  [2017, 124000, 'ar17'], [2020, 163000, 'ar20'], [2022, 221000, 'ar22'], [2025, 228000, 'ar25'],
  [2026, 223000, 'ar26'],
].map(([year, value, src]) => ({ year, value, src }))

/* ---------- Research & development expense (USD millions) ---------- */
export const rnd = [
  [1993, 470, 'k95'], [1994, 610, 'k95'], [1995, 860, 'k95'], [1996, 1432, 'ar97'], [1997, 1925, 'ar97'],
  [1998, 2601, 'ar00inc'], [1999, 2970, 'ar00inc'], [2000, 3772, 'ar02'], [2001, 4379, 'ar02'], [2002, 4307, 'ar02'],
  [2003, 6595, 'ar05inc'], [2004, 7779, 'ar05inc'], [2005, 6097, 'ar07inc'], [2006, 6584, 'ar07inc'], [2007, 7121, 'ar07inc'],
  [2008, 8164, 'ar10inc'], [2009, 9010, 'ar10inc'], [2010, 8714, 'ar12inc'], [2011, 9043, 'ar12inc'], [2012, 9811, 'ar12inc'],
  [2013, 10411, 'ar15'], [2014, 11381, 'ar15'], [2015, 12046, 'ar17'], [2016, 11988, 'ar17'], [2017, 13037, 'ar17'],
  [2018, 14726, 'ar20'], [2019, 16876, 'ar20'], [2020, 19269, 'ar22'], [2021, 20716, 'ar22'], [2022, 24512, 'ar22'],
  [2023, 27195, 'ar25'], [2024, 29510, 'ar25'], [2025, 32488, 'ar26'], [2026, 35562, 'ar26'],
].map(([year, value, src]) => ({ year, value, src }))

/* ---------- Market value at calendar year end (USD billions) ---------- */
// 2026 is the value on the review date (December 2026), not a full-year close.
export const marketCap = [
  [1996, 99.41], [1997, 157.36], [1998, 348.1], [1999, 604.41], [2000, 230.8], [2001, 358.05], [2002, 276.63],
  [2003, 295.29], [2004, 290.71], [2005, 271.54], [2006, 291.94], [2007, 332.11], [2008, 172.92], [2009, 268.55],
  [2010, 234.52], [2011, 218.38], [2012, 223.66], [2013, 310.5], [2014, 381.72], [2015, 439.67], [2016, 483.16],
  [2017, 659.9], [2018, 780.36], [2019, 1200], [2020, 1681], [2021, 2522], [2022, 1787], [2023, 2794],
  [2024, 3200], [2025, 3625], [2026, 3357],
].map(([year, value]) => ({ year, value }))

/** Share-price change per calendar year, % (1986 measured from the first trading day; 2026 to mid-December). Excludes dividends. */
export const priceReturn = [
  [1986, 72.32], [1987, 127.22], [1988, -4.91], [1989, 62.24], [1990, 69.58], [1991, 123.24], [1992, 12.34], [1993, -5.29],
  [1994, 52.57], [1995, 45.79], [1996, 84.12], [1997, 58.35], [1998, 111.53], [1999, 65.6], [2000, -62.79], [2001, 52.74],
  [2002, -22.88], [2003, 2.8], [2004, 8.81], [2005, -1.01], [2006, 12.86], [2007, 20.84], [2008, -43.79], [2009, 53.44],
  [2010, -7.94], [2011, -4.75], [2012, 2.6], [2013, 39.54], [2014, 28.42], [2015, 21.88], [2016, 16.51], [2017, 39.74],
  [2018, 20.22], [2019, 58.26], [2020, 39.94], [2021, 55.79], [2022, -27.69], [2023, 58.35], [2024, 14.5], [2025, 16.17],
  [2026, -9.18],
].map(([year, pct]) => ({ year, pct }))

export const milestones = [
  { year: 2019, value: 1000, label: 'First $1T (April 2019)', src: ['alj25'] },
  { year: 2024, value: 3000, label: '$3T (2024)', src: ['bs25'] },
  { year: 2025, value: 4000, label: '$4T (31 July 2025)', src: ['alj25'] },
]

/* ---------- Charges for failed bets and fines, from the 10-Ks (USD millions) ---------- */
export const charges = [
  { key: 'ec08', year: 2008, label: 'EU fine', what: 'European Commission fine (€899M)', value: 1400, src: ['ar10'] },
  { key: 'aq12', year: 2012, label: 'aQuantive write-off', what: 'Goodwill impairment, former Online Services Division', value: 6193, src: ['ar12inc'] },
  { key: 'ec13', year: 2013, label: 'EU fine', what: 'European Commission fine (browser choice)', value: 733, src: ['ar15'] },
  { key: 'rt13', year: 2013, label: 'Surface RT', what: 'Surface RT inventory charge', value: 900, src: ['ar15'] },
  { key: 'nk15', year: 2015, label: 'Nokia impairment', what: 'Phone Hardware goodwill and asset impairment', value: 7500, src: ['ar15'] },
  { key: 'nk15r', year: 2015, label: 'Nokia restructuring', what: 'Integration and restructuring', value: 2500, src: ['ar15'] },
  { key: 'ph16', year: 2016, label: 'Phone, again', what: 'Phone asset impairment ($630M) and restructuring ($480M)', value: 1110, src: ['ar20'] },
]

/* ---------- Eras (whole fiscal years) ---------- */
export const ERAS = [
  { key: 'founders', label: 'Founders & DOS', from: 1975, to: 1985, lead: 'Bill Gates and Paul Allen' },
  { key: 'windows', label: 'Windows & Office', from: 1986, to: 2000, lead: 'Bill Gates (CEO to 2000)' },
  { key: 'ballmer', label: 'Devices & services', from: 2001, to: 2014, lead: 'Steve Ballmer (CEO 2000 to 2014)' },
  { key: 'nadella', label: 'Cloud & AI', from: 2015, to: 2026, lead: 'Satya Nadella (CEO from Feb 2014)' },
]
export const eraOf = (y) => ERAS.find((e) => y >= e.from && y <= e.to)

/* ---------- The decisions ---------- */
// outcome: win | mixed | miss | open (an analyst's verdict, explained in Methodology)
export const decisions = [
  {
    id: 'd01', n: 1, when: '1975 to 1977', year: 1975, outcome: 'win',
    title: 'Sell software, not computers',
    decision: 'Gates and Allen wrote BASIC for the MITS Altair and licensed it to MITS instead of building hardware. In November 1977 they ended MITS’s exclusive licence and offered BASIC for the 8080 and Z-80 chips to any maker.',
    saw: 'The Altair on the January 1975 cover of Popular Electronics showed that cheap microcomputers were coming. Gates later summed up the founding bet: exponential gains in computer capability would make great software valuable. A licence sold to many hardware makers scales; one machine does not.',
    result: 'Sales went from $16,005 in 1975 to $1.36M in 1978, with 13 employees. Licensing one piece of software to many manufacturers became the model for everything that followed.',
    src: ['h1975', 'h1977', 'h1978', 'memo95'],
  },
  {
    id: 'd02', n: 2, when: '1980 to 1981', year: 1981, outcome: 'win',
    title: 'License DOS to IBM, keep the rights',
    decision: 'When IBM needed an operating system for its PC, Microsoft licensed 86-DOS from Seattle Computer Products, bought full rights on 27 July 1981 (about $75,000 in total), and licensed it to IBM while keeping the right to license it to other companies.',
    saw: 'IBM and Digital Research had failed to agree terms for CP/M, so IBM was open to an alternative. Analyst’s read: if the IBM PC became the standard, the owner of its operating system, not the maker of the box, would be paid for every compatible machine.',
    result: 'The IBM PC shipped in August 1981 with Microsoft’s system. Revenue rose from $17.3M (1981) to $140.4M (FY1985), about eight times in four years, as PC clones also needed MS-DOS.',
    src: ['reg81', 'hoi81', 'time08', 'h1981', 'ar86'],
  },
  {
    id: 'd03', n: 3, when: '1983 to 1990', year: 1983, outcome: 'win',
    title: 'Bet on a graphical Windows, and keep betting',
    decision: 'Microsoft unveiled Windows in November 1983 as a graphical layer on MS-DOS, the same year it shipped its Mouse and Word. Windows shipped two years later and sold slowly until version 3.0 in May 1990.',
    saw: 'Microsoft was writing applications for Apple’s Macintosh, so it saw graphical interfaces coming before most of the PC industry. Analyst’s read: a graphical system owned by someone else would have made DOS a commodity.',
    result: 'All versions of Windows sold fewer than 2 million copies from 1985 to January 1990. Windows 3.0 sold 4 million in its first year, and 3.0 with 3.1 sold 10 million in two years. FY1990 revenue of $1.18B made Microsoft the first software company past $1B.',
    src: ['h1983', 'techland', 'ukwin', 'cwau'],
  },
  {
    id: 'd04', n: 4, when: '1986', year: 1986, outcome: 'win',
    title: 'Go public without needing the money',
    decision: 'Microsoft listed on 13 March 1986 at $21 a share. The stock closed its first day at $28 and the offering raised $61M.',
    saw: 'Analyst’s read: the company was already profitable and funded itself (it held $38.2M in cash, close to what the IPO would raise), so the listing was about liquidity for employee shareholders and a public stock to pay people with, not capital.',
    result: 'FY1986 revenue was $197.5M with 1,153 employees; four years later it was $1.18B with 5,635. The IPO and the rise that followed created three billionaires and an estimated 12,000 millionaires among employees.',
    src: ['h1986', 'cb86', 'wikims', 'wired98'],
  },
  {
    id: 'd05', n: 5, when: '1989 to 1990', year: 1990, outcome: 'win',
    title: 'Bundle the applications into Office',
    decision: 'Microsoft packaged Word, Excel and PowerPoint as Office, first for the Macintosh (1989) and then for Windows on 1 October 1990, about four months after Windows 3.0.',
    saw: 'Competitors sold single products. Analyst’s read: three products for one price, launched alongside Windows 3.0, made Microsoft the default for a whole desk of work while rivals were still slow to move to Windows.',
    result: 'WordPerfect’s late and troubled move to Windows helped Office win the suite wars of the 1990s. Office is now the core of the Productivity and Business Processes segment, $37.8B in the fourth quarter of FY2026 alone.',
    src: ['h1989', 'm365life', 'eweekoffice', 'yhist', 'qz26'],
  },
  {
    id: 'd06', n: 6, when: '1990 to 1993', year: 1991, outcome: 'win',
    title: 'Break with IBM: Windows over OS/2, and build NT',
    decision: 'Once Windows 3.0 took off, Microsoft dropped support for OS/2, the system it was building with IBM, and turned its next-generation project, begun in 1988 under Dave Cutler (the former architect of DEC’s VMS), into Windows NT.',
    saw: 'IBM saw Windows as a stepping stone to OS/2; Microsoft wanted to grow Windows to compete with it. Analyst’s read: Windows 3.0’s sales showed where buyers and developers were going, and owning the platform outright was worth more than the partnership.',
    result: 'Windows NT 3.1 shipped on 27 July 1993 as the first fully 32-bit Windows. The NT line became the base of later Windows versions and Windows Server; IBM kept OS/2.',
    src: ['ebsco80s', 'itpt-nt', 'arf-nt'],
  },
  {
    id: 'd07', n: 7, when: '1995', year: 1995, outcome: 'win',
    title: 'Turn the company toward the Internet',
    decision: 'On 26 May 1995 Gates told his executives the Internet was the most important development since the IBM PC and gave it the highest level of importance. Windows 95 launched that August, and Internet Explorer and Web features went into every product.',
    saw: 'The memo named Netscape as a new competitor born on the Internet. Analyst’s read: a browser that ran on any system could make the operating system underneath it matter less.',
    result: 'Windows 95 sold 7 million copies in five weeks and 40 million in its first year; FY1996 revenue rose 46%. The same push to tie Internet Explorer into Windows led to the US antitrust case (decision 9).',
    src: ['chm526', 'memo95', 'mswin95', 'techland', 'ar96'],
  },
  {
    id: 'd08', n: 8, when: '1997', year: 1997, outcome: 'win',
    title: 'Invest $150M in Apple',
    decision: 'Microsoft bought $150M of non-voting Apple stock, committed to ship Office for the Mac for at least five years and signed a patent cross-licence. Apple made Internet Explorer the Mac’s default browser.',
    saw: 'Apple was struggling to find direction and profits. Analyst’s read: keeping the Mac alive protected a profitable Office for Mac business and won browser distribution, and a healthy rival was useful while antitrust pressure built; the Computer History Museum notes the deal may have helped deflect criticism.',
    result: 'Apple dropped its lawsuit over the Windows interface. Office stayed on the Mac, and Apple went on to recover.',
    src: ['msapple97', 'tidbits97', 'chm86', 'mf97'],
  },
  {
    id: 'd09', n: 9, when: '1998 to 2004', year: 1999, outcome: 'mixed',
    title: 'Fight the antitrust cases',
    decision: 'Microsoft contested the US government’s 1998 case over tying Internet Explorer to Windows instead of separating the products.',
    saw: 'Analyst’s read: Microsoft treated the browser as part of the operating system, a product-design right, and a court-ordered breakup as a threat to the whole company.',
    result: 'A 2000 ruling ordered a breakup. In June 2001 the appeals court reversed it but kept the finding that Microsoft had illegally maintained its monopoly, and the parties later settled with changes to Microsoft’s practices. The EU fined it $1.4B (FY2008) and $733M (FY2013). The shares fell 63% in 2000, and the company held back cash returns until the risk eased.',
    src: ['msresp01', 'cw01', 'wwusvms', 'ar10', 'ar15', 'cmcprice', 'wsj04'],
  },
  {
    id: 'd10', n: 10, when: '2001', year: 2001, outcome: 'mixed',
    title: 'Enter the living room with Xbox',
    decision: 'Microsoft launched its first games console, Xbox, on 15 November 2001 at $299, built from PC components, with Halo as its launch title and the Xbox Live online service a year later.',
    saw: 'Gates saw Sony’s PlayStation 2, which also played DVDs and was pitched as a replacement for the home PC, as a threat to Windows PCs.',
    result: 'Xbox topped 25 million consoles by the end of its run in 2006 but stayed far behind PlayStation 2. It created the Xbox brand that later justified buying Activision Blizzard (decision 22).',
    src: ['msxbox', 'wikixbox', 'gaxbox'],
  },
  {
    id: 'd11', n: 11, when: '2004', year: 2004, outcome: 'mixed',
    title: 'Hand $32B back to shareholders',
    decision: 'In July 2004 the board approved a one-time dividend of $3 a share ($32.64B), buybacks of up to $30B over four years, and a regular dividend doubled to $3.5B a year.',
    saw: 'Nearly $60B of cash and short-term investments, a share price that had been almost flat for six years, slowing growth, and antitrust risk that had eased after the appeals ruling. A 2003 US tax cut on dividends also made a payout more attractive.',
    result: 'Cash and short-term investments fell from $60.6B (FY2004) to $37.8B (FY2005). The payout marked Microsoft’s shift from growth stock to mature company; its market value at the end of 2005 ($272B) was below the end of 2004 ($291B).',
    src: ['pr04', 'q04', 'wsj04', 'ar05', 'cmcmcap'],
  },
  {
    id: 'd12', n: 12, when: '2001 to 2007', year: 2004, outcome: 'miss',
    title: 'Longhorn: the over-ambitious Windows',
    decision: 'Work on the successor to Windows XP, code-named Longhorn, began in 2001 with a long list of new technologies. In August 2004 Microsoft reset it on the Windows Server 2003 code base, and it shipped as Windows Vista on 30 January 2007.',
    saw: 'Analyst’s read: after XP, Microsoft tried to rebuild several layers of Windows at once while also moving engineers onto XP security fixes, and lost focus on what the release was for.',
    result: 'Vista arrived about three years later than first planned and peaked at a 19% user share, less than a quarter of XP’s peak. Windows 7 in 2009 repaired the damage.',
    src: ['wcvista', 'wikivista', 'cwvista'],
  },
  {
    id: 'd13', n: 13, when: '2006 to 2011', year: 2006, outcome: 'miss',
    title: 'Zune: chasing the iPod',
    decision: 'Microsoft launched Zune players and the Zune Marketplace music store on 14 November 2006 to challenge Apple’s iPod and iTunes.',
    saw: 'Apple had built a hardware-plus-store ecosystem around music. Analyst’s read: Microsoft wanted a consumer device franchise beyond the PC.',
    result: 'Zune arrived five years after the iPod and its sales trailed far behind. Microsoft stopped making Zune hardware in October 2011 and moved music to Windows Phone and Xbox.',
    src: ['pcwzune', 'fortzune', 'wikizune'],
  },
  {
    id: 'd14', n: 14, when: '2007 to 2012', year: 2008, outcome: 'miss',
    title: 'Buy into online advertising',
    decision: 'After Google bought DoubleClick, Microsoft bought aQuantive for $6.3B (2007), bid $44.6B for Yahoo (February 2008, withdrawn in May) and launched Bing (2009).',
    saw: 'Google was turning search into the most profitable advertising business online, and Microsoft had about 8% of US searches just before Bing launched.',
    result: 'In FY2012 Microsoft wrote off $6.2B of goodwill in its former Online Services Division, almost the entire aQuantive price.',
    src: ['dbaq', 'alj08', 'eweekbing', 'ar12inc'],
  },
  {
    id: 'd15', n: 15, when: '2008 to 2010', year: 2009, outcome: 'win',
    title: 'Build Azure',
    decision: 'Chief software architect Ray Ozzie announced Windows Azure on 27 October 2008 as the foundation for all of Microsoft’s services; it became a paid production service in early 2010.',
    saw: 'Ozzie acknowledged that Amazon’s EC2 was already on the market, and had argued since joining in 2005 that the company’s survival depended on a shift to cloud computing.',
    result: 'Azure revenue passed $100B in FY2026, up 41% (43% in the fourth quarter), and the wider Microsoft Cloud passed $214B.',
    src: ['msazure08', 'nwazure', 'dckazure', 'packt', 'fy26call', 'qz26'],
  },
  {
    id: 'd16', n: 16, when: '2011', year: 2011, outcome: 'win',
    title: 'Sell Office as a subscription',
    decision: 'Office 365 launched on 28 June 2011 in 40 markets, combining Office with hosted Exchange, SharePoint and Lync for a monthly fee.',
    saw: 'Cloud rivals such as Google Apps were winning collaboration and Microsoft was seen as catching up. A subscription also gives steady month-to-month revenue.',
    result: 'The Productivity and Business Processes segment made $37.8B in the fourth quarter of FY2026, up 14%, and Microsoft 365 Copilot passed 30 million paid seats.',
    src: ['mso365', 'tco365', 'eweeko365', 'qz26', 'reg26'],
  },
  {
    id: 'd17', n: 17, when: '2012 to 2015', year: 2014, outcome: 'miss',
    title: 'Devices and services: Surface RT and Nokia',
    decision: 'Microsoft launched Surface tablets in 2012 and in September 2013 agreed to buy Nokia’s phone business, closing in April 2014 for about $7.9B in total.',
    saw: 'Apple and Android phones were taking the growth that once went to PCs, and Windows Phone had little share. Ballmer’s plan was to remake Microsoft as a devices and services company.',
    result: 'A $900M Surface RT inventory charge (FY2013), then a $7.5B Phone Hardware impairment plus $2.5B of integration and restructuring costs in FY2015, with 7,800 job cuts on top of 18,000 in 2014.',
    src: ['ar15', 'cwnokia', 'tcnokia', 'csmnokia', 'wikimm'],
  },
  {
    id: 'd18', n: 18, when: '2014', year: 2014, outcome: 'win',
    title: 'New CEO: “mobile-first, cloud-first”',
    decision: 'Satya Nadella, head of Cloud and Enterprise, became CEO on 4 February 2014. His first big launch, Office for iPad in March 2014, put Microsoft’s main product on a rival’s platform.',
    saw: 'The server and tools business he ran had outperformed its market and taken share. Analyst’s read: Windows was no longer the centre of computing, but the cloud and Office could be, on any device.',
    result: 'Market value went from $311B at the end of 2013 to $1.2T at the end of 2019, first passing $1T in April 2019.',
    src: ['msnadella', 'cwipad', 'cmcmcap', 'alj25'],
  },
  {
    id: 'd19', n: 19, when: '2016', year: 2016, outcome: 'win',
    title: 'Buy LinkedIn',
    decision: 'Microsoft paid $26.2B in cash ($196 a share), financed mainly with new debt; LinkedIn kept its brand and its CEO.',
    saw: 'A network of 433 million members growing 19% a year. Nadella’s stated aim was to accelerate LinkedIn, Office 365 and Dynamics together by joining the professional network to Microsoft’s cloud.',
    result: 'LinkedIn sits in Productivity and Business Processes; nearly ten years on its revenue still grew 12% in the fourth quarter of FY2026.',
    src: ['msli', 'wefli', 'fy26pr'],
  },
  {
    id: 'd20', n: 20, when: '2018', year: 2018, outcome: 'win',
    title: 'Buy GitHub',
    decision: 'Microsoft paid $7.5B in its own stock for GitHub, kept it independent and named Nat Friedman its CEO.',
    saw: 'GitHub had 28 million developers and 85 million repositories. Microsoft said developers’ choices would increasingly decide value creation in every industry, and it had already been moving toward open source.',
    result: 'GitHub reports in Intelligent Cloud, which grew 32% to $39.3B in the fourth quarter of FY2026. The cost at the time was trust: some developers moved projects to GitLab.',
    src: ['msgh', 'pcmgh', 'qz26'],
  },
  {
    id: 'd21', n: 21, when: '2019 to 2025', year: 2023, outcome: 'win',
    title: 'Partner with OpenAI',
    decision: 'Microsoft invested in OpenAI in 2019 and 2021, then committed a multiyear, multibillion-dollar investment in January 2023 with Azure as OpenAI’s exclusive cloud. In October 2025 it backed OpenAI’s recapitalisation as a public benefit corporation.',
    saw: 'Analyst’s read: frontier AI models needed supercomputers at a scale few could build. Funding the leading lab and hosting it on Azure turned AI demand into Azure demand and gave Microsoft model rights for its own products.',
    result: 'After the 2025 recapitalisation Microsoft held about 27% of OpenAI Group, valued at about $135B; it gave up cloud exclusivity, and OpenAI contracted to buy another $250B of Azure.',
    src: ['msoai23', 'oai25', 'fort25'],
  },
  {
    id: 'd22', n: 22, when: '2022 to 2023', year: 2023, outcome: 'mixed',
    title: 'Buy Activision Blizzard',
    decision: 'Microsoft closed its $68.7B purchase on 13 October 2023 after UK approval. To win it, Microsoft sold the cloud-streaming rights to Activision games outside the EEA to Ubisoft for 15 years.',
    saw: 'Gaming was moving to subscriptions, mobile and cloud streaming, where big franchises such as Call of Duty and World of Warcraft decide what players sign up for.',
    result: 'The deal made Microsoft the third-largest games company by revenue, behind Tencent and Sony. In the fourth quarter of FY2026, results included impairment charges in Xbox, so the verdict is still out.',
    src: ['saacti', 'yhacti', 'tcacti', 'qzimp'],
  },
  {
    id: 'd23', n: 23, when: '2024 to 2026', year: 2026, outcome: 'open',
    title: 'Build AI capacity ahead of demand',
    decision: 'Capital spending including finance leases was $34.9B, $37.5B, $31.9B and $41.0B in the four quarters of FY2026, about $145B in total, and Microsoft brought 88 data centres online in the year.',
    saw: 'Orders ran ahead of capacity: commercial remaining performance obligation rose 84% to $678B, and Nadella said demand was accelerating.',
    result: 'Azure grew 43% in the fourth quarter. Free cash flow that quarter was $19.6B, down 23% on a year earlier, and data-centre leases not yet started reached $329.1B. It is too early to judge.',
    src: ['dcd26', 'reg26', 'star26', 'fierce26', 'fy26call'],
  },
]

export const OUTCOMES = {
  win: { label: 'Paid off', icon: '▲' },
  mixed: { label: 'Mixed', icon: '◆' },
  miss: { label: 'Missed', icon: '▼' },
  open: { label: 'Too early', icon: '●' },
}

/* ---------- Notes on comparability ---------- */
export const notes = [
  '1975 to 1981 are calendar-year sales from Microsoft’s History of Microsoft series; from 1982 the figures are fiscal years ending 30 June. The two bases overlap by six months, so growth from 1981 to 1982 is approximate.',
  'FY1995 to FY1997 revenue is as restated in the 1999 and 2000 annual reports (higher than first reported; net income unchanged). FY1994 is as first reported, so FY1995 growth is overstated.',
  'Net income for FY2001 to FY2003 follows the 2005 annual report, which expensed stock-based compensation retroactively for FY2002 and FY2003; R&D from FY2003 also includes stock compensation, which explains the jump from FY2002.',
  'FY2016 and FY2017 revenue are restated for the revenue and lease accounting standards adopted in FY2018; FY2015 is not, so the FY2016 dip is partly an accounting effect.',
  'Net income for FY1987 to FY1989 comes from a secondary data provider (no primary filing was found online); all other years come from Microsoft documents.',
  'Market value is at calendar year end from 1996 (2026: December 2026 value). Share-price returns exclude dividends.',
]

/* ---------- Sources ---------- */
const L = 'https://learn.microsoft.com/en-us/shows/history/history-of-microsoft-'
export const sources = [
  // Microsoft's own records
  { id: 'h1975', group: 'Microsoft', title: 'The History of Microsoft: 1975 (Microsoft Learn)', url: `${L}1975`, used: '1975 sales ($16,005, partnership tax return); Altair BASIC' },
  { id: 'h1976', group: 'Microsoft', title: 'The History of Microsoft: 1976', url: `${L}1976`, used: '1976 revenue and headcount' },
  { id: 'h1977', group: 'Microsoft', title: 'The History of Microsoft: 1977', url: `${L}1977`, used: '1977 revenue and headcount; end of the MITS exclusive licence' },
  { id: 'h1978', group: 'Microsoft', title: 'The History of Microsoft: 1978', url: `${L}1978`, used: '1978 sales ($1,355,655) and headcount' },
  { id: 'h1979', group: 'Microsoft', title: 'The History of Microsoft: 1979', url: `${L}1979`, used: '1979 sales and headcount' },
  { id: 'h1980', group: 'Microsoft', title: 'The History of Microsoft: 1980', url: `${L}1980`, used: '1980 sales ($8M) and headcount' },
  { id: 'h1981', group: 'Microsoft', title: 'The History of Microsoft: 1981', url: `${L}1981`, used: '1981 sales ($17,331,000)' },
  { id: 'h1982', group: 'Microsoft', title: 'The History of Microsoft: 1982', url: `${L}1982`, used: '1982 sales and headcount' },
  { id: 'h1983', group: 'Microsoft', title: 'The History of Microsoft: 1983', url: `${L}1983`, used: 'Mouse, Word and the Windows announcement' },
  { id: 'h1986', group: 'Microsoft', title: 'The History of Microsoft: 1986', url: `${L}1986`, used: 'IPO terms; FY1986 sales and headcount' },
  { id: 'h1989', group: 'Microsoft', title: 'The History of Microsoft: 1989', url: `${L}1989`, used: 'First Office (Macintosh)' },
  { id: 'ar86', group: 'Microsoft', title: 'Microsoft 1986 Annual Report, financial highlights (University of Washington Digital Collections)', url: 'https://digitalcollections.lib.washington.edu/digital/api/collection/reports/id/43343/download', used: 'Revenue and net income FY1982 to FY1986' },
  { id: 'fy94', group: 'Microsoft', title: 'Microsoft 1994 Financial Results, five-year summary (SEC filing via CapEdge)', url: 'https://capedge.com/filing/s3-content/0000891020-94-000175/10', used: 'Revenue and net income FY1990 to FY1994' },
  { id: 'k95', group: 'Microsoft', title: 'Microsoft Form 10-K, fiscal 1995 (SEC EDGAR)', url: 'https://www.sec.gov/Archives/edgar/data/789019/0000891020-95-000433.txt', used: 'Employees 1995 (17,801); R&D FY1993 to FY1995' },
  { id: 'ar96', group: 'Microsoft', title: 'Microsoft 1996 Annual Report, financial highlights', url: 'https://www.microsoft.com/investor/reports/ar96/fh.htm', used: 'FY1996 growth (46%); Internet strategy' },
  { id: 'ar97', group: 'Microsoft', title: 'Microsoft 1997 Annual Report, income statements', url: 'https://www.microsoft.com/investor/reports/ar97/financial/income.htm', used: 'R&D FY1996 and FY1997' },
  { id: 'ar99', group: 'Microsoft', title: 'Microsoft 1999 Annual Report, financial highlights', url: 'https://www.microsoft.com/Investor/reports/ar99/highlights.htm', used: 'Restated FY1995 revenue; net income FY1995' },
  { id: 'ar00', group: 'Microsoft', title: 'Microsoft 2000 Annual Report, financial highlights', url: 'https://microsoft.com/investor/reports/ar00/highlights.htm', used: 'Revenue and net income FY1996 to FY1999' },
  { id: 'ar00inc', group: 'Microsoft', title: 'Microsoft 2000 Annual Report, income statements', url: 'https://www.microsoft.com/investor/reports/ar00/income.htm', used: 'R&D FY1998 and FY1999' },
  { id: 'k00', group: 'Microsoft', title: 'Microsoft Form 10-K, fiscal 2000 (SEC EDGAR)', url: 'https://www.sec.gov/Archives/edgar/data/0000789019/000103221000001961/0001.txt', used: 'Employees 2000 (39,100)' },
  { id: 'ar02', group: 'Microsoft', title: 'Microsoft 2002 Annual Report, income statements', url: 'https://microsoft.com/investor/reports/ar02/financials/item8_income.htm', used: 'FY2000 revenue and net income; R&D FY2000 to FY2002' },
  { id: 'ar05', group: 'Microsoft', title: 'Microsoft 2005 Annual Report, selected financial data', url: 'https://www.microsoft.com/Investor/reports/ar05/staticversion/10k_fh_fin.html', used: 'Revenue, net income and cash FY2001 to FY2005' },
  { id: 'ar05inc', group: 'Microsoft', title: 'Microsoft 2005 Annual Report, income statements', url: 'https://www.microsoft.com/investor/reports/ar05/staticversion/10k_fr_inc.html', used: 'R&D FY2003 and FY2004' },
  { id: 'ar05emp', group: 'Microsoft', title: 'Microsoft 2005 Annual Report, employees', url: 'https://www.microsoft.com/investor/reports/ar05/staticversion/10k_fr_bus_08.html', used: 'Employees 2005 (61,000)' },
  { id: 'ar07inc', group: 'Microsoft', title: 'Microsoft 2007 Annual Report, income statements', url: 'https://www.microsoft.com/investor/reports/ar07/staticversion/10k_fr_inc.html', used: 'R&D FY2005 to FY2007' },
  { id: 'ar07emp', group: 'Microsoft', title: 'Microsoft 2007 Annual Report, employees', url: 'https://www.microsoft.com/investor/reports/ar07/staticversion/10k_fr_bus_06.html', used: 'Employees 2007 (79,000)' },
  { id: 'ar08emp', group: 'Microsoft', title: 'Microsoft 2008 Annual Report, employees', url: 'https://www.microsoft.com/investor/reports/ar08/10k_fr_bus_06.html', used: 'Employees 2008 (sum of functions: 91,000)' },
  { id: 'ar10', group: 'Microsoft', title: 'Microsoft 2010 Annual Report, selected financial data', url: 'https://www.microsoft.com/investor/reports/ar10/10k_fh_fin.html', used: 'Revenue and net income FY2006 to FY2010; 2008 EU fine' },
  { id: 'ar10inc', group: 'Microsoft', title: 'Microsoft 2010 Annual Report, income statements', url: 'https://www.microsoft.com/investor/reports/ar10/10k_fr_inc.html', used: 'R&D FY2008 and FY2009' },
  { id: 'ar10emp', group: 'Microsoft', title: 'Microsoft 2010 Annual Report, employees', url: 'https://www.microsoft.com/investor/reports/ar10/10k_fr_bus_06.html', used: 'Employees 2010 (89,000)' },
  { id: 'ar12inc', group: 'Microsoft', title: 'Microsoft 2012 Annual Report, income statements', url: 'https://microsoft.com/investor/reports/ar12/financial-review/income-statements/index.html', used: 'R&D FY2010 to FY2012; $6,193M goodwill impairment' },
  { id: 'ar12emp', group: 'Microsoft', title: 'Microsoft 2012 Annual Report, employees', url: 'https://microsoft.com/investor/reports/ar12/financial-review/business-description/employees/index.html', used: 'Employees 2012 (94,000)' },
  { id: 'ar15', group: 'Microsoft', title: 'Microsoft 2015 Annual Report (Form 10-K)', url: 'https://www.microsoft.com/investor/reports/ar15/index.html', used: 'Revenue and net income FY2011 to FY2015; R&D FY2013 to FY2014; Nokia, Surface RT and EU charges; employees 2015' },
  { id: 'ar17', group: 'Microsoft', title: 'Microsoft 2017 Annual Report (Form 10-K)', url: 'https://www.microsoft.com/investor/reports/ar17/index.html', used: 'R&D FY2015 to FY2017; employees 2017' },
  { id: 'ar20', group: 'Microsoft', title: 'Microsoft 2020 Annual Report (Form 10-K)', url: 'https://www.microsoft.com/investor/reports/ar20/index.html', used: 'Revenue and net income FY2016 to FY2020 (FY2016 to FY2017 restated); R&D FY2018 to FY2019; FY2016 phone charges; employees 2020' },
  { id: 'ar22', group: 'Microsoft', title: 'Microsoft 2022 Annual Report (Form 10-K)', url: 'https://www.microsoft.com/investor/reports/ar22/index.html', used: 'Revenue, R&D and net income FY2020 to FY2022; employees 2022' },
  { id: 'ar25', group: 'Microsoft', title: 'Microsoft 2025 Annual Report (Form 10-K)', url: 'https://www.microsoft.com/investor/reports/ar25/index.html', used: 'Revenue, R&D and net income FY2023 to FY2024; employees 2025' },
  { id: 'ar26', group: 'Microsoft', title: 'Microsoft 2026 Annual Report (Form 10-K)', url: 'https://www.microsoft.com/investor/reports/ar26/index.html', used: 'Revenue, R&D and net income FY2025 to FY2026; employees 2026 (223,000)' },
  { id: 'fy26pr', group: 'Microsoft', title: 'Microsoft Cloud and AI Strength Fuels Fourth Quarter Results (29 July 2026)', url: 'https://news.microsoft.com/source/2026/07/29/microsoft-cloud-and-ai-strength-fuels-fourth-quarter-results-4', used: 'Q4 FY2026 results; LinkedIn growth' },
  { id: 'fy26call', group: 'Microsoft', title: 'Microsoft FY26 Q4 earnings call transcript', url: 'https://microsoft.com/en-us/investor/earnings/FY-2026-Q4/Document/DownloadDocument/33/TranscriptFY26Q4.docx', used: 'FY2026 revenue above $331B; Microsoft Cloud above $214B; Azure above $100B, up 41%' },
  { id: 'memo95', group: 'Microsoft', title: 'Bill Gates, “The Internet Tidal Wave” (26 May 1995), full text via Petri', url: 'https://petri.com/20-years-later-the-internet-tidal-wave/', used: 'Founding bet on software; Netscape as a competitor' },
  { id: 'mswin95', group: 'Microsoft', title: 'Microsoft: Launch of Windows 95', url: 'https://news.microsoft.com/announcement/launch-of-windows-95/', used: '7 million copies in five weeks' },
  { id: 'msapple97', group: 'Microsoft', title: 'Microsoft and Apple Affirm Commitment to Build Next Generation Software for Macintosh (6 Aug 1997)', url: 'https://news.microsoft.com/source/1997/08/06/microsoft-and-apple-affirm-commitment-to-build-next-generation-software-for-macintosh/', used: 'Terms of the Apple agreement' },
  { id: 'msresp01', group: 'Microsoft', title: 'Microsoft Response to U.S. Court of Appeals Decision (28 June 2001)', url: 'https://news.microsoft.com/source/2001/06/28/microsoft-response-to-u-s-court-of-appeals-decision/', used: 'Breakup order overturned' },
  { id: 'msxbox', group: 'Microsoft', title: 'Xbox Erupts on the Scene (15 Nov 2001)', url: 'https://news.microsoft.com/2001/11/15/xbox-erupts-on-the-scene/', used: 'Xbox launch' },
  { id: 'pr04', group: 'Microsoft', title: 'Microsoft Outlines Quarterly Dividend, Four-Year Stock Buyback Plan and Special Dividend (20 July 2004), SEC', url: 'https://www.sec.gov/Archives/edgar/data/0000789019/000119312504121180/dpre14a.htm', used: 'Special dividend and buyback terms' },
  { id: 'q04', group: 'Microsoft', title: 'Microsoft Form 10-Q for the quarter ended 31 Dec 2004 (SEC)', url: 'https://www.sec.gov/Archives/edgar/data/0000789019/000119312505013133/d10q.htm', used: 'Special dividend paid: $32.64B' },
  { id: 'msazure08', group: 'Microsoft', title: 'Microsoft Unveils Windows Azure at Professional Developers Conference (27 Oct 2008)', url: 'https://news.microsoft.com/source/2008/10/27/microsoft-unveils-windows-azure-at-professional-developers-conference/', used: 'Azure announcement' },
  { id: 'mso365', group: 'Microsoft', title: 'Microsoft Launches Office 365 Globally (28 June 2011)', url: 'https://news.microsoft.com/2011/06/28/microsoft-launches-office-365-globally/', used: 'Office 365 launch' },
  { id: 'msnadella', group: 'Microsoft', title: 'Microsoft Board names Satya Nadella as CEO (4 Feb 2014)', url: 'https://news.microsoft.com/2014/02/04/microsoft-board-names-satya-nadella-as-ceo', used: 'CEO appointment; Server and Tools record' },
  { id: 'msli', group: 'Microsoft', title: 'Microsoft to acquire LinkedIn (13 June 2016)', url: 'https://news.microsoft.com/source/2016/06/13/microsoft-to-acquire-linkedin', used: 'LinkedIn deal terms and rationale' },
  { id: 'msgh', group: 'Microsoft', title: 'Microsoft to acquire GitHub for $7.5 billion (4 June 2018)', url: 'https://news.microsoft.com/2018/06/04/microsoft-to-acquire-github-for-7-5-billion/', used: 'GitHub deal terms and rationale' },
  { id: 'msoai23', group: 'Microsoft', title: 'Microsoft and OpenAI extend partnership (23 Jan 2023)', url: 'https://blogs.microsoft.com/blog/2023/01/23/microsoftandopenaiextendpartnership/', used: '2019, 2021 and 2023 investments; Azure exclusivity' },
  { id: 'oai25', group: 'Microsoft', title: 'OpenAI: The next chapter of the Microsoft–OpenAI partnership (28 Oct 2025)', url: 'https://openai.com/index/next-chapter-of-microsoft-openai-partnership/', used: '27% stake valued at about $135B' },
  { id: 'm365life', group: 'Microsoft', title: 'Microsoft 365: the history of Microsoft Office', url: 'https://www.microsoft.com/en-us/microsoft-365-life-hacks/?p=4296', used: 'Office for Windows released 1 Oct 1990' },
  // Market data
  { id: 'cmcmcap', group: 'Market data', title: 'CompaniesMarketCap: Microsoft market cap history', url: 'https://companiesmarketcap.com/microsoft/marketcap/', used: 'Year-end market value 1996 to 2026' },
  { id: 'cmcprice', group: 'Market data', title: 'CompaniesMarketCap: Microsoft stock price history', url: 'https://companiesmarketcap.com/microsoft/stock-price-history/', used: 'Annual share-price change 1986 to 2026' },
  { id: 'arincen', group: 'Market data', title: 'Arincen: Microsoft net income 1986 to 2027', url: 'https://en.arincen.com/instruments/MSFT/net-income', used: 'Net income FY1987 to FY1989 (secondary)' },
  { id: 'alj25', group: 'Market data', title: 'Al Jazeera: Microsoft becomes second company to surpass $4 trillion (31 July 2025)', url: 'https://www.aljazeera.com/economy/2025/7/31/microsoft-becomes-second-company-to-surpass-4-trillion-in-market-value', used: '$4T in July 2025; first $1T in April 2019' },
  { id: 'bs25', group: 'Market data', title: 'Business Standard: Microsoft goes past $4 trillion m-cap (31 July 2025)', url: 'https://www.business-standard.com/markets/news/microsoft-goes-past-4-trillion-market-valuation-second-after-nvidia-125073101692_1.html', used: '$3T in 2024' },
  // Journalism and history
  { id: 'wired98', group: 'History & press', title: 'Wired 6.12: The Rise and Rise of the Redmond Empire (Dec 1998), cached by GMU', url: 'https://chnm.gmu.edu/digitalhistory/links/cached/chapter1/link1.4a_redmond.html', used: 'Revenue and employees 1986 to 1998' },
  { id: 'reg81', group: 'History & press', title: 'The Register: Microsoft’s MS-DOS is 30 today (2011)', url: 'https://www.theregister.com/2011/07/27/ms_dos_turns_30/?page=2', used: 'Purchase of 86-DOS (about $75,000 in total)' },
  { id: 'hoi81', group: 'History & press', title: 'History of Information: 86-DOS becomes MS-DOS', url: 'https://historyofinformation.com/detail.php?entryid=126', used: 'IBM and Digital Research failed to agree' },
  { id: 'time08', group: 'History & press', title: 'TIME: Microsoft history (2008)', url: 'https://content.time.com/time/specials/packages/article/0,28804,1857340_1857341_1857345,00.html', used: 'Microsoft kept the right to license DOS to other companies' },
  { id: 'techland', group: 'History & press', title: 'TIME Techland: A brief history of Windows sales figures', url: 'https://techland.time.com/?p=162215', used: 'Windows sales before 1990; Windows 3.0 and Windows 95 first-year sales' },
  { id: 'ukwin', group: 'History & press', title: 'Microsoft UK TechNet blog: History of Windows', url: 'https://learn.microsoft.com/en-us/archive/blogs/uktechnet/history-of-windows', used: 'Windows 3.0 and 3.1: 10 million copies in two years' },
  { id: 'cwau', group: 'History & press', title: 'Computerworld: Microsoft then and now', url: 'https://www2.computerworld.com.au/article/105084/microsoft_then_now/', used: 'First software company past $1B in sales (1990)' },
  { id: 'cb86', group: 'History & press', title: 'Crunchbase News: A look back at the Microsoft IPO', url: 'https://news.crunchbase.com/?p=11196', used: '$38.2M cash before the IPO' },
  { id: 'wikims', group: 'History & press', title: 'Wikipedia: Microsoft', url: 'https://en.wikipedia.org/wiki/Microsoft', used: 'Billionaires and millionaires created by the IPO; gaming rank' },
  { id: 'eweekoffice', group: 'History & press', title: 'eWEEK at 30: How Microsoft won the 1990s office suite wars', url: 'https://www.eweek.com/de/enterprise-apps/eweek-at-30-how-microsoft-won-the-1990s-office-suite-wars/', used: 'WordPerfect’s late move to Windows' },
  { id: 'yhist', group: 'History & press', title: 'Yahoo Finance: History of Microsoft, company timeline', url: 'https://finance.yahoo.com/news/history-microsoft-company-timeline-facts-011053736.html', used: 'Office offered three products for one price' },
  { id: 'ebsco80s', group: 'History & press', title: 'EBSCO Research Starters: Microsoft in the 1980s', url: 'https://ebsco.com/research-starters/computer-science/microsoft-1980s', used: 'OS/2 support dropped in 1990; NT development from 1988 under Dave Cutler' },
  { id: 'itpt-nt', group: 'History & press', title: 'ITPro Today: What is the history of NT?', url: 'https://itprotoday.com/devops/what-is-the-history-of-nt-', used: 'Why Microsoft and IBM split' },
  { id: 'arf-nt', group: 'History & press', title: 'Abort Retry Fail: The history of Windows NT 3.1', url: 'https://www.abortretry.fail/p/the-history-of-windows-nt-31', used: 'NT 3.1 release date' },
  { id: 'chm526', group: 'History & press', title: 'Computer History Museum: This day, 26 May 1995', url: 'https://www.computerhistory.org/tdih/may/26/', used: 'The Internet Tidal Wave memo' },
  { id: 'tidbits97', group: 'History & press', title: 'TidBITS: Microsoft is Jobs #1 (Aug 1997)', url: 'https://tidbits.com/1997/08/11/microsoft-is-jobs-1/', used: 'Office for Mac for at least five years' },
  { id: 'chm86', group: 'History & press', title: 'Computer History Museum: This day, 6 August 1997', url: 'https://www.computerhistory.org/tdih/august/6/', used: 'Apple’s struggles; possible antitrust motive' },
  { id: 'mf97', group: 'History & press', title: 'Mental Floss: On this date in 1997, Microsoft invested in Apple', url: 'https://mentalfloss.com/article/84258/date-1997-microsoft-invested-apple', used: 'Apple dropped its interface lawsuit' },
  { id: 'cw01', group: 'History & press', title: 'Computerworld: Appeals court reverses Microsoft breakup order (2001)', url: 'https://www.computerworld.com/article/1339860/appeals-court-reverses-microsoft-breakup-order.html', used: 'Monopoly-maintenance finding upheld' },
  { id: 'wwusvms', group: 'History & press', title: 'Wikipedia: United States v. Microsoft Corp.', url: 'https://www.wikiwand.com/en/United_States_v._Microsoft_Corp.', used: 'Settlement' },
  { id: 'wsj04', group: 'History & press', title: 'Wall Street Journal: Microsoft to dole out its cash hoard (21 July 2004), via NYU Stern', url: 'https://pages.stern.nyu.edu/adamodar/New_Home_Page/articles/microsoftspecialdividend.htm', used: 'Cash pile, flat share price, antitrust and tax context' },
  { id: 'wikixbox', group: 'History & press', title: 'Wikipedia: Xbox (console)', url: 'https://en.wikipedia.org/wiki/Xbox_(console)', used: 'Gates saw PlayStation 2 as a threat to the PC' },
  { id: 'gaxbox', group: 'History & press', title: 'Google Arts & Culture: Xbox', url: 'https://artsandculture.google.com/asset/-gG7kUa0y2M5iQ', used: 'Over 25 million consoles sold' },
  { id: 'wcvista', group: 'History & press', title: 'Windows Central: Windows Vista, Microsoft’s messiest OS release', url: 'https://www.windowscentral.com/windows-vista-5-things-you-might-not-know-about-microsoft-messiest-os-release', used: 'Development reset; three years late' },
  { id: 'wikivista', group: 'History & press', title: 'Wikipedia: Development of Windows Vista', url: 'https://en.wikipedia.org/wiki/Development_of_Windows_Vista', used: 'Timeline from 2001 to 2007' },
  { id: 'cwvista', group: 'History & press', title: 'Computerworld: Microsoft, Vista and the bastard child problem', url: 'https://www.computerworld.com/article/1608549/if-windows-8-vista-what-s-microsoft-s-next-move.html', used: 'Peak 19% user share' },
  { id: 'pcwzune', group: 'History & press', title: 'PCWorld: Microsoft says no more Zunes (Oct 2011)', url: 'https://www.pcworld.com/article/477078/microsoft_says_no_more_zunes_its_all_about_the_phone_now.html', used: 'Zune launch and end' },
  { id: 'fortzune', group: 'History & press', title: 'Fortune: iPad copycats Zuned to failure (2011)', url: 'https://fortune.com/2011/03/15/ipad-copycats-zuned-to-failure/', used: 'Five years after the iPod' },
  { id: 'wikizune', group: 'History & press', title: 'Wikipedia: Zune', url: 'https://en.wikipedia.org/wiki/Zune', used: 'Hardware discontinued October 2011' },
  { id: 'dbaq', group: 'History & press', title: 'The Daily Beast: Microsoft’s $6.2 billion writedown (2012)', url: 'https://www.thedailybeast.com/microsofts-dollar62-billion-writedown-shows-its-losing-war-with-google', used: 'aQuantive price and DoubleClick context' },
  { id: 'alj08', group: 'History & press', title: 'Al Jazeera: Microsoft withdraws Yahoo offer (2008)', url: 'https://www.aljazeera.com/news/2008/6/13/microsoft-withdraws-yahoo-offer', used: 'Yahoo bid' },
  { id: 'eweekbing', group: 'History & press', title: 'eWEEK: Bing at launch', url: 'https://www.eweek.com/?p=70292', used: 'Microsoft at 8.2% of US search before Bing' },
  { id: 'nwazure', group: 'History & press', title: 'Network World: Microsoft sets Windows Azure production date', url: 'https://www.networkworld.com/article/768169/software-microsoft-sets-windows-azure-production-date.html', used: 'Paid production service from early 2010' },
  { id: 'dckazure', group: 'History & press', title: 'Data Center Knowledge: Microsoft’s cloud, Windows Azure (2008)', url: 'https://www.datacenterknowledge.com/cloud/microsoft-s-cloud-windows-azure', used: 'Ozzie acknowledged Amazon EC2' },
  { id: 'packt', group: 'History & press', title: 'Packt: “Red Dog”, the origins of Azure', url: 'https://subscription.packtpub.com/book/cloud-and-networking/9781849685603/1/ch01lvl1sec08/red-dog', used: 'Ozzie’s view that survival hinged on the cloud' },
  { id: 'tco365', group: 'History & press', title: 'TechCrunch: Microsoft Office 365 rolls out (2011)', url: 'https://techcrunch.com/2011/06/28/microsoft-office-365-rolls-out/', used: 'Catching up with Google' },
  { id: 'eweeko365', group: 'History & press', title: 'eWEEK: Microsoft readies Office 365 as Google preps for battle', url: 'https://www.eweek.com/pc-hardware/microsoft-readies-office-365-as-google-preps-for-battle/', used: 'Recurring subscription revenue' },
  { id: 'cwnokia', group: 'History & press', title: 'Computerworld: Microsoft writes off $7.6B, admits failure of Nokia acquisition (2015)', url: 'https://www.computerworld.com/article/2945371/microsoft-writes-off-76b-admits-failure-of-nokia-acquisition.html', used: 'Total price about $7.9B; timeline' },
  { id: 'tcnokia', group: 'History & press', title: 'TechCrunch: Microsoft writes down $7.6B of its Nokia acquisition (2015)', url: 'https://techcrunch.com/2015/07/08/microsoft-writes-down-7-6b-of-its-nokia-acquisition-announces-7800-layoffs', used: '7,800 job cuts' },
  { id: 'csmnokia', group: 'History & press', title: 'Christian Science Monitor: Was Nokia worth the human cost for Microsoft? (2015)', url: 'https://csmonitor.com/USA/2015/0708/Was-Nokia-worth-the-human-cost-for-Microsoft', used: '18,000 cuts in 2014' },
  { id: 'wikimm', group: 'History & press', title: 'Wikipedia: Microsoft Mobile', url: 'https://en.wikipedia.org/wiki/Microsoft_Mobile', used: 'Devices and services strategy' },
  { id: 'cwipad', group: 'History & press', title: 'Computerworld: Nadella wins praise for public debut as CEO (2014)', url: 'https://www.computerworld.com/article/1512128/nadella-wins-praise-for-public-debut-as-ceo.html', used: 'Office for iPad; mobile-first, cloud-first' },
  { id: 'wefli', group: 'History & press', title: 'World Economic Forum: Why Microsoft is paying $26.2bn for LinkedIn', url: 'https://www.weforum.org/stories/technological-innovation/why-microsoft-is-paying-26-2bn-for-linkedin/', used: 'Rationale for the LinkedIn deal' },
  { id: 'pcmgh', group: 'History & press', title: 'PCMag via Entrepreneur: Microsoft to acquire GitHub', url: 'https://www.entrepreneur.com/article/314449', used: 'Developer migrations to GitLab' },
  { id: 'fort25', group: 'History & press', title: 'Fortune: OpenAI completes for-profit restructuring (28 Oct 2025)', url: 'https://fortune.com/2025/10/28/openai-for-profit-restructuring-microsoft-stake/', used: 'End of cloud exclusivity; $250B Azure commitment' },
  { id: 'saacti', group: 'History & press', title: 'SiliconANGLE: Microsoft finally closes its $68.7B acquisition of Activision Blizzard', url: 'https://siliconangle.com/2023/10/13/microsoft-finally-closes-68-7b-acquisition-activision-blizzard/', used: 'Closing and the CMA’s concern' },
  { id: 'yhacti', group: 'History & press', title: 'Variety via Yahoo: Microsoft closes $69 billion acquisition of Activision Blizzard', url: 'https://uk.news.yahoo.com/microsoft-activision-blizzard-acquisition-cleared-065853738.html', used: 'Cloud rights to Ubisoft for 15 years' },
  { id: 'tcacti', group: 'History & press', title: 'TechCrunch: Activision acquisition clears final hurdle', url: 'https://techcrunch.com/2023/10/12/microsofts-68-7b-activision-acquisition-clears-final-hurdle-as-uk-approves-restructured-deal', used: 'Third-largest games company by revenue' },
  { id: 'qz26', group: 'History & press', title: 'Quartz: Microsoft earnings, Azure passes $100 billion (July 2026)', url: 'https://qz.com/microsoft-earnings-azure-100-billion-cloud-073026', used: 'Q4 FY2026 segment revenue' },
  { id: 'qzimp', group: 'History & press', title: 'Quartz: Q4 FY2026 one-off items', url: 'https://qz.com/microsoft-earnings-azure-100-billion-cloud-073026', used: 'Impairment charges in Xbox' },
  { id: 'reg26', group: 'History & press', title: 'The Register: Microsoft Q4 FY2026', url: 'https://www.theregister.com/a/5280798', used: 'Copilot paid seats; Q4 capex; commercial RPO' },
  { id: 'dcd26', group: 'History & press', title: 'DatacenterDynamics: Microsoft brought 88 data centers online in FY2026', url: 'https://www.datacenterdynamics.com/en/news/microsoft-brought-88-data-centers-online-in-fy2026/', used: 'Quarterly capital spending; data centres added' },
  { id: 'star26', group: 'History & press', title: 'Reuters via The Star: Microsoft cloud forecast beats estimates (30 July 2026)', url: 'https://www.thestar.com.my/tech/tech-news/2026/07/30/microsoft-tops-quarterly-cloud-growth-estimates-easing-spending-concerns', used: 'Q4 free cash flow down 23%' },
  { id: 'fierce26', group: 'History & press', title: 'Fierce Network: Microsoft Azure crosses $100B mark', url: 'https://www.fierce-network.com/cloud/microsoft-azure-crosses-100b-mark-growth-hits-four-year-high', used: 'Leases not yet started: $329.1B' },
]

/* ---------- Derived helpers ---------- */
export const growth = (cur, prev) => (prev ? (cur / prev - 1) * 100 : null)
export const cagr = (a, b, years) => (Math.pow(b / a, 1 / years) - 1) * 100

export function rows() {
  return income.map((r, i) => {
    const prev = i > 0 ? income[i - 1] : null
    return {
      ...r,
      revenueGrowth: prev ? growth(r.revenue, prev.revenue) : null,
      netMargin: r.netIncome != null ? (r.netIncome / r.revenue) * 100 : null,
    }
  })
}

/** Value of $1,000 invested on the first trading day, compounding each calendar year's price change. */
export function ipoIndex() {
  let v = 1000
  return [{ year: 1985.99, value: 1000, label: 'IPO' }].concat(priceReturn.map((p) => { v *= 1 + p.pct / 100; return { year: p.year, value: v } }))
}

/** Flat dataset for the CSV download */
export function flatDataset() {
  const out = []
  for (const r of income) {
    out.push({ year: r.year, table: 'income', metric: 'revenue_usd_m', value: r.revenue, source: r.src.join(' ') })
    if (r.netIncome != null) out.push({ year: r.year, table: 'income', metric: 'net_income_usd_m', value: r.netIncome, source: r.src.join(' ') })
  }
  for (const e of employees) out.push({ year: e.year, table: 'people', metric: 'employees', value: e.value, source: e.src })
  for (const e of rnd) out.push({ year: e.year, table: 'people', metric: 'rnd_usd_m', value: e.value, source: e.src })
  for (const m of marketCap) out.push({ year: m.year, table: 'market', metric: 'market_cap_usd_b', value: m.value, source: 'cmcmcap' })
  for (const p of priceReturn) out.push({ year: p.year, table: 'market', metric: 'price_change_pct', value: p.pct, source: 'cmcprice' })
  for (const c of charges) out.push({ year: c.year, table: 'charges', metric: c.key, value: c.value, source: c.src.join(' ') })
  return out
}
