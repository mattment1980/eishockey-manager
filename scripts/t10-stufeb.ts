/**
 * Teststrategie T-10, Stufe B (Mess-Code, keine Spiellogik): Entscheidungsfunktionen an Standbildern aufrufen, nicht simulieren.
 * Standbilder: Startwelt (`generateWorld(seed)`) und die mit `pnpm simlab … --sichern 3,8 --name <lauf>` gesicherten Stände.
 *   npx tsx scripts/t10-stufeb.ts <lauf> [seeds=2026,2027,2028]
 * Schreibt `sim-ergebnisse/<lauf>/stufe-b.md`.
 *   B1 Wertansatz der KI gegen Markt (Gruppen Alter × Herkunft; Rest nach Stärke; Anteil oben mit/ohne Pflichtwert)
 *   B2 Schwellen-Sonde Hallenbau (Kontostand) und Geschäftsstelle (Kassenlage)
 *   B3 Akademie-Rechnung (Ertrag in Teilen gegen Kosten, Pflichtwert in €)
 *   B4 Kooperationen am Standbild
 *   B5 Aufstellung ohne Regel / mit Regel / mit Platzhaltern / mit drei Reihen
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Club, Player, World } from '@ehm/schema';
import { generateWorld } from '@ehm/data';
import {
  horizonValue, marketSalary, feeFor, payFactorOf, overall, seasonAge, levelOfClub, squadOf, contractSquadOf, rulesOfFor, youngNeed, fillsNeed,
  countingShare, slotValue, slotAlternative, fourthLineLevel, playerIndex, YOUNG, academyYield, aiVenueWishes, revenueOf, Rng, aiBusinessChoice,
  autoMatchplan, lineupOptions, teamStrength, fillStrength, checkPlan, ruleContext, slotRating, homeNation, isHuman, meetsStandard,
  loanCandidates, coopDown, standardLevelOf,
} from '@ehm/core';

const run = process.argv[2] ?? 't10-basis';
const seeds = (process.argv[3] ?? '2026,2027,2028').split(',').map(Number);
const dir = join(process.cwd(), 'sim-ergebnisse', run);
const snap = (seed: number, n: number): World | null => {
  const f = join(dir, 'stand', `basis-welt-${seed}-s${n}.json`);
  return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as World) : null;
};
const stills: { name: string; worlds: World[] }[] = [
  { name: 'Start', worlds: seeds.map((s) => generateWorld(s)) },
  { name: 'nach 3 Saisons', worlds: seeds.map((s) => snap(s, 3)).filter(Boolean) as World[] },
  { name: 'nach 8 Saisons', worlds: seeds.map((s) => snap(s, 8)).filter(Boolean) as World[] },
];

const ai = (w: World) => w.clubs.filter((c) => c.matchplan && !isHuman(c));
const disp = (v: number) => v / 10;
const med = (xs: number[]) => { if (!xs.length) return NaN; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f1 = (x: number) => (Number.isFinite(x) ? x.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '–');
const f2 = (x: number) => (Number.isFinite(x) ? x.toLocaleString('de-DE', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '–');
const tk = (x: number) => (Number.isFinite(x) ? Math.round(x / 1000).toLocaleString('de-DE') : '–');
const pct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)} %` : '–');
const out: string[] = [`# T-10 Stufe B: Entscheidungen am Standbild (${run})`, '', `Welten ${seeds.join(', ')} · Standbilder: ${stills.map((s) => `${s.name} (${s.worlds.length})`).join(', ')}`, ''];
const isDE = (p: Player, nation: string) => p.nationalities.includes(nation);
const ageBand = (a: number) => (a <= 20 ? '≤20' : a <= 23 ? '21–23' : a <= 29 ? '24–29' : '30+');

// ── B1 ──────────────────────────────────────────────────────────────────────
out.push('## B1 Wertansatz der KI gegen Markt', '',
  'Je Liga vier KI-Vereine (Stärke-Quartile) als Käufer; Kandidaten = alle Feldspieler mit Vertrag oder vereinslos im Stärkeband der Liga.',
  'Auswahlwert wie in `market/ai.ts`: Zeithorizont-Wert (wahre Stärke, Horizont 1) − (Marktgehalt + Entschädigung/3) / (4000 × Gehaltsfaktor); Pflichtwert = `slotValue` × Zählanteil (2 Jahre), wenn der Spieler eine offene Pflicht füllt (alle Plätze offen gedacht).',
  '„Rest“ = Abweichung vom Auswahlwert, den die Stärke allein erwarten lässt (lineare Anpassung je Käufer); > 0 heißt: die KI findet die Gruppe je Euro besser, als ihre Stärke sagt. „Gehalt ggü. Stärke“ = Marktgehalt im Verhältnis zur Anpassung nach Stärke.', '');
for (const st of stills) {
  if (!st.worlds.length) continue;
  type Row = { g: string; rest: number; restY: number; salRest: number; top: boolean; topY: boolean; young: boolean };
  const rows: Record<number, Row[]> = { 1: [], 2: [], 3: [] };
  const yv: Record<number, number[]> = { 1: [], 2: [], 3: [] };
  for (const w of st.worlds) {
    const byId = playerIndex(w);
    const forSeason = w.season + 1;
    for (const lv of [1, 2, 3]) {
      const clubs = ai(w).filter((c) => levelOfClub(w, c.id) === lv).map((c) => ({ c, s: teamStrength(c.matchplan!, byId) })).sort((a, b) => a.s - b.s);
      if (clubs.length < 4) continue;
      const buyers = [0.125, 0.375, 0.625, 0.875].map((x) => clubs[Math.floor(x * clubs.length)].c);
      const rosterOv = clubs.flatMap(({ c }) => squadOf(w, c.id).filter((p) => p.position !== 'G').map(overall));
      const lo = q(rosterOv, 0.05) - 10, hi = q(rosterOv, 0.98) + 10;
      const cand = w.players.filter((p) => p.position !== 'G' && !p.youth && overall(p) >= lo && overall(p) <= hi && seasonAge(p, forSeason) >= 17 && seasonAge(p, forSeason) <= 36);
      for (const club of buyers) {
        const nation = homeNation(w, club.id);
        const pay = payFactorOf(w, club.id);
        const rule = rulesOfFor(w, club.id, forSeason).young;
        const needAll = youngNeed([], rule, lv, forSeason, nation);
        const sv = rule ? slotValue(w, club, lv, byId) : 0;
        yv[lv].push(sv * 4000 * pay);
        const items = cand.map((p) => {
          const net = horizonValue(w, club.id, p, overall(p), 1) - (marketSalary(w, p) + feeFor(w, p, club.id, forSeason) / YOUNG.FEE_SPREAD_YEARS) / (4000 * pay);
          const yb = rule && sv > 0 && fillsNeed(p, needAll, forSeason, nation) ? sv * countingShare(p, 2, forSeason, nation, rule) : 0;
          return { p, x: disp(overall(p)), net, netY: net + yb, sal: marketSalary(w, p), young: yb > 0 };
        });
        const fit = (ys: number[]) => {
          const xs = items.map((i) => i.x), mx = mean(xs), my = mean(ys);
          const b = xs.reduce((t, x, k) => t + (x - mx) * (ys[k] - my), 0) / xs.reduce((t, x) => t + (x - mx) ** 2, 0);
          return (k: number) => ys[k] - (my + b * (xs[k] - mx));
        };
        const r = fit(items.map((i) => i.net)), rY = fit(items.map((i) => i.netY)), rS = fit(items.map((i) => Math.log(Math.max(1, i.sal))));
        const topN = Math.max(10, Math.round(items.length * 0.05));
        const top = new Set([...items].sort((a, b) => b.net - a.net).slice(0, topN).map((i) => i.p.id));
        const topY = new Set([...items].sort((a, b) => b.netY - a.netY).slice(0, topN).map((i) => i.p.id));
        items.forEach((i, k) => rows[lv].push({ g: `${ageBand(seasonAge(i.p, forSeason))} ${isDE(i.p, nation) ? 'DE' : 'Ausl.'}`, rest: r(k), restY: rY(k), salRest: rS(k), top: top.has(i.p.id), topY: topY.has(i.p.id), young: i.young }));
      }
    }
  }
  out.push(`### ${st.name}`, '', '| Liga | Gruppe | Anteil Kandidaten | Rest ohne Pflichtwert | Rest mit Pflichtwert | Gehalt ggü. Stärke | Anteil oben (5 %) ohne → mit Pflichtwert |', '|---|---|---|---|---|---|---|');
  for (const lv of [1, 2, 3]) {
    const rs = rows[lv];
    if (!rs.length) continue;
    const groups = [...new Set(rs.map((r) => r.g))].sort();
    const nTop = rs.filter((r) => r.top).length || 1, nTopY = rs.filter((r) => r.topY).length || 1;
    for (const g of groups) {
      const x = rs.filter((r) => r.g === g);
      out.push(`| ${lv} | ${g} | ${pct(x.length / rs.length)} | ${f2(med(x.map((r) => r.rest)))} | ${f2(med(x.map((r) => r.restY)))} | ${(Math.exp(med(x.map((r) => r.salRest))) - 1 >= 0 ? '+' : '')}${Math.round((Math.exp(med(x.map((r) => r.salRest))) - 1) * 100)} % | ${pct(x.filter((r) => r.top).length / nTop)} → ${pct(x.filter((r) => r.topY).length / nTopY)} |`);
    }
  }
  out.push('', `Pflichtwert eines offenen Platzes in € (Mittel der Käufer): ${[1, 2, 3].map((lv) => `Liga ${lv} ${tk(mean(yv[lv]))} T€`).join(' · ')}`, '');
}

// ── B2 ──────────────────────────────────────────────────────────────────────
out.push('## B2 Schwellen-Sonde', '', '### Hallenbau: ab welchem Kontostand (× Umsatz) wünscht die KI die Option?', '',
  'Je KI-Verein mit Spielen in der Halle wird der Kontostand auf m × Umsatz gesetzt (m von −0,1 bis 3) und `aiVenueWishes` aufgerufen (Zufall fest). „Ist über Schwelle“ = Anteil dieser Vereine, deren echter Kontostand die eigene Schwelle erreicht.', '');
const MS = [-0.1, 0, 0.1, 0.2, 0.35, 0.5, 0.75, 1, 1.5, 2, 3];
for (const st of stills.slice(1)) {
  const opt: Record<string, { clubs: number; thr: number[]; over: number }> = {};
  const balRatio: number[] = [];
  let probed = 0;
  for (const w of st.worlds) for (const c of ai(w)) {
    if (!c.venue?.blocks.length || c.stadium.games.length < 5) continue;
    probed++;
    const rev = Math.max(1, revenueOf(c));
    balRatio.push(c.finances.balance / rev);
    const first: Record<string, number> = {};
    for (const m of MS) {
      const cl: Club = { ...c, finances: { ...c.finances, balance: Math.round(m * rev), carry: 0, frozen: false } };
      for (const o of aiVenueWishes(w, cl, new Rng(4711))) {
        const k = o.key.startsWith('block:') ? `block:${o.key.split(':').pop()}` : o.key.replace(/:\d+$/, '');
        if (!(k in first)) first[k] = m;
      }
    }
    for (const [k, m] of Object.entries(first)) {
      const o = (opt[k] ??= { clubs: 0, thr: [], over: 0 });
      o.clubs++; o.thr.push(m); if (c.finances.balance / rev >= m) o.over++;
    }
  }
  out.push(`#### ${st.name} (${probed} Vereine; echter Kontostand × Umsatz: Median ${f2(med(balRatio))}, 75 % ${f2(q(balRatio, 0.75))}, 90 % ${f2(q(balRatio, 0.9))})`, '',
    '| Option | Vereine mit Wunsch (irgendein Kontostand) | Schwelle Median | Ist über Schwelle |', '|---|---|---|---|');
  for (const [k, o] of Object.entries(opt).sort((a, b) => b[1].clubs - a[1].clubs)) out.push(`| ${k} | ${o.clubs} | ${f2(med(o.thr))} | ${pct(o.over / o.clubs)} |`);
  out.push('');
}
out.push('### Geschäftsstelle: welche Stufe wählt die KI je Kassenlage?', '', '`aiBusinessChoice` je KI-Verein für „minus“, „normal“, „Überschuss“ (Standbild nach 3 Saisons). Zahl der Vereine je Stufe. Hinweis: gilt nur ab Eskalationsstufe 2 und in der Sanierung; sonst wählt `aiInvest` (P-09).', '');
{
  const w = stills[1].worlds[0] ?? stills[0].worlds[0];
  const cnt: Record<string, Record<string, number>> = {};
  for (const c of ai(w)) for (const s of ['minus', 'normal', 'surplus'] as const) {
    const b = aiBusinessChoice(c, s);
    const flat: Record<string, string> = { ...Object.fromEntries(Object.entries(b.office).map(([k, v]) => [`office.${k}`, v])), media: b.media, 'shops.city': b.shops.city, 'shops.online': b.shops.online, security: b.security, travel: b.travel, equipment: b.equipment };
    for (const [k, v] of Object.entries(flat)) { const key = `${k}=${v}`; (cnt[key] ??= { minus: 0, normal: 0, surplus: 0 })[s]++; }
  }
  out.push('| Option | minus | normal | Überschuss |', '|---|---|---|---|');
  for (const [k, v] of Object.entries(cnt).sort()) out.push(`| ${k} | ${v.minus} | ${v.normal} | ${v.surplus} |`);
  out.push('');
}

// ── B3 ──────────────────────────────────────────────────────────────────────
out.push('## B3 Akademie-Rechnung', '',
  'Je KI-Verein `academyYield` (gespartes Gehalt, Förderlizenz, erwartete Entschädigung) gegen `academyCost`; dazu Pflichtwert in € (eigene junge Deutsche unter Vertrag, die eine Pflicht füllen, höchstens so viele wie Pflichtplätze, × Pflichtwert × 4000 × Gehaltsfaktor) und die vermiedene Strafe (Strafe der Liga, wenn der Mindeststandard erfüllt ist).', '');
for (const st of stills) {
  if (!st.worlds.length) continue;
  out.push(`### ${st.name}`, '', '| Liga | Vereine | Kosten | gespartes Gehalt | Förderlizenz | Entschädigung | Ertrag | Pflichtwert € | vermiedene Strafe | Ertrag/Kosten | mit Pflichtwert+Strafe | Vereine ≥ 1 (Ertrag / alles) | Eigengewächse |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const lv of [1, 2, 3]) {
    const ys: { cost: number; sal: number; loans: number; fees: number; tot: number; pw: number; pen: number; hg: number }[] = [];
    for (const w of st.worlds) {
      const byId = playerIndex(w);
      for (const c of ai(w).filter((x) => levelOfClub(w, x.id) === lv)) {
        const y = academyYield(w, c);
        const forSeason = w.season + 1;
        const rule = rulesOfFor(w, c.id, forSeason).young;
        const nation = homeNation(w, c.id);
        let pw = 0;
        if (rule) {
          const need = youngNeed([], rule, lv, forSeason, nation);
          const sv = slotValue(w, c, lv, byId);
          const own = contractSquadOf(w, c.id).filter((p) => p.youthClub === c.id && p.position !== 'G' && fillsNeed(p, need, forSeason, nation));
          pw = Math.min(own.length, need.open) * sv * 4000 * payFactorOf(w, c.id);
        }
        const slv = standardLevelOf(w, c); const pen = slv !== null && meetsStandard(w, c) ? YOUNG.STANDARD_PENALTY[slv] ?? 0 : 0;
        ys.push({ cost: y.cost, sal: y.salary, loans: y.loans, fees: y.fees, tot: y.total, pw, pen, hg: y.homegrown });
      }
    }
    if (!ys.length) continue;
    const m = (k: keyof (typeof ys)[0]) => mean(ys.map((y) => y[k]));
    out.push(`| ${lv} | ${ys.length} | ${tk(m('cost'))} | ${tk(m('sal'))} | ${tk(m('loans'))} | ${tk(m('fees'))} | ${tk(m('tot'))} | ${tk(m('pw'))} | ${tk(m('pen'))} | ${f2(m('tot') / m('cost'))} | ${f2((m('tot') + m('pw') + m('pen')) / m('cost'))} | ${ys.filter((y) => y.tot >= y.cost).length} / ${ys.filter((y) => y.tot + y.pw + y.pen >= y.cost).length} | ${f1(m('hg'))} |`);
  }
  out.push('');
}

// ── B4 ──────────────────────────────────────────────────────────────────────
out.push('## B4 Kooperationen am Standbild', '');
for (const st of stills.slice(1)) {
  const pairs: Record<string, number> = {};
  let coops = 0, sent = 0, loans = 0, candUp = 0, upNoCoop = 0;
  const partnerCount: Record<string, number> = {};
  for (const w of st.worlds) {
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const co = coopDown(w, c.id);
      if (co) {
        coops++; sent += co.sentIds.length;
        const k = `Liga ${levelOfClub(w, c.id)} → ${levelOfClub(w, co.partnerId)}`;
        pairs[k] = (pairs[k] ?? 0) + 1;
        partnerCount[`${w.seed ?? ''}:${co.partnerId}`] = (partnerCount[`${w.seed ?? ''}:${co.partnerId}`] ?? 0) + 1;
      } else if (levelOfClub(w, c.id) <= 2) {
        upNoCoop++;
        if (loanCandidates(w, c.id, levelOfClub(w, c.id) + 1).length) candUp++;
      }
    }
    loans += w.players.filter((p) => p.loan).length;
  }
  out.push(`- **${st.name}:** ${coops} Kooperationen (${Object.entries(pairs).map(([k, v]) => `${k}: ${v}`).join(', ') || 'keine'}), ${loans} Förderspieler unterwegs, geschickt laut Zähler ${sent}. Vereine der Ligen 1–2 ohne Kooperation: ${upNoCoop}, davon mit Kandidaten für die Liga darunter: ${candUp}. Partner mit mehr als einem oberen Verein: ${Object.values(partnerCount).filter((n) => n > 1).length}.`);
}
out.push('');

// ── B5 ──────────────────────────────────────────────────────────────────────
out.push('## B5 Aufstellung: Alternativen zum Pflichtplatz', '',
  'Je Verein mit Regel: beste Aufstellung ohne Regel (A), mit Regel durch echte Spieler (B, `autoMatchplan` mit Pflichtplätzen), ohne Regel und fehlende Pflichtplätze mit Platzhaltern der eigenen Akademie in der 4. Reihe (C), ohne Regel mit drei Reihen (D: Eiszeit der vierten Reihe auf die anderen verteilt, minus `LINE_COST`). Stärke in Anzeigepunkten (`teamStrength` / 10), Abstand zu A.', '');
for (const st of stills) {
  if (!st.worlds.length) continue;
  const agg: Record<number, { n: number; missA: number[]; dB: number[]; dC: number[]; dD: number[]; order: Record<string, number> }> = {};
  for (const w of st.worlds) {
    for (const c of ai(w)) {
      const lv = levelOfClub(w, c.id);
      const roster = squadOf(w, c.id);
      const { rules, ctx } = ruleContext(w, c.id, roster);
      if (!rules.young) continue;
      const byId = new Map(roster.map((p) => [p.id, p]));
      const o = lineupOptions(w, c.id, roster);
      let A, B;
      try { A = autoMatchplan(roster, { countryCode: o.countryCode, importSlotsGame: o.importSlotsGame }); B = autoMatchplan(roster, o); } catch { continue; }
      const sA = disp(teamStrength(A, byId)), sB = disp(teamStrength(B, byId));
      const missA = checkPlan(A, byId, rules, ctx).missing;
      const missB = checkPlan(B, byId, rules, ctx).missing;
      // C: fehlende Pflichtplätze (ohne Regel) durch Platzhalter in der vierten Reihe ersetzen
      const ph = fillStrength(w, c).skater;
      const line4 = A.forwardLines[3].map((id) => slotRating(byId.get(id)!, (['LW', 'C', 'RW'] as const)[A.forwardLines[3].indexOf(id)])).sort((a, b) => a - b);
      let sC = sA;
      for (let k = 0; k < Math.min(missA, 3); k++) sC += (0.75 * A.forwardShares[3] * (ph - line4[k])) / 5 / 10;
      // D: drei Reihen
      const sh = A.forwardShares.slice(0, 3), tot = sh.reduce((a, b) => a + b, 0);
      const D = { ...A, forwardLines: A.forwardLines.slice(0, 3), forwardShares: sh.map((x) => x / tot) };
      const sD = disp(teamStrength(D as typeof A, byId)) - (YOUNG.LINE_COST[lv] ?? 0);
      const g = (agg[lv] ??= { n: 0, missA: [], dB: [], dC: [], dD: [], order: {} });
      g.n++; g.missA.push(missA);
      if (missA > 0) {
        g.dB.push(sB - sA); g.dC.push(sC - sA); g.dD.push(sD - sA);
        const alts = [['B echt', missB > 0 ? -99 : sB], ['C Platzhalter', sC], ['D drei Reihen', sD]] as [string, number][];
        const key = alts.sort((a, b) => b[1] - a[1]).map((x) => x[0].split(' ')[0]).join('>');
        g.order[key] = (g.order[key] ?? 0) + 1;
      }
    }
  }
  out.push(`### ${st.name}`, '', '| Liga | Vereine mit Regel | davon Pflicht ohne Regel verfehlt | Ø fehlende Plätze | B echt − A | C Platzhalter − A | D drei Reihen − A | Reihenfolge (Anzahl) |', '|---|---|---|---|---|---|---|---|');
  for (const lv of [1, 2, 3]) {
    const g = agg[lv];
    if (!g) continue;
    const miss = g.missA.filter((x) => x > 0);
    out.push(`| ${lv} | ${g.n} | ${miss.length} | ${f1(mean(miss))} | ${f2(mean(g.dB))} | ${f2(mean(g.dC))} | ${f2(mean(g.dD))} | ${Object.entries(g.order).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(', ')} |`);
  }
  out.push('');
}

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'stufe-b.md'), out.join('\n'));
console.log(out.join('\n'));
void slotAlternative; void fourthLineLevel;
