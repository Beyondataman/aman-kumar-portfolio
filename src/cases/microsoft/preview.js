import { byYear } from './data'

/** Hall panel preview: revenue every five years since the IPO (figures from ./data.js). */
export const MSFT_PREVIEW = {
  label: 'Revenue, FY1986–FY2026 · every 5 years · USD',
  values: [1986, 1991, 1996, 2001, 2006, 2011, 2016, 2021, 2026].map((y) => ({ y: `’${String(y).slice(2)}`, v: byYear[y].revenue })),
}
