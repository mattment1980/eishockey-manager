/** T-14 Schicht 5: Bericht `k22.md`/`k22.html` mit Preiskurven je Stärkepunkt (Messfühler `packages/data/src/lab/k22.ts`) */
import { LAB } from '@ehm/data';
import { chart } from './simlab-html.ts';

type Runs = Parameters<typeof LAB.priceCurves>[0];
const T = (v: number | null) => (v === null ? null : v / 1000);
const tsd = (v: number | null) => (v === null ? '–' : Math.round(v / 1000).toLocaleString('de-DE'));

/** Kurven je Stand: Basispreis in T€ und als Verlauf (Start = 100), gegen das Spielerbudget, gezahlte Gehälter, Gruppenvergleich */
export function priceReport(stands: { key: string; runs: Runs }[]): { md: string[]; csv: string } | null {
  const P = LAB.PRICE_POINTS, G = LAB.PRICE_GROUPS, lead = Object.keys(G)[0];
  const md = ['# T-14 Schicht 5 – Preisverlauf je Stärkepunkt', '',
    `Monatsscheiben, Mittel über alle Welten. Leitgruppe: ${G[lead]}, 24 bis 30 Jahre. Der Basispreis gilt für alle Ligen gemeinsam.`, ''];
  const csv = ['Stand;Monat;Gruppe;Stärke;Basispreis €;gezahlt €;Abschlüsse'];
  let any = false;
  for (const st of stands) {
    const c = LAB.priceCurves(st.runs);
    if (!c) continue;
    any = true;
    const base = c.base[lead], point = (q: number) => base[P.indexOf(q)];
    const byPoint = (f: (i: number) => (number | null)[]) => P.map((q, i) => ({ name: `Stärke ${q}`, values: f(i) }));
    md.push(`## ${st.key}`, '',
      chart({ type: 'lines', title: 'Basispreis je Stärkepunkt', unit: 'T€ je Saison', x: c.x, series: byPoint((i) => base[i].map(T)) }), '',
      chart({ type: 'lines', title: 'Basispreis je Stärkepunkt, Start = 100', x: c.x, series: byPoint((i) => LAB.indexed(base[i])), note: 'Laufen die Linien auseinander, werden manche Stärken teurer und andere billiger.' }), '',
      chart({ type: 'lines', title: 'Preis gegen Spielerbudget, Start = 100', x: c.x, series: [...[9, 11, 13].map((q) => ({ name: `Preis Stärke ${q}`, values: LAB.indexed(point(q)) })), ...[1, 2, 3].map((lv) => ({ name: `Spielerbudget Liga ${lv}`, values: LAB.indexed(c.budget[lv]) }))], note: 'Steigen Preis und Budget gleich schnell, bleibt die Kaufkraft gleich (E7).' }), '',
      chart({ type: 'lines', title: 'Gezahlte Gehälter neuer Verträge je Stärkepunkt', unit: 'T€ je Saison', x: c.x, series: byPoint((i) => c.paid[i].map(T)), note: 'Lücken: Monate ohne Abschluss in dieser Stärke. Ohne Rabatte, Prämien eingerechnet.' }), '',
      chart({ type: 'lines', title: 'Basispreis Stärke 11 nach Gruppe, Start = 100', x: c.x, series: Object.keys(G).map((f) => ({ name: G[f], values: LAB.indexed(c.base[f][P.indexOf(11)]) })) }), '',
      '### Basispreis im September (T€)', '', `| Jahr | ${P.map((q) => `Stärke ${q}`).join(' | ')} |`, `|---|${P.map(() => '---').join('|')}|`,
      ...c.x.flatMap((m, k) => (m.endsWith('-09') ? [`| ${m.slice(0, 4)} | ${P.map((_, i) => tsd(base[i][k])).join(' | ')} |`] : [])), '');
    for (const f of Object.keys(G)) c.x.forEach((m, k) => P.forEach((q, i) => csv.push([st.key, m, G[f], q, Math.round(c.base[f][i][k] ?? 0), f === lead ? Math.round(c.paid[i][k] ?? 0) || '' : '', f === lead ? c.paidN[i][k] : ''].join(';'))));
  }
  return any ? { md, csv: csv.join('\n') + '\n' } : null;
}

const eur = (v: number) => (Number.isFinite(v) ? Math.round(v / 1000).toLocaleString('de-DE') : '–');
const dev = (v: number) => (Number.isFinite(v) ? (v > 0 ? '+' : '') + eur(v) : '–');

/** Zelle einer Zielzeile: Wert, Ampel, Fallzahl und bei Verlaufszeilen die schlechteste Welt */
export function goalCell(r: (string | number | null)[] | undefined): string {
  if (!r) return '–';
  const n = typeof r[8] === 'number' ? `, ${r[8].toLocaleString('de-DE')} Fälle` : '', f = (v: number) => v.toFixed(Math.abs(v) < 10 && !Number.isInteger(v) ? 2 : Number.isInteger(v) ? 0 : 1).replace('.', ',');
  return typeof r[4] === 'number' ? `${f(r[4])} (${r[6]}${n}${typeof r[9] === 'number' ? `, schlechteste Welt ${f(r[9])}` : ''})` : `– (${r[6]}${n})`;
}

/** Block Geld: Zielzeilen, Verlauf je Saison, Überschuss und Konto der vier Reichsten nach Mittelherkunft (K52) */
export function moneyReport(stands: { key: string; runs: Runs }[]): string[] | null {
  if (!stands.some((s) => s.runs.some((r) => r.data.some((x) => x.money?.length)))) return null;
  const md = ['# T-14 Schicht 5 – Budget und Geld', '', 'Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`. Zielzeilen ohne die erste Saison; „vier Reichste“ = höchste Einnahmen der Liga ohne Zuschüsse. Beträge in T€ je Verein. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.', ''];
  for (const st of stands) {
    const ziele = LAB.stufe1(st.runs).ziele.filter((r) => r[0] === 'Budget und Geld'), labels = [...new Set(ziele.map((r) => r[1]))];
    const cell = (l: (typeof labels)[number], lv: number) => goalCell(ziele.find((x) => x[1] === l && x[3] === `Liga ${lv}`));
    md.push(`## ${st.key}`, '', '| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|---|', ...labels.map((l) => { const r = ziele.find((x) => x[1] === l)!; return `| ${l}${r[2] ? ` (${r[2]})` : ''} | ${r[5]} | ${LAB.LV.map((lv) => cell(l, lv)).join(' | ')} |`; }), '');
    const years = Math.max(...st.runs.map((r) => r.data.length)), x = Array.from({ length: years }, (_, i) => `${st.runs[0].data[i]?.season ?? i + 1}`);
    const gone = st.runs.flatMap((r) => r.data.flatMap((s) => (s.money ?? []).filter((m) => m.open)));
    md.push(`Vereine ohne Abschlussbilanz (Abstieg in die Regionalliga oder Insolvenz), gemessen am letzten Spieltag: ${gone.length} Vereinssaisons, davon ${gone.filter((m) => m.lv === 3).length} in Liga 3.`, '');
    // Entscheidung 2: Wächst alles gemeinsam, bleibt jede Quote stabil
    const grow = (title: string, f: (m: LAB.MoneyRow) => number) => md.push(chart({ type: 'lines', title, unit: 'T€', x, series: LAB.LV.map((lv) => ({ name: `Liga ${lv}`, values: x.map((_, i) => { const v = st.runs.map((r) => LAB.growth(r, lv, f)[i]).filter((y): y is number => y != null); return v.length ? v.reduce((t, y) => t + y, 0) / v.length / 1000 : null; }) })) }), '');
    grow('Einnahmen je Verein ohne Zuschüsse', (m) => m.revenue);
    grow('Spielerbudget je Verein am 1. September', (m) => m.useSep?.[1] ?? 0);
    for (const lv of LAB.LV) {
      const at = (i: number) => st.runs.map((r) => (r.data[i] ? LAB.richAndMiddle(LAB.rowsOf(r.data[i], lv)) : null)).filter((g) => g !== null);
      const by = x.map((_, i) => ({ rich: LAB.decompose(at(i).flatMap((g) => g.rich)), middle: LAB.decompose(at(i).flatMap((g) => g.middle)), all: st.runs.flatMap((r) => (r.data[i] ? LAB.rowsOf(r.data[i], lv) : [])) }));
      if (!by.some((b) => b.rich)) continue;
      const M = (v: number | undefined) => (v === undefined ? null : v / 1000);
      md.push(`### Liga ${lv}`, '',
        chart({ type: 'lines', title: `Liga ${lv}: Spielerbudget genutzt`, unit: '%', x, series: [{ name: '31. Juli', values: by.map((b) => LAB.usedShare(b.all, 'useJul')) }, { name: '1. September', values: by.map((b) => LAB.usedShare(b.all, 'useSep')) }] }), '',
        chart({ type: 'lines', title: `Liga ${lv}: Konto am Saisonende je Verein`, unit: 'T€', x, series: [{ name: 'vier Reichste', values: by.map((b) => M(b.rich?.end)) }, { name: 'Ligamitte', values: by.map((b) => M(b.middle?.end)) }] }), '',
        chart({ type: 'lines', title: `Liga ${lv}: Überschuss je Verein`, unit: 'T€', x, series: [{ name: 'vier Reichste', values: by.map((b) => M(b.rich?.reached)) }, { name: 'vier Reichste, geplant', values: by.map((b) => M(b.rich?.planned)) }, { name: 'Ligamitte', values: by.map((b) => M(b.middle?.reached)) }] }), '');
      const later = (k: 'rich' | 'middle') => LAB.decompose(x.flatMap((_, i) => (i < 1 && years > 1 ? [] : at(i).flatMap((g) => g[k]))));
      const a = later('rich'), b = later('middle');
      if (!a || !b) continue;
      md.push('Einnahmen nach Quelle (ohne die erste Saison):', '', '| Quelle | vier Reichste | Ligamitte | Vorsprung |', '|---|---|---|---|', ...Object.keys(LAB.MONEY_SOURCES).filter((k) => Math.abs(a.src[k]) + Math.abs(b.src[k]) >= 500).map((k) => `| ${LAB.MONEY_SOURCES[k]} | ${eur(a.src[k])} | ${eur(b.src[k])} | ${dev(a.src[k] - b.src[k])} |`), '',
        'Woher der Überschuss kommt (positiv = mehr Geld als geplant):', '', '| Posten | Reichste Plan | Reichste Ist | Abweichung | Mitte Plan | Mitte Ist | Abweichung |', '|---|---|---|---|---|---|---|',
        ...(Object.keys(LAB.MONEY_PARTS) as (keyof typeof LAB.MONEY_PARTS)[]).map((k) => `| ${LAB.MONEY_PARTS[k]} | ${eur(a.plan[k])} | ${eur(a.ist[k])} | ${dev(a.dev[k])} | ${eur(b.plan[k])} | ${eur(b.ist[k])} | ${dev(b.dev[k])} |`),
        `| **Überschuss** | ${eur(a.planned)} | ${eur(a.reached)} | ${dev(a.reached - a.planned)} | ${eur(b.planned)} | ${eur(b.reached)} | ${dev(b.reached - b.planned)} |`, '',
        'Playoffs stehen im Plan abzüglich ihrer Spieltagskosten, im Ist mit vollem Erlös; der Unterschied steckt gegenläufig in „übrige Kosten“.', '');
    }
    const off = st.runs.flatMap((r) => r.data.flatMap((s) => (s.money ?? []).filter((m) => Math.abs(m.off) > 100)));
    md.push(`Geld ohne Buchung: ${off.length ? `${off.length} Vereinssaisons, größter Betrag ${eur(Math.max(...off.map((m) => Math.abs(m.off))))} T€` : 'keines'}.`, '');
  }
  return md;
}
