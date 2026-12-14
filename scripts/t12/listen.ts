/**
 * T-12 Phase 1.7: Vollständigkeitslisten. Stellschrauben (Ebene `Wurzel.Schlüssel` wie `docs/stellschrauben-inventur.md`) und
 * Eingangsgrößen, je mit Weg ins Spiel, Phase der Prüfung und Abhängigkeit von P-12. Grundlage: Lesezähler (`inventur.ts`).
 *   npx tsx scripts/t12/listen.ts <inventur.json> <ausgabeordner>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG } from '@ehm/core';

const [invFile, OUT] = process.argv.slice(2);
const inv = JSON.parse(readFileSync(invFile, 'utf8')) as { config: { path: string; root: string; read: boolean; by: string[] }[]; inputs: { path: string; by: string[] }[] };

// ---------- Stellschrauben ----------
type Row = { key: string; inventur: string; art: string; blaetter: number; gelesen: string; weg: string; phase: string; p12: string; hinweis: string };
const leafBy = new Map<string, { n: number; read: number; ki: number; dead: string[] }>();
for (const c of inv.config) {
  const parts = c.path.split('.');
  const key = parts.slice(0, 2).join('.');
  const e = leafBy.get(key) ?? { n: 0, read: 0, ki: 0, dead: [] };
  e.n++; if (c.read) e.read++; if (c.read && c.by[0] === 'ki') e.ki++; if (!c.read) e.dead.push(c.path);
  leafBy.set(key, e);
}
// Gruppen, die nicht im Spiel gelesen werden, aber den Zustand vor dem Spiel oder die Eingabe formen
const INDIRECT: Record<string, [string, string, string]> = {
  COND: ['Fitness/Form zwischen den Spielen', '6', 'gering'],
  FORM_EXP: ['Form gegen Erwartung zwischen den Spielen', '6', 'gering'],
  TRAIN: ['Training: Fitness, Eingespieltheit', '6', 'gering'],
  INTENSITY: ['Trainingsintensität', '6', 'gering'],
  COACH_INTENSITIES: ['Trainingsintensität des Trainers', '6', 'gering'],
  INJ: ['Verletzungen nach dem Spiel (Ausfälle)', '6', 'gering'],
  INJURY: ['Verletzungsarten (Ausfalldauer)', '6', 'gering'],
  CHEM: ['Reihenchemie zwischen den Spielen', '7', 'deutlich'],
  MORALE: ['Moral zwischen den Spielen', '7', 'deutlich'],
  CHARACTER: ['Charakterzüge (Entstehung)', '7', 'deutlich'],
  THREE_STARS: ['Moral nach den drei Sternen', '7', 'deutlich'],
  CAPTAIN_PICK: ['Kapitänswahl (Eingabe captainId)', '7', 'deutlich'],
  LINEUP: ['Auto-Aufstellung der KI und des Managers', '2', 'keine'],
  SHORTAGE: ['Personalnot: drei Reihen, Platzhalter', '3', 'keine'],
  CROWD: ['Zuschauer → Heimvorteil (homeEdge)', '2', 'keine'],
};
const EXCL_GEN = /^(K08_TYPES_|K08_TYP_FREQ_)/;
function phaseOfEngine(root: string, k: string): [string, string, string] {
  // [Phase, P-12, Hinweis]
  if (root === 'COMMENTARY') return ['ausgeschlossen', 'keine', 'rein darstellend (Ticker, Zeitlupe)'];
  if (root === 'MOOD') return ['7', 'deutlich', 'Spielmoral, Charakterzüge im Spiel'];
  if (root === 'TANK') return ['6', 'gering', 'Tank im Spiel'];
  if (root === 'STATE') {
    if (/^(READY|MORALE|MOOD)/.test(k)) return ['7', 'deutlich', 'Moral im Spiel'];
    if (/^(GRID|FLAG)/.test(k)) return ['ausgeschlossen', 'keine', 'Anzeige (Symbole, Raster)'];
    return ['6', 'gering', 'Fitness, Form, Torhüter im Spiel'];
  }
  if (root === 'C') return /^HOME/.test(k) ? ['2', 'keine', 'Heimvorteil'] : /^POS_FIT/.test(k) ? ['3', 'keine', 'fremde Position'] : ['2', 'keine', 'Torhüterwechsel durch den Trainer'];
  if (['K08_TACTIC', 'K08_FOX_COUNTER', 'K08_BO', 'K08_BO_FC', 'K08_DZ_SC', 'K08_DZ_W', 'K08_PK_SC', 'K08_PP_TAC'].includes(root)) return ['4', 'keine', 'Taktik-Tabelle'];
  if (root.startsWith('K08_')) return ['2', 'keine', 'Tabelle der Spielmechanik'];
  // K08-Schlüssel
  if (/^(PROF_)/.test(k)) return ['ausgeschlossen', 'keine', 'nur Weltgenerator (Spielerprofile)'];
  if (/^(TB_|CHEM_|HOTHEAD|EGO$|MOM_|PUSH_MAX)/.test(k) || k === 'CHEM_K') return ['7', 'deutlich', 'Chemie, Züge, Momentum'];
  if (/^(FORM_SD|TRAIL_|LEAD_RELAX|FAM_|MISFIT_FAM|MISM_FAM|TRAP_FROM|TRAP_SPAN|TRAP_MAX)/.test(k)) return ['6', 'gering', 'Tagesform, Spielstand, Eingespieltheit'];
  if (/^(TEMPO|TRAP$|TRAP_DUMP|FC_INT|GAP$|PEN_TACTIC|PHYS_DUEL_TAC|DZ_ADJ|BLOCK_POINT|BLOCK_SWARM|THR_|ENTRY_TRAP|FOX_MASTERY|ST_MASTERY|OT_STYLE)/.test(k)) return ['4', 'keine', 'Taktik'];
  if (/^(DISZ_COACH|COACH_REACT)/.test(k)) return ['3', 'keine', 'Trainer'];
  return ['2', 'keine', 'Spielmechanik'];
}
const DEAD: Record<string, string> = {
  'K08.AST_FILL': 'tot: nur bei AST_VIS = false erreichbar (steht auf true)',
  'K08.CHECK_BONUS': 'tot: Schalter shutdown wird nie eingeschaltet',
  'K08.OT_STYLE': 'teilweise tot: vorsichtig/offensiv unerreichbar (Taktikfeld ot fehlt im Datenformat)',
  'K08.OT_STYLE_OPP': 'wirkungslos: multipliziert nur den unerreichbaren Stil des Gegners',
};
const rows: Row[] = [];
let invTotal = 0;
for (const root of Object.keys(CONFIG)) {
  const obj = (CONFIG as Record<string, unknown>)[root];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
  for (const k of Object.keys(obj)) {
    const key = `${root}.${k}`;
    const v = (obj as Record<string, unknown>)[k];
    if (typeof v === 'function') continue;
    const art = typeof v === 'boolean' ? 'Schalter' : Array.isArray(v) ? 'Liste' : v !== null && typeof v === 'object' ? 'Tabelle' : typeof v === 'number' ? 'Zahl' : typeof v;
    // Definition wie scripts/stellschrauben-inventur.ts: Schlüssel in Großbuchstaben, Zahl/Liste/Tabelle, ohne Schalter
    const inInv = /^[A-Z][A-Z0-9_]*$/.test(k) && ['Zahl', 'Liste', 'Tabelle'].includes(art);
    if (inInv) invTotal++;
    const e = leafBy.get(key) ?? { n: 1, read: 0, ki: 0, dead: [] };
    const gelesen = !e.read ? 'nie' : e.ki === e.read ? (e.read === e.n ? 'KI-Spiele' : `KI-Spiele, ${e.n - e.read}/${e.n} Einträge nie`) : `teils nur mit Manager-Wahl (${e.read - e.ki} Einträge)${e.read < e.n ? `, ${e.n - e.read}/${e.n} nie` : ''}`;
    let weg: string, phase: string, p12: string, hinweis: string;
    if (e.read) { weg = 'im Spiel'; [phase, p12, hinweis] = phaseOfEngine(root, k); }
    else if (root in INDIRECT) { weg = 'Zustand/Eingabe vor dem Spiel'; [hinweis, phase, p12] = INDIRECT[root]; }
    else if (EXCL_GEN.test(root) || (root === 'K08' && /^PROF_/.test(k))) { weg = 'ausgeschlossen'; phase = 'ausgeschlossen'; p12 = 'keine'; hinweis = 'nur Weltgenerator (Spielertypen)'; }
    else if (['C', 'K08', 'STATE', 'COMMENTARY'].includes(root) || root.startsWith('K08_')) { weg = 'im Spielbereich, nie gelesen'; [phase, p12, hinweis] = phaseOfEngine(root, k); }
    else continue; // berührt das Spielergebnis nicht (Wirtschaft, Markt, Nachwuchs …) – nur gezählt
    if (DEAD[key]) hinweis = DEAD[key];
    if (key.startsWith('STATE.') && /^(GRID|FLAG)/.test(k)) { phase = 'ausgeschlossen'; hinweis = 'Anzeige (Symbole, Raster)'; }
    if (key.startsWith('C.HOME_')) { weg = 'Zustand/Eingabe vor dem Spiel'; phase = '2'; hinweis = 'Heimvorteil aus Zuschauern (homeEdge)'; }
    rows.push({ key, inventur: inInv ? 'ja' : 'nein', art, blaetter: e.n, gelesen, weg, phase, p12, hinweis });
  }
}

const csv = (rs: Record<string, unknown>[]) => [Object.keys(rs[0]).join(';'), ...rs.map((r) => Object.values(r).map((x) => String(x).replace(/;/g, ',')).join(';'))].join('\n') + '\n';
writeFileSync(join(OUT, 'stellschrauben.csv'), csv(rows));

// ---------- Eingangsgrößen (vom Einstieg simulateMatch rückwärts) ----------
type In = { eingang: string; felder: string; gelesen: string; phase: string; p12: string; hinweis: string };
const IN: In[] = [
  ['Spielwerte Feldspieler (19)', 'players[].skater.*', '3', 'keine', ''],
  ['Spielwerte Torhüter (10)', 'players[].goalie.*', '3', 'keine', ''],
  ['Position', 'players[].position', '3', 'keine', 'fremde Position über Aufstellung'],
  ['Fitness', 'players[].condition.fitness', '6', 'gering', 'Tank im Spiel'],
  ['Form', 'players[].condition.form', '6', 'gering', 'Tagesform; Quelle für P-12'],
  ['Moral', 'players[].condition.morale', '7', 'deutlich', ''],
  ['Charakterzüge Spieler', 'players[].traits[].id/strength', '7', 'deutlich', 'Engine liest 8 Züge direkt'],
  ['Chemie Reihen/Paare', 'chemistry.lines/pairs', '7', 'deutlich', ''],
  ['Taktik-Eingespieltheit', 'familiarity[taktik:wert]', '6', 'gering', ''],
  ['Taktik (9 Felder)', 'plan.tactics.*', '4', 'keine', ''],
  ['Taktik je Reihe', 'plan.lineTactics', '4', 'keine', 'KI nutzt sie nicht'],
  ['Über-/Unterzahlformation', 'plan.specialTeams.*', '4', 'keine', 'KI nutzt nur umbrella/box'],
  ['Sturmreihen, Verteidigerpaare', 'plan.forwardLines, defensePairs', '3', 'keine', 'Format: genau 4 × 3 und 3 × 2'],
  ['Eiszeitanteile', 'plan.forwardShares, defenseShares', '3', 'keine', ''],
  ['Torhüter 1 und 2', 'plan.goalies', '3', 'keine', ''],
  ['Über-/Unterzahl-Einheiten', 'plan.powerPlay, penaltyKill', '3', 'keine', ''],
  ['Penaltyschützen', 'plan.shootout', '3', 'keine', ''],
  ['Matchups', 'plan.matchups', '5', 'keine', 'KI nutzt sie nicht'],
  ['Coaching-Regeln', 'plan.rules (Bedingungen, Aktionen)', '5', 'keine', 'KI: Standardregeln'],
  ['Kapitän', 'captainId', '7', 'deutlich', 'Leader-Wirkung'],
  ['Trainer: Regelplätze, Reaktion', 'coach.slots, coach.fastReaction', '3', 'keine', ''],
  ['Trainer: Züge', 'coach.traits (disziplinfanatiker, motivator, taktikfuchs)', '3', 'keine', ''],
  ['Trainer: Matchup-Stärke', 'coach.matchupSkill', '3', 'keine', 'TOT: berechnet, von der Engine nie gelesen'],
  ['Trainer: Disziplin', 'coach.penaltyFactor', '3', 'keine', 'TOT: berechnet, von der Engine nie gelesen'],
  ['Teamklima', 'climate', '7', 'deutlich', 'TOT: berechnet, von der Engine nie gelesen'],
  ['Angezeigte Stärke', 'strength', '7', 'deutlich', 'Moral gegen Stärkere'],
  ['Heimvorteil', 'homeEdge', '2', 'keine', 'aus Zuschauern; ohne Angabe C.HOME'],
  ['Spielart', 'phase (Hauptrunde/Playoff)', '3', 'keine', 'Testspiele rechnen als Hauptrunde'],
  ['Format der Liga', 'format.regularOvertime, playoffOvertime', '2', 'keine', 'Verlängerung, Penaltyschießen'],
  ['Startwert', 'seed', '1', 'keine', 'Zufall; Wiederholbarkeit'],
  ['Aufzeichnung', 'keepEvents', '1', 'keine', 'darf das Ergebnis nicht ändern (geprüft)'],
  ['Alter, Vertrag, Nationalität, Name …', 'players[].birthDate, contract, nationalities …', 'ausgeschlossen', 'keine', 'nur beim Kopieren der Spielerobjekte berührt, nicht gelesen'],
].map(([eingang, felder, phase, p12, hinweis]) => {
  const TOP = ['homeEdge', 'phase', 'seed', 'keepEvents'];
  const pats = felder.split(/, /).map((f) => f.split(/[ (]/)[0].replace('[taktik:wert]', '').replace('/strength', '').replace('/pairs', '').replace('.*', '').replace('[].id', '[]'));
  const hits = inv.inputs.filter((i) => pats.some((p) => i.path.startsWith('team.' + p) || i.path.startsWith(p) || i.path.startsWith('team.' + p.replace(/^plan\./, 'plan.'))));
  const gelesen = TOP.some((t) => felder.startsWith(t)) ? 'ja (Einstieg)' : !hits.length ? 'nie' : hits.some((h) => h.by[0] === 'ki') ? 'ja' : 'nur mit Manager-Wahl';
  return { eingang, felder, gelesen, phase, p12, hinweis };
});
writeFileSync(join(OUT, 'eingangsgroessen.csv'), csv(IN));

const sum = (f: (r: Row) => boolean) => rows.filter(f).length;
const byPhase: Record<string, number> = {};
for (const r of rows) byPhase[r.phase] = (byPhase[r.phase] ?? 0) + 1;
const inv1 = rows.filter((r) => r.inventur === 'ja').length;
const s = { inventurGesamt: invTotal, inventurAufgenommen: inv1, inventurNichtAufgenommen_beruehrtSpielNicht: invTotal - inv1, zusaetzlichAusserhalbInventur: rows.length - inv1, zeilen: rows.length, imSpiel: sum((r) => r.weg === 'im Spiel'), vorDemSpiel: sum((r) => r.weg.startsWith('Zustand')), nieGelesen: sum((r) => r.gelesen === 'nie'), byPhase, eingang: IN.length };
writeFileSync(join(OUT, 'listen-zusammenfassung.json'), JSON.stringify(s, null, 1));
console.log(JSON.stringify(s, null, 1));
