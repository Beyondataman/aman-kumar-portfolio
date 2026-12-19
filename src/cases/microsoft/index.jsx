import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ResponsiveContainer, ComposedChart, LineChart, BarChart, ScatterChart, Line, Bar, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceArea, ReferenceLine, LabelList,
} from 'recharts'
import * as D from './data'
import { live } from '../../lib/live'
import { SERIES, SURFACE, INK, axisProps, gridProps, Kpi, ChartCard, Legend, Insight, Cite, DataTable } from '../../pages/workspace/ui'
import './microsoft.css'

/* ================================================================
 * MICROSOFT: 50 years of growth and the decisions behind it
 * Each view receives { filters, setFilter }. Every number comes from
 * ./data.js; growth rates, margins and ratios are computed here.
 * ================================================================ */

export const meta = D.meta
export const years = D.YEARS

const ROWS = D.rows()
const R = Object.fromEntries(ROWS.map((r) => [r.year, r]))
const FIRST = ROWS[0], LAST = ROWS[ROWS.length - 1]
const chartH = 320
const YW = 62 // shared y-axis width keeps stacked charts aligned
const M = { top: 22, right: 18, left: 0, bottom: 0 }

export const OUTCOME_COLOR = { win: '#7fd49b', mixed: '#f0c060', miss: '#ff8a80', open: '#8fa8ff' }

export const SECTIONS = [
  { id: 'overview', label: 'Executive Overview' },
  { id: 'growth', label: 'Growth: Revenue & Profit' },
  { id: 'value', label: 'Market Value' },
  { id: 'people', label: 'People & R&D' },
  { id: 'decisions', label: 'The 23 Decisions' },
  { id: 'misses', label: 'The Misses' },
  { id: 'eras', label: 'Eras Compared' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'sources', label: 'Dataset & Sources' },
]

export const FILTERS_FOR = {
  overview: ['years'], growth: ['years'], value: [], people: ['years'], decisions: [], misses: [], eras: [], methodology: [], sources: [],
}
export const PLATFORMS = []

/* ---------------- formatting ---------------- */
/** money given in USD millions */
export function fmtM(m, d = 1) {
  if (m == null) return '—'
  if (m === 0) return '$0'
  const a = Math.abs(m)
  if (a >= 1e6) return `$${(m / 1e6).toFixed(d === 0 ? 0 : 2)}T`
  if (a >= 1000) return `$${(m / 1000).toFixed(d)}B`
  if (a >= 1) return `$${m.toFixed(a >= 100 ? 0 : d)}M`
  return `$${Math.round(m * 1000)}K`
}
const fmtK = (k) => (k >= 1000 ? `$${(k / 1000).toFixed(2)}M` : `$${k.toFixed(0)}K`)
const fmtB = (b) => (b >= 1000 ? `$${(b / 1000).toFixed(2)}T` : `$${b.toFixed(0)}B`)
const pct = (v, d = 1) => (v == null ? '—' : `${v.toFixed(d)}%`)
const signed = (v, d = 0) => (v == null ? '—' : `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}%`)
const yLabel = (y) => (Number(y) <= 1981 ? `${Math.round(y)} (calendar)` : `FY${Math.round(y)}`)
const inRange = (f) => (y) => y >= Number(f.from) && y <= Number(f.to)
/** Round-year ticks for a numeric year axis (never a tick past the data). */
const xTicks = (lo, hi) => {
  const span = hi - lo
  const step = span > 35 ? 10 : span > 16 ? 5 : span > 7 ? 2 : 1
  const t = []
  for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) t.push(y)
  if (t[0] - lo > step / 2) t.unshift(lo)
  if (hi - t[t.length - 1] > step / 2) t.push(hi)
  return t
}
const LOG_TICKS = [0.01, 0.1, 1, 10, 100, 1000, 10000, 100000, 1000000]
const logTicks = (lo, hi) => LOG_TICKS.filter((t) => t >= lo && t <= hi)
const logDomain = (vals) => {
  const v = vals.filter((x) => x > 0)
  return [Math.pow(10, Math.floor(Math.log10(Math.min(...v)))), Math.pow(10, Math.ceil(Math.log10(Math.max(...v))))]
}

/* ---------------- shared pieces ---------------- */
function MTip({ active, payload, label, format = fmtM }) {
  if (!active || !payload?.length) return null
  const rows = payload.filter((p) => p.value != null)
  return (
    <div className="viz-tip">
      <p className="viz-tip-title">{yLabel(label)}</p>
      {rows.map((p) => (
        <p key={p.dataKey} className="viz-tip-row">
          <i style={{ background: p.color || p.stroke || p.fill }} aria-hidden="true" />
          <span>{p.name}</span>
          <strong>{format(p.value, p)}</strong>
        </p>
      ))}
    </div>
  )
}

/** True on narrow screens, where era labels and decision markers need more room. */
function useNarrow(bp = 760) {
  const [n, setN] = useState(() => typeof window !== 'undefined' && window.innerWidth < bp)
  useEffect(() => {
    const on = () => setN(window.innerWidth < bp)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [bp])
  return n
}

function eraBands(lo, hi, labels = true) {
  return D.ERAS.filter((e) => e.to >= lo && e.from <= hi).map((e, i) => (
    <ReferenceArea key={e.key} x1={Math.max(e.from, lo) - 0.5} x2={Math.min(e.to, hi) + 0.5} ifOverflow="hidden"
      fill={i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.0)'} strokeOpacity={0}
      label={labels ? { value: e.label, position: 'insideTop', fill: INK.muted, fontSize: 11 } : undefined} />
  ))
}

function ScaleToggle({ value, onChange }) {
  return (
    <div className="ms-toggle seg-toggle" role="radiogroup" aria-label="Scale">
      {[['log', 'Log scale'], ['linear', 'Linear']].map(([v, l]) => (
        <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  )
}

function useOpenDecision() {
  const [params, setParams] = useSearchParams()
  return (id) => {
    const p = new URLSearchParams(params)
    p.set('view', 'decisions')
    p.set('focus', id)
    setParams(p)
  }
}

function OutcomeBadge({ o }) {
  const O = D.OUTCOMES[o]
  return <span className={`ms-badge ms-badge--${o}`}><span aria-hidden="true">{O.icon}</span> {O.label}</span>
}

/** Decision markers on the same x-scale as the chart above it; overlapping years stack in lanes. */
function DecisionStrip({ lo, hi, onOpen }) {
  const narrow = useNarrow()
  const rad = narrow ? 8 : 10
  const pts = useMemo(() => {
    const list = D.decisions.filter((d) => d.year >= lo && d.year <= hi).sort((a, b) => a.year - b.year || a.n - b.n)
    const gap = (hi - lo) / (narrow ? 12 : 26)
    const lanes = []
    return list.map((d) => {
      let lane = lanes.findIndex((x) => d.year - x >= gap)
      if (lane === -1) { lanes.push(d.year); lane = lanes.length - 1 } else lanes[lane] = d.year
      return { ...d, x: d.year, lane }
    })
  }, [lo, hi, narrow])
  const laneCount = Math.max(1, ...pts.map((p) => p.lane + 1))
  return (
    <div className="ms-strip">
      <ResponsiveContainer width="100%" height={20 + laneCount * (rad * 2 + 4)}>
        <ScatterChart margin={{ ...M, top: 6, bottom: 4 }}>
          <XAxis type="number" dataKey="x" domain={[lo - 0.5, hi + 0.5]} hide />
          <YAxis type="number" dataKey="lane" domain={[-0.6, laneCount - 0.4]} reversed width={YW} tick={false} axisLine={false} tickLine={false} />
          <Tooltip cursor={false} content={({ active, payload }) => {
            const d = active && payload?.[0]?.payload
            if (!d) return null
            return (
              <div className="viz-tip">
                <p className="viz-tip-title">{d.n}. {d.title}</p>
                <p className="viz-tip-row"><span>{d.when}</span><strong>{D.OUTCOMES[d.outcome].label}</strong></p>
                <p className="viz-tip-row muted"><span>Click to read the decision</span></p>
              </div>
            )
          }} />
          <Scatter data={pts} isAnimationActive={false} onClick={(p) => onOpen(p.id ?? p.payload?.id)}
            shape={(p) => (
              <g style={{ cursor: 'pointer' }} role="button" aria-label={`Decision ${p.payload.n}: ${p.payload.title}`}>
                <circle cx={p.cx} cy={p.cy} r={rad} fill={SURFACE} stroke={OUTCOME_COLOR[p.payload.outcome]} strokeWidth={2} />
                <text x={p.cx} y={p.cy + 3.5} textAnchor="middle" fill={INK.primary} fontSize={narrow ? 9 : 10} fontWeight={600}>{p.payload.n}</text>
              </g>
            )} />
        </ScatterChart>
      </ResponsiveContainer>
      <ul className="ms-strip-key" aria-label="Decision outcome key">
        {Object.entries(D.OUTCOMES).map(([k, o]) => (
          <li key={k}><i style={{ borderColor: OUTCOME_COLOR[k] }} aria-hidden="true" /><span aria-hidden="true">{o.icon}</span> {o.label}</li>
        ))}
        <li className="muted">Numbers match the decision list. Click one to read it.</li>
      </ul>
    </div>
  )
}

/* ================================================================ */
function Overview({ filters }) {
  const [scale, setScale] = useState('log')
  const narrow = useNarrow()
  const openDecision = useOpenDecision()
  const lo = Number(filters.from), hi = Number(filters.to)
  const data = ROWS.filter((r) => inRange(filters)(r.year)).map((r) => ({ year: r.year, revenue: r.revenue }))
  const dom = logDomain(data.map((d) => d.revenue))
  const ipoCagr = D.cagr(R[1986].revenue, LAST.revenue, 40)
  const multiple = LAST.revenue / FIRST.revenue
  const mcap = D.marketCap[D.marketCap.length - 1]
  const mcapPeak = D.marketCap.reduce((a, b) => (b.value > a.value ? b : a))
  const chargeTotal = D.charges.reduce((s, c) => s + c.value, 0)
  const revIn = (a, b) => ROWS.filter((r) => r.year >= a && r.year <= b).reduce((s, r) => s + r.revenue, 0)
  const eraCagr = D.ERAS.slice(1).map((e) => ({ e, v: D.cagr(R[e.from - 1].revenue, R[e.to].revenue, e.to - e.from + 1) }))
  return (
    <>
      <div className="kpis">
        <Kpi label="Revenue · FY2026" value={fmtM(LAST.revenue)} delta={`${signed(LAST.revenueGrowth)} YoY`} />
        <Kpi label="Net income · FY2026" value={fmtM(LAST.netIncome)} delta={`${pct(LAST.netMargin)} net margin`} />
        <Kpi label="Revenue since 1975" value={`${(multiple / 1e6).toFixed(1)}M×`} delta={`${fmtM(FIRST.revenue)} → ${fmtM(LAST.revenue)}`} />
        <Kpi label="Growth a year since the IPO" value={pct(ipoCagr)} delta="Compound, FY1986 to FY2026" />
        <Kpi label="Employees · June 2026" value={D.employees[D.employees.length - 1].value.toLocaleString('en-US')} delta="Full-time" />
        <Kpi label="Market value · Dec 2026" value={fmtB(mcap.value)} delta={`Peak year-end: ${fmtB(mcapPeak.value)} (${mcapPeak.year})`} />
      </div>

      <ChartCard
        title="Revenue from 1975 to 2026, with the decisions that shaped it"
        subtitle={`${yLabel(lo)} to ${yLabel(hi)} · ${scale === 'log' ? 'log scale: each gridline is 10× the one below' : 'linear scale'} · shaded bands are eras`}
        table={{ columns: [{ key: 'year', label: 'Year', format: yLabel }, { key: 'revenue', label: 'Revenue', num: true, format: (v) => fmtM(v, 2) }], rows: data, caption: 'Revenue by year' }}
        footnote={<>Calendar years to 1981, fiscal years (ending 30 June) from 1982. Sources <Cite ids={['h1975', 'ar86', 'wired98', 'fy94', 'ar00', 'ar05', 'ar10', 'ar15', 'ar20', 'ar25', 'ar26']} /></>}
      >
        <div className="ms-chart-tools"><ScaleToggle value={scale} onChange={setScale} /></div>
        <ResponsiveContainer width="100%" height={chartH}>
          <ComposedChart data={data} margin={M}>
            <CartesianGrid {...gridProps} />
            {eraBands(lo, hi, !narrow)}
            <XAxis type="number" dataKey="year" domain={[lo - 0.5, hi + 0.5]} ticks={xTicks(lo, hi)} {...axisProps} />
            {scale === 'log'
              ? <YAxis scale="log" domain={dom} ticks={logTicks(...dom)} allowDataOverflow {...axisProps} width={YW} tickFormatter={(v) => fmtM(v, 0)} />
              : <YAxis {...axisProps} width={YW} tickFormatter={(v) => fmtM(v, 0)} />}
            <Tooltip content={<MTip format={(v) => fmtM(v, 2)} />} />
            <Line dataKey="revenue" name="Revenue" stroke={SERIES[0]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
        <DecisionStrip lo={lo} hi={hi} onOpen={openDecision} />
      </ChartCard>

      <div className="grid-2">
        <div className="card insights">
          <h3>Executive insights</h3>
          <Insight n="01" title="Seven orders of magnitude">
            From {fmtM(FIRST.revenue)} of BASIC sales in 1975 to {fmtM(LAST.revenue)} in FY2026: about {(multiple / 1e6).toFixed(0)} million times. Since the 1986 IPO revenue has compounded at {pct(ipoCagr)} a year for 40 years. <Cite ids={['h1975', 'ar86', 'ar26']} />
          </Insight>
          <Insight n="02" title="Three engines, one at a time">
            Licensing DOS to the PC industry, then Windows plus Office, then the cloud. Each era’s growth came from a platform Microsoft owned. The years in between ({eraCagr[1].e.label}) grew {pct(eraCagr[1].v)} a year against {pct(eraCagr[0].v)} before; the cloud lifted it back to {pct(eraCagr[2].v)} on a base almost four times larger.
          </Insight>
          <Insight n="03" title="Misses were survivable">
            The write-offs and fines disclosed in the 10-Ks add up to {fmtM(chargeTotal)}, about {pct(chargeTotal / revIn(2008, 2016) * 100)} of the revenue earned in FY2008 to FY2016 when they were booked. Owning cash-rich platforms let Microsoft absorb bets that would have sunk smaller firms. <Cite ids={['ar10', 'ar12inc', 'ar15', 'ar20']} />
          </Insight>
          <Insight n="04" title="It missed mobile, then won the next shift">
            Zune, Windows Phone and Nokia failed; Azure, started in 2008 while those bets were live, passed $100B of revenue in FY2026. <Cite ids={['ar15', 'fy26call']} />
          </Insight>
        </div>
        <div className="card prose">
          <h3>Analyst’s read</h3>
          <p>Microsoft’s history is not a straight line up. Its best decisions shared one pattern: <strong>own the layer everyone else builds on</strong> (DOS under the PC makers, Windows and Office under business computing, Azure under cloud and AI) and license it widely.</p>
          <p>Its worst decisions came when it tried to <strong>copy a rival’s winning product</strong> late (Zune against the iPod, Bing against Google search, Windows Phone and Nokia against the iPhone) instead of finding the next layer.</p>
          <p>The turnaround after 2014 came from accepting that Windows was no longer the centre: Office on the iPad, open source, and a cloud that runs anything. The views on the left walk through the numbers and each decision, with sources.</p>
        </div>
      </div>
    </>
  )
}

/* ================================================================ */
function Growth({ filters }) {
  const [scale, setScale] = useState('log')
  const narrow = useNarrow()
  const lo = Number(filters.from), hi = Number(filters.to)
  const data = ROWS.filter((r) => inRange(filters)(r.year)).map((r) => ({ year: r.year, revenue: r.revenue, netIncome: r.netIncome, growth: r.revenueGrowth, margin: r.netMargin }))
  const dom = logDomain(data.flatMap((d) => [d.revenue, d.netIncome]).filter((v) => v != null))
  const declines = ROWS.filter((r) => r.revenueGrowth != null && r.revenueGrowth < 0)
  const legend = [{ key: 'revenue', label: 'Revenue', color: SERIES[0], line: true }, { key: 'netIncome', label: 'Net income', color: SERIES[1], line: true }]
  const marginRows = data.filter((d) => d.margin != null)
  const peak = ROWS.filter((r) => r.netMargin != null).reduce((a, b) => (b.netMargin > a.netMargin ? b : a))
  const added26 = LAST.revenue - R[2025].revenue
  const late = ROWS.filter((r) => r.year >= 2018)
  const dbl = late.filter((r) => r.revenueGrowth >= 10)
  const beatYear = ROWS.filter((r) => r.revenue < added26).pop()
  return (
    <>
      <ChartCard
        title="Revenue and net income"
        subtitle={`USD · ${scale === 'log' ? 'log scale, so equal slopes mean equal growth rates' : 'linear scale'} · net income disclosed from FY1982`}
        legend={<Legend items={legend} />}
        table={{ columns: [{ key: 'year', label: 'Year', format: yLabel }, { key: 'revenue', label: 'Revenue', num: true, format: (v) => fmtM(v, 2) }, { key: 'netIncome', label: 'Net income', num: true, format: (v) => fmtM(v, 2) }], rows: data }}
        footnote={<>Sources <Cite ids={['ar86', 'arincen', 'fy94', 'ar99', 'ar00', 'ar02', 'ar05', 'ar10', 'ar15', 'ar20', 'ar22', 'ar25', 'ar26']} /></>}
      >
        <div className="ms-chart-tools"><ScaleToggle value={scale} onChange={setScale} /></div>
        <ResponsiveContainer width="100%" height={chartH}>
          <LineChart data={data} margin={M}>
            <CartesianGrid {...gridProps} />
            {eraBands(lo, hi, !narrow)}
            <XAxis type="number" dataKey="year" domain={[lo - 0.5, hi + 0.5]} ticks={xTicks(lo, hi)} {...axisProps} />
            {scale === 'log'
              ? <YAxis scale="log" domain={dom} ticks={logTicks(...dom)} allowDataOverflow {...axisProps} width={YW} tickFormatter={(v) => fmtM(v, 0)} />
              : <YAxis {...axisProps} width={YW} tickFormatter={(v) => fmtM(v, 0)} />}
            <Tooltip content={<MTip format={(v) => fmtM(v, 2)} />} />
            <Line dataKey="revenue" name="Revenue" stroke={SERIES[0]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} isAnimationActive={false} />
            <Line dataKey="netIncome" name="Net income" stroke={SERIES[1]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} connectNulls={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid-2">
        <ChartCard
          title="Revenue growth, year on year"
          subtitle="% change on the previous year"
          table={{ columns: [{ key: 'year', label: 'Year', format: yLabel }, { key: 'growth', label: 'Growth', num: true, format: (v) => signed(v, 1) }], rows: data.filter((d) => d.growth != null) }}
          footnote={`Axis capped at 100%: ${ROWS.filter((r) => r.revenueGrowth > 100).map((r) => `${yLabel(r.year)} ${signed(r.revenueGrowth)}`).join(", ")} run off the top (exact values in the table view). 1981→1982 mixes a calendar and a fiscal year; FY1995 and FY2016 are affected by restatements.`}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <BarChart data={data.filter((d) => d.growth != null)} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis type="number" dataKey="year" domain={[Math.max(lo, 1976) - 0.5, hi + 0.5]} ticks={xTicks(Math.max(lo, 1976), hi)} {...axisProps} />
              <YAxis {...axisProps} width={YW} tickFormatter={(v) => `${v}%`} ticks={[-20, 0, 20, 40, 60, 80, 100]} domain={[-20, 100]} allowDataOverflow />
              <ReferenceLine y={0} stroke={INK.muted} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<MTip format={(v) => signed(v, 1)} />} />
              <Bar dataKey="growth" name="Revenue growth" fill={SERIES[0]} radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard
          title="Net margin"
          subtitle="Net income ÷ revenue"
          table={{ columns: [{ key: 'year', label: 'Year', format: yLabel }, { key: 'margin', label: 'Net margin', num: true, format: (v) => pct(v) }], rows: marginRows }}
          footnote="Dips mark one-off charges: FY2002 (investment losses), FY2012 (aQuantive), FY2015 (Nokia), FY2018 (US tax reform, $13.7B)."
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <LineChart data={marginRows} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis type="number" dataKey="year" domain={[Math.max(lo, 1982) - 0.5, hi + 0.5]} ticks={xTicks(Math.max(lo, 1982), hi)} {...axisProps} />
              <YAxis {...axisProps} width={YW} domain={[0, 50]} ticks={[0, 10, 20, 30, 40, 50]} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<MTip format={(v) => pct(v)} />} />
              <Line dataKey="margin" name="Net margin" stroke={SERIES[2]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="card prose">
        <h3>How the growth happened</h3>
        <p><strong>1977 to 1990: hypergrowth from licensing.</strong> Each new hardware maker that licensed BASIC, then MS-DOS, added revenue at almost no extra cost. Revenue compounded at {pct(D.cagr(R[1982].revenue, R[1990].revenue, 8), 0)} a year from FY1982 to FY1990, when Microsoft crossed $1B.</p>
        <p><strong>1990 to 2000: Windows and Office compound.</strong> Windows 3.0 and Windows 95 put a graphical PC on every desk, and Office rode on top. Net margin rose above 30% and peaked at {pct(peak.netMargin)} in {yLabel(peak.year)}.</p>
        <p><strong>2001 to 2014: big, slow and expensive.</strong> Revenue still more than tripled, but growth slowed to single digits in several years, and revenue fell {declines.filter((d) => d.year > 2000 && d.year <= 2014).map((d) => `${Math.abs(d.revenueGrowth).toFixed(1)}% in ${yLabel(d.year)}`).join(' and ')}. Write-offs for aQuantive and Nokia show up as margin dips.</p>
        <p><strong>2015 to 2026: the cloud re-accelerates.</strong> Growth was in double digits in {dbl.length} of the {late.length} years from FY2018 to FY2026 (the exception: {late.filter((r) => r.revenueGrowth < 10).map((r) => `${yLabel(r.year)}, ${pct(r.revenueGrowth)}`).join('; ')}), and FY2026 added {fmtM(added26)} of revenue in a single year, more than the whole company earned in {yLabel(beatYear.year)}.</p>
      </div>
    </>
  )
}

/* ================================================================ */
function Value() {
  const narrow = useNarrow()
  const idx = useMemo(() => D.ipoIndex(), [])
  const now = idx[idx.length - 1]
  const peak99 = D.marketCap.find((m) => m.year === 1999)
  const low = D.marketCap.filter((m) => m.year > 1999 && m.year < 2013).reduce((a, b) => (b.value < a.value ? b : a))
  const back = D.marketCap.find((m) => m.year > 1999 && m.value > peak99.value)
  const ann = D.cagr(1000, now.value, 2026 - 1986 + 0.75)
  return (
    <>
      <div className="kpis">
        <Kpi label="$1,000 at the 1986 IPO" value={`$${(now.value / 1e6).toFixed(2)}M`} delta="Price only, Dec 2026" note="Dividends not included" />
        <Kpi label="Compound price gain" value={pct(ann)} delta="A year, 1986 to 2026" />
        <Kpi label="1999 peak to trough" value={signed((low.value / peak99.value - 1) * 100)} delta={`$${peak99.value.toFixed(0)}B (1999) → $${low.value.toFixed(0)}B (${low.year})`} />
        <Kpi label="Years to beat the 1999 peak" value={`${back.year - 1999}`} delta={`Passed in ${back.year}`} />
      </div>
      <div className="grid-2">
        <ChartCard
          title="Market value at year end"
          subtitle="USD · calendar years · 2026 is the December value"
          table={{ columns: [{ key: 'year', label: 'Year' }, { key: 'value', label: 'Market value', num: true, format: fmtB }], rows: D.marketCap }}
          footnote={<>Milestones: first $1T in April 2019, $3T in 2024, $4T on 31 July 2025. Sources <Cite ids={['cmcmcap', 'alj25', 'bs25']} /></>}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <BarChart data={D.marketCap} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} interval={4} />
              <YAxis {...axisProps} width={YW} domain={[0, 4000]} ticks={[0, 1000, 2000, 3000, 4000]} tickFormatter={(v) => (v ? `$${v / 1000}T` : '$0')} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={({ active, payload, label }) => (active && payload?.length ? (
                <div className="viz-tip"><p className="viz-tip-title">End of {label}</p><p className="viz-tip-row"><i style={{ background: SERIES[0] }} /><span>Market value</span><strong>{fmtB(payload[0].value)}</strong></p></div>
              ) : null)} />
              <Bar dataKey="value" name="Market value" fill={SERIES[0]} radius={[3, 3, 0, 0]} maxBarSize={16} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard
          title="What $1,000 at the IPO became"
          subtitle="Log scale · share-price changes compounded each year · excludes dividends"
          table={{ columns: [{ key: 'year', label: 'Year', format: (y) => (y < 1986 ? 'IPO, Mar 1986' : `End of ${y}`) }, { key: 'value', label: 'Value', num: true, format: (v) => `$${Math.round(v).toLocaleString('en-US')}` }], rows: idx }}
          footnote={<>1986 is measured from the first trading day; 2026 to mid-December. Source <Cite ids={['cmcprice']} /></>}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <LineChart data={idx} margin={M}>
              <CartesianGrid {...gridProps} />
              {eraBands(1986, 2026, !narrow)}
              <XAxis type="number" dataKey="year" domain={[1985.5, 2026.5]} ticks={xTicks(1986, 2026)} {...axisProps} />
              <YAxis scale="log" domain={[1000, 1e7]} ticks={[1000, 10000, 100000, 1e6, 1e7]} {...axisProps} width={YW} tickFormatter={(v) => (v >= 1e6 ? `$${v / 1e6}M` : `$${v / 1000}K`)} />
              <Tooltip content={<MTip format={(v) => `$${Math.round(v).toLocaleString('en-US')}`} />} />
              <Line dataKey="value" name="Value of $1,000" stroke={SERIES[3]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="card prose">
        <h3>Reading the market</h3>
        <p><strong>The market priced the platform, not the profits.</strong> Revenue grew in every year from FY2000 to FY2008, yet the market value fell from ${peak99.value.toFixed(0)}B at the end of 1999 to ${low.value.toFixed(0)}B at the end of {low.year}. Investors were discounting the end of the PC era and Microsoft’s failure to find the next one.</p>
        <p><strong>The re-rating came with the cloud.</strong> It took until {back.year} to pass the 1999 peak, and the value grew about {(D.marketCap.find((m) => m.year === 2025).value / D.marketCap.find((m) => m.year === 2013).value).toFixed(0)}-fold from the end of 2013 to the end of 2025 as Azure and Office 365 turned one-off licences into recurring revenue.</p>
      </div>
    </>
  )
}

/* ================================================================ */
function People({ filters }) {
  const lo = Number(filters.from), hi = Number(filters.to)
  const emp = D.employees.filter((e) => inRange(filters)(e.year))
  const rd = D.rnd.filter((e) => inRange(filters)(e.year)).map((e) => ({ year: e.year, value: e.value, share: (e.value / R[e.year].revenue) * 100 }))
  const rpe = D.employees.filter((e) => e.year >= 1982 && inRange(filters)(e.year)).map((e) => ({ year: e.year, value: (R[e.year].revenue * 1e6) / e.value / 1000 }))
  const e26 = D.employees[D.employees.length - 1]
  const e25 = D.employees.find((e) => e.year === 2025)
  const rpe05 = (R[2005].revenue * 1e6) / D.employees.find((e) => e.year === 2005).value
  const rpe26 = (LAST.revenue * 1e6) / e26.value
  const rpeFirst = rpe[0], rpeLast = rpe[rpe.length - 1]
  const xDom = (a) => [Math.max(lo, a) - 0.5, hi + 0.5]
  return (
    <>
      <div className="kpis">
        <Kpi label="Employees · 2026" value={e26.value.toLocaleString('en-US')} delta="77,000 in product R&D" />
        <Kpi label="R&D · FY2026" value={fmtM(D.rnd[D.rnd.length - 1].value)} delta={`${pct(D.rnd[D.rnd.length - 1].value / LAST.revenue * 100)} of revenue`} />
        <Kpi label="Revenue per employee · FY2026" value={`$${((LAST.revenue * 1e6) / e26.value / 1e6).toFixed(2)}M`} delta={`FY1986: $${((R[1986].revenue * 1e6) / 1153 / 1000).toFixed(0)}K`} />
        <Kpi label="Headcount change · 2025 to 2026" value={signed((e26.value / e25.value - 1) * 100, 1)} delta={`Revenue ${signed(LAST.revenueGrowth)} in the same year`} />
      </div>
      <div className="grid-2">
        <ChartCard
          title="Full-time employees"
          subtitle="Year end · dots are reported years; lines join them"
          table={{ columns: [{ key: 'year', label: 'Year' }, { key: 'value', label: 'Employees', num: true, format: (v) => v.toLocaleString('en-US') }], rows: emp }}
          footnote={<>Sources <Cite ids={['h1976', 'h1982', 'wired98', 'k95', 'k00', 'ar05emp', 'ar10emp', 'ar15', 'ar20', 'ar22', 'ar25', 'ar26']} /></>}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <LineChart data={emp} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis type="number" dataKey="year" domain={xDom(1976)} ticks={xTicks(Math.max(lo, 1976), hi)} {...axisProps} />
              <YAxis {...axisProps} width={YW} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}K` : v)} />
              <Tooltip content={<MTip format={(v) => v.toLocaleString('en-US')} />} />
              <Line dataKey="value" name="Employees" stroke={SERIES[0]} strokeWidth={2} dot={{ r: 3, fill: SERIES[0], stroke: SURFACE, strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard
          title="Revenue per employee"
          subtitle="USD thousands · revenue ÷ year-end headcount"
          table={{ columns: [{ key: 'year', label: 'Year' }, { key: 'value', label: 'Revenue per employee', num: true, format: fmtK }], rows: rpe }}
          footnote={rpe.length > 1 ? `${fmtK(rpeFirst.value)} in ${rpeFirst.year} to ${fmtK(rpeLast.value)} in ${rpeLast.year}.` : null}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <LineChart data={rpe} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis type="number" dataKey="year" domain={xDom(1982)} ticks={xTicks(Math.max(lo, 1982), hi)} {...axisProps} />
              <YAxis {...axisProps} width={YW} tickFormatter={(v) => (v ? fmtK(v) : '$0')} />
              <Tooltip content={<MTip format={fmtK} />} />
              <Line dataKey="value" name="Revenue per employee" stroke={SERIES[2]} strokeWidth={2} dot={{ r: 3, fill: SERIES[2], stroke: SURFACE, strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="grid-2">
        <ChartCard
          title="Research and development spending"
          subtitle="USD · fiscal years · disclosed from FY1993"
          table={{ columns: [{ key: 'year', label: 'Year' }, { key: 'value', label: 'R&D', num: true, format: (v) => fmtM(v) }, { key: 'share', label: '% of revenue', num: true, format: (v) => pct(v) }], rows: rd }}
          footnote={<>From FY2003 R&D includes stock-based compensation. Sources <Cite ids={['k95', 'ar97', 'ar00inc', 'ar02', 'ar05inc', 'ar07inc', 'ar10inc', 'ar12inc', 'ar15', 'ar17', 'ar20', 'ar22', 'ar25', 'ar26']} /></>}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <BarChart data={rd} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="year" {...axisProps} interval={4} />
              <YAxis {...axisProps} width={YW} tickFormatter={(v) => fmtM(v, 0)} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<MTip format={(v) => fmtM(v)} />} />
              <Bar dataKey="value" name="R&D" fill={SERIES[0]} radius={[3, 3, 0, 0]} maxBarSize={16} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard
          title="R&D as a share of revenue"
          subtitle="R&D ÷ revenue, same year"
          table={{ columns: [{ key: 'year', label: 'Year' }, { key: 'share', label: '% of revenue', num: true, format: (v) => pct(v) }], rows: rd }}
          footnote="FY1995 to FY1997 use restated revenue, so those shares are slightly lower than first reported."
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <LineChart data={rd} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis type="number" dataKey="year" domain={xDom(1993)} ticks={xTicks(Math.max(lo, 1993), hi)} {...axisProps} />
              <YAxis {...axisProps} width={YW} domain={[0, 25]} ticks={[0, 5, 10, 15, 20, 25]} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<MTip format={(v) => pct(v)} />} />
              <Line dataKey="share" name="R&D share" stroke={SERIES[4]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="card prose">
        <h3>What the people numbers say</h3>
        <p>Headcount grew with revenue until the mid-2000s, when R&D reached about 15% of revenue. Since then revenue has grown much faster than staff: revenue per employee went from ${(rpe05 / 1000).toFixed(0)}K in FY2005 to ${(rpe26 / 1e6).toFixed(2)}M in FY2026, as subscriptions and cloud services scaled without matching hiring.</p>
        <p>FY2026 is the clearest case. Revenue rose {pct(LAST.revenueGrowth, 0)} while full-time headcount fell by about {((e25.value - e26.value) / 1000).toFixed(0)},000, and R&D grew only 9%. Much of the investment has moved from people to data centres (see decision 23).</p>
      </div>
    </>
  )
}

/* ================================================================ */
function Decisions() {
  const [params] = useSearchParams()
  const focus = params.get('focus')
  const [outcome, setOutcome] = useState('all')
  const [era, setEra] = useState('all')
  const list = D.decisions.filter((d) => (outcome === 'all' || d.outcome === outcome) && (era === 'all' || D.eraOf(d.year).key === era))
  const counts = Object.fromEntries(Object.keys(D.OUTCOMES).map((k) => [k, D.decisions.filter((d) => d.outcome === k).length]))

  useEffect(() => {
    if (!focus) return
    // Wait for the view's entry animation, then glide to the card; keep correcting
    // (instantly) while the layout above it settles, for up to ~5 seconds.
    let last = -1, n = 0, iv = 0
    const step = () => {
      n += 1
      const el = document.getElementById(`dec-${focus}`)
      const moving = Math.abs(window.scrollY - last) > 1
      last = window.scrollY
      if (el && !moving) {
        const off = el.getBoundingClientRect().top - 96
        if (Math.abs(off) > 12) window.scrollTo({ top: window.scrollY + off, behavior: n === 1 && !live.reducedMotion ? 'smooth' : 'auto' })
      }
      if (n > 30) clearInterval(iv)
    }
    const t = setTimeout(() => { last = window.scrollY; step(); iv = setInterval(step, 160) }, 650)
    return () => { clearTimeout(t); clearInterval(iv) }
  }, [focus])

  return (
    <>
      <div className="kpis">
        {Object.entries(D.OUTCOMES).map(([k, o]) => (
          <Kpi key={k} label={o.label} value={counts[k]} delta={<span className={`ms-badge ms-badge--${k}`}><span aria-hidden="true">{o.icon}</span> {k === 'win' ? 'Created lasting value' : k === 'mixed' ? 'Gains and real costs' : k === 'miss' ? 'Written off or abandoned' : 'Outcome not known yet'}</span>} />
        ))}
      </div>
      <div className="filters ms-filters" role="group" aria-label="Filter decisions">
        <div className="filter">
          <span className="filter-label">Outcome</span>
          {[['all', 'All'], ...Object.entries(D.OUTCOMES).map(([k, o]) => [k, o.label])].map(([k, l]) => (
            <button key={k} className="chip" aria-pressed={outcome === k} onClick={() => setOutcome(k)}>{k !== 'all' && <i style={{ background: OUTCOME_COLOR[k] }} />}{l}</button>
          ))}
        </div>
        <div className="filter">
          <span className="filter-label">Era</span>
          {[['all', 'All'], ...D.ERAS.map((e) => [e.key, e.label])].map(([k, l]) => (
            <button key={k} className="chip" aria-pressed={era === k} onClick={() => setEra(k)}>{l}</button>
          ))}
        </div>
      </div>
      <p className="ms-note muted">“What they saw” separates what is documented (memos, announcements, contemporary reporting) from the analyst’s read, which is marked. Revenue “then and three years later” is context, not proof that the decision caused the change.</p>
      <ol className="ms-timeline">
        {list.map((d) => {
          const y0 = Math.min(d.year, 2026), y3 = Math.min(d.year + 3, 2026)
          const r0 = R[y0].revenue, r3 = R[y3].revenue
          return (
            <li key={d.id} id={`dec-${d.id}`} className={`ms-dec ms-dec--${d.outcome} ${focus === d.id ? 'is-focus' : ''}`}>
              <div className="ms-dec-rail">
                <span className="ms-dec-n mono" style={{ borderColor: OUTCOME_COLOR[d.outcome] }}>{d.n}</span>
                <span className="ms-dec-when mono">{d.when}</span>
              </div>
              <article className="card ms-dec-card">
                <header className="ms-dec-head">
                  <div>
                    <p className="mono muted ms-dec-era">{D.eraOf(d.year).label} · {d.when}</p>
                    <h3>{d.title}</h3>
                  </div>
                  <OutcomeBadge o={d.outcome} />
                </header>
                <div className="ms-dec-grid">
                  <section><h4>The decision</h4><p>{d.decision}</p></section>
                  <section><h4>What they saw</h4><p>{d.saw}</p></section>
                  <section><h4>What it led to</h4><p>{d.result}</p></section>
                </div>
                <footer className="ms-dec-foot">
                  <span className="mono">Revenue {yLabel(y0)}: <strong>{fmtM(r0)}</strong>{y3 > y0 && <> → {yLabel(y3)}: <strong>{fmtM(r3)}</strong> ({signed((r3 / r0 - 1) * 100)})</>}</span>
                  <span>Sources <Cite ids={d.src} /></span>
                </footer>
              </article>
            </li>
          )
        })}
        {!list.length && <li className="muted">No decisions match these filters.</li>}
      </ol>
    </>
  )
}

/* ================================================================ */
function Misses() {
  const data = D.charges.map((c) => ({ ...c, name: `${c.label} · FY${c.year}` }))
  const total = D.charges.reduce((s, c) => s + c.value, 0)
  const lessons = [
    { t: 'Late copies lose', d: 'Zune came five years after the iPod, Bing after Google had most of search, Windows Phone after the iPhone and Android. Each copied a rival that already owned the ecosystem.', ids: ['fortzune', 'eweekbing', 'cwnokia'] },
    { t: 'Buying share does not buy a position', d: 'aQuantive ($6.3B) and Nokia (about $7.9B) were both written off almost entirely within one to five years of closing.', ids: ['dbaq', 'ar12inc', 'ar15', 'cwnokia'] },
    { t: 'Scope kills schedules', d: 'Longhorn tried to rebuild several layers of Windows at once, had to be reset in 2004 and shipped as Vista about three years late.', ids: ['wcvista', 'wikivista'] },
    { t: 'Admitting it fast is a strength', d: 'Nadella wrote off Nokia about 15 months after the deal closed and redirected the company to the cloud, which later paid for everything.', ids: ['tcnokia', 'cwnokia', 'fy26call'] },
  ]
  return (
    <>
      <div className="grid-2">
        <ChartCard
          title="What the misses and fines cost"
          subtitle={`Charges disclosed in Microsoft’s 10-Ks · USD · total ${fmtM(total)}`}
          table={{ columns: [{ key: 'name', label: 'Charge' }, { key: 'what', label: 'Description' }, { key: 'value', label: 'Amount', num: true, format: (v) => fmtM(v, 2) }], rows: data }}
          footnote={<>Sources <Cite ids={['ar10', 'ar12inc', 'ar15', 'ar20']} /></>}
        >
          <ResponsiveContainer width="100%" height={chartH}>
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 64, left: 8, bottom: 0 }}>
              <CartesianGrid {...gridProps} horizontal={false} vertical />
              <XAxis type="number" {...axisProps} tickFormatter={(v) => fmtM(v, 0)} />
              <YAxis type="category" dataKey="name" {...axisProps} width={170} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={({ active, payload }) => (active && payload?.length ? (
                <div className="viz-tip"><p className="viz-tip-title">{payload[0].payload.what}</p><p className="viz-tip-row"><i style={{ background: SERIES[1] }} /><span>FY{payload[0].payload.year}</span><strong>{fmtM(payload[0].value, 2)}</strong></p></div>
              ) : null)} />
              <Bar dataKey="value" fill={SERIES[1]} radius={[0, 3, 3, 0]} maxBarSize={18} isAnimationActive={false}>
                <LabelList dataKey="value" position="right" fill={INK.secondary} fontSize={12} formatter={(v) => fmtM(v)} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <div className="card insights">
          <h3>Four lessons from the misses</h3>
          {lessons.map((l, i) => (
            <Insight key={l.t} n={String(i + 1).padStart(2, '0')} title={l.t}>{l.d} <Cite ids={l.ids} /></Insight>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="card-head"><div><h3>The missed decisions</h3><p className="muted">From the decision list · see <em>The 23 Decisions</em> for the full write-up</p></div></div>
        <ul className="risks">
          {D.decisions.filter((d) => d.outcome === 'miss' || d.outcome === 'mixed').map((d) => (
            <li key={d.id} className="risk">
              <OutcomeBadge o={d.outcome} />
              <div><h4>{d.n}. {d.title} <span className="muted mono">({d.when})</span></h4><p>{d.result} <Cite ids={d.src} /></p></div>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/* ================================================================ */
function Eras() {
  const narrow = useNarrow()
  const rows = D.ERAS.map((e) => {
    const startY = e.from === 1975 ? 1975 : e.from - 1
    const n = e.to - startY
    const yrs = ROWS.filter((r) => r.year >= e.from && r.year <= e.to)
    const m = yrs.filter((r) => r.netMargin != null)
    const decs = D.decisions.filter((d) => D.eraOf(d.year).key === e.key)
    return {
      ...e,
      start: R[startY].revenue, end: R[e.to].revenue, cagr: D.cagr(R[startY].revenue, R[e.to].revenue, n),
      margin: m.length ? m.reduce((s, r) => s + r.netMargin, 0) / m.length : null,
      added: R[e.to].revenue - R[startY].revenue,
      wins: decs.filter((d) => d.outcome === 'win').length, misses: decs.filter((d) => d.outcome === 'miss').length, total: decs.length,
      startLabel: yLabel(startY),
    }
  })
  return (
    <>
      <div className="card">
        <div className="card-head"><div><h3>Four eras side by side</h3><p className="muted">Whole fiscal years · growth measured from the year before each era began</p></div></div>
        <DataTable
          caption="Eras compared"
          columns={[
            { key: 'label', label: 'Era' }, { key: 'range', label: 'Years' }, { key: 'lead', label: 'Led by' },
            { key: 'cagr', label: 'Growth / yr', num: true, format: (v) => pct(v) },
            { key: 'added', label: 'Revenue added', num: true, format: (v) => fmtM(v) },
            { key: 'margin', label: 'Avg margin', num: true, format: (v) => pct(v) },
            { key: 'dec', label: 'Decisions ▲ / ▼', num: true },
          ]}
          rows={rows.map((r) => ({ ...r, range: `${r.from} to ${r.to}`, dec: `${r.total} (${r.wins} / ${r.misses})` }))}
        />
        <p className="footnote">Decisions ▲ / ▼: total in the era (paid off / missed). The first era starts from 1975 calendar sales; average net margin covers years with disclosed net income (from FY1982).</p>
      </div>
      <div className="grid-2">
        <ChartCard
          title="Revenue growth a year, by era"
          subtitle="Compound annual growth rate"
          table={{ columns: [{ key: 'label', label: 'Era' }, { key: 'cagr', label: 'Growth a year', num: true, format: (v) => pct(v) }], rows }}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={rows} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="label" {...axisProps} interval={0} tickFormatter={(l) => (narrow ? l.split(' ')[0] : l)} />
              <YAxis {...axisProps} width={YW} scale="sqrt" ticks={[0, 10, 25, 50, 100, 150]} tickFormatter={(v) => `${v}%`} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={({ active, payload }) => (active && payload?.length ? (
                <div className="viz-tip"><p className="viz-tip-title">{payload[0].payload.label}</p><p className="viz-tip-row"><i style={{ background: SERIES[0] }} /><span>Growth a year</span><strong>{pct(payload[0].value)}</strong></p></div>
              ) : null)} />
              <Bar dataKey="cagr" fill={SERIES[0]} radius={[4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                <LabelList dataKey="cagr" position="top" fill={INK.secondary} fontSize={12} formatter={(v) => pct(v)} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="footnote">Square-root scale so the 1970s growth rate does not flatten the rest.</p>
        </ChartCard>
        <ChartCard
          title="Revenue added in each era"
          subtitle="USD · end-of-era revenue minus start"
          table={{ columns: [{ key: 'label', label: 'Era' }, { key: 'added', label: 'Revenue added', num: true, format: (v) => fmtM(v) }], rows }}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={rows} margin={M}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="label" {...axisProps} interval={0} tickFormatter={(l) => (narrow ? l.split(' ')[0] : l)} />
              <YAxis {...axisProps} width={YW} tickFormatter={(v) => fmtM(v, 0)} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={({ active, payload }) => (active && payload?.length ? (
                <div className="viz-tip"><p className="viz-tip-title">{payload[0].payload.label}</p><p className="viz-tip-row"><i style={{ background: SERIES[2] }} /><span>Revenue added</span><strong>{fmtM(payload[0].value)}</strong></p></div>
              ) : null)} />
              <Bar dataKey="added" fill={SERIES[2]} radius={[4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                <LabelList dataKey="added" position="top" fill={INK.secondary} fontSize={12} formatter={(v) => fmtM(v)} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="footnote">Rates fall as the base grows; the dollars added tell the opposite story.</p>
        </ChartCard>
      </div>
      <div className="card prose">
        <h3>Reading the eras</h3>
        <p>Growth rates fall in every era because the base gets bigger, so the two charts need to be read together. The Ballmer years grew more slowly than the eras on either side, yet still added {fmtM(rows[2].added)} of revenue; the cloud era added {fmtM(rows[3].added)}, more than every earlier era combined.</p>
        <p>The difference shows in the decision record: the devices and services era holds {rows[2].misses} of the {D.decisions.filter((d) => d.outcome === 'miss').length} misses, while the Nadella era’s decisions mostly built on one platform, Azure, instead of chasing rivals’ products.</p>
      </div>
    </>
  )
}

/* ================================================================ */
function Methodology() {
  return (
    <div className="card prose prose--wide">
      <h3>Question</h3>
      <p>{D.meta.question}</p>
      <h3>Approach</h3>
      <ol>
        <li><strong>Build one long series.</strong> Revenue for every year from 1975 to 2026, net income from 1982, plus employees, R&amp;D and market value, each tied to a source.</li>
        <li><strong>Find the turning points.</strong> Years where growth, margin or market value changed direction, matched against what the company did.</li>
        <li><strong>Write up each decision the same way:</strong> what was decided, what the company could see at the time, and what followed, using contemporary documents where they exist.</li>
        <li><strong>Judge the outcome</strong> with a simple, stated scale (below), and keep correlation separate from causation.</li>
      </ol>
      <h3>Outcome scale</h3>
      <ul>
        <li><strong>▲ Paid off:</strong> created a lasting product or revenue line, or a strategic position the company still uses.</li>
        <li><strong>◆ Mixed:</strong> real gains with large costs, or a result that depends on how you weigh them.</li>
        <li><strong>▼ Missed:</strong> abandoned, written off, or clearly behind what was intended.</li>
        <li><strong>● Too early:</strong> recent, with results not yet visible in the numbers.</li>
      </ul>
      <h3>“What they saw”</h3>
      <p>Where a memo, press release or contemporary report states the reasoning, it is used and cited. Where the reasoning is inferred from the circumstances, the text says “Analyst’s read”. Nothing is presented as a quote unless it is one.</p>
      <h3>Definitions</h3>
      <ul>
        <li><strong>Fiscal year:</strong> Microsoft’s year ends on 30 June; FY2026 = July 2025 to June 2026.</li>
        <li><strong>Growth:</strong> (this year ÷ last year) − 1. <strong>Compound growth:</strong> (end ÷ start)<sup>1/years</sup> − 1.</li>
        <li><strong>Net margin:</strong> net income ÷ revenue. <strong>R&amp;D share:</strong> R&amp;D ÷ revenue.</li>
        <li><strong>$1,000 at the IPO:</strong> each calendar year’s share-price change compounded; dividends excluded.</li>
      </ul>
      <h3>Comparability notes</h3>
      <ul>{D.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      <h3>Limitations</h3>
      <ul>
        <li>Segment revenue is not shown: Microsoft has changed its segment definitions several times, so a 50-year segment series would not be comparable.</li>
        <li>Outcome labels are an analyst’s judgement, explained for each decision; reasonable people can weigh the mixed cases differently.</li>
        <li>This is a historical analysis of reported results, not a valuation or investment recommendation.</li>
      </ul>
    </div>
  )
}

/* ================================================================ */
function Sources() {
  const flat = D.flatDataset()
  const download = () => {
    const csv = ['year,table,metric,value,source', ...flat.map((r) => `${r.year},${r.table},${r.metric},${r.value},${r.source}`)].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'microsoft_case_study_dataset.csv'
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const tables = [
    ['income', 'Revenue (1975 to 2026) and net income (1982 to 2026)', 'USD millions'],
    ['people', 'Employees (31 reported years) and R&D (FY1993 to FY2026)', 'count / USD millions'],
    ['market', 'Market value (1996 to 2026) and annual share-price change (1986 to 2026)', 'USD billions / %'],
    ['charges', 'Write-offs and fines disclosed in 10-Ks', 'USD millions'],
  ]
  const groups = [...new Set(D.sources.map((s) => s.group))]
  return (
    <>
      <div className="card">
        <div className="card-head">
          <div><h3>Dataset</h3><p className="muted">{flat.length} data points · {D.decisions.length} decisions · {D.sources.length} sources · last reviewed {D.meta.lastReviewed}</p></div>
          <button className="btn btn--sm" onClick={download}>Download CSV ↓</button>
        </div>
        <DataTable columns={[{ key: 0, label: 'Table' }, { key: 1, label: 'Contents' }, { key: 2, label: 'Unit' }]} rows={tables.map((t) => ({ 0: t[0], 1: t[1], 2: t[2] }))} />
      </div>
      {groups.map((g) => (
        <div className="card" key={g}>
          <div className="card-head"><div><h3>{g === 'Microsoft' ? 'Microsoft filings and records' : g}</h3><p className="muted">{g === 'Microsoft' ? 'Primary sources first' : g === 'Market data' ? 'Market prices and one secondary figure' : 'Used for dates, context and reasoning'}</p></div></div>
          <ol className="sources ms-sources">
            {D.sources.filter((s) => s.group === g).map((s) => (
              <li key={s.id} id={`src-${s.id}`}>
                <span className="mono">[{s.id}]</span>
                <div>
                  <a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a>
                  <p className="muted">Used for: {s.used}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </>
  )
}

export const VIEWS = {
  overview: Overview,
  growth: Growth,
  value: Value,
  people: People,
  decisions: Decisions,
  misses: Misses,
  eras: Eras,
  methodology: Methodology,
  sources: Sources,
}
