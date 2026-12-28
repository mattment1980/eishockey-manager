/**
 * Teststrategie T-10, Stufe 0 (Mess-Code der Simulationsumgebung, keine Spiellogik): Entscheidungsprotokoll (0.4), Nutzungszählung (0.5),
 * Geldfluss-Bilanz (0.6) und Dauerprüfungen (0.7) je Saison. Aufgerufen aus `run.ts`; Ergebnis je Saison unter `t10` im Lauf.
 */
import type { World } from '@ehm/schema';
import { PROBE, fitnessOf, levelOfClub, squadOf, contractSquadOf, clubOf, planCheck, lineupIssues, type ProbeEntry, ROSTER_MIN, posGroup, compOfLeague, regularTable, isHuman } from '@ehm/core';

/** Arten, deren Einzelentscheidungen roh gespeichert werden (wenige je Saison; für „erwartet gegen eingetreten“, Stufe E) */
const RAW = new Set(['keep', 'academy', 'venue', 'coop', 'recall', 'loan', 'release', 'stage']);

export interface T10Season {
  /** Zähler je Art · Option · gewählt/abgelehnt · Grund */
  decisions: Record<string, number>;
  /** Einzelentscheidungen der Arten in RAW */
  raw: (ProbeEntry & { lv: number })[];
  /** Nutzung je Option zum Saisonende (Anzahl Vereine je Stand) */
  usage: Record<string, number>;
  /** Geldfluss je Liga: Buchungsart → Summe der Abschlussbilanz (€); dazu Geld außerhalb des Buchs */
  money: Record<number, Record<string, number>>;
  /** Verletzte Dauerprüfungen (leer = alles in Ordnung) */
  checks: string[];
  /**
   * P-21 (A-31): Kennzahlen für den Bestätigungslauf je Ligaebene (Ebene zu Saisonbeginn) – Vereinsmonate in Eskalationsstufe ≥ 1 / ≥ 2
   * (B-13) und Nachwuchsförderung der abgelaufenen Saison (O-36: Sterne, Auszahlung, Abgabe, Anteil nach Sternen)
   */
  p21?: { stage: Record<number, { months: number; ge1: number; ge2: number }>; fund: Record<number, { n: number; stars: number[]; payout: number; levy: number; starPart: number }>; loanSlots?: Record<number, { young: number; loan: number }> };
}

/** Protokoll für eine neue Saison leeren und einschalten */
export function probeStart(): void { PROBE.on = true; PROBE.log = []; }

/** `level` = Ligaebene der Saison: Nach dem Sommer spielt ein Auf- oder Absteiger schon woanders (A-147) */
export function probeDecisions(w: World, level: (id: string) => number = (id) => (clubOf(w, id) ? levelOfClub(w, id) : 0)): Pick<T10Season, 'decisions' | 'raw'> {
  const decisions: Record<string, number> = {};
  const raw: T10Season['raw'] = [];
  for (const e of PROBE.log) {
    const k = `${e.kind}|${e.option}|${e.chosen ? 'ja' : 'nein'}|${e.reason ?? ''}`;
    decisions[k] = (decisions[k] ?? 0) + 1;
    if (RAW.has(e.kind)) raw.push({ ...e, lv: level(e.club) });
  }
  PROBE.log = [];
  return { decisions, raw };
}

/** Nutzungszählung (0.5): Stand jeder wählbaren Option über alle Vereine mit Spielbetrieb */
export function usageOf(w: World): Record<string, number> {
  const u: Record<string, number> = {};
  const add = (k: string) => { u[k] = (u[k] ?? 0) + 1; };
  for (const c of w.clubs) {
    if (!c.matchplan) continue;
    const lv = levelOfClub(w, c.id);
    const L = `L${lv}`;
    const ac = c.academy;
    add(`${L} akademie.eisflaechen=${ac.rinks}`); add(`${L} akademie.zentrum=${ac.center}`); add(`${L} akademie.wohnen=${ac.housing}`);
    add(`${L} akademie.ausruestung=${ac.equipment}`); add(`${L} akademie.u17=${ac.tiers.u17}`); add(`${L} akademie.u20=${ac.tiers.u20}`);
    add(`${L} akademie.schwerpunkt=${ac.focus}`); add(`${L} akademie.breite=${ac.breadth}`);
    const b = c.business;
    if (b) {
      for (const [k, v] of Object.entries(b.office)) add(`${L} geschaeftsstelle.${k}=${v}`);
      add(`${L} medienteam=${b.media}`); add(`${L} shop.stadt=${b.shops.city}`); add(`${L} shop.online=${b.shops.online}`);
      add(`${L} sicherheit=${b.security}`); add(`${L} reisen=${b.travel}`); add(`${L} ausruestung=${b.equipment}`);
    }
    const v = c.venue;
    if (v) {
      add(`${L} halle.eigentum=${v.ownership}`); add(`${L} halle.komfort=${v.comfort}`);
      for (const [k, n] of Object.entries(v.facilities)) add(`${L} halle.${k}=${n}`);
      add(`${L} halle.logen=${v.blocks.some((x) => (x as { loges?: number }).loges) ? 'ja' : 'nein'}`);
    }
    const t = c.matchplan.tactics;
    for (const [k, x] of Object.entries(t)) add(`${L} taktik.${k}=${x}`);
    if (c.coop) add(`${L} kooperation.eiszeit=${c.coop.ice}`), add(`${L} kooperation.laufzeit=${c.coop.untilSeason - c.coop.fromSeason + 1}`);
    add(`${L} policy=${c.controller.type === 'ai' ? (c.controller as { policy?: { youth?: string } }).policy?.youth ?? 'standard-ki' : 'manager'}`);
  }
  for (const p of w.players) {
    if (!p.contract) continue;
    const cl = p.contract.clauses;
    if (cl.exit) add('vertrag.ausstiegsklausel'); if (cl.relegation) add('vertrag.abstiegsklausel'); if (cl.league !== null) add('vertrag.ligavertrag');
    if (cl.promotionRaise > 0) add('vertrag.aufstiegsplus'); if (cl.relegationCut > 0) add('vertrag.abstiegsminus');
    for (const pr of p.contract.promises) add(`vertrag.versprechen.${pr.type}`);
    if (p.contract.perks) for (const [k, n] of Object.entries(p.contract.perks)) if (n > 0) add(`vertrag.nebenleistung.${k}`);
    if (p.loan) add('foerderlizenz.aktiv');
  }
  return u;
}

/**
 * Geldfluss-Bilanz (0.6) der abgeschlossenen Saison je Liga: alle Buchungsarten der Abschlussbilanz; `_ausserhalb` = Kontostand am Ende
 * minus Kontostand am Ende der Vorsaison minus Summe der Buchungen (Geld, das ohne Buchung entsteht oder verschwindet; ≠ 0 nur bei
 * Ausnahmen wie Neulingen); `_vereine` = Zahl der Vereine mit Bilanz.
 */
export function moneyOf(w: World, season: number): Record<number, Record<string, number>> {
  const out: Record<number, Record<string, number>> = {};
  for (const c of w.clubs) {
    const hist = c.finances.history;
    const i = hist.findIndex((h) => h.season === season);
    if (i < 0) continue;
    const h = hist[i];
    const lv = levelOfClub(w, c.id);
    const m = (out[lv] ??= {});
    let sum = 0;
    for (const [k, v] of Object.entries(h.items)) { m[k] = (m[k] ?? 0) + v; sum += v; }
    m._vereine = (m._vereine ?? 0) + 1;
    if (i > 0) m._ausserhalb = (m._ausserhalb ?? 0) + Math.round(h.balance - hist[i - 1].balance - sum);
    m._konto = (m._konto ?? 0) + h.balance;
  }
  return out;
}

/** Dauerprüfungen (0.7): Rückgabe = verletzte Prüfungen mit Beispiel (leer = in Ordnung) */
/** Spielfähige Aufstellung (keine fremden Spieler im Plan) und Mindestbesetzung je Positionsgruppe (P-27 V7, `ROSTER_MIN`) */
function squadGaps(w: World, clubId: string): [string, string][] {
  const out: [string, string][] = [];
  const issues = lineupIssues(w, clubId, w.date).filter((x) => x.reason === 'nicht im Kader');
  if (issues.length) out.push(['Aufstellung mit Spieler, der nicht für den Verein spielt', `${clubId}: ${issues[0].playerId}`]);
  const squad = squadOf(w, clubId);
  const short = (['G', 'D', 'F'] as const).filter((g) => squad.filter((p) => posGroup(p.position) === g).length < ROSTER_MIN[g]);
  if (short.length) out.push(['Mindestbesetzung unterschritten', `${clubId}: ${short.map((g) => `${g} ${squad.filter((p) => posGroup(p.position) === g).length}/${ROSTER_MIN[g]}`).join(', ')}`]);
  return out;
}

/** Hinweise beim Manager-Verein: Zustände, die er selbst beheben muss (Lücke in der Aufstellung, Mindestbesetzung) – kein Fehler des Spiels (O-68) */
export function managerHints(w: World, when: string): string[] {
  return w.clubs.filter((c) => isHuman(c) && c.matchplan).flatMap((c) => squadGaps(w, c.id).map(([k, ex]) => `${when}: Hinweis Manager: ${k} (${ex})`));
}

export function invariants(w: World, when: string): string[] {
  const bad: string[] = [];
  const note = (k: string, ex: string) => bad.push(`${when}: ${k} (${ex})`);
  const ids = new Set<string>();
  let dup = 0, ghost = 0, expired = 0, nan = 0, loanBad = 0;
  const clubIds = new Set(w.clubs.map((c) => c.id));
  for (const p of w.players) {
    if (ids.has(p.id)) { dup++; if (dup === 1) note('Spieler doppelt', p.id); }
    ids.add(p.id);
    if (p.contract && !clubIds.has(p.contract.clubId)) { ghost++; if (ghost === 1) note('Vertrag bei unbekanntem Verein', `${p.id} → ${p.contract.clubId}`); }
    if (p.contract && p.contract.untilSeason < w.season) { expired++; if (expired === 1) note('abgelaufener Vertrag aktiv', `${p.id} bis ${p.contract.untilSeason}`); }
    const nums = [fitnessOf(p.condition), p.condition.form, p.condition.morale, ...Object.values(p.skater), p.contract?.salary ?? 0];
    if (nums.some((x) => typeof x === 'number' && !Number.isFinite(x))) { nan++; if (nan === 1) note('NaN am Spieler', p.id); }
    if (p.loan && (!p.contract || !clubIds.has(p.loan.clubId) || p.loan.clubId === p.contract.clubId)) { loanBad++; if (loanBad === 1) note('ungültige Förderlizenz', p.id); }
  }
  for (const c of w.clubs) {
    const f = c.finances;
    if (![f.balance, f.budget, f.salaryBudget].every(Number.isFinite)) note('NaN in den Finanzen', c.id);
    if (!c.matchplan) continue;
    // Lücke in der Aufstellung und Mindestbesetzung: beim Manager ein Hinweis (`managerHints`) – er behebt sie selbst (O-68)
    if (!isHuman(c)) for (const [k, ex] of squadGaps(w, c.id)) note(k, ex);
    if (squadOf(w, c.id).filter((p) => p.position === 'G').length < 1) note('Verein ohne Torhüter', c.id);
    const chk = planCheck(w, c.id);
    if (chk && chk.importsOver > 0) note('Ausländergrenze in der Aufstellung überschritten', c.id);
    if (contractSquadOf(w, c.id).length === 0) note('Verein ohne Vertragsspieler', c.id);
  }
  for (const l of w.leagues.filter((x) => x.playable)) {
    // P-27 V7: Vereinszahl je Liga (Sollgröße der Staffel)
    const n = w.clubs.filter((c) => c.leagueId === l.id).length;
    if (l.format.teams && n !== l.format.teams) note('Vereinszahl der Liga falsch', `${l.id}: ${n} statt ${l.format.teams}`);
    // P-27 V7: Tabelle passt zu den Ergebnissen – unabhängig aus den Spielen nachgezählt
    const comp = compOfLeague(w, l.id);
    if (!comp) continue;
    const members = new Set(w.clubs.filter((c) => c.leagueId === l.id).map((c) => c.id));
    const count = new Map<string, { gp: number; gf: number; ga: number; pts: number }>();
    const P = l.format.points;
    let foreign = false;
    for (const f of comp.fixtures) {
      if (f.stage !== 'regular' || !f.result || (!members.has(f.home) && !members.has(f.away))) continue;
      if (members.has(f.home) !== members.has(f.away)) { if (!foreign) note('Spiel mit Verein außerhalb der Liga', `${l.id}: ${f.id}`); foreign = true; continue; }
      const [h, a] = f.result.score;
      const ot = f.result.decidedIn !== 'REG';
      if (h === a) note('Spiel ohne Sieger', f.id);
      for (const [id, gf, ga] of [[f.home, h, a], [f.away, a, h]] as const) {
        const r = count.get(id) ?? { gp: 0, gf: 0, ga: 0, pts: 0 };
        r.gp++; r.gf += gf; r.ga += ga; r.pts += gf > ga ? (ot ? P.otWin : P.win) : (ot ? P.otLoss : P.loss);
        count.set(id, r);
      }
    }
    if (foreign) continue; // die Tabellenrechnung setzt Spiele innerhalb der Liga voraus
    const table = regularTable(w, l.id);
    if (table.length !== members.size) note('Tabelle mit falscher Vereinszahl', `${l.id}: ${table.length}`);
    for (const row of table) {
      const r = count.get(row.clubId) ?? { gp: 0, gf: 0, ga: 0, pts: 0 };
      if (row.gp !== r.gp || row.gf !== r.gf || row.ga !== r.ga || row.pts !== r.pts || row.w + row.otw + row.otl + row.l !== row.gp) { note('Tabelle passt nicht zu den Ergebnissen', `${l.id}: ${row.clubId}`); break; }
    }
  }
  // P-27 V7: Prestigebauten der KI nie auf Kredit (P-23) – aus dem Entscheidungsprotokoll (nur im Labor an), value = Kontostand vor dem Auftrag
  const credit = PROBE.log.filter((e) => e.kind === 'grounds' && e.value !== undefined && e.value - (e.cost ?? 0) < 0);
  if (credit.length) note('Prestigebau auf Kredit', `${credit.length}×, z. B. ${credit[0].club} ${credit[0].option}`);
  return bad;
}

/**
 * Auswertung T-10 Stufe 0 über alle Welten eines Laufs: Dauerprüfungen, Geldfluss je Liga (je Verein und Saison), Nutzung je Option
 * (Anteil der Vereine), Entscheidungen (je Welt und Saison). `data` für spätere Stufen (B, E) als JSON.
 */
export function t10Report(base: { seed: number; data: unknown[] }[], variants: { key: string; runs: { seed: number; data: unknown[] }[] }[] = []) {
  type S = { season: number; t10?: T10Season };
  const seasonsOf = (runs: { seed: number; data: unknown[] }[]) => runs.flatMap((r) => (r.data as S[]).filter((s) => s.t10).map((s) => ({ seed: r.seed, season: s.season, t: s.t10! })));
  const all = seasonsOf(base);
  const md: string[] = ['# T-10 Stufe 0: Dauerprüfungen, Geldfluss, Nutzung, Entscheidungen', ''];
  if (!all.length) return { md: md.join('\n'), checks: [] as string[], data: {} };
  const checks = all.flatMap((s) => s.t.checks.map((c) => `Welt ${s.seed} · ${c}`));
  md.push('## Dauerprüfungen', '', checks.length ? checks.slice(0, 60).map((c) => `- ✗ ${c}`).join('\n') : '- ✓ ohne Befund', '');
  // Geldfluss je Liga: Mittel je Verein und Saison
  const money: Record<number, Record<string, number>> = {};
  for (const lv of [1, 2, 3]) {
    const rows = all.map((s) => s.t.money[lv]).filter(Boolean);
    const clubs = rows.reduce((t, m) => t + (m._vereine ?? 0), 0);
    if (!clubs) continue;
    const keys = [...new Set(rows.flatMap((m) => Object.keys(m)))].filter((k) => !k.startsWith('_'));
    const m: Record<string, number> = {};
    for (const k of keys) m[k] = rows.reduce((t, x) => t + (x[k] ?? 0), 0) / clubs;
    m._ausserhalb = rows.reduce((t, x) => t + (x._ausserhalb ?? 0), 0) / clubs;
    m._ergebnis = keys.reduce((t, k) => t + m[k], 0);
    m._konto = rows.reduce((t, x) => t + (x._konto ?? 0), 0) / clubs;
    money[lv] = m;
  }
  const k = (v: number) => `${v < 0 ? '−' : ''}${Math.round(Math.abs(v) / 1000).toLocaleString('de-DE')}`;
  md.push('## Geldfluss je Verein und Saison (T€, Mittel über Welten und Saisons)', '', '| Buchungsart | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|');
  const keys = [...new Set(Object.values(money).flatMap((m) => Object.keys(m)))].filter((x) => !x.startsWith('_'))
    .sort((a, b) => Math.abs(money[1]?.[b] ?? 0) - Math.abs(money[1]?.[a] ?? 0));
  for (const key of keys) md.push(`| ${key} | ${[1, 2, 3].map((lv) => (money[lv] ? k(money[lv][key] ?? 0) : '–')).join(' | ')} |`);
  md.push(`| **Ergebnis** | ${[1, 2, 3].map((lv) => (money[lv] ? k(money[lv]._ergebnis) : '–')).join(' | ')} |`);
  md.push(`| Kontostand Saisonende | ${[1, 2, 3].map((lv) => (money[lv] ? k(money[lv]._konto) : '–')).join(' | ')} |`);
  md.push(`| Geld ohne Buchung (entsteht/verschwindet) | ${[1, 2, 3].map((lv) => (money[lv] ? k(money[lv]._ausserhalb) : '–')).join(' | ')} |`, '');
  // Nutzung: Anteil der Vereine je Option (über alle Saisons)
  const usage: Record<string, number> = {};
  const clubsPer: Record<string, number> = {};
  for (const s of all) {
    for (const [key, n] of Object.entries(s.t.usage)) usage[key] = (usage[key] ?? 0) + n;
  }
  // Alle Vereine mit Spielbetrieb, auch die ohne Abschlussbilanz (A-147): jeder steht genau einmal unter `policy`
  for (const [key, n] of Object.entries(usage)) if (key.slice(2).startsWith(' policy=')) clubsPer[key.slice(0, 2)] = (clubsPer[key.slice(0, 2)] ?? 0) + n;
  md.push('## Nutzung je Option (Anteil der Vereine × Saisons; Verträge: Anzahl je Welt und Saison)', '', '| Option | Anteil |', '|---|---|');
  for (const key of Object.keys(usage).sort()) {
    const lv = key.slice(0, 2);
    const share = clubsPer[lv] ? `${Math.round((100 * usage[key]) / clubsPer[lv])} %` : (usage[key] / all.length).toFixed(1);
    md.push(`| ${key} | ${share} |`);
  }
  md.push('');
  // Entscheidungen je Welt und Saison
  const dec: Record<string, number> = {};
  for (const s of all) for (const [key, n] of Object.entries(s.t.decisions)) dec[key] = (dec[key] ?? 0) + n;
  md.push('## Entscheidungen der KI (je Welt und Saison)', '', '| Art | Option | gewählt | Grund | Anzahl |', '|---|---|---|---|---|');
  for (const key of Object.keys(dec).sort()) { const [a, o, c, r] = key.split('|'); md.push(`| ${a} | ${o} | ${c} | ${r} | ${(dec[key] / all.length).toFixed(2)} |`); }
  md.push('');
  md.push(...p21Section(all), '');
  for (const v of variants) {
    const vs = seasonsOf(v.runs);
    const vc = vs.flatMap((s) => s.t.checks);
    md.push(`## Variante ${v.key}: Dauerprüfungen ${vc.length ? `✗ ${vc.length}` : '✓'}`, '', ...vc.slice(0, 10).map((c) => `- ✗ ${c}`), '');
    checks.push(...vc.map((c) => `${v.key} · ${c}`));
  }
  const raw = all.flatMap((s) => s.t.raw.map((r) => ({ seed: s.seed, season: s.season, ...r })));
  return { md: md.join('\n'), checks, data: { money, usage, clubsPer, decisions: dec, raw, seasons: all.length } };
}

/** P-21 (A-31): Kennzahlen der Themen B-12, B-13, O-36, O-37, O-40 für den Bestätigungslauf (Mittel über Welten und Saisons) */
function p21Section(all: { seed: number; season: number; t: T10Season }[]): string[] {
  const md = ['## P-21 Kennzahlen (Bestätigungslauf)', ''];
  const pct = (a: number, b: number) => (b > 0 ? `${Math.round((100 * a) / b)} %` : '–');
  const k = (v: number) => `${Math.round(v / 1000).toLocaleString('de-DE')}`;
  const raw = all.flatMap((s) => s.t.raw.map((r) => ({ ...r, seed: s.seed, season: s.season })));
  const lvs = [1, 2, 3];
  // B-13: Eskalationsstufe – Anteil der Vereinsmonate (Saison) und Wechsel je Vereinssaison
  const st: Record<number, { months: number; ge1: number; ge2: number }> = {};
  for (const s of all) for (const [lv, x] of Object.entries(s.t.p21?.stage ?? {})) { const y = (st[+lv] ??= { months: 0, ge1: 0, ge2: 0 }); y.months += x.months; y.ge1 += x.ge1; y.ge2 += x.ge2; }
  const trans: Record<number, Map<string, string[]>> = {};
  for (const r of raw.filter((x) => x.kind === 'stage')) (trans[r.lv] ??= new Map()).set(`${r.seed}:${r.season}:${r.club}`, [...((trans[r.lv] ?? new Map()).get(`${r.seed}:${r.season}:${r.club}`) ?? []), String(r.option)]);
  const flip = (lv: number) => [...(trans[lv]?.values() ?? [])].filter((o) => o.some((x) => x[0] < x[x.length - 1]) && o.some((x) => x[0] > x[x.length - 1])).length;
  md.push('**Eskalation (B-13)**', '', '| | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|');
  md.push(`| Vereinsmonate in Stufe ≥ 1 | ${lvs.map((lv) => pct(st[lv]?.ge1 ?? 0, st[lv]?.months ?? 0)).join(' | ')} |`);
  md.push(`| Vereinsmonate in Stufe ≥ 2 | ${lvs.map((lv) => pct(st[lv]?.ge2 ?? 0, st[lv]?.months ?? 0)).join(' | ')} |`);
  md.push(`| Vereinssaisons mit Stufe hoch und runter | ${lvs.map((lv) => String(flip(lv))).join(' | ')} |`, '');
  // O-36: Nachwuchsförderung
  const fd: Record<number, { n: number; stars: number[]; payout: number; levy: number; starPart: number }> = {};
  for (const s of all) for (const [lv, x] of Object.entries(s.t.p21?.fund ?? {})) { const y = (fd[+lv] ??= { n: 0, stars: [0, 0, 0, 0, 0], payout: 0, levy: 0, starPart: 0 }); y.n += x.n; x.stars.forEach((v, i) => (y.stars[i] += v)); y.payout += x.payout; y.levy += x.levy; y.starPart += x.starPart; }
  md.push('**Nachwuchsförderung (O-36)**', '', '| | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|');
  md.push(`| Sterne 1/2/3/4/5 (Anteil Vereinssaisons) | ${lvs.map((lv) => (fd[lv] ? fd[lv].stars.map((v) => Math.round((100 * v) / fd[lv].n)).join('/') : '–')).join(' | ')} |`);
  md.push(`| Auszahlung je Verein (T€) | ${lvs.map((lv) => (fd[lv] ? k(fd[lv].payout / fd[lv].n) : '–')).join(' | ')} |`);
  md.push(`| Abgabe je Verein (T€) | ${lvs.map((lv) => (fd[lv] ? k(fd[lv].levy / fd[lv].n) : '–')).join(' | ')} |`, '');
  // O-37: Übernahme aus dem Jahrgang
  const keep = raw.filter((x) => x.kind === 'keep');
  md.push('**Übernahme aus dem Jahrgang (O-37, O-40 d)**', '', '| | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|');
  md.push(`| übernommen / Kandidaten | ${lvs.map((lv) => { const xs = keep.filter((x) => x.lv === lv); return `${xs.filter((x) => x.chosen).length} / ${xs.length}`; }).join(' | ')} |`);
  for (const why of ['Wert unter Kosten', 'Gruppe voll', 'Höchstzahl']) md.push(`| abgelehnt: ${why} | ${lvs.map((lv) => String(keep.filter((x) => x.lv === lv && !x.chosen && x.reason === why).length)).join(' | ')} |`);
  md.push(`| abgelehnt: Kader voll | ${lvs.map((lv) => String(keep.filter((x) => x.lv === lv && !x.chosen && String(x.reason ?? '').startsWith('Kader')).length)).join(' | ')} |`, '');
  // O-40: Kooperation und Förderlizenz
  const coop = raw.filter((x) => x.kind === 'coop'), loans = raw.filter((x) => x.kind === 'loan' && x.chosen), recalls = raw.filter((x) => x.kind === 'recall' && x.chosen);
  const pairs = [...new Set(coop.map((x) => String(x.option)))].sort();
  // je Vereinssaison zählen (A-34): Die KI prüft im Sommer täglich mehrere Partner – jede Prüfung ist eine Zeile im Protokoll
  md.push('**Kooperation (O-40)**', '', '| Ligapaar | Vereinssaisons mit Abschluss / mit Suche |', '|---|---|');
  for (const pr of pairs) {
    const sought = new Map<string, boolean>();
    for (const x of coop.filter((y) => y.option === pr)) { const key = `${x.seed}:${x.season}:${x.club}`; sought.set(key, (sought.get(key) ?? false) || x.chosen); }
    md.push(`| ${pr} | ${[...sought.values()].filter(Boolean).length} / ${sought.size} |`);
  }
  const ls: Record<number, { young: number; loan: number }> = {};
  for (const s of all) for (const [lv, x] of Object.entries(s.t.p21?.loanSlots ?? {})) { const y = (ls[+lv] ??= { young: 0, loan: 0 }); y.young += x.young; y.loan += x.loan; }
  md.push('', `Herkunft junger Deutscher im Aufgebot (T-11): per Förderlizenz Liga 1 / 2 / 3: ${lvs.map((lv) => pct(ls[lv]?.loan ?? 0, ls[lv]?.young ?? 0)).join(' / ')}`);
  md.push('', `Förderlizenzen ${loans.length}, Rückrufe ${recalls.length} (${pct(recalls.length, loans.length)}); Zusagen „top“: ${coop.filter((x) => x.chosen && String(x.reason ?? '').includes(' top ')).length}`, '');
  // B-12: ungültige Angebote
  // Angebote stehen nur gezählt im Protokoll (Art|Option|gewählt|Grund)
  let n = 0, bad = 0;
  for (const s of all) for (const [key, c] of Object.entries(s.t.decisions)) {
    const [a, , , r] = key.split('|');
    if (a !== 'offer' || r === 'Budget' || r === 'über Einzelvertrag') continue;
    n += c; if ((r ?? '').startsWith('invalid')) bad += c;
  }
  md.push(`**Angebote (B-12):** ungültig ${pct(bad, n)} von ${Math.round(n / Math.max(1, all.length))} geprüften je Welt und Saison`);
  return md;
}
