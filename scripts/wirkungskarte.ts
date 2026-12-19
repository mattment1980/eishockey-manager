/**
 * P-29 Wirkungskarte: Wie stark wirkt jeder Spielwert – ausgerechnet aus der Duell-Tabelle statt aus Millionen Spielen.
 *
 *   pnpm tsx scripts/wirkungskarte.ts [Spiele=300] [Startwert=1] ['{"DUELS.M.hockeyIQ":0.5}']  (Regler nur für diesen Lauf, Pfade wie im Labor-Katalog)
 *
 * 1. Spielt Liga-1-Paarungen mit Szenenprotokoll (nur Labor) und zählt je Spiel und Mannschaft, wie oft jede Situation vorkommt
 *    und welche Position (Sturm, Abwehr, Torhüter) sie bestreitet.
 * 2. Misst aus demselben Protokoll den Wert jeder Situation: Tordifferenz der Mannschaft bis zur nächsten Unterbrechung
 *    nach gewonnenem gegenüber verlorenem Duell (bzw. Torerwartung je Schuss).
 * 3. Rechnet je Spielwert und Position die erwartete Wirkung von +20 Punkten (≈ 1 Streuung) auf die Tordifferenz je Spiel:
 *    Duell: Häufigkeit × Gewicht (bzw. m) × 0,4 × K × Wert der Situation; Torchance: Schüsse × Gewicht × K_G × Torerwartung;
 *    Quoten (Block, vorbei, Abseits, Abpraller): Häufigkeit × Grundquote × 0,8 × K × Gewicht × Torwert.
 *    Disziplin (eigene Aufgabe, Strafen): je Strafe der Position die relative Änderung der Strafquote bei +20 (Faktor 1 + (140 − Disziplin) / 60,
 *    `penCheck`) × Tore je Überzahl (T-14 Schicht 8). Ausdauer (Tank) zählt die Karte nicht – sie gehört zum Zustand.
 * 4. Gibt die Anteile an der Summe der Position aus und vergleicht sie mit dem Soll (`docs/t14-daten/L2-L3/soll.json`, E2.7:
 *    groß ≥ 1/10, klein 1/30–1/10, kein darunter). Ausgabe nach `docs/t14-daten/wirkungskarte.md`.
 *
 * Näherung: lineare Wirkung kleiner Verschiebungen (Steigung der Normalverteilung bei 0 ≈ 0,4); Verlängerung und Penaltyschießen
 * nicht gezählt. Die Messung in T-14 Schicht 2a ist die Gegenprobe.
 *
 * Mit `KARTE_CW=1` wird der Sturm in Center (C) und Flügel (W) geteilt (T-14 Schicht 8, Anzeige-Gewichte je Position);
 * Ausgabe dann nur `docs/t14-daten/wirkungskarte-cw.json` (Wirkung je Gruppe und Wert), die Tabelle bleibt unverändert.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CONFIG, simulateMatch, type TeamInput } from '@ehm/core';
import { LAB, generateWorld } from '@ehm/data';

const N = Number(process.argv[2] ?? 300);
const SEED = Number(process.argv[3] ?? 1);
const PARAMS = process.argv[4] ? JSON.parse(process.argv[4]) as Record<string, unknown> : {};
LAB.applyParams(PARAMS);
const { DUELS, DUEL_TABLE, GOALIE_TABLE, GOALIE_HELP, K08, K08_COVER } = CONFIG;
const CW = process.env.KARTE_CW === '1';
type Grp = 'F' | 'C' | 'W' | 'D' | 'G';
const FG: Grp[] = CW ? ['C', 'W'] : ['F'];

const world = generateWorld(SEED);
const league = world.leagues[0];
const clubs = world.clubs.filter((c) => c.leagueId === league.id && c.matchplan);
const input = (id: string): TeamInput => {
  const c = world.clubs.find((x) => x.id === id)!;
  return { clubId: c.id, name: c.name, shortName: c.shortName, plan: c.matchplan!, players: world.players.filter((p) => p.contract?.clubId === c.id) };
};
const posOf = new Map(world.players.map((p) => [p.id, p.position]));
const discOf = new Map(world.players.map((p) => [p.id, p.skater.discipline]));
/** Disziplin: Summe der relativen Änderung der Strafquote bei +20 je Strafe und Position; Überzahl-Bilanz */
const discAcc: Record<Grp, number> = { F: 0, C: 0, W: 0, D: 0, G: 0 };
let ppCount = 0, ppGoals = 0;
const grp = (id: string | undefined): Grp | null => {
  const p = id ? posOf.get(id) : undefined;
  return !p ? null : p === 'G' ? 'G' : p === 'LD' || p === 'RD' ? 'D' : !CW ? 'F' : p === 'C' ? 'C' : 'W';
};
const coverGrp = (shooter: string): Grp => {
  const p = posOf.get(shooter);
  const idx = p ? K08_COVER[p] : 1; // Index in der Einheit LW C RW LD RD
  return idx >= 3 ? 'D' : !CW ? 'F' : idx === 1 ? 'C' : 'W';
};

/** Zählung: Situation → Position → Anzahl je Mannschaft und Spiel (beide Seiten zusammen, später ÷ 2N) */
const freq = new Map<string, Record<Grp, number>>();
const add = (sit: string, g: Grp | null, n = 1) => {
  if (!g) return;
  const f = freq.get(sit) ?? { F: 0, C: 0, W: 0, D: 0, G: 0 };
  f[g] += n; freq.set(sit, f);
};
/** Wert je Situation: Tordifferenz nach Sieg und nach Niederlage */
const val = new Map<string, { win: number; nw: number; lose: number; nl: number }>();
const addVal = (fam: string, won: boolean, gd: number) => {
  const v = val.get(fam) ?? { win: 0, nw: 0, lose: 0, nl: 0 };
  if (won) { v.win += gd; v.nw++; } else { v.lose += gd; v.nl++; }
  val.set(fam, v);
};
let shotsOn = 0, goals = 0, attempts = 0, saves = 0, rebounds = 0;
const kindsCount = new Map<string, number>();

type E = { t: number; kind: string; side: 0 | 1; [k: string]: unknown };
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const h = clubs[i % clubs.length], a = clubs[(i * 7 + 3) % clubs.length];
  if (h.id === a.id) continue;
  const res = simulateMatch({ home: input(h.id), away: input(a.id), seed: SEED * 100_000 + i, phase: 'regular', format: league.format, keepEvents: true });
  const tac = [h.matchplan!.tactics, a.matchplan!.tactics];
  const sc = (res.scenes ?? []) as E[];
  // Tore mit Zeit für den Wert der Situationen; Unterbrechungen beenden das Fenster
  const goalT = sc.filter((e) => e.kind === 'schuss' && e.ergebnis === 'tor').map((e) => ({ t: e.t, side: e.side }));
  const stopT = sc.filter((e) => e.kind === 'bully').map((e) => e.t);
  const gdAfter = (t: number, side: 0 | 1) => {
    const end = stopT.find((x) => x > t) ?? Infinity;
    return goalT.filter((g) => g.t >= t && g.t < end).reduce((s, g) => s + (g.side === side ? 1 : -1), 0);
  };
  for (const ev of res.events ?? []) {
    if (ev.type !== 'penalty') continue;
    const pid = ev.players?.player, g = grp(pid), dv = pid ? discOf.get(pid) : undefined;
    const D = dv === undefined ? 0 : 1 + (140 - dv) / 60;
    if (g && D > K08.DISC_MIN) discAcc[g] += Math.min(20 / 60, D - K08.DISC_MIN) / D;
  }
  for (const ts of res.teamStats) { ppCount += ts.powerPlays; ppGoals += ts.powerPlayGoals; }
  for (const e of sc) {
    kindsCount.set(e.kind, (kindsCount.get(e.kind) ?? 0) + 1);
    const won = e.ausgang === 'gewonnen' || e.ausgang === 'klar_gewonnen';
    const actor = e.actor as string | undefined, opp = e.opp as string | undefined;
    switch (e.kind) {
      case 'bully': add('fo', grp(actor)); add('fo', grp(opp)); addVal('fo', true, gdAfter(e.t, e.side)); addVal('fo', false, -gdAfter(e.t, e.side)); break;
      case 'aufbau': {
        const art = e.art as string;
        add('bo.' + art, grp(actor)); add(art === 'boards' ? 'bo.boardsD' : 'bo.forecheck', grp(opp));
        if (GOALIE_HELP.includes('bo.' + art)) add('help:bo.' + art, 'G');
        addVal('bo', won, gdAfter(e.t, e.side)); break;
      }
      case 'einstieg': {
        const pass = e.art === 'pass';
        add(pass ? 'nz.pass' : 'nz.carry', grp(actor)); add(pass ? 'nz.passD' : e.falle ? 'nz.trap' : 'nz.gap', grp(opp)); add('nz.offside', grp(actor));
        addVal('nz', won, gdAfter(e.t, e.side)); break;
      }
      case 'abseits': add('nz.offside', grp(actor)); break;
      case 'einwurf': add('nz.chase', grp(actor)); add('nz.retrieve', grp(opp)); add('help:nz.retrieve', 'G'); addVal('dump', won, gdAfter(e.t, e.side)); break;
      case 'frei': add('loose', grp(actor)); add('loose', grp(opp)); addVal('loose', true, gdAfter(e.t, e.side)); addVal('loose', false, -gdAfter(e.t, e.side)); break;
      case 'konterduell': add('rush.att', grp(actor)); add('rush.back', grp(opp)); break;
      case 'icingrennen': add('icing.att', grp(actor)); add('icing.def', grp(opp)); add('help:icing.def', 'G'); break;
      case 'szene': {
        const s = e.scene as string, dz = tac[1 - e.side].defensiveZone;
        add('oz.' + s, grp(actor)); add('dz.' + s, grp(opp), 1 - DUELS.DZ_MIX); add('form.' + dz, grp(opp), DUELS.DZ_MIX);
        add('mism', grp(actor), K08.MISM_RATE); add('mism', grp(opp), K08.MISM_RATE);
        addVal('oz', won, gdAfter(e.t, e.side)); break;
      }
      case 'schuss': {
        const shooter = e.shooter as string, erg = e.ergebnis as string;
        attempts++;
        add('shot.block', grp(shooter)); add('shot.blocker', 'D', 0.5); if (CW) { add('shot.blocker', 'C', 0.5 / 3); add('shot.blocker', 'W', 1 / 3); } else add('shot.blocker', 'F', 0.5);
        if (erg === 'geblockt') break;
        add('shot.miss', grp(shooter)); add('press.def:miss', coverGrp(shooter));
        if (erg === 'vorbei') break;
        shotsOn++; if (erg === 'tor') goals++; else saves++;
        const oz = tac[e.side].offensiveZone, sz0 = e.szene as string | null;
        add(e.nachschuss ? 'shot.rebound' : 'shot.' + oz, grp(shooter));
        const opens = e.passer && e.passer !== shooter && (sz0 === 'quer' || sz0 === 'slotpass' || sz0 === 'linie');
        if (opens) { add('press.att', grp(shooter), 1 - DUELS.PASS_OPEN); add('press.pass', grp(e.passer as string), DUELS.PASS_OPEN); } else add('press.att', grp(shooter));
        add('press.def', coverGrp(shooter)); add('shot.aim', grp(shooter));
        const sz = e.szene as string | null;
        add(e.nachschuss ? 'g.rebound' : sz === 'quer' || sz === 'slotpass' ? 'g.pass' : sz === 'torraum' ? 'g.crease' : 'g.shot', 'G');
        if (erg === 'gehalten') { add('g.rebCtrl', 'G'); add('shot.power', grp(shooter)); }
        if (e.nachschuss) rebounds++;
        break;
      }
    }
  }
}
const games = 2 * N; // Mannschafts-Spiele
const xg = goals / Math.max(1, shotsOn);
const vOf = (fam: string) => { const v = val.get(fam); return v && v.nw && v.nl ? v.win / v.nw - v.lose / v.nl : 0; };
const famOf = (sit: string) => (sit === 'fo' ? 'fo' : sit.startsWith('bo.') ? 'bo' : sit.startsWith('nz.chase') || sit.startsWith('nz.retrieve') ? 'dump'
  : sit.startsWith('nz.') ? 'nz' : sit === 'loose' ? 'loose' : 'oz');

/** Hebel einer Situation: Tordifferenz je Spiel je Punkt effektiver Wert (vor ×20) */
function lever(sit: string): number {
  const base = sit.replace(/^help:/, '').replace(/:miss$/, '');
  if (base.startsWith('shot.') && !['shot.block', 'shot.blocker', 'shot.miss', 'shot.power'].includes(base) || base.startsWith('g.') && base !== 'g.rebCtrl' || base === 'press.att' || base === 'press.pass' || (base === 'press.def' && !sit.endsWith(':miss'))) {
    if (base === 'shot.aim') return 0; // Zielen wählt nur die Seite
    return DUELS.K_G / 20 * xg; // Torchance: relative Änderung × Torerwartung
  }
  const p = 0.8 * DUELS.K / 20; // Quote: Grundquote × 2φ(0) × K / 20 je Punkt
  if (base === 'shot.block' || base === 'shot.blocker') return K08.BLOCK * 0.8 * DUELS.K_G / 20 * xg * (shotsOn / attempts); // Block im Maßstab K_G (T-14 E2.13)
  if (base === 'shot.miss' || sit === 'press.def:miss') return K08.MISS * p * xg;
  if (base === 'g.rebCtrl' || base === 'shot.power') return K08.REBOUND * 0.8 * DUELS.K_G / 20 * xg * 1.5; // Abpraller im Maßstab K_G (T-14 E2.14)
  if (base === 'nz.offside') return K08.OFFSIDE * p * vOf('nz');
  if (base.startsWith('icing.')) return 0.25 * p * vOf('bo');
  if (base.startsWith('rush.')) return DUELS.PTS_PER_UNIT * DUELS.K / 20 / Math.max(1, K08.THR * 10) * xg;
  return 0.4 * DUELS.K / 20 * vOf(famOf(base)); // Duell: Steigung × K / 20 × Wert der Situation
}

const SKATER = ['skating', 'agility', 'puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'faceoffs', 'defPositioning', 'stickChecking', 'bodyChecking', 'shotBlocking', 'strength', 'stamina', 'hockeyIQ', 'anticipation', 'composure', 'discipline', 'workRate', 'leadership'];
const GOALIE = ['reflexes', 'positioning', 'lowShots', 'glove', 'blocker', 'reboundControl', 'puckPlaying', 'agility', 'concentration', 'composure'];
const DE: Record<string, string> = {
  skating: 'Schlittschuhlaufen', agility: 'Beweglichkeit', puckHandling: 'Puckführung', passing: 'Passen', shotPower: 'Schusskraft', shotAccuracy: 'Schussgenauigkeit',
  faceoffs: 'Bully', defPositioning: 'Stellungsspiel (Abwehr)', stickChecking: 'Stockcheck', bodyChecking: 'Körpercheck', shotBlocking: 'Schüsse blocken', strength: 'Kraft',
  stamina: 'Ausdauer', hockeyIQ: 'Spielintelligenz', anticipation: 'Antizipation', composure: 'Nervenstärke', discipline: 'Disziplin', workRate: 'Einsatz', leadership: 'Führung',
  reflexes: 'Reflexe', positioning: 'Stellungsspiel', lowShots: 'Tiefe Schüsse', glove: 'Fanghand', blocker: 'Stockhand', reboundControl: 'Abpraller', puckPlaying: 'Puckspiel', concentration: 'Konzentration',
};

/** Wirkung von +20 Punkten eines Werts bei allen Spielern einer Position: Tordifferenz je Spiel */
const effect: Record<Grp, Map<string, number>> = { F: new Map(), C: new Map(), W: new Map(), D: new Map(), G: new Map() };
const plus = (g: Grp, k: string, x: number) => effect[g].set(k, (effect[g].get(k) ?? 0) + x);
for (const [sit, f] of freq) {
  const base = sit.replace(/^help:/, '').replace(/:miss$/, '');
  const L = lever(sit) * 20;
  for (const g of [...FG, 'D', 'G'] as Grp[]) {
    const n = f[g] / games;
    if (!n) continue;
    if (sit.startsWith('help:')) { plus('G', 'puckPlaying', n * L * (DUELS.M_SIT[base]?.puckPlaying ?? DUELS.M_G.puckPlaying)); continue; }
    if (base.startsWith('g.')) {
      const e = GOALIE_TABLE[base];
      for (const [k, w] of Object.entries(e.w)) {
        if (k === 'side') { for (const s of ['glove', 'blocker']) plus('G', s, n * L * w * 0.6 * 0.5); plus('G', 'lowShots', n * L * w * 0.4); } else plus('G', k, n * L * w);
      }
      for (const k of e.mods) plus('G', k, n * L * (DUELS.M_SIT[base]?.[k] ?? DUELS.M_G[k]) * (k === 'composure' && base !== 'g.so' ? 0.1 : 1));
      continue;
    }
    const e = DUEL_TABLE[base === 'press.def' ? 'press.def' : base];
    if (!e) continue;
    for (const [k, w] of Object.entries(e.w)) plus(g, k, n * L * w);
    for (const k of e.mods) plus(g, k, n * L * (DUELS.M_SIT[base]?.[k] ?? DUELS.M[k]));
  }
}

const ppValue = ppGoals / Math.max(1, ppCount);
for (const g of [...FG, 'D'] as Grp[]) plus(g, 'discipline', (discAcc[g] / games) * ppValue);
if (CW) {
  const out = Object.fromEntries((['C', 'W', 'D', 'G'] as Grp[]).map((g) => [g, Object.fromEntries([...(g === 'G' ? GOALIE : SKATER)].map((k) => [k, Math.round((effect[g].get(k) ?? 0) * 1e5) / 1e5]))]));
  writeFileSync('docs/t14-daten/wirkungskarte-cw.json', JSON.stringify({ spiele: N, startwert: SEED, wirkung: out }, null, 1) + '\n');
  console.log(JSON.stringify(out));
  process.exit(0);
}
const soll = JSON.parse(readFileSync('docs/t14-daten/L2-L3/soll.json', 'utf8')) as Record<string, Record<string, string>>;
const sollOf = (g: Grp, k: string): string => soll[({ F: 'Sturm', C: 'Sturm', W: 'Sturm', D: 'Abwehr', G: 'Torhüter' } as Record<Grp, string>)[g]]?.[k] ?? '–';
const cls = (share: number) => (share >= 1 / 10 ? 'groß' : share >= 1 / 30 ? 'klein' : 'kein');
const lines: string[] = [];
lines.push('# P-29 Wirkungskarte (aus der Duell-Tabelle)', '');
lines.push(`Erzeugt mit \`pnpm tsx scripts/wirkungskarte.ts ${N} ${SEED}${process.argv[4] ? ` '${process.argv[4]}'` : ''}\` · ${N} Spiele Liga 1 · K ${DUELS.K} · K_G ${DUELS.K_G} · m ${JSON.stringify(DUELS.M)} · m Torhüter ${JSON.stringify(DUELS.M_G)}`, '');
lines.push(`Je Mannschaft und Spiel: ${(attempts / games).toFixed(1)} Schussversuche, ${(shotsOn / games).toFixed(1)} aufs Tor, ${(goals / games).toFixed(2)} Tore (Torerwartung je Schuss ${xg.toFixed(3)}), ${(rebounds / games).toFixed(1)} Nachschüsse.`, '');
lines.push('Wert der Situationen (Tordifferenz bis zur nächsten Unterbrechung, Sieg minus Niederlage): ' + ['fo', 'bo', 'nz', 'dump', 'loose', 'oz'].map((f) => `${f} ${vOf(f).toFixed(3)}`).join(' · '), '');
for (const [g, name, keys] of [['F', 'Sturm', SKATER], ['D', 'Abwehr', SKATER], ['G', 'Torhüter', GOALIE]] as [Grp, string, string[]][]) {
  const tot = keys.reduce((s, k) => s + Math.max(0, effect[g].get(k) ?? 0), 0);
  lines.push(`## ${name}`, '', '| Wert | Soll | Karte | Anteil | Wirkung (Tore je Spiel bei +20) |', '|---|---|---|---|---|');
  for (const k of [...keys].sort((x, y) => (effect[g].get(y) ?? 0) - (effect[g].get(x) ?? 0))) {
    const x = effect[g].get(k) ?? 0, share = tot ? x / tot : 0, s = sollOf(g, k), c = cls(share);
    lines.push(`| ${DE[k]} | ${s} | ${c}${s !== '–' && s !== c ? (['kein', 'klein', 'groß'].indexOf(c) > ['kein', 'klein', 'groß'].indexOf(s) ? ' ↑' : ' ↓') : ''} | ${(share * 100).toFixed(1)} % | ${x.toFixed(4)} |`);
  }
  lines.push('', `Summe ${name}: ${tot.toFixed(4)} Tore je Spiel`, '');
}
lines.push('## Häufigkeit je Mannschaft und Spiel', '', '| Situation | Sturm | Abwehr | Torhüter |', '|---|---|---|---|');
for (const [sit, f] of [...freq].sort()) lines.push(`| ${sit} | ${(f.F / games).toFixed(2)} | ${(f.D / games).toFixed(2)} | ${(f.G / games).toFixed(2)} |`);
writeFileSync('docs/t14-daten/wirkungskarte.md', lines.join('\n') + '\n');
console.log(lines.slice(0, 60).join('\n'));
console.log(`\n${N} Spiele in ${((Date.now() - t0) / 1000).toFixed(0)} s → docs/t14-daten/wirkungskarte.md`);
