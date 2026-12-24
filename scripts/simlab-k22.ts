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
