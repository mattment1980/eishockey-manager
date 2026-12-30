/**
 * Testergebnisse eines Welt-Laufs als Excel-Datei (A-139). Jeder Lauf schreibt sie selbst; für einen vorhandenen Lauf:
 *
 *   pnpm simlab tabelle <ordner>     liest sim-ergebnisse/<ordner>/laeufe (oder einen Pfad) und schreibt testergebnisse-<ordner>.xlsx dazu
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, isAbsolute, join } from 'node:path';
import { LAB } from '@ehm/data';
import { ROOT } from './simlab-lib.ts';
import { col, xlsx, type Cell, type Sheet, type Style } from './xlsx.ts';

const NAVY = '1F3A5F', PALE = 'DCE6F1', AMPEL: Record<string, string> = { 'grün': 'C6E7C8', gelb: 'FFE699', rot: 'F4B6B0' };
const HEAD: Style = { bold: true, color: 'FFFFFF', fill: NAVY, wrap: true, middle: true };
const TITLE: Style = { bold: true, size: 15, color: NAVY };
const format = (v: number) => (Math.abs(v) >= 100 ? '#,##0' : Math.abs(v) >= 10 ? '0.0' : '0.00');
/** Zeilen, die ein Text bei dieser Spaltenbreite ungefähr braucht */
const lines = (text: string | null, width: number) => Math.ceil(((text ?? '').length * 1.12) / width);

const HILFE: [string, string][] = [
  ['Aufbau', 'Eine Zeile je Test. Links steht, was geprüft wird, dann das Urteil, dann je Liga die Werte.'],
  ['Ergebnis', 'Der Wert, der gegen das Ziel bewertet wird, über alle Saisons und Welten. Die Farbe zeigt die Bewertung.'],
  ['Werte je Verein', 'Was der Vereinswert ist, steht in Spalte G. Ø, oberes Quartil, bester und schlechtester Wert über alle Vereine und Saisons der Liga. Beispiel GE-05: Das Ergebnis ist der Anteil der Vereine im Minus, der Vereinswert ist der Kontostand jedes Vereins in % vom Umsatz.'],
  ['Leere Felder', 'Der Test hat nur einen Wert je Liga und Saison, zum Beispiel die Heimsiege. Einzelne Vereine lassen sich dort nicht vergleichen.'],
  ['Oberes Quartil', 'Ein Viertel der Werte liegt darüber.'],
  ['Bester und schlechtester', 'Je nach Test der höchste oder niedrigste Wert. Bei Tests mit Zielspanne: am nächsten an der Mitte der Spanne und am weitesten weg. GE-01: Mitte 96 %, GE-14: Mitte 1. Bei Etat, Gehältern, Einnahmen und Bauausgaben: höchster und niedrigster Betrag.'],
  ['Alle Ligen', 'Verteilung der Saisonwerte: je Liga, Saison und Welt ein Wert. Steht in Spalte G „Werte je Welt“, braucht der Test den ganzen Lauf und hat nur einen Wert je Liga und Welt.'],
  ['Grün, gelb, rot', 'Grün: im Ziel. Gelb: knapp daneben, oder der Mittelwert stimmt, aber zu viele einzelne Welten liegen außerhalb. Rot: deutlich daneben. Das Urteil einer Zeile ist die schlechteste Bewertung der Ligen.'],
  ['Gezählte Saisons', 'Die meisten Tests zählen ab Saison 2, weil sich die Startwelt erst einspielt. Spieltests, Belastung und GE-02, GE-12 zählen alle Saisons, GE-03 und KM-08 ab Saison 3, SA-10 und SA-11 nur Saison 1.'],
  ['Regelprüfungen', 'Feste Regeln, die nie verletzt sein dürfen (zum Beispiel Kredite über der Grenze). Sie stehen über der Tabelle und melden sich nur bei einem Verstoß. Die Dauerprüfungen daneben suchen Fehler im Spielstand (zum Beispiel doppelte Spieler oder ein Verein ohne Torhüter).'],
  ['Quelle', 'Rohdaten des Laufs. Die Ergebnisse sind dieselben wie in details/ziele.csv und details/monitor.md. Die Werte sind fest eingetragen, die Datei wird je Lauf neu erzeugt.'],
];

/** Tabellenblätter einer Testtabelle */
export function sheets(t: LAB.TestTable, name: string, stand: string, dauer: string[] = []): Sheet[] {
  const LIGA = ['Ziel', 'Ergebnis', 'Ø', 'oberes Quartil', 'bester', 'schlechtester'], ALLE = ['Schnitt', 'oberes Quartil', 'bester', 'schlechtester'];
  const head = ['ID', 'Bereich', 'Test', 'Was wird geprüft?', 'Rechenweg', 'Einheit', 'Vereinswert (Spalten Ø bis schlechtester)', 'Bewertung', 'Begründung', ...LIGA, ...LIGA, ...LIGA, ...ALLE];
  const widths = [8, 15, 30, 32, 38, 13, 26, 13, 40, ...[1, 2, 3].flatMap(() => [16, 10, 9, 10, 9, 14]), 10, 10, 9, 14], EDGE = [7, 9, 15, 21, 27];
  const groups: [number, number, string][] = [[0, 6, 'Test'], [7, 8, 'Urteil'], ...[0, 1, 2].map((k): [number, number, string] => [9 + 6 * k, 14 + 6 * k, `Liga ${k + 1}: Ergebnis, danach Werte je Verein und Saison`]), [27, 30, 'Alle Ligen (Werte je Saison)']];
  const n = (a: string) => t.rows.filter((r) => r.urteil === a).length;
  const rules = t.regeln.length ? `Regelprüfung verletzt: ${t.regeln.map((r) => `${r.regel} (${r.liga}: ${LAB.zahl(r.wert)})`).join('; ')}` : 'Regelprüfungen ohne Befund.', checks = dauer.length ? `${dauer.length} Dauerprüfung(en) verletzt: ${dauer.slice(0, 3).join('; ')}${dauer.length > 3 ? ' … (alle in details/t10.md)' : ''}` : 'Dauerprüfungen ohne Befund.', broken = t.regeln.length > 0 || dauer.length > 0;
  const rows: Sheet['rows'] = [
    { cells: [{ v: `Testergebnisse Lauf ${name}`, s: TITLE }], height: 22 },
    { cells: [{ v: `${t.welten} ${t.welten === 1 ? 'Welt' : 'Welten'} mit je ${t.saisons} Saisons, ${stand}. ${t.rows.length} Tests: ${n('grün')} grün, ${n('gelb')} gelb, ${n('rot')} rot, ${n('nur beobachten')} nur beobachtet${n('keine Daten') ? `, ${n('keine Daten')} ohne Daten` : ''}. Erklärung im Blatt „Lesehilfe“.`, s: { color: '555555' } }] },
    { cells: [{ v: `${rules} ${checks}`, s: { color: broken ? 'B3261E' : '555555', bold: broken } }] },
    { cells: head.map((_, i): Cell => ({ v: groups.find((g) => g[0] === i)?.[2], s: { bold: true, color: NAVY, fill: PALE, align: 'center' } })) },
    { cells: head.map((v, i) => ({ v, s: { ...HEAD, align: i > 8 ? 'center' : 'left' } })), height: 32 },
  ];
  for (const r of t.rows) {
    const text = (v: string | null, i: number, s: Style = {}): Cell => ({ v, s: { wrap: true, line: true, edge: EDGE.includes(i), indent: i === 7 || i >= 9 ? 1 : undefined, ...s } });
    const zahl = (v: number | null | undefined, i: number, s: Style = {}): Cell => ({ v, s: { align: 'right', line: true, edge: EDGE.includes(i), indent: 1, ...(typeof v === 'number' ? { format: format(v) } : {}), ...s } });
    const unit = r.verein ?? (r.jeWelt ? '– („Alle Ligen“ zeigt Werte je Welt)' : '–');
    const cells = [text(r.id, 0, { bold: true }), text(r.bereich, 1), text(r.test, 2, { bold: true }), text(r.was, 3), text(r.weg, 4), text(r.einheit, 5), text(unit, 6), text(r.urteil, 7, { bold: true, fill: AMPEL[r.urteil] }), text(r.grund, 8)];
    r.ligen.forEach((l, k) => {
      const at = 9 + 6 * k, d = l?.vereine;
      cells.push(text(l ? `${l.ziel}${r.alleLigen ? ' (alle Ligen)' : ''}` : '–', at), zahl(l?.wert, at + 1, { bold: true, fill: l ? AMPEL[l.ampel] : undefined }), zahl(d?.mean, at + 2), zahl(d?.q3, at + 3), zahl(d?.best, at + 4), zahl(d?.worst, at + 5));
    });
    cells.push(...[r.alle?.mean, r.alle?.q3, r.alle?.best, r.alle?.worst].map((v, i) => zahl(v, 27 + i)));
    rows.push({ cells, height: Math.max(30, 13.5 * Math.max(...[r.bereich, r.test, r.was, r.weg, r.einheit, unit, r.urteil, r.grund].map((x, i) => lines(x, widths[i + 1]))) + 6) });
  }
  const last = `${col(head.length - 1)}${rows.length}`;
  const xh = ['ID', 'Test', 'Vereinswert', 'Liga', 'Fall', 'Wert', 'Verein', 'Welt', 'Saison im Lauf'], xw = [8, 42, 38, 8, 14, 10, 32, 8, 10];
  const L: Style = { line: true }, W: Style = { line: true, wrap: true };
  const ext: Sheet['rows'] = [
    { cells: [{ v: 'Wer steckt hinter dem besten und dem schlechtesten Wert?', s: { ...TITLE, size: 13 } }], height: 20 }, { cells: [] },
    { cells: xh.map((v) => ({ v, s: HEAD })), height: 30 },
    ...t.extreme.map((x) => ({ cells: [{ v: x.id, s: L }, { v: x.test, s: W }, { v: x.verein, s: W }, { v: `Liga ${x.lv}`, s: L }, { v: x.fall, s: L }, { v: x.wert, s: { ...L, align: 'right' as const, format: format(x.wert) } }, { v: x.name, s: L }, { v: x.welt, s: L }, { v: x.saison, s: L }], height: 13.5 * Math.max(1, lines(x.test, xw[1]), lines(x.verein, xw[2])) + 3 })),
  ];
  return [
    { name: 'Auswertung', rows, widths, merges: groups.map(([a, b]) => `${col(a)}4:${col(b)}4`), freeze: 'D6', filter: `A5:${last}`, landscape: true },
    { name: 'Extremfälle', rows: ext, widths: xw, freeze: 'A4', filter: `A3:I${ext.length}`, landscape: true },
    { name: 'Lesehilfe', rows: [{ cells: [{ v: 'Lesehilfe', s: { ...TITLE, size: 13 } }], height: 20 }, { cells: [] }, ...HILFE.map(([a, b]) => ({ cells: [{ v: a, s: { bold: true } }, { v: b, s: { wrap: true } }], height: 13.5 * lines(b, 100) + 4 }))], widths: [26, 100] },
  ];
}

/** Schreibt die Datei in den Ordner des Laufs; gibt den Dateinamen zurück, `null` ohne auswertbare Saison */
export function writeTable(outDir: string, name: string, runs: LAB.Run[], stand: string, ziele?: LAB.Row[]): string | null {
  const t = LAB.testTable(runs, ziele);
  if (!t) return null;
  const file = `testergebnisse-${name}.xlsx`;
  writeFileSync(join(outDir, file), xlsx(sheets(t, name, stand, LAB.t10Report(runs, []).checks)));
  return file;
}

if (process.argv[2] === 'tabelle') {
  const arg = process.argv[3];
  if (!arg) throw new Error('Ordner fehlt: pnpm simlab tabelle <ordner>');
  const dir = isAbsolute(arg) ? arg : join(ROOT, 'sim-ergebnisse', arg), raw = join(dir, 'laeufe');
  if (!existsSync(raw)) throw new Error(`Keine Rohdaten unter ${raw}`);
  const runs = readdirSync(raw).filter((f) => /^basis-\d+\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(raw, f), 'utf8')) as LAB.Run);
  const file = join(dir, 'meta.json'), meta = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { commit?: string; date?: string }) : {};
  const day = meta.date ? `gerechnet am ${meta.date.slice(0, 10).split('-').reverse().join('.')}` : 'vorhandene Rohdaten';
  console.log(`Geschrieben: ${join(dir, writeTable(dir, basename(dir), runs, meta.commit && meta.commit !== 'unbekannt' ? `${day}, Stand ${meta.commit}` : day)!)}`);
}
