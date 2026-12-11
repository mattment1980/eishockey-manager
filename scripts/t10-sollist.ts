/**
 * T-10 Stufe A1: Soll-Ist-Abgleich Konzept ↔ Code ↔ Test ↔ Kennzahl, ohne Simulation.
 *
 *   npx tsx scripts/t10-sollist.ts      schreibt docs/t10-sollist.md
 *
 * K-14/P-09 (E1–E50) und T-08: automatisch über die Vermerke im Code („E13“, „E40 b“, „T-08 F7“) und in den Tests. Ein Eintrag ohne
 * Vermerk ist ein Kandidat „nicht gebaut“ und wird von Hand geprüft (Spalte „von Hand“). K-18: Zuordnung von Hand (Bau dieses Chats
 * bzw. Bauvermerke Stufe 1), Prüfung, dass die genannten Dateien, Funktionen und Tests existieren.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : /\.tsx?$/.test(f) ? [join(d, f)] : []));
const src = [...files(join(ROOT, 'packages/core/src')), ...files(join(ROOT, 'packages/data/src')), ...files(join(ROOT, 'packages/sim/src')), ...files(join(ROOT, 'apps/web/src'))]
  .map((f) => ({ f: relative(ROOT, f), t: readFileSync(f, 'utf8') }));
const tests = files(join(ROOT, 'tests')).map((f) => ({ f: relative(ROOT, f), t: readFileSync(f, 'utf8') }));
const lab = ['packages/data/src/lab/analyse.ts', 'packages/data/src/lab/run.ts', 'packages/sim/src/stats.ts', 'scripts/kennzahlen.ts'].filter((f) => existsSync(join(ROOT, f))).map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n');

const hits = (re: RegExp, pool: { f: string; t: string }[]) => [...new Set(pool.filter((x) => re.test(x.t)).map((x) => x.f.replace(/^packages\//, '').replace(/^apps\/web\/src\//, 'web/')))];
const short = (xs: string[], n = 4) => (xs.length ? xs.slice(0, n).map((x) => `\`${x}\``).join(', ') + (xs.length > n ? ` (+${xs.length - n})` : '') : '–');

// ── K-14 / P-09 ───────────────────────────────────────────────────────────
// Von Hand geprüft: Entscheidungen ohne eigenen Vermerk im Code (Vorgehen, Zuschnitt, Nicht-Regel) oder mit Vermerk unter anderem Namen
const MANUAL: Record<string, string> = {
  E45: 'Sammelentscheidung – Teile a–e einzeln unten',
  E9: 'Vorgehen zu K-13 1e (keine eigene Logik in P-09) – nichts zu bauen',
  E22: 'Reihenfolge der Lieferung (K-15, B-07 vor der Investitionswahl) – Vorgehen, keine Regel',
  E23: 'Vorgehen „durchbauen mit Schaltern“ – P-09-Schalter nach T-08 entfernt',
  'E29 b': 'Lage → Stufe der Leitlinien: `lead/squad.ts` (Guide), Vermerk dort als E12/E40 b',
  'E29 c': 'Katalog der Aufträge: `lead/trust.ts` (Auftragsarten), Vermerk dort als E6/E34/E44',
  'E29 e': 'Starke KI: `config/lead.ts` KNOWLEDGE auf 0 (T-08 Nr. 7) – nur Simulationsumgebung',
  'E40 i': 'Nicht-Regel („Auftrag ändert die Amortisation nicht“) – nichts zu bauen; geprüft: Amortisation in `venue/ai.ts`, `lead/invest.ts` liest keinen Auftrag',
  'E45 c': 'Manager: Charakter bestimmt Härte des Korridors, „Angriff“ = Ziel + 1 – `boardMeeting.ts` (Vermerk dort E36)',
  'E45 e': 'B-10 deckt die Übernahme durch den Manager ab – Vermerk B-10 in `academy.ts`/`youth.ts`',
};
const E: string[] = [];
for (let n = 1; n <= 50; n++) E.push(`E${n}`);
for (const s of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) E.push(`E40 ${s}`);
for (const s of ['a', 'b', 'c', 'd', 'e']) E.push(`E45 ${s}`);
for (const s of ['a', 'b', 'c', 'd', 'e']) E.push(`E29 ${s}`);
const eRe = (id: string) => { const [n, s] = id.split(' '); return s ? new RegExp(`\\b${n} ?${s}\\b|\\b${n}[ ,/]*[a-j/ ]*\\b${s}\\b`) : new RegExp(`\\b${n}\\b(?![.,]\\d)`); };
// Tests nennen meist das Thema statt der Nummer (`tests/p09.test.ts` nach Bausteinen): Stichworte je Entscheidung
const KW: Record<string, string> = {
  E1: 'Antrag', E2: 'Charakter', E3: 'Mäzen|Geldgeber|backer', E4: 'Anspruch', E5: 'Vertrauen|Zurücksetzer', E6: 'Auftrag', E7: 'Korridor', E8: 'Einmalgeld|Angriff',
  E10: 'Notausgang|Auflösung', E11: 'Eskalation', E12: 'Leitlinie', E13: 'Zeithorizont|Bewertung', E14: 'Planungstermin|Planungspunkt', E15: 'Abstiegsklausel', E16: 'Schätzung|Streuung',
  E17: 'Spanne|Oberfläche Wissen', E18: 'Investitionswahl|Ertrag, Versicherung, Sport', E19: 'degressiv', E20: 'Jugendertrag|academyYield|Ertrag der Akademie', E21: 'Stilllegen|stilllegen',
  E24: 'schlecht|Stresstest', E25: 'laufend|Playoff-Runde', E26: 'Ticketpreis', E27: 'Trägheit', E28: 'Eiszeit für Junge|Junge Eiszeit', E29: 'Antrag|Leitlinie|Auftrag',
  E30: 'neue Vereine|Neuling|NEWCOMER', E31: 'Zurücksetzer|Finanznote', E32: 'Untergrenze|Nullpunkt', E33: 'Zurücksetzer', E34: 'Mindestleistung', E35: 'Saisonziel zweistufig|Deadline',
  E36: 'Nachverhandlung|Angriff', E37: 'Finanznote', E38: 'Abstiegsklausel', E39: 'Preishaltung|Obergrenze nach Preishaltung', E40: 'Korridor|Einmalgeld|Leitlinie', E41: 'Tilgung',
  E42: 'bestmöglichen Aufstellung', E43: 'Konzern', E44: 'Abstieg erfüllt', E45: 'Sponsorrisiko|Härte', E46: 'Charakter', E47: 'drei Arten|Betriebsstufen', E48: 'Dauerkarte',
  E49: 'Oberfläche|Krisenschritte', E50: 'Abnahme',
};
const eRows = E.map((id) => {
  const re = eRe(id);
  // nur Vermerke in Kommentaren mit P-09/K-14-Bezug oder „E<n>“ am Kommentaranfang
  const code = hits(new RegExp(`(\\/\\/|\\*|P-09|K-14)[^\\n]*${re.source}`), src);
  const kw = KW[id.split(' ')[0]];
  const test = [...new Set([...hits(re, tests), ...(kw ? hits(new RegExp(`it\\('[^']*(${kw})`, 'i'), tests) : [])])];
  const manual = MANUAL[id];
  const status = code.length ? (test.length ? 'gebaut, mit Test' : 'gebaut, ohne Test') : manual ? 'von Hand geprüft' : 'kein Vermerk – prüfen';
  return { id, code, test, status, manual };
});

// ── T-08 ──────────────────────────────────────────────────────────────────
const T08 = [
  ['F1–F6', 'Schalter `config/p09.ts` B0–B7, F1–F6 (Rahmen, Einmalgeld, Tausch, Bonus) – nach T-08 aufgeräumt, Wirkung bleibt im Code', /F[1-6] \(O-|T-08/],
  ['F7', 'Ertragsbauten nach Saisonkalkulation, Sportbauten nur mit Einmalgeld (`venue/ai.ts venuePays`)', /T-08 F7/],
  ['F8', 'Startkader neuer Vereine auf 90 % des Rahmens (`SALARY.NEWCOMER_FIT_SHARE`)', /T-08 F8|NEWCOMER_FIT_SHARE/],
  ['A-27', 'Würfeltabelle neu geeicht (`packages/sim/calibration.json`)', /calibration/],
  ['E50 b', 'Starke KI: `KNOWLEDGE` nach `config/lead.ts`', /KNOWLEDGE/],
] as const;
const tRows = T08.map(([id, what, re]) => ({ id, what, code: hits(re, src), test: hits(re, tests) }));

// ── K-18 (von Hand zugeordnet; Existenz wird geprüft) ─────────────────────
type K = { id: string; what: string; code: string; test: string; kpi: string };
const YOUNG: K[] = [
  { id: '1a–1c', what: 'Pflichtplätze je Liga (Liga 1: 3 U23, 1 U24; Liga 2: 3 U23/2 U21; Liga 3 keine)', code: 'config/young.ts SLOTS · leagues.ts rulesOf', test: 'u23.test.ts', kpi: 'Regel bindet, Pflichtplätze nach Art' },
  { id: '1d–1f', what: 'nur Feldspieler, Jahrgang (Saisonalter), deutscher Pass', code: 'u23.ts youngClass, seasonAge', test: 'u23.test.ts', kpi: '–' },
  { id: '1g', what: 'Hochziehen zählt (nicht unter der Lizenzschwelle)', code: 'shortage.ts, u23.ts', test: 'u23.test.ts', kpi: 'Pflichtplätze: Hochgezogene' },
  { id: '1h–1j-2', what: 'Platzhalter der Akademie, Reihenfolge, Pflicht zum Auffüllen', code: 'shortage.ts, youthStandard.ts fillStrength', test: 'u23.test.ts', kpi: 'Pflichtplätze: Platzhalter, leer; Stärke der Platzhalter' },
  { id: '1j-3', what: 'Personalnot wie heute (Platzhalter nach U20)', code: 'shortage.ts', test: 'shortage.test.ts', kpi: '–' },
  { id: '1k', what: 'Mindeststandard Liga 1/2, Frist, KI-Untergrenze, Strafe je Liga (Stufe 2: 300/100 T€)', code: 'youthStandard.ts, data/academy.ts raiseToStandard', test: 'k18.test.ts', kpi: 'Vereine unter dem Standard, mit Strafe' },
  { id: '1l', what: 'eine Prüfung an allen Stellen, nie sperren', code: 'lineupRules.ts, u23.ts checkPlan', test: 'u23.test.ts, scripts/k18-schalter.ts', kpi: 'Dauerprüfung Ausländergrenze (T-10)' },
  { id: '1m', what: 'Abschlag drei Reihen', code: 'config/young.ts LINE_COST, u23.ts threeLinesCost', test: 'u23.test.ts', kpi: 'Spiele mit drei Reihen' },
  { id: '3b', what: 'Saisonalter in Markt und Planung', code: 'u23.ts marketAge/planAge', test: 'k18.test.ts', kpi: 'Gehalt junger Deutscher gegen beste Jahre' },
  { id: '3d', what: 'Fördervertrag 12.000 €, 3 Jahre', code: 'config/youth.ts YOUTH', test: 'summer.test.ts', kpi: '–' },
  { id: '3e', what: 'Abgang ab 18', code: 'config/young.ts LEAVE_AGE, market', test: 'k18.test.ts', kpi: 'vereinslose deutsche U21/U23' },
  { id: '3f', what: 'Erstverhandlungsrecht bis 31.12.', code: 'market/offers.ts availability', test: 'k18.test.ts', kpi: 'Eigengewächse bleiben beim Ausbildungsverein' },
  { id: '4a, 4e', what: 'Zielbestand, Pflichtwert, Altersklippe', code: 'market/youngPlan.ts', test: 'k18.test.ts, t10-eigenschaften.test.ts', kpi: 'junge Deutsche im Kader je Verein' },
  { id: '4c', what: 'Aufstellung nach Regel, günstigster Tausch', code: 'lineup.ts, planStrength.ts', test: 'u23.test.ts', kpi: 'Stärkekosten der Regel' },
  { id: '4d', what: 'Übernahme aus dem Jahrgang nach Wert', code: 'youth.ts aiKeepByValue', test: 'k18.test.ts', kpi: 'Übernahmen je Verein; Protokoll „keep“ (T-10)' },
  { id: '4h', what: 'Aufsteiger planen nach neuer Liga', code: 'leagues.ts nextLeagueOf', test: 'k18.test.ts', kpi: 'Aufsteiger hält die Klasse' },
  { id: '6a', what: 'Oberfläche Stufe 1', code: 'web/views (Reihen, Kader, Nachwuchs)', test: 'tutorial.test.ts', kpi: '–' },
  { id: '6b', what: 'Startwelt: Zielbestand, Standard erfüllt', code: 'data/generator.ts startYoungTarget, data/academy.ts', test: 'k18.test.ts', kpi: '–' },
  { id: '6c', what: 'Schalter, Strategie `standard`, Kennzahlen', code: 'config/young.ts, data/lab/policy.ts, data/lab/analyse.ts k18Rows', test: 'scripts/k18-schalter.ts', kpi: 'Gruppe „K-18 Jugend“' },
  { id: 'S1/S2', what: 'ein Bau, Schalter COOP/FEE/YIELD_UP/YIELD_DOWN', code: 'config/young.ts K18_STAGE2, scripts/check.ts --k18-stufe1', test: 'k18stufe2.test.ts, scripts/k18-schalter.ts', kpi: '–' },
  { id: '5a/5b', what: 'Ausbildungsentschädigung: unter Vertrag/Jugend, einmalig bis U23, Vereinslose frei, Vorvertrag zählt, Tabelle Alter × Stärke × Liga', code: 'market/trainingFee.ts, market/offers.ts sign, market/ai.ts', test: 'k18stufe2.test.ts, t10-eigenschaften.test.ts', kpi: 'Entschädigung je Liga' },
  { id: '5 (Jugend)', what: 'Entschädigung auch für Spieler in den Jugendteams', code: 'youthPoach.ts trainingFee (vorhanden, S-01b)', test: 'youth-Tests (vorhanden)', kpi: '–' },
  { id: '2c/2h Zeitpunkt', what: 'Abschluss ab Saisonende, Reihenfolge Kooperation → Übernahme → Markt', code: 'coop.ts aiCoopRound, data/offseason.ts', test: 'k18stufe2.test.ts', kpi: 'Kooperationen je Saison' },
  { id: '2c Inhalt', what: 'Mindestzahl, Mindeststärke; Ende ohne Mindestzahl', code: 'coop.ts coopSeasonChange', test: 'k18stufe2.test.ts', kpi: 'geschickt gegen zugesagt' },
  { id: '2c Verhandlung', what: 'Partner, Laufzeit, Eiszeit, Spieler; halbes Gehalt; kein Beitrag; ein Partner, max. 4', code: 'coop.ts offerCoop/answerCoop, economy.ts payrollOf', test: 'k18stufe2.test.ts', kpi: 'Laufzeit, Abstand der Ligen' },
  { id: 'B23', what: 'erste Saison ohne Kooperationen', code: 'coop.ts (Abschluss nur für nächste Saison)', test: 'k18stufe2.test.ts', kpi: '–' },
  { id: '2g', what: 'Partner: alle zählen für Pflicht; Stammverein: nicht auf Kadergrenze, Bedarf nur Verfügbare; Saisonziel ohne', code: 'update.ts squadOf, market/offers.ts rosterCount, market/ai.ts, lead/goal.ts', test: 'k18stufe2.test.ts', kpi: 'Herkunft der Pflichtspieler beim Partner: **fehlt**' },
  { id: '2e', what: 'Rückruf bis Playoff-Beginn, danach nur langer Ausfall; 14 Tage Sperre, 7 Vorlauf; KI-Rückruf a/b/c; Ende zum Saisonwechsel, Insolvenz sofort', code: 'coop.ts recallLoan/aiWantsRecall/loanDay/coopSeasonChange', test: 'k18stufe2.test.ts', kpi: 'Rückrufe, im September' },
  { id: '2i', what: 'Eiszeit-Zusage nach Einsätzen, ruht bei Verletzung/Sperre, Bruch', code: 'coop.ts trackLoans/checkIce', test: 'k18stufe2.test.ts', kpi: 'gebrochene Zusagen' },
  { id: '3a', what: 'Entwicklung: Eiszeit beider Vereine, Saisonbewertung beim Verein mit mehr Spielen, Leistungstest Stammverein, Training am Einsatzort', code: 'development.ts, loanStats.ts, seasonScore.ts', test: 'k18stufe2.test.ts (Training)', kpi: '–' },
  { id: 'Geld', what: 'Strafe je Liga; Ausbau nach Ertrag (aus), Abbau (aus); Grundwerte: Gewinnschwelle messen', code: 'youthStandard.ts, academyYield.ts, data/academy.ts yieldWants', test: 'k18.test.ts, t10-eigenschaften.test.ts', kpi: 'Ertrag gegen Kosten der Akademie' },
  { id: 'B21', what: 'Förderlizenz auch für Torhüter', code: 'coop.ts loanEligible', test: 'k18stufe2.test.ts', kpi: '–' },
  { id: 'B20', what: 'kein Wechselwunsch „höher spielen“ für Förderspieler; Hinweis vor der Grenze', code: 'development.ts aboveLeagueCap (Vertragsverein), web/views/youth/Coop.tsx', test: 'k18stufe2.test.ts', kpi: '–' },
  { id: 'B27', what: 'Fans zählen nur aufgestellte Eigengewächse', code: 'fans.ts', test: 'k18stufe2.test.ts', kpi: '–' },
  { id: 'B18', what: 'Helfer Einsatzverein, jede Stelle bewusst', code: 'update.ts playClubId/squadOf/contractedTo', test: 'einsatzverein.test.ts', kpi: '–' },
  { id: 'E1-Entscheidungen', what: 'Versprechen ruhen; Partner kennt Förderspieler', code: 'market/ai.ts checkContractPromises, scouting.ts', test: 'k18stufe2.test.ts', kpi: '–' },
];
const exists = (txt: string) => txt.split(/[,·]/).map((x) => x.trim().split(' ')[0]).filter((x) => /\.tsx?$/.test(x)).every((x) => {
  const p = x.startsWith('web/') ? `apps/web/src/${x.slice(4)}` : x.startsWith('scripts/') ? x : x.startsWith('data/') ? `packages/data/src/${x.slice(5)}` : `packages/core/src/${x}`;
  return existsSync(join(ROOT, p)) || existsSync(join(ROOT, 'tests', x));
});
const kRows = YOUNG.map((k) => ({ ...k, ok: exists(k.code) && (k.test === '–' || exists(k.test.replace(/\(.*?\)/g, ''))) }));

const md = [
  '# T-10 Stufe A1: Soll-Ist Konzept ↔ Code ↔ Test ↔ Kennzahl', '',
  `Stand: ${new Date().toISOString().slice(0, 10)} · erzeugt mit \`npx tsx scripts/t10-sollist.ts\` auf \`k18-stufe2\`. P-09/T-08 automatisch über Vermerke im Code und in Tests; K-18 von Hand zugeordnet (Dateien geprüft).`, '',
  '## K-18 (Stufe 1 und 2)', '', '| Nr. | Entscheidung | Code | Test | Kennzahl | Dateien da |', '|---|---|---|---|---|---|',
  ...kRows.map((k) => `| ${k.id} | ${k.what} | ${k.code} | ${k.test} | ${k.kpi} | ${k.ok ? '✓' : '✗'} |`), '',
  `**K-18: ohne Test** ${kRows.filter((k) => k.test === '–').map((k) => k.id).join(', ') || '–'} · **ohne Kennzahl** ${kRows.filter((k) => k.kpi === '–').length} von ${kRows.length} (meist Regeln ohne Messgröße) · **Kennzahl fehlt, obwohl im Messplan:** Herkunft der Pflichtspieler beim Partner.`, '',
  '## K-14 / P-09 (E1–E50)', '',
  `- gebaut mit Test: ${eRows.filter((r) => r.status === 'gebaut, mit Test').length} · gebaut ohne Test: ${eRows.filter((r) => r.status === 'gebaut, ohne Test').length} · von Hand geprüft: ${eRows.filter((r) => r.status === 'von Hand geprüft').length} · **kein Vermerk: ${eRows.filter((r) => r.status === 'kein Vermerk – prüfen').length}**`,
  '- Kennzahlen zu P-09 stehen nicht je Entscheidung im Labor, sondern als Leitplanken (Insolvenzen, Polster, Gehaltsquote, Aufsteiger, Drift, Meistervielfalt) und im Entscheidungsprotokoll T-10 (Stufen, Bauten, Abgaben).', '',
  '| Nr. | Code (Vermerk) | Test | Stand |', '|---|---|---|---|',
  ...eRows.map((r) => `| ${r.id} | ${r.manual && !r.code.length ? r.manual : short(r.code)} | ${short(r.test, 2)} | ${r.status} |`), '',
  '## T-08', '', '| Punkt | Inhalt | Code | Test |', '|---|---|---|---|',
  ...tRows.map((r) => `| ${r.id} | ${r.what} | ${short(r.code)} | ${short(r.test, 2)} |`), '',
];
writeFileSync(join(ROOT, 'docs/t10-sollist.md'), md.join('\n'));
const c = (s: string) => eRows.filter((r) => r.status === s).map((r) => r.id).join(', ');
console.log(`K-18: ${kRows.length} Einträge, Dateien fehlen bei: ${kRows.filter((k) => !k.ok).map((k) => k.id).join(', ') || '–'} · ohne Test: ${kRows.filter((k) => k.test === '–').map((k) => k.id).join(', ')}`);
console.log(`P-09 ohne Vermerk: ${c('kein Vermerk – prüfen') || '–'}`);
console.log(`P-09 gebaut ohne Test: ${c('gebaut, ohne Test') || '–'}`);
void lab;
