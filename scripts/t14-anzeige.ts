/**
 * T-14 Schicht 8 (M8b): Anzeige gegen Wirkung je Spielwert – nur Labor, ändert nichts am Spiel.
 *
 *   pnpm tsx scripts/t14-anzeige.ts [Steigung=11.5] [Gewichte.json]   (Gewichte: Vorschlag für `OVERALL_W` wie aus scripts/t14-gewichte.ts)
 *
 * Anzeige je Wert: Verschiebung der Mannschaftsstärke (`teamStrength`, Anzeigepunkte, ungerundet) bei +1 Streuung des Werts
 * bei allen Spielern der Position (wie die Messung in Schicht 2), × Steigung (Punkte Siegchance je Anzeigepunkt, Würfeltabelle Liga 1).
 * Wirkung: gemessen im Bündellauf (`docs/t14-daten/L2d/buendel.md`, Abschnitt 4 und 3). Mannschaften: Liga 1, Startwelten 2026–2029.
 */
import { readFileSync } from 'node:fs';
import { CONFIG, teamStrength, type TeamInput } from '@ehm/core';
import { leagueTeams } from '@ehm/sim';
import { applyP3, type P3Mod } from './t12/p3mods.ts';

const SLOPE = Number(process.argv[2] ?? 11.5);
if (process.argv[3]) {
  const W = JSON.parse(readFileSync(process.argv[3], 'utf8')) as Record<string, Record<string, number>>;
  const CW = CONFIG.OVERALL_W as Record<string, Record<string, number>>;
  for (const g of Object.keys(W)) { for (const k of Object.keys(CW[g])) delete CW[g][k]; Object.assign(CW[g], W[g]); }
}
const SD = JSON.parse(readFileSync(new URL('./t12/t14-streuung.json', import.meta.url), 'utf8')) as Record<'F' | 'D' | 'G', Record<string, { m: number; sd: number }>>;

const DE: Record<string, string> = {
  skating: 'Schlittschuhlaufen', agility: 'Beweglichkeit', puckHandling: 'Puckführung', passing: 'Passen', shotPower: 'Schusskraft', shotAccuracy: 'Schussgenauigkeit',
  faceoffs: 'Bully', defPositioning: 'Stellungsspiel (Abwehr)', stickChecking: 'Stockcheck', bodyChecking: 'Körpercheck', shotBlocking: 'Schüsse blocken', strength: 'Kraft',
  stamina: 'Ausdauer', hockeyIQ: 'Spielintelligenz', anticipation: 'Antizipation', composure: 'Nervenstärke', discipline: 'Disziplin', workRate: 'Einsatz', leadership: 'Führung',
  reflexes: 'Reflexe', positioning: 'Stellungsspiel', lowShots: 'Tiefe Schüsse', glove: 'Fanghand', blocker: 'Stockhand', reboundControl: 'Abpraller', puckPlaying: 'Puckspiel', concentration: 'Konzentration',
};
const KEY = Object.fromEntries(Object.entries(DE).map(([k, v]) => [v, k]));

/** Gemessene Wirkung aus dem Bündellauf: Gruppe → Wert → Punkte Siegchance bei +1 Streuung */
function measured(): Record<'F' | 'D' | 'G', Record<string, number>> {
  const md = readFileSync(new URL('../docs/t14-daten/L2d/buendel.md', import.meta.url), 'utf8');
  const out = { F: {}, D: {}, G: {} } as Record<'F' | 'D' | 'G', Record<string, number>>;
  let g: 'F' | 'D' | 'G' | null = null;
  for (const line of md.split('\n')) {
    if (line.startsWith('### Sturm')) g = 'F'; else if (line.startsWith('### Abwehr')) g = 'D'; else if (line.startsWith('### Torhüter')) g = 'G'; else if (line.startsWith('## 5')) g = null;
    const m = g && line.match(/^\| ([^|]+?) \| [^|]+ \| ([+-][\d.]+) ±/);
    if (g && m) {
      const name = m[1] === 'Stellungsspiel (Abwehr)' || g !== 'G' ? m[1] : m[1];
      const k = g === 'G' && name === 'Beweglichkeit' ? 'agility' : g === 'G' && name === 'Nervenstärke' ? 'composure' : KEY[name];
      out[g][k] = Number(m[2]);
    }
  }
  return out;
}

const teams: TeamInput[] = [2026, 2027, 2028, 2029].flatMap((s) => leagueTeams(s, 1).teams.map((t) => t.input));
const groupOf = (g: 'F' | 'D' | 'G') => (g === 'F' ? 'F' : g === 'D' ? 'D' : 'goalie') as 'F' | 'D' | 'goalie';

const strength = (t: TeamInput) => {
  const byId = new Map(t.players.map((p) => [p.id, p]));
  return teamStrength(t.plan, byId) / 10;
};

function shift(mod: P3Mod): number {
  let s = 0;
  for (const t of teams) s += strength(applyP3(t, mod)) - strength(t);
  return s / teams.length;
}

const M = measured();
const rows: string[] = [];
const sum = { F: [0, 0], D: [0, 0], G: [0, 0] } as Record<'F' | 'D' | 'G', [number, number]>;
for (const g of ['F', 'D', 'G'] as const) {
  rows.push(`\n### ${g === 'F' ? 'Sturm' : g === 'D' ? 'Abwehr' : 'Torhüter'}\n\n| Wert | Wirkung (gemessen) | Anzeige | Anzeige ÷ Wirkung |\n|---|---|---|---|`);
  for (const [k, w] of Object.entries(M[g]).sort((a, b) => b[1] - a[1])) {
    const a = shift({ k: 'attr', group: groupOf(g), attr: k, add: SD[g][k].sd }) * SLOPE;
    sum[g][0] += Math.max(0, w); sum[g][1] += a;
    rows.push(`| ${DE[k]} | ${w.toFixed(1)} | ${a.toFixed(2)} | ${w > 0.25 ? (a / w).toFixed(2) : '–'} |`);
  }
  rows.push(`| **Summe** | ${sum[g][0].toFixed(1)} | ${sum[g][1].toFixed(2)} | ${(sum[g][1] / sum[g][0]).toFixed(2)} |`);
}
console.log(`Steigung ${SLOPE} Punkte je Anzeigepunkt · Gewichte ${process.argv[3] ?? 'heute'} · ${teams.length} Mannschaften`);
console.log(rows.join('\n'));
