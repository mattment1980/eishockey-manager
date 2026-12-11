/**
 * T-10 / B-12 Ursachenanalyse (Mess-Code): ab einem gesicherten Spielstand Tag für Tag weiterrechnen und jede ungültige KI-Angebotsabgabe
 * („Kader voll“, „keine Ausländerlizenz frei“) mit der Lage des Vereins festhalten: Kadergröße laut Prüfung, Kader laut KI-Planung,
 * offene Angebote, Positionsgruppe des Ziels und Bestand der Gruppe.
 *   npx tsx scripts/t10-b12.ts <spielstand.json> [tage=120]
 */
import { readFileSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { PROBE, playDay, playerIndex, rulesOfFor, contractedTo, posGroup, clubOf, prePlanning, availability, squadTarget, isAvailable } from '@ehm/core';

const w0 = JSON.parse(readFileSync(process.argv[2], 'utf8')) as World;
const days = Number(process.argv[3] ?? 120);
let w = w0;
const rows: Record<string, number> = {};
const add = (k: string) => { rows[k] = (rows[k] ?? 0) + 1; };
let invalid = 0, total = 0;
for (let d = 0; d < days; d++) {
  PROBE.on = true; PROBE.log = [];
  const before = w;
  const r = playDay(before, {});
  w = r.world;
  for (const e of PROBE.log) {
    if (e.kind !== 'offer' || e.reason === 'Budget' || e.reason === 'über Einzelvertrag') continue;
    total++;
    if (!e.reason?.startsWith('invalid')) continue;
    invalid++;
    const club = clubOf(before, e.club)!;
    const p = playerIndex(before).get(e.ref ?? '')!;
    const forSeason = prePlanning(before, club) ? before.season + 1 : before.season;
    const inSeason = forSeason === before.season;
    const roster = before.players.filter((x) => (inSeason ? contractedTo(x, club.id) && !x.loan : (contractedTo(x, club.id) && x.contract.untilSeason >= forSeason) || x.nextContract?.clubId === club.id));
    const max = rulesOfFor(before, club.id, forSeason).maxRoster;
    const g = posGroup(p.position);
    const inG = roster.filter((x) => posGroup(x.position) === g).length;
    const ups = roster.filter((x) => x.youth?.upUntil).length;
    const av = availability(before, p, club.id);
    const mkt = av.ok ? (av.forSeason === before.season ? 'Markt: sofort' : 'Markt: nächste Saison') : 'Markt: -';
    const cat = !inSeason && av.ok && av.forSeason === before.season ? 'A Planung nächste Saison, Markt wertet als sofort (Vereinsloser)'
      : roster.length >= max ? `B Kader laut KI voll (${inSeason ? 'Saison' : 'Planung'}), trotzdem Angebot` : 'C sonst';
    add(`[${cat}] ${e.reason?.split(' (')[0]}`);
    if (roster.length >= max) {
      const tgt = squadTarget(club.lead!.guide);
      const cnt = (gg: string) => roster.filter((x) => posGroup(x.position) === gg).length;
      const out = roster.filter((x) => posGroup(x.position) === g && !isAvailable(x, before.date)).length;
      add(`   B-Grund: ${cnt(g) < tgt[g as 'F'] ? `Gruppe ${g} unter Ziel (${cnt(g)}/${tgt[g as 'F']}), Kader F/D/G ${cnt('F')}/${cnt('D')}/${cnt('G')} Ziel ${tgt.F}/${tgt.D}/${tgt.G}` : `Gruppe ${g} auf Ziel, ${out} ausgefallen (Ersatz)`}`);
    }
    add(`   Detail: ${inSeason ? 'Saison' : 'Planung'} · ${mkt} · Gruppe ${g} (${inG}) · Kader KI ${roster.length}/${max}${ups ? ` (${ups} hochgezogen)` : ''}`);
  }
  if (!Object.keys(r.results).length && d > 5 && w.date.slice(5, 7) === '06') break;
}
console.log(`${days} Tage ab ${w0.date}: Angebote (ohne Budget-Vorprüfung) ${total}, ungültig ${invalid}`);
for (const [k, n] of Object.entries(rows).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(String(n).padStart(6), k);
