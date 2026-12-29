import { Fragment, useMemo, useState } from 'react';
import { budgetOverview, seasonCalc, ASSUMPTION_LABEL, DEBT, type PlanAssumptions, liquidityForecast, payrollOf, CATEGORY_LABEL, CATEGORY_HINT, INCOME, EXPENSE, formatMonth, formatDate, type LedgerCategory, compOf, seasonLabel, subLabel, frameUse,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';
import { BackerCard } from './Backers.tsx';
import { BudgetRow } from '../../components/BudgetRow.tsx';
import { BACKER, CONFIG, boardCharacter, patienceLabel, riskLabel, TASK_LABEL, goalName, licenceCheck, levelOfClub, LICENCE, calcSpread } from '@ehm/core';

/** P-09 E10 (E49): Notausgang in der Notlage – Verträge auflösen, verhandelt oder erzwungen */
function EmergencyExit() {
  const { world, club, emergencyRelease } = useStore();
  if (!club?.lead || club.lead.stage < 3 || club.finances.balance >= 0) return null;
  const roster = world.players.filter((p) => p.contract?.clubId === club.id).sort((a, b) => b.contract!.salary - a.contract!.salary).slice(0, 8);
  return (
    <div className="card small" data-tour="fin-exit">
      <h3>Notausgang</h3>
      <p className="muted">Notlage: Der Vorstand erlaubt Vertragsauflösungen in der Saison. Verhandelt kostet die Hälfte des Restgehalts, wenn der Spieler zustimmt; erzwungen kostet mehr und schadet dem Ruf bei Spielern über Jahre.</p>
      {roster.map((p) => (
        <div key={p.id} className="row-between">
          <span>{p.firstName} {p.lastName} · {euro(p.contract!.salary)}/Saison bis {p.contract!.untilSeason + 1}</span>
          <span className="sp-actions"><button className="btn small" onClick={() => emergencyRelease(p.id, false)}>verhandeln</button><button className="btn small" onClick={() => emergencyRelease(p.id, true)}>erzwingen</button></span>
        </div>
      ))}
    </div>
  );
}

/** P-09 E11 (K-12): Krisenschritte des Managers in Stufe 2 und höher – Gehaltsverzicht erbitten, Notprogramm im Betrieb */
function CrisisSteps() {
  const { world, club, crisisWaiver, savingsProgram } = useStore();
  if (!club?.lead || club.lead.stage < 2) return null;
  const asked = club.finances.rescue?.season === world.season && club.finances.rescue.waiverShare > 0;
  return (
    <div className="card small" data-tour="fin-crisis">
      <h3>Krisenschritte</h3>
      <p className="muted">Der Vorstand sieht den Verein in der Krise. Jetzt tragen Mannschaft und Geschäftsstelle Einschnitte mit – beides kostet Stimmung, bringt aber sofort Luft.</p>
      <div className="row-between">
        <span>Mannschaft um Gehaltsverzicht bis Saisonende bitten (jeder entscheidet selbst)</span>
        <button className="btn small" disabled={asked} onClick={() => crisisWaiver()}>{asked ? 'schon gefragt' : 'bitten'}</button>
      </div>
      <div className="row-between">
        <span>Notprogramm in der Geschäftsstelle (Marketing runter, Läden und Medienteam ruhen)</span>
        <button className="btn small" onClick={() => savingsProgram()}>starten</button>
      </div>
    </div>
  );
}

/** P-09 (E49): Maßstab des Vorstands – Polster-Ziel und Tilgungspfad, Saisonziel (vorläufig/endgültig), Auftrag, Charakter */
function BoardView() {
  const { world, club } = useStore();
  const L = club?.lead;
  if (!club || !L) return null;
  const ch = boardCharacter(club);
  const stage = ['im Plan', 'Warnung', 'Krise', 'Notlage', 'Sanierungsfall'][L.stage];
  return (
    <div className="st-row small" data-tour="fin-board">
      <p>
        <b>Vorstand</b> ({patienceLabel(ch.patience)}, {riskLabel(ch.risk)}): Polster zum Saisonende {euro(L.lower)} bis {euro(L.upper)}
        {L.path != null ? <> · Tilgungspfad: Konto Saisonende mindestens {euro(L.path)}</> : null}
        {' · '}Lage: <b>{stage}</b>
        {' · '}Saisonziel {goalName(world, club.id, club.seasonGoal ?? 'survival')} ({L.goalFinal ? 'endgültig' : 'vorläufig bis Ende August'})
        {L.task && L.task.season === club.lead!.season ? <> · Auftrag: {TASK_LABEL[L.task.id]}</> : null}
      </p>
    </div>
  );
}

/** Aufstiegslizenz (E4.17): Stand heute je Bedingung – nur, wenn es eine höhere Spielklasse gibt */
function LicenceView() {
  const { world, club } = useStore();
  if (!club) return null;
  const level = levelOfClub(world, club.id);
  if (!world.leagues.some((l) => l.playable && l.level === level - 1)) return null;
  const c = licenceCheck(world, club.id);
  const first = !club.finances.history?.length;
  const max = 1 + LICENCE.MAX_OVERRUN;
  const rows: [string, boolean, string][] = [
    ['Konto zum Saisonende im Plus', c.balance >= LICENCE.MIN_BALANCE, `Hochrechnung ohne Playoffs ${euro(c.balance)}`],
    ['Gehaltsrahmen eingehalten', first || c.payRatio <= max, first ? 'zählt in der ersten Saison noch nicht' : `${Math.round(c.payRatio * 100)} %, erlaubt bis ${Math.round(max * 100)} %`],
    ['Gästekabine der höheren Liga', c.away, c.away ? 'Stufe reicht' : `Stufe ${c.awayNeed} nötig – Ausbau unter Stadion & Gelände`],
  ];
  return (
    <section className="card" data-tour="fin-licence">
      <h3>Aufstiegslizenz: <span className={c.ok ? 'win' : 'loss'}>{c.ok ? 'erfüllt' : 'gefährdet'}</span></h3>
      {rows.map(([label, ok, note]) => <div key={label} className="row-between small"><span>{ok ? '✓' : '✗'} {label}</span><b className={ok ? '' : 'loss'}>{note}</b></div>)}
      <p className="muted small">Stand heute. Geprüft wird, sobald der Meister feststeht. Ohne Lizenz steigt der nächste Verein mit Lizenz auf.</p>
    </section>
  );
}

const mio = (v: number) => `${(v / 1e6).toFixed(2).replace('.', ',')} Mio €`;

export function Finances() {
  const { world, club } = useStore();
  /** gewählte frühere Saison (W-09); null = laufende Saison */
  const [past, setPast] = useState<number | null>(null);
  const forecast = useMemo(() => (club ? liquidityForecast(world, club.id) : []), [world, club]);
  const overview = useMemo(() => (club ? budgetOverview(world, club.id) : null), [world, club]);
  if (!club) return null;
  const history = club.finances.history ?? [];
  const picker = history.length > 0 && (
    <div className="segmented fin-seasons" role="tablist" aria-label="Saison">
      <button className={past === null ? 'on' : ''} onClick={() => setPast(null)}>{seasonLabel(world.season)} (laufend)</button>
      {[...history].reverse().map((h) => <button key={h.season} className={past === h.season ? 'on' : ''} onClick={() => setPast(h.season)}>{seasonLabel(h.season)}</button>)}
    </div>
  );
  const shownPast = past !== null ? history.find((h) => h.season === past) : undefined;
  if (shownPast) return <div className="stack">{picker}<PastSeason h={shownPast} prev={history.find((x) => x.season === shownPast.season - 1)} /></div>;
  const f = club.finances;
  const pay = payrollOf(world, club.id);
  const payroll = pay.players + pay.perks + pay.staff;
  const usage = frameUse(world, club);
  const granted = Math.min(club.lead?.approved ?? 0, Math.max(0, payroll - f.salaryBudget));
  const totals = new Map<LedgerCategory, number>();
  for (const m of f.ledger) for (const [k, v] of Object.entries(m.items)) totals.set(k as LedgerCategory, (totals.get(k as LedgerCategory) ?? 0) + v);
  const inc = INCOME.reduce((s, k) => s + (totals.get(k) ?? 0), 0);
  const exp = EXPENSE.reduce((s, k) => s + (totals.get(k) ?? 0), 0);
  const end = forecast[forecast.length - 1];
  const comp = compOf(world, club.id)!;

  return (
    <div className="stack">
      {picker}
      <section className="kpis" data-tour="fin-kpis">
        <div className="kpi"><span>Kontostand</span><strong className={f.balance < 0 ? 'loss' : ''}>{euro(f.balance)}</strong></div>
        <div className="kpi"><span>Hochrechnung Saisonende</span><strong className={overview && overview.endBalance < 0 ? 'loss' : ''}>{overview ? euro(overview.endBalance) : end ? euro(end.balance) : '–'}</strong></div>
        <div className="kpi"><span>Ergebnis bisher</span><strong className={inc + exp < 0 ? 'loss' : 'win'}>{euro(inc + exp)}</strong></div>
        <div className="kpi"><span>Etat</span><strong>{mio(f.budget)}</strong></div>
      </section>

      {overview && <SeasonCalc ov={overview} />}

      {club.profile !== 'development' && club.profile !== 'promoted' && <BackerCard />}

      <section className="card" data-tour="fin-liquidity">
        <h3>Liquidität</h3>
        <LiquidityChart data={forecast} today={world.date.slice(0, 7)} />
        <p className="muted small">Linie: Kontostand (gestrichelt = Prognose). Balken: Monatsergebnis.</p>
      </section>

      <section className="card" data-tour="fin-payroll">
        <h3>Gehaltsetat</h3>
        <BudgetRow label="Spieler" hint={`Gehälter ${euro(pay.players)}, Nebenleistungen ${euro(pay.perks)}`} used={pay.players + pay.perks} budget={f.salaryBudget - f.staffBudget} />
        <BudgetRow label="Staff" used={pay.staff} budget={f.staffBudget} />
        <div className="row-between small"><span>Gesamt / Rahmen</span><b>{euro(payroll)} / {euro(f.salaryBudget)}</b></div>
        <div className="meter big"><div className={usage > 1 ? 'over' : ''} style={{ width: `${Math.min(100, usage * 100)}%` }} /></div>
        <p className="muted small">Der Vorstand achtet auf die Summe: Was beim Staff übrig ist, darfst du für Spieler ausgeben und umgekehrt.</p>
        {granted > 0 && <p className="muted small">Davon hat der Vorstand {euro(granted)} zusätzlich bewilligt – das zählt nicht als Überziehung.</p>}
        {usage > 1 && <p className="small loss">Etat {usage < 1.01 ? 'knapp' : `um ${Math.round((usage - 1) * 100)} %`} überzogen – kostet monatlich Vorstandsvertrauen.</p>}
        <p className="muted small">Wechselfrist für Sofortverpflichtungen: {formatDate(comp.transferDeadline)}</p>
      </section>

      <LicenceView />

      <section className="card flush" data-tour="fin-ledger">
        <h3 className="card-title">Einnahmen & Ausgaben (Saison)</h3>
        {overview && <LedgerTable heads={['Ist bisher', 'Hochrechnung', 'Plan', 'Vorjahr']} result
          rows={overview.rows.filter((r) => r.cat !== 'reserve').map((r) => ({ cat: r.cat as LedgerCategory, vals: [r.actual, r.projection, r.plan, r.prev], parts: r.parts.map((p) => ({ key: p.key, vals: [p.actual, p.projection, p.plan, p.prev] })) }))} />}
        <p className="muted small pad">Sponsoring {euro(f.sponsorIncome)} und Medien {euro(f.mediaIncome)} pro Saison, monatlich verbucht.</p>
      </section>
    </div>
  );
}

/** Eine Zeile der GuV: Werte je Spalte (null = „–“) und Kostenarten mit denselben Spalten */
interface GlRow { cat: LedgerCategory; vals: (number | null)[]; parts: { key: string; vals: (number | null)[] }[] }

/** Kostenarten aus Ist und Vorjahr (abgeschlossene Saison): Rest ohne Zuordnung als „übrige“ */
function pastParts(total: number, act: Record<string, number> | undefined, prevTotal: number | null, prev: Record<string, number> | undefined): GlRow['parts'] {
  if (!act && !prev) return [];
  const keys = [...new Set([...Object.keys(act ?? {}), ...Object.keys(prev ?? {})])];
  const sum = (r?: Record<string, number>) => Object.values(r ?? {}).reduce((t, v) => t + v, 0);
  const parts = keys.map((key) => ({ key, vals: [act?.[key] ?? 0, prev ? prev[key] ?? 0 : null] as (number | null)[] }));
  const ra = act ? total - sum(act) : 0, rp = prev && prevTotal != null ? prevTotal - sum(prev) : 0;
  if (Math.abs(ra) >= 2500 || Math.abs(rp) >= 2500) parts.push({ key: 'other', vals: [ra, prev ? rp : null] });
  return parts.filter((x) => x.vals.some((v) => v)).sort((a, b) => Math.abs(b.vals[0] ?? 0) - Math.abs(a.vals[0] ?? 0));
}

/**
 * GuV mit aufklappbaren Posten (A-18/A-25): „+“ vor jedem Posten zeigt seine Kostenarten (z. B. Staff je Rolle, Sponsoren je Partner,
 * Nachwuchs je Bereich) in denselben Spalten – Ist gegen Plan und Vorjahr –, dazu eine kurze Erklärung, wovon der Posten abhängt.
 */
function LedgerTable({ heads, rows, result }: { heads: string[]; rows: GlRow[]; result?: boolean }) {
  const [open, setOpen] = useState<Set<LedgerCategory>>(new Set());
  const toggle = (k: LedgerCategory) => setOpen((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const byCat = new Map(rows.map((r) => [r.cat, r]));
  const total = (cats: LedgerCategory[], i: number) => {
    const vs = cats.map((k) => byCat.get(k)?.vals[i]);
    return vs.every((v) => v == null) ? null : vs.reduce<number>((t, v) => t + (v ?? 0), 0);
  };
  const cell = (v: number | null, cls = '') => <td className={`num ${cls}`}>{v == null ? '–' : euro(v)}</td>;
  const line = (k: LedgerCategory, cls: string) => {
    const r = byCat.get(k);
    if (!r || r.vals.every((v) => !v)) return null;
    const on = open.has(k);
    return [
      <tr key={k} className={`gl-row${on ? ' open' : ''}`} onClick={() => toggle(k)}>
        <td><button className="gl-toggle" aria-expanded={on} aria-label={on ? 'Zuklappen' : 'Aufklappen'} />{CATEGORY_LABEL[k]}</td>
        {r.vals.map((v, i) => <Fragment key={i}>{cell(v, i === 0 ? cls : 'muted')}</Fragment>)}
      </tr>,
      on && CATEGORY_HINT[k] && <tr key={`${k}-h`} className="gl-hint"><td colSpan={heads.length + 1} className="muted small">{CATEGORY_HINT[k]}</td></tr>,
      on && (r.parts.length
        ? r.parts.map((p) => <tr key={`${k}-${p.key}`} className="gl-part"><td>{subLabel(p.key)}</td>{p.vals.map((v, i) => <Fragment key={i}>{cell(v)}</Fragment>)}</tr>)
        : <tr key={`${k}-n`} className="gl-part"><td colSpan={heads.length + 1} className="muted small">keine weitere Aufteilung</td></tr>),
    ];
  };
  const sumRow = (label: string, cats: LedgerCategory[]) => <tr className="sum"><td><b>{label}</b></td>{heads.map((_, i) => <td key={i} className="num"><b>{total(cats, i) == null ? '–' : euro(total(cats, i)!)}</b></td>)}</tr>;
  return (
    <div className="gl-wrap"><table className="stats gl">
      <thead><tr><th>Posten</th>{heads.map((h) => <th key={h} className="num">{h}</th>)}</tr></thead>
      <tbody>
        {INCOME.map((k) => line(k, 'win'))}
        {sumRow('Einnahmen', INCOME)}
        {EXPENSE.map((k) => line(k, 'loss'))}
        {sumRow('Ausgaben', EXPENSE)}
        {result && sumRow('Ergebnis', [...INCOME, ...EXPENSE])}
      </tbody>
    </table></div>
  );
}

type Hist = NonNullable<ReturnType<typeof useStore>['club']>['finances']['history'][number];

/** Abschlussbilanz einer früheren Saison (W-09) */
function PastSeason({ h, prev }: { h: Hist; prev?: Hist }) {
  const v = (k: LedgerCategory) => h.items[k] ?? 0;
  const inc = INCOME.reduce((s, k) => s + v(k), 0);
  const exp = EXPENSE.reduce((s, k) => s + v(k), 0);
  const months = h.months ?? [];
  return (
    <>
      <section className="kpis">
        <div className="kpi"><span>Ergebnis</span><strong className={inc + exp < 0 ? 'loss' : 'win'}>{euro(inc + exp)}</strong></div>
        <div className="kpi"><span>Kontostand Saisonende</span><strong className={h.balance < 0 ? 'loss' : ''}>{euro(h.balance)}</strong></div>
        <div className="kpi"><span>Etat</span><strong>{mio(h.budget)}</strong></div>
        <div className="kpi"><span>Gehaltsrahmen</span><strong>{mio(h.salaryBudget)}</strong></div>
      </section>
      <section className="card flush">
        <h3 className="card-title">Abschlussbilanz {seasonLabel(h.season)}</h3>
        <LedgerTable heads={['Ist', 'Vorjahr']} result
          rows={[...INCOME, ...EXPENSE].map((k) => ({ cat: k, vals: [v(k), prev ? prev.items[k] ?? 0 : null], parts: pastParts(v(k), h.details?.[k], prev ? prev.items[k] ?? 0 : null, prev?.details?.[k]) }))} />
      </section>
      {months.length > 0 && (
        <section className="card flush">
          <h3 className="card-title">Monate</h3>
          <table className="stats">
            <thead><tr><th>Monat</th><th className="num">Einnahmen</th><th className="num">Ausgaben</th><th className="num">Ergebnis</th></tr></thead>
            <tbody>{months.map((m) => {
              const i = Object.values(m.items).filter((x) => x > 0).reduce((s, x) => s + x, 0);
              const e = Object.values(m.items).filter((x) => x < 0).reduce((s, x) => s + x, 0);
              return <tr key={m.month}><td>{formatMonth(m.month)}</td><td className="num win">{euro(i)}</td><td className="num loss">{euro(e)}</td><td className={`num ${i + e < 0 ? 'loss' : 'win'}`}>{euro(i + e)}</td></tr>;
            })}</tbody>
          </table>
        </section>
      )}
    </>
  );
}

function LiquidityChart({ data, today }: { data: { month: string; income: number; expense: number; balance: number; actual: boolean }[]; today: string }) {
  if (data.length === 0) return <p className="muted small">Noch keine Daten.</p>;
  const W = 340, H = 170, padL = 6, padR = 6, top = 10, bottom = 24;
  const vals = data.flatMap((d) => [d.balance, d.income + d.expense, 0]);
  const max = Math.max(...vals), min = Math.min(...vals);
  const y = (v: number) => top + ((max - v) / Math.max(1, max - min)) * (H - top - bottom);
  const step = (W - padL - padR) / data.length;
  const x = (i: number) => padL + step * i + step / 2;
  const actual = data.filter((d) => d.actual || d.month <= today);
  const line = (list: typeof data, offset: number) => list.map((d, i) => `${i ? 'L' : 'M'}${x(i + offset).toFixed(1)} ${y(d.balance).toFixed(1)}`).join(' ');
  const splitAt = Math.max(0, actual.length - 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Liquiditätsverlauf">
      <line x1={padL} x2={W - padR} y1={y(0)} y2={y(0)} stroke="var(--line)" strokeWidth="1" />
      {data.map((d, i) => {
        const net = d.income + d.expense;
        const y0 = y(0), y1 = y(net);
        return <rect key={d.month} x={x(i) - step * 0.3} width={step * 0.6} y={Math.min(y0, y1)} height={Math.max(1, Math.abs(y1 - y0))} fill={net >= 0 ? 'var(--good)' : 'var(--goal)'} opacity={d.actual ? 0.8 : 0.35} rx="1.5" />;
      })}
      <path d={line(data.slice(0, splitAt + 1), 0)} fill="none" stroke="var(--ice)" strokeWidth="2" />
      <path d={line(data.slice(splitAt), splitAt)} fill="none" stroke="var(--ice)" strokeWidth="2" strokeDasharray="4 4" />
      {data.map((d, i) => (i % 2 === 0 ? <text key={d.month} x={x(i)} y={H - 6} textAnchor="middle" fontSize="9" fill="var(--muted)">{formatMonth(d.month, true)}</text> : null))}
    </svg>
  );
}

const SIGNED = (v: number) => (v > 0 ? `+${euro(v)}` : euro(v));
type Key = keyof PlanAssumptions;
const KEYS: [Key, string, string][] = [
  ['attendance', 'Zuschauer', 'Faktor auf die erwarteten Zuschauer je Heimspiel (Ticketing, Catering)'],
  ['playoffs', 'Playoffs', 'Zusätzliche Heimspiele in den Playoffs'],
  ['bonus', 'Prämien', 'Punkteprämien der Spieler (und Playoff-Prämie ab Viertelfinale)'],
  ['reserve', 'Transferreserve', 'Geld, das du für Neuverpflichtungen während der Saison zurücklegst'],
];

/** Saisonkalkulation: Annahmen, Plan/Ist/Hochrechnung je Kategorie, Folgen von Schulden (V1.1) */
function SeasonCalc({ ov }: { ov: ReturnType<typeof budgetOverview> }) {
  const { world, club, setSeasonPlan } = useStore();
  const [draft, setDraft] = useState<PlanAssumptions>(ov.assumptions);
  const preview = useMemo(() => (club && !ov.fixed ? seasonCalc(world, club.id, draft) : null), [world, club, draft, ov.fixed]);
  if (!club) return null;
  // Aufsteiger und Ausbildungsvereine haben einen geduldigen Vorstand: Schulden kosten weniger Vertrauen
  const trust = (v: number) => v * (club.profile === 'development' || club.profile === 'promoted' ? BACKER.TOLERANT : 1);
  const change = (k: Key, v: string) => { const a = { ...draft, [k]: v } as PlanAssumptions; setDraft(a); setSeasonPlan(a, false); };
  const label = (c: string) => (c === 'reserve' ? 'Transferreserve' : CATEGORY_LABEL[c as LedgerCategory]);
  const isIncome = (c: string) => INCOME.includes(c as LedgerCategory);
  const deviation = (row: { plan: number; projection: number }) => {
    if (!ov.fixed || !row.plan) return '';
    const d = row.projection - row.plan; // positiv = besser als Plan (Einnahmen höher bzw. Ausgaben geringer)
    const rel = Math.abs(d) / Math.max(1, Math.abs(row.plan));
    return rel < 0.03 ? '' : d > 0 ? 'win' : rel > 0.1 ? 'loss' : 'warn';
  };
  const planResult = preview ? preview.result : ov.plan;
  return (
    <section className="card season-calc" data-tour="season-calc">
      <div className="row-between"><h3>Saisonkalkulation {world.season}/{String(world.season + 1).slice(2)}</h3>
        <span className={`tag ${ov.fixed ? '' : 'warn'}`}>{ov.fixed ? `festgeschrieben am ${formatDate(club.finances.plan!.fixedOn!)}` : 'Entwurf'}</span></div>
      {(ov.frozen || ov.carry > 0) && (
        <div className="alert">
          {ov.frozen && <div><b>Transfersperre:</b> Das Konto liegt unter der Kreditlinie (−{euro(ov.creditLine)}). Neue Spieler können erst wieder verpflichtet werden, wenn es darüber liegt.</div>}
          {ov.carry > 0 && <div><b>Etatkürzung:</b> Wegen des Fehlbetrags der Vorsaison ist der Etat um {euro(ov.carry)} gekürzt.</div>}
          {ov.carry > 0 && ov.paydown > 0 && <div><b>Empfehlung des Vorstands:</b> Tilge zusätzlich etwa {euro(ov.paydown)}. So viel bleibt übrig, wenn der Kader für die Pre-Playoffs reichen soll. Du entscheidest.</div>}
        </div>
      )}
      {!ov.fixed && (
        <>
          <p className="small muted">Lege fest, womit du rechnest. Die Zahlen kommen aus Spielplan, Verträgen, Sponsoren und Stadionpreisen. Festgeschrieben dient der Plan als Maßstab für die ganze Saison.</p>
          <div className="calc-assumptions">
            {KEYS.map(([k, l, tip]) => (
              <label key={k} className="field" data-tip={tip}>
                <span>{l}</span>
                <select value={draft[k]} onChange={(e) => change(k, e.target.value)}>
                  {Object.entries(ASSUMPTION_LABEL[k]).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
            ))}
          </div>
          <p className="small muted">Ticketpreise stellst du unter Verein › Zuschauer ein – sie fließen direkt in die Kalkulation ein.</p>
        </>
      )}
      <div className="kpis calc-kpis">
        <div className="kpi"><span>Plan-Ergebnis</span><strong className={planResult < 0 ? 'loss' : 'win'}>{SIGNED(planResult)}</strong></div>
        <div className="kpi"><span>Ist bisher</span><strong className={ov.actual < 0 ? 'loss' : ''}>{SIGNED(ov.actual)}</strong></div>
        <div className="kpi"><span>Hochrechnung</span><strong className={ov.projection < 0 ? 'loss' : 'win'}>{SIGNED(ov.projection)}</strong></div>
        <div className="kpi"><span>Konto Saisonende</span><strong className={ov.endBalance < 0 ? 'loss' : ''}>{euro(ov.endBalance)}</strong></div>
      </div>
      {(() => {
        const sp = calcSpread(world, club.id, preview ?? seasonCalc(world, club.id, draft));
        return <p className="small muted" data-tour="fin-spread" data-tip="Unsicher sind nur die Zuschauer und was am sportlichen Erfolg hängt: Playoff-Heimspiele, Erfolgsboni der Sponsoren und Prämien der Spieler. Alles andere steht in Verträgen. Ein guter Geschäftsführer schätzt die Zuschauer genauer.">Unsicher sind Zuschauer, Playoffs und Erfolgsboni: Das Ergebnis liegt nach Einschätzung des Geschäftsführers etwa zwischen <b>{SIGNED(sp.low)}</b> und <b>{SIGNED(sp.high)}</b>.</p>;
      })()}
      {club && <BoardView />}
      {club && <CrisisSteps />}
      {club && <EmergencyExit />}
      <table className="stats calc-table">
        <thead><tr><th>Position</th><th>Plan</th><th>Ist</th><th>Hochrechnung</th></tr></thead>
        <tbody>
          {ov.rows.map((row) => {
            const plan = preview ? (row.cat === 'reserve' ? preview.reserve : preview.lines[row.cat as LedgerCategory] ?? 0) : row.plan;
            return (
              <tr key={row.cat} className={isIncome(row.cat) ? 'inc' : 'exp'}>
                <td data-tip={CATEGORY_HINT[row.cat as LedgerCategory]}>{label(row.cat)}</td><td>{euro(plan)}</td><td>{euro(row.actual)}</td><td className={deviation({ plan, projection: row.projection })}>{row.cat === 'reserve' ? '–' : euro(row.projection)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!ov.fixed && <div className="st-row"><button className="btn primary" onClick={() => setSeasonPlan(draft, true)} data-tip="Danach lassen sich die Annahmen in dieser Saison nicht mehr ändern">Kalkulation festschreiben</button></div>}
      <details className="calc-rules small">
        <summary>Was passiert bei Schulden?</summary>
        <ol>
          <li><b>Konto im Minus:</b> {Math.round(DEBT.INTEREST_YEAR * 100)} % Zinsen pro Jahr (monatlich) und jeden Monat −{trust(DEBT.TRUST_NEGATIVE)} % Vorstandsvertrauen, solange der Verein seinen Tilgungspfad verfehlt.</li>
          <li><b>Unter der Kreditlinie</b> (−{euro(ov.creditLine)}): Transfersperre für neue Spieler, −{trust(DEBT.TRUST_BELOW_LINE)} % Vertrauen pro Monat.</li>
          {(
            <>
              <li><b>Saisonende im Minus:</b> Die Schulden werden über etwa drei Saisons getilgt – der Etat der nächsten Saison sinkt um {Math.round(DEBT.CARRY_SHARE * 100)} % der Schulden (Tilgungspfad), auch wenn ein Mäzen das Minus ausgleicht. Wer auf dem Pfad bleibt, ist für den Vorstand in keiner Krise; die Finanznote ist höchstens „schwach“.</li>
              <li><b>Krise</b> (der schlechte Fall reißt das Polster): einmalig −{CONFIG.LEAD.TRUST_ENTER_STAGE2} % Vertrauen, die monatlichen Abzüge fallen dafür weg. Gehaltsverzicht und Notprogramm sind möglich. <b>Notlage</b> (Hochrechnung unter der Kreditlinie, Konto im Minus): Vertragsauflösungen gegen Abfindung.</li>
              <li><b>Saisonbilanz (Mai) im Minus und nicht einmal die Tilgungsrate in Sicht</b> (mit den bestehenden Verträgen): Sanierungsfall. Die Gehälter der neuen Saison müssen bis zum Saisonwechsel deutlich sinken. Gelingt das nicht: Zwangsabstieg, in der untersten Profiliga Insolvenz (Game Over).</li>
            </>
          )}
        </ol>
      </details>
    </section>
  );
}
