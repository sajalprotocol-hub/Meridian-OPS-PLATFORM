import { Fragment } from 'react';
import { ArrowUpRight, ArrowDownRight, Check, ChevronRight, Minus } from 'lucide-react';

interface LandingProps {
  onEnter: () => void;
  onSignup: () => void;
  onDemo: () => void;
  signedIn: boolean;
}

/* ---- Mini console mockup, built from real UI ---- */

function ConsoleMockup() {
  const bars = [42, 58, 49, 66, 61, 74, 68, 81, 77, 90];
  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-hairline bg-obsidian-900/90 shadow-2xl shadow-black/50">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-hairline px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-crimson/60" />
        <span className="h-2 w-2 rounded-full bg-amber/60" />
        <span className="h-2 w-2 rounded-full bg-emerald/60" />
        <span className="num ml-3 text-[10px] text-ink-faint">meridian — operations overview</span>
        <span className="num ml-auto flex items-center gap-1.5 text-[10px] text-emerald">
          <span className="h-1 w-1 rounded-full bg-emerald" /> LIVE
        </span>
      </div>

      <div className="grid grid-cols-12 gap-3 p-4">
        {/* KPI stack */}
        <div className="col-span-7 space-y-3">
          <div className="rounded-lg border border-hairline bg-surface/60 p-3.5">
            <p className="text-[9px] uppercase tracking-[0.18em] text-ink-faint">Monthly recurring revenue</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <p className="num text-xl font-semibold text-ink">$412,640</p>
              <span className="num flex items-center gap-0.5 rounded bg-emerald/10 px-1 py-0.5 text-[9px] text-emerald">
                <ArrowUpRight className="h-2.5 w-2.5" /> 3.6%
              </span>
            </div>
            <div className="mt-2.5 flex h-10 items-end gap-1">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-sm bg-gradient-to-t from-accent/20 to-accent/60"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-hairline bg-surface/60 p-3">
              <p className="text-[9px] uppercase tracking-[0.18em] text-ink-faint">SLA compliance</p>
              <p className="num mt-1 text-lg font-semibold text-emerald">98.2%</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/5">
                <div className="h-full w-[98.2%] rounded-full bg-emerald/80" />
              </div>
            </div>
            <div className="rounded-lg border border-crimson/25 bg-surface/60 p-3">
              <p className="text-[9px] uppercase tracking-[0.18em] text-ink-faint">Critical</p>
              <p className="num mt-1 text-lg font-semibold text-crimson">2</p>
              <p className="num mt-1 text-[9px] text-ink-faint">MTTR 38m · ↓12%</p>
            </div>
          </div>
        </div>

        {/* Ledger rows */}
        <div className="col-span-5 rounded-lg border border-hairline bg-surface/60 p-3">
          <p className="text-[9px] uppercase tracking-[0.18em] text-ink-faint">Operations queue</p>
          <div className="mt-2.5 space-y-2">
            {[
              { id: 'WF-02841', w: 'Order-to-Cash', s: 'ok', t: '18h 22m' },
              { id: 'WF-02848', w: 'Invoice Recon', s: 'risk', t: '42m 10s' },
              { id: 'WF-02855', w: 'Fulfillment Rt', s: 'crit', t: '-00:07:12' },
              { id: 'WF-02862', w: 'Inventory Push', s: 'ok', t: '2d 04h' },
            ].map((r) => (
              <div key={r.id} className="flex items-center gap-2 border-b border-hairline/60 pb-2 last:border-0 last:pb-0">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    r.s === 'ok' ? 'bg-emerald' : r.s === 'risk' ? 'bg-amber' : 'bg-crimson'
                  }`}
                />
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-medium text-ink">{r.w}</p>
                  <p className="num text-[8px] text-ink-faint">{r.id}</p>
                </div>
                <span className={`num ml-auto text-[9px] ${r.s === 'crit' ? 'text-crimson' : r.s === 'risk' ? 'text-amber' : 'text-ink-faint'}`}>
                  {r.t}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Log block ---- */

function LogBlock() {
  const lines: [string, string, string][] = [
    ['02:41:07', 'INFO', 'execution WF-02855 accepted · idempotency key verified'],
    ['02:41:08', 'INFO', 'fetched customer record · Helios Manufacturing (eu-west-2)'],
    ['02:41:09', 'WARN', 'sla budget at 18% — watchdog armed'],
    ['02:41:11', 'ERROR', 'upstream inventory-svc returned 503 on attempt 3 of 5'],
    ['02:41:12', 'INFO', 'escalation path armed → on-call secondary rotation'],
  ];
  return (
    <div className="overflow-hidden rounded-lg border border-hairline bg-obsidian-950/90">
      <div className="border-b border-hairline px-4 py-2">
        <span className="num text-[10px] tracking-widest text-ink-faint">EXECUTION LOG — TAIL -F</span>
      </div>
      <div className="space-y-1.5 p-4">
        {lines.map(([ts, lvl, msg], i) => (
          <p key={i} className="num text-[11px] leading-relaxed">
            <span className="text-ink-faint/70">{ts}</span>{' '}
            <span className={lvl === 'ERROR' ? 'text-crimson' : lvl === 'WARN' ? 'text-amber' : 'text-ink-muted'}>
              {lvl.padEnd(5)}
            </span>{' '}
            <span className="text-ink-muted">{msg}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

/* ---- Client logo ticker ---- */

const CLIENT_LOGOS = [
  'HELIOS MFG',
  'NORTHWIND',
  'ATLAS FREIGHT',
  'VANTAGE RETAIL',
  'SOLSTICE ENERGY',
  'BLUEPEAK',
  'IRONWOOD',
  'CASCADE FOODS',
  'JUNIPER & CO',
  'MERIDIAN HEALTH',
];

function LogoTicker() {
  const row = [...CLIENT_LOGOS, ...CLIENT_LOGOS];
  return (
    <section className="overflow-hidden border-b border-hairline py-8">
      <p className="num mb-6 text-center text-[9px] tracking-[0.24em] text-ink-faint">
        TRUSTED BY ENGINEERING &amp; OPERATIONS TEAMS AT
      </p>
      <div className="relative">
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-obsidian-950 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-obsidian-950 to-transparent" />
        <div className="flex w-max animate-marquee items-center gap-16 pr-16 hover:[animation-play-state:paused]">
          {row.map((name, i) => (
            <span
              key={`${name}-${i}`}
              className="num whitespace-nowrap text-sm tracking-[0.14em] text-ink-faint transition-colors duration-200 hover:text-accent"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Pricing: hairline editorial rows ---- */

const TIERS = [
  {
    n: 'S',
    name: 'Starter',
    price: '$0',
    cadence: '/ month',
    blurb: 'For a first operations team proving the workflow.',
    features: ['1 workspace', 'Up to 5 operators', '7-day telemetry retention', 'Live SLA queue & ticker', 'Community support'],
    cta: 'Start free',
    featured: false,
  },
  {
    n: 'M',
    name: 'Scale',
    price: '$490',
    cadence: '/ month',
    blurb: 'For teams running revenue-critical workflows daily.',
    features: [
      'Unlimited workspaces',
      'Up to 50 operators',
      '90-day telemetry retention',
      'Anomaly detection & SLA watchdog',
      'RFC 7807 diagnostics & inspector',
      'Priority support — 4h response',
    ],
    cta: 'Start with Scale',
    featured: true,
  },
  {
    n: 'E',
    name: 'Enterprise',
    price: 'Custom',
    cadence: ' — annual',
    blurb: 'For fleets with audit, residency, and volume needs.',
    features: [
      'Unlimited operators',
      'Unlimited retention',
      'SSO / SAML & SCIM provisioning',
      'Dedicated environment & region pinning',
      '99.99% uptime SLA with credits',
      'Named solutions engineer',
    ],
    cta: 'Talk to us',
    featured: false,
  },
];

interface PricingProps {
  onSignup: () => void;
}

function Pricing({ onSignup }: PricingProps) {
  return (
    <section className="border-b border-hairline">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            Priced like the product works
          </h2>
          <span className="num hidden text-[10px] tracking-[0.2em] text-ink-faint sm:block">03 / PRICING</span>
        </div>
        <p className="num mt-4 text-[11px] tracking-[0.14em] text-ink-faint">
          PER WORKSPACE — MONTHLY, NO SETUP FEES, CANCEL ANY TIME
        </p>

        <div className="mt-12">
          {TIERS.map((t, i) => (
            <article
              key={t.name}
              className={`group relative grid grid-cols-12 gap-4 border-t border-hairline py-10 transition-colors duration-300 hover:bg-white/[0.015] ${
                i === TIERS.length - 1 ? 'border-b' : ''
              }`}
            >
              {t.featured && (
                <span className="absolute inset-y-0 left-0 w-px bg-accent" />
              )}
              {/* tier index + name */}
              <div className="col-span-12 sm:col-span-3">
                <p className={`num text-sm ${t.featured ? 'text-accent' : 'text-ink-faint'} transition-colors group-hover:text-accent`}>
                  {t.n}
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-ink">{t.name}</h3>
                {t.featured && (
                  <span className="num mt-2 inline-block rounded-sm border border-accent/40 bg-accent/10 px-2 py-0.5 text-[9px] tracking-[0.18em] text-accent">
                    MOST TEAMS
                  </span>
                )}
              </div>

              {/* price */}
              <div className="col-span-12 sm:col-span-3">
                <p className="num text-3xl font-semibold tracking-tight text-ink">
                  {t.price}
                  <span className="text-sm font-normal text-ink-faint">{t.cadence}</span>
                </p>
                <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-ink-muted">{t.blurb}</p>
              </div>

              {/* features */}
              <ul className="col-span-12 space-y-2 sm:col-span-4 sm:col-start-8">
                {t.features.map((f) => (
                  <li key={f} className="flex items-baseline gap-2.5 text-xs text-ink-muted">
                    <span className={`h-1 w-1 shrink-0 translate-y-[-2px] rounded-full ${t.featured ? 'bg-accent' : 'bg-ink-faint/50'}`} />
                    {f}
                  </li>
                ))}
              </ul>

              {/* cta */}
              <div className="col-span-12 flex items-end sm:col-span-2 sm:col-start-11 sm:justify-end">
                <button
                  onClick={onSignup}
                  className={`group/btn flex items-center gap-1.5 whitespace-nowrap rounded-md px-5 py-2.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    t.featured
                      ? 'bg-accent text-white shadow-lg shadow-accent/20 hover:bg-accent-soft'
                      : 'border border-hairline bg-surface/50 text-ink hover:border-accent/40 hover:bg-accent/10'
                  }`}
                >
                  {t.cta}
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="num mt-8 text-[10px] tracking-[0.16em] text-ink-faint">
          ALL TIERS INCLUDE THE FULL CONSOLE — LIMITS APPLY TO RETENTION &amp; SEATS, NOT CAPABILITIES
        </p>

        {/* ---- Comparison matrix ---- */}
        <div className="mt-20">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-xl font-semibold tracking-tight text-ink">Compare tiers in detail</h3>
            <span className="num hidden text-[9px] tracking-[0.2em] text-ink-faint sm:block">FIG. 03 — SPEC SHEET</span>
          </div>

          <div className="scrollbar-thin mt-8 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr>
                  <th className="num w-[34%] pb-4 pr-4 align-bottom text-[9px] font-normal tracking-[0.2em] text-ink-faint">
                    CAPABILITY
                  </th>
                  {(['Starter', 'Scale', 'Enterprise'] as const).map((name) => (
                    <th key={name} className="pb-4 pl-6 align-bottom">
                      <span
                        className={`font-display block text-sm font-semibold tracking-tight ${
                          name === 'Scale' ? 'text-accent' : 'text-ink'
                        }`}
                      >
                        {name}
                      </span>
                      {name === 'Scale' && (
                        <span className="num mt-1 block text-[8px] tracking-[0.18em] text-accent/70">MOST TEAMS</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((group) => (
                  <Fragment key={group.group}>
                    {/* group header row */}
                    <tr>
                      <td
                        colSpan={4}
                        className="num border-t border-hairline pb-2.5 pt-6 text-[9px] tracking-[0.2em] text-accent-soft"
                      >
                        {group.group}
                      </td>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.feature} className="group/row transition-colors duration-200 hover:bg-accent/[0.04]">
                        <td className="border-t border-hairline/60 py-3.5 pr-4 text-xs text-ink-muted">
                          {row.feature}
                        </td>
                        {[row.starter, row.scale, row.enterprise].map((cell, ci) => (
                          <td key={ci} className="border-t border-hairline/60 py-3.5 pl-6">
                            {cell === true ? (
                              <Check className="h-3.5 w-3.5 text-accent" />
                            ) : cell === false ? (
                              <Minus className="h-3.5 w-3.5 text-ink-faint/50" />
                            ) : (
                              <span className="num text-xs text-ink">{cell}</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
                {/* final CTA row */}
                <tr>
                  <td className="border-t border-hairline" />
                  {['Start free', 'Start with Scale', 'Talk to us'].map((cta, i) => (
                    <td key={cta} className="border-t border-hairline py-6 pl-6">
                      <button
                        onClick={onSignup}
                        className={`whitespace-nowrap rounded-md px-4 py-2 text-[11px] font-semibold transition-all duration-200 active:scale-95 ${
                          i === 1
                            ? 'bg-accent text-white hover:bg-accent-soft'
                            : 'border border-hairline bg-surface/50 text-ink hover:border-accent/40 hover:bg-accent/10'
                        }`}
                      >
                        {cta}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---- Comparison data ---- */

type Cell = boolean | string;

const COMPARISON: { group: string; rows: { feature: string; starter: Cell; scale: Cell; enterprise: Cell }[] }[] = [
  {
    group: 'CORE PLATFORM',
    rows: [
      { feature: 'Executive KPI band & MRR hero', starter: true, scale: true, enterprise: true },
      { feature: 'Revenue & fulfillment analytics', starter: true, scale: true, enterprise: true },
      { feature: 'Operations queue (search, sort, filter)', starter: true, scale: true, enterprise: true },
      { feature: 'Live telemetry feed', starter: true, scale: true, enterprise: true },
      { feature: 'Cmd+K command palette', starter: true, scale: true, enterprise: true },
    ],
  },
  {
    group: 'SEATS & WORKSPACES',
    rows: [
      { feature: 'Operators included', starter: '5', scale: '50', enterprise: 'Unlimited' },
      { feature: 'Workspaces', starter: '1', scale: 'Unlimited', enterprise: 'Unlimited' },
      { feature: 'Role-based access control', starter: false, scale: true, enterprise: true },
      { feature: 'SCIM user provisioning', starter: false, scale: false, enterprise: true },
    ],
  },
  {
    group: 'TELEMETRY & RETENTION',
    rows: [
      { feature: 'Telemetry retention', starter: '7 days', scale: '90 days', enterprise: 'Unlimited' },
      { feature: 'Anomaly detection & SLA watchdog', starter: false, scale: true, enterprise: true },
      { feature: 'Execution log depth', starter: '24 hours', scale: '30 days', enterprise: 'Unlimited' },
      { feature: 'Custom metric exports', starter: false, scale: '10 / mo', enterprise: 'Unlimited' },
    ],
  },
  {
    group: 'INCIDENT RESPONSE',
    rows: [
      { feature: 'Inspector with RFC 7807 payloads', starter: true, scale: true, enterprise: true },
      { feature: 'Resolve / escalate actions', starter: true, scale: true, enterprise: true },
      { feature: 'On-call escalation routing', starter: false, scale: true, enterprise: true },
      { feature: 'Webhook & PagerDuty integration', starter: false, scale: true, enterprise: true },
      { feature: 'Dedicated incident channel', starter: false, scale: false, enterprise: true },
    ],
  },
  {
    group: 'SECURITY & SUPPORT',
    rows: [
      { feature: 'SSO / SAML', starter: false, scale: false, enterprise: true },
      { feature: 'Audit log access', starter: false, scale: '90 days', enterprise: 'Unlimited' },
      { feature: 'Region pinning & data residency', starter: false, scale: false, enterprise: true },
      { feature: 'Uptime SLA', starter: '—', scale: '99.9%', enterprise: '99.99% + credits' },
      { feature: 'Support response', starter: 'Community', scale: '4h priority', enterprise: 'Named engineer, 1h' },
    ],
  },
];

/* ---- Page ---- */

const CAPABILITIES = [
  {
    n: '01',
    title: 'Revenue & fulfillment velocity',
    body: 'Dual-axis analytics compare actual operational output against the fiscal target baseline hour by hour. Anomalies are flagged inline, not buried in a report.',
    meta: 'RECHARTS · DUAL AXIS · ANOMALY FLAGS',
  },
  {
    n: '02',
    title: 'Live SLA accounting',
    body: 'Every execution in the queue carries a real countdown. At-risk and breached workstreams surface themselves before the customer call comes in.',
    meta: '30S TICK · SEMANTIC STATUS · BREACH DETECTION',
  },
  {
    n: '03',
    title: 'Telemetry with receipts',
    body: 'A chronological event stream with W3C trace IDs and source attribution. Acknowledge an incident once and the state cascades across every view.',
    meta: 'TRACE IDS · ONE-CLICK ACK · STREAMING',
  },
  {
    n: '04',
    title: 'Surgical incident response',
    body: 'Open any workflow to read its execution logs, walk its timeline, and inspect the raw RFC 7807 problem payload. Resolve or escalate in a single action — KPIs recalculate immediately.',
    meta: 'RFC 7807 · RESOLVE / ESCALATE · LIVE RECALC',
  },
];

const TICKER = [
  ['UPTIME', '99.98%'],
  ['EXEC/24H', '128,440'],
  ['MEDIAN MTTR', '38m'],
  ['FLEET P99', '612ms'],
  ['ERROR RATE', '0.14%'],
  ['QUEUE DEPTH', '14'],
];

export default function Landing({ onEnter, onSignup, onDemo, signedIn }: LandingProps) {
  return (
    <div className="min-h-screen bg-obsidian-950">
      {/* ── Top bar: mono index nav ── */}
      <header className="landing-header border-b border-hairline">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-lg font-semibold tracking-tight text-ink">Meridian</span>
            <span className="num hidden text-[10px] tracking-[0.2em] text-ink-faint sm:block">OPS/PLATFORM — EST. 2026</span>
          </div>
          <nav className="hidden items-center gap-7 lg:flex">
            <span className="num text-[11px] text-ink-faint">01 <span className="text-ink-muted">Capabilities</span></span>
            <span className="num text-[11px] text-ink-faint">02 <span className="text-ink-muted">Inside</span></span>
            <span className="num text-[11px] text-ink-faint">03 <span className="text-ink-muted">Pricing</span></span>
            <span className="num text-[11px] text-ink-faint">04 <span className="text-ink-muted">Access</span></span>
          </nav>
          <button
            onClick={onEnter}
            className="group flex items-center gap-1.5 rounded-md border border-hairline bg-surface/50 px-4 py-2 text-xs font-medium text-ink transition-all duration-200 hover:border-accent/40 hover:bg-accent/10 active:scale-95"
          >
            {signedIn ? 'Open dashboard' : 'Request access'}
            <ChevronRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </header>

      {/* ── Hero: left-anchored, offset mockup ── */}
      <section className="landing-hero relative isolate overflow-hidden border-b border-hairline">
        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-6">
            <p className="num inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-accent-soft">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent-soft" />
              OPERATIONS INTELLIGENCE — PRIVATE BETA
            </p>
            <h1 className="font-display mt-7 text-6xl font-bold leading-[0.94] tracking-[-0.065em] text-ink sm:text-7xl lg:text-[4.6rem] xl:text-[5rem]">
              Know before
              <br />
              <span className="landing-hero-accent">it breaks.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base font-medium leading-relaxed text-ink-muted sm:text-lg">
              See revenue, SLAs, and system health move in real time. Catch the signal early, act
              with confidence, and keep every operation moving.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                onClick={onSignup}
                className="group flex items-center gap-2 rounded-md bg-accent px-7 py-4 text-sm font-bold text-white shadow-xl shadow-accent/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-soft active:scale-[0.98]"
              >
                {signedIn ? 'Return to console' : 'Create your account'}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <button
                onClick={onDemo}
                className="group flex items-center gap-1.5 text-sm font-medium text-ink-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                or explore the live sample-data console
                <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          <div className="relative z-10 lg:col-span-6">
            {/* mono annotation, offset outside the frame */}
            <span className="num absolute -top-5 right-2 hidden text-[9px] tracking-[0.2em] text-ink-faint lg:block">
              FIG. 01 — LIVE CONSOLE
            </span>
            <div className="landing-console-glow lg:translate-x-6 lg:translate-y-2">
              <ConsoleMockup />
            </div>
          </div>
        </div>

        {/* Ticker strip */}
        <div className="relative z-10 border-t border-hairline bg-obsidian-900/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-stretch gap-y-2 px-6">
            {TICKER.map(([label, value], i) => (
              <div
                key={label}
                className={`flex items-baseline gap-2.5 py-3.5 pr-8 ${i !== 0 ? 'border-l border-hairline pl-8' : ''}`}
              >
                <span className="num text-[9px] tracking-[0.18em] text-ink-faint">{label}</span>
                <span className="num text-xs font-semibold text-ink">{value}</span>
              </div>
            ))}
            <div className="ml-auto hidden items-center gap-2 border-l border-hairline pl-8 md:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute h-full w-full animate-pulse-dot rounded-full bg-emerald" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald" />
              </span>
              <span className="num text-[9px] tracking-[0.18em] text-ink-faint">FEED SYNCED 43MS AGO</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Client logos: mono marquee ── */}
      <LogoTicker />

      {/* ── Capabilities: numbered editorial rows ── */}
      <section className="border-b border-hairline">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              What the console does
            </h2>
            <span className="num hidden text-[10px] tracking-[0.2em] text-ink-faint sm:block">01 / CAPABILITIES</span>
          </div>

          <div className="mt-12">
            {CAPABILITIES.map((c, i) => (
              <article
                key={c.n}
                className={`group grid grid-cols-12 gap-4 border-t border-hairline py-9 transition-colors duration-300 hover:bg-accent/[0.03] ${
                  i === CAPABILITIES.length - 1 ? 'border-b' : ''
                }`}
              >
                <p className="num col-span-2 text-sm text-ink-faint transition-colors group-hover:text-accent-soft sm:col-span-1">
                  {c.n}
                </p>
                <h3 className="font-display col-span-10 text-lg font-bold tracking-tight text-ink sm:col-span-4 sm:text-xl">
                  {c.title}
                </h3>
                <div className="col-span-12 sm:col-span-6 sm:col-start-7">
                  <p className="text-sm leading-relaxed text-ink-muted">{c.body}</p>
                  <p className="num mt-3 text-[9px] tracking-[0.18em] text-ink-faint">{c.meta}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Inside: asymmetric deep-dive ── */}
      <section className="border-b border-hairline">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="num hidden text-[10px] tracking-[0.2em] text-ink-faint sm:block">02 / INSIDE</span>
            <h2 className="font-display mt-4 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              When something breaks,
              <br />
              you'll know why.
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-muted">
              Breached executions open into a full diagnostic view: structured logs, an execution
              timeline, and the raw problem payload — the same RFC 7807 document your API emits —
              side by side.
            </p>
            <div className="mt-8 space-y-3">
              {[
                ['SLA watchdog', 'arms at 20% budget remaining'],
                ['Escalation', 'one click to the on-call rotation'],
                ['Recalculation', 'KPIs, queue, and feed update live'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-3 border-b border-hairline pb-3">
                  <span className="num w-24 shrink-0 text-[10px] uppercase tracking-[0.16em] text-accent-soft">{k}</span>
                  <span className="text-xs text-ink-muted">{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7 lg:pt-14">
            <span className="num mb-3 block text-right text-[9px] tracking-[0.2em] text-ink-faint">FIG. 02 — TAIL OF WF-02855</span>
            <LogBlock />
          </div>
        </div>
      </section>

      {/* ── Pricing: hairline editorial rows ── */}
      <Pricing onSignup={onSignup} />

      {/* ── Access: closing CTA ── */}
      <section>
        <div className="mx-auto max-w-6xl px-6 py-24">
          <span className="num text-[10px] tracking-[0.2em] text-ink-faint">04 / ACCESS</span>
          <div className="mt-6 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <h2 className="font-display max-w-xl text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Stop operating on
              <br />
              yesterday's numbers.
            </h2>
            <div className="lg:pb-1.5 lg:text-right">
              <button
                onClick={onSignup}
                className="group flex items-center gap-2 rounded-md bg-accent px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all duration-200 hover:bg-accent-soft active:scale-[0.98]"
              >
                {signedIn ? 'Open dashboard' : 'Get started'}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <p className="num mt-3 text-[10px] tracking-[0.18em] text-ink-faint">
                SETUP UNDER A MINUTE — <span className="text-emerald"><ArrowDownRight className="inline h-3 w-3" /> MTTR -12%</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-sm font-semibold text-ink">Meridian</span>
            <span className="num text-[10px] tracking-[0.2em] text-ink-faint">OPS/PLATFORM</span>
          </div>
          <p className="num text-[10px] tracking-[0.18em] text-ink-faint">
            © 2026 — ALL TELEMETRY SIMULATED IN PREVIEW
          </p>
        </div>
      </footer>
    </div>
  );
}
