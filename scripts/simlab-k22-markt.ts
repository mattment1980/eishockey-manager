/** T-14 Schicht 5: Bericht `k22-markt.md`/`.html` – Markt, Kader, Verein, Welt (Messfühler `packages/data/src/lab/squads.ts`, Zielzeilen `squadValues.ts`) */
import { LAB } from '@ehm/data';
import { chart } from './simlab-html.ts';
import { goalCell } from './simlab-k22.ts';

type Runs = Parameters<typeof LAB.priceCurves>[0];
type Row = LAB.SquadRow;
const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const sum = <X>(xs: X[], f: (x: X) => number) => xs.reduce((t, x) => t + f(x), 0);
const n1 = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '–');
const pc = (a: number, b: number) => n1(b ? (100 * a) / b : NaN, 0);
const T = (v: number) => (Number.isFinite(v) ? Math.round(v / 1000).toLocaleString('de-DE') : '–');
const table = (head: string[], rows: string[][]) => ['', `| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`), ''];
const LIGEN = ['Liga 1', 'Liga 2', 'Liga 3'], GOALS = ['Klassenerhalt', 'Pre-Playoffs', 'Viertelfinale', 'Halbfinale', 'Titel'], TYPES = ['nüchtern', 'normal', 'hitzig'];
const SITUATION: Record<string, string> = { winNow: 'Win now', winTomorrow: 'Win tomorrow', build: 'Build', survive: 'Survive', dynasty: 'Dynastie' }, POTS: Record<string, string> = { squad: 'Kader', invest: 'Halle und Geschäftsstelle', youth: 'Nachwuchs', prestige: 'Prestige' };
const STYLE: Record<string, string> = { patron: 'Mäzen', corporate: 'Konzern', tradition: 'Tradition', development: 'Ausbildung', promoted: 'Aufsteiger' };
const STAGE: Record<string, string> = { clear: 'klar vorne', leading: 'vorne', close: 'knapp', behind: 'hinten', far: 'klar hinten' };

export function squadReport(stands: { key: string; runs: Runs }[]): string[] | null {
  if (!stands.some((s) => s.runs.some((r) => r.data.some((x) => x.squads)))) return null;
  const md = ['# T-14 Schicht 5 – Markt, Kader und Verein', '', 'Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.', ''];
  for (const st of stands) {
    const seasons = st.runs.flatMap((r) => r.data.slice(r.data.length > 1 ? 1 : 0)).filter((s) => s.squads), all = seasons.flatMap((s) => LAB.dealsOf(s));
    if (!seasons.length) continue;
    const per = Math.max(1, seasons.length), rows = LAB.LV.map((lv) => seasons.flatMap((s) => LAB.squadRows(s, lv))), deals = LAB.LV.map((lv) => all.filter((d) => d.lv === lv));
    const each = (f: (r: Row[], lv: number) => string) => rows.map((r, i) => f(r, i + 1));
    const world = (k: 'out' | 'in' | 'bands' | 'talents' | 'finals' | 'bids' | 'offers' | 'reasons' | 'refused' | 'asked' | 'freeStaff' | 'stock') => LAB.mergeTally(seasons.map((s) => s.squads!.world[k]));
    const perWorld = (t: LAB.Tally) => Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, n1(v / per)]);
    md.push(`## ${st.key}`, '');
    md.push('### Immer vorlegen (E10, E4)', ...table(['Punkt', 'Ergebnis', 'Grenze', 'Urteil'], LAB.e10Rows(st.runs).map((r) => [r.label, r.value, r.goal, r.goal.startsWith('ohne Ziel') ? 'Info' : r.ok === null ? 'keine Daten' : r.ok ? 'grün' : 'rot'])),
      'Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.', '');
    const sq = (f: (q: NonNullable<Row['squad']>) => number) => each((r) => T(mean(r.filter((x) => x.squad).map((x) => f(x.squad!)))));
    const num = (f: (q: NonNullable<Row['squad']>) => number, d = 1) => each((r) => n1(mean(r.filter((x) => x.squad).map((x) => f(x.squad!))), d));
    const years = (xs: LAB.Deal[]) => [1, 2, 3].map((y) => pc(xs.filter((d) => d.years === y).length, xs.length)).join(' / ');
    md.push('Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:', ...table(['', ...LIGEN], [
      ['Ø Gehalt', ...sq((q) => q.avg)], ['Spitze (oberste 15 %)', ...sq((q) => q.top)], ['Stamm', ...sq((q) => q.mid)], ['Ergänzung (untere 30 %)', ...sq((q) => q.low)], ['höchstes Gehalt je Verein', ...sq((q) => q.max)],
      ['neue Verträge über 1 / 2 / 3 Jahre (%)', ...deals.map(years)], ['Restlaufzeit im September 1 / 2 / 3+ Jahre (%)', ...each((r) => { const y = [0, 1, 2].map((i) => sum(r, (x) => x.squad?.years[i] ?? 0)), t = y[0] + y[1] + y[2]; return y.map((v) => pc(v, t)).join(' / '); })],
    ]));
    const ziele = LAB.stufe1(st.runs).ziele, own = ziele.filter((r) => r[0] === 'Kader und Markt'), labels = [...new Set(own.map((r) => r[1]))];
    const cell = (l: (typeof labels)[number], lv: number) => goalCell(own.find((x) => x[1] === l && x[3] === `Liga ${lv}`));
    md.push('### Zielzeilen je Liga', ...table(['Kennzahl', 'Ziel', ...LIGEN, 'Zeile'], labels.map((l) => { const r = own.find((x) => x[1] === l)!, z = [...new Set(own.filter((x) => x[1] === l).map((x) => x[5]))].join(' / '); return [`${l}${r[2] ? ` (${r[2]})` : ''}`, String(z), ...LAB.LV.map((lv) => cell(l, lv)), String(r[7])]; })));
    md.push('### Zielzeilen der ganzen Welt', ...table(['Kennzahl', 'Ziel', 'Wert', 'Zeile'], ziele.filter((r) => r[0] === 'Kader und Markt (Welt)').map((r) => [`${r[1]}${r[2] ? ` (${r[2]})` : ''}`, String(r[5]), goalCell(r), String(r[7])])));

    if (st.key !== LAB.STAGE_REF) md.push('### Sparstufen', ...table(['Kennzahl', 'Liga', 'Anteil (%)', 'Ziel', 'Urteil', 'Zeile'], LAB.stageRows(st.runs, stands.find((x) => x.key === LAB.STAGE_REF)?.runs).map((r) => [String(r[1]), String(r[3]), n1(typeof r[4] === 'number' ? r[4] : NaN), String(r[5]), String(r[6]), String(r[7])])),
      `\`${LAB.STAGE_REF}\` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: ${LAB.VARIANTEN[LAB.STAGE_REF].fest!.join('; ')}.`, '');

    const perWorldRows = LAB.T.filter((t) => LAB.PER_WORLD.includes(t.key)), one = st.runs.map((r) => LAB.LV.map((lv) => ({ ...LAB.moneyValues([r], lv), ...LAB.squadValues([r], lv) }) as Record<string, number>));
    const worldLines = perWorldRows.flatMap((t) => LAB.LV.filter((lv) => !t.only || t.only.includes(lv)).map((lv) => [t.label, `Liga ${lv}`, ...one.map((w) => n1(w[lv - 1][t.key] ?? NaN, 2))]));
    md.push('### Verlaufszeilen je Welt', ...table(['Kennzahl', 'Liga', ...st.runs.map((_, i) => `Welt ${i + 1}`)], [...worldLines, ['Preisabstand der Spielergruppen (A18 c)', 'alle', ...st.runs.map((r) => n1(LAB.groupDrift([r]), 2))],
      ...['7–8', '9–10', '11–12', 'ab 13'].map((k) => [`Spieler der Stärke ${k}: letzte Saison ÷ Saison 3 (K4)`, 'alle', ...st.runs.map((r) => n1(LAB.stockChange(r, 'bands', k), 2))])]));

    md.push('### Kader (ohne Ziel)', ...table(['', ...LIGEN], [
      ['A12 Stürmer / Verteidiger / Torhüter', ...each((r) => (['F', 'D', 'G'] as const).map((g) => n1(mean(r.filter((x) => x.squad).map((x) => x.squad![g])))).join(' / '))],
      ['A14 auslaufende Verträge, die bleiben (%)', ...each((r) => pc(sum(r, (x) => x.expiring[1]), sum(r, (x) => x.expiring[0])))],
      ['A15 Neuzugänge je Verein', ...num((q) => q.newcomers)], ['A23 Ausländer je Verein', ...num((q) => q.imp)],
      ['A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12', ...each((r) => { const f = (k: 'imp' | 'de') => sum(r, (x) => x.pay?.[k][0] ?? 0) / Math.max(1, sum(r, (x) => x.pay?.[k][1] ?? 0)); return n1(f('imp') / (f('de') || NaN), 2); })],
      ['A28 Spieler über der Entwicklungsgrenze der Liga je Verein', ...num((q) => q.aboveCap)], ['A31 Deutsche bis U23 je Verein', ...num((q) => q.u23)],
      ['A18 Stars ab 13 beim stärksten Verein (Ø je Saison)', ...LAB.LV.map((lv) => n1(mean(seasons.map((s) => Math.max(0, ...LAB.squadRows(s, lv).map((x) => x.squad?.ge13 ?? 0))))))],
      ['A18 Anteil der drei Vereine mit den meisten Stars (%)', ...LAB.LV.map((lv) => n1(mean(seasons.flatMap((s) => { const x = LAB.squadRows(s, lv).map((r) => r.squad?.ge13 ?? 0).sort((a, b) => b - a), t = sum(x, (v) => v); return t ? [(100 * (x[0] + (x[1] ?? 0) + (x[2] ?? 0))) / t] : []; })), 0))],
      ['K21 Staff am Gehalt (%) · Können Ø · Cheftrainer', ...each((r) => { const x = r.filter((y) => y.squad).map((y) => y.squad!); return `${n1(100 * mean(x.map((y) => y.staffShare)), 0)} · ${n1(mean(x.map((y) => y.staffSkill)))} · ${n1(mean(x.map((y) => y.coach)))}`; })],
    ]));
    // Kommt das Geld der Reichen an? (K38)
    md.push('### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)', ...table(['Liga', 'Gruppe', 'Budget genutzt (%)', 'Konto ÷ Obergrenze (%)', 'Spieler ab 12 je Verein', 'Stärke geplant', 'Stärke im September'], LAB.LV.flatMap((lv) => {
      const late = st.runs.flatMap((r) => r.data.slice(2)).filter((s) => s.squads && LAB.rowsOf(s, lv).length);
      return ([['rich', 'vier reichste'], ['middle', 'Mitte'], ['poor', 'vier ärmste']] as const).map(([k, name]) => {
        const m = late.flatMap((s) => LAB.richAndMiddle(LAB.rowsOf(s, lv))[k].map((x) => ({ m: x, r: LAB.squadRows(s, lv).find((y) => y.id === x.id) })));
        return [`Liga ${lv}`, name, n1(LAB.usedShare(m.map((x) => x.m), 'useSep'), 0), n1(100 * mean(m.filter((x) => (x.m.upper ?? 0) > 0).map((x) => x.m.end / x.m.upper!)), 0), n1(mean(m.filter((x) => x.r?.squad).map((x) => x.r!.squad!.ge12))), n1(mean(m.filter((x) => x.r?.sep).map((x) => x.r!.sep!.strength))), n1(mean(m.filter((x) => x.r?.strength != null).map((x) => x.r!.strength!)))];
      });
    })));
    const left = rows.map((r) => LAB.mergeTally(r.map((x) => x.left)));
    md.push('### Abgänge und Ausfälle in der Saison', ...table(['je Liga und Saison', ...LIGEN], [
      ...LAB.LEFT_COUNT.map((k) => [`A13 Stammspieler geht: ${k} (Fälle im ganzen Lauf)`, ...left.map((l) => String(l[k] ?? 0))]), ...LAB.LEFT_OUT.map((k) => [`A13 nicht in der Quote: ${k} (Fälle)`, ...left.map((l) => String(l[k] ?? 0))]),
      ['K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%)', ...each((r) => `${n1(sum(r, (x) => x.outs[0]) / per)} · ${pc(sum(r, (x) => x.outs[1]), sum(r, (x) => x.outs[0]))}`)],
      ['K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%)', ...each((r) => pc(sum(r, (x) => x.months.ge1), sum(r, (x) => x.months.n)))],
    ]));

    md.push('### Markt', ...table(['Verpflichtungen und Verlängerungen', ...LIGEN], [
      ['Neuzugänge / Verlängerungen je Saison', ...deals.map((d) => `${n1(d.filter((x) => !x.ext).length / per, 0)} / ${n1(d.filter((x) => x.ext).length / per, 0)}`)],
      ...TYPES.map((t, i) => [`K32 ${t}: Vereine (%) · Abschluss ÷ Basispreis`, ...LAB.LV.map((_, k) => `${pc(rows[k].filter((x) => x.bidder === i).length, rows[k].length)} · ${n1(mean(deals[k].filter((d) => d.type === i).map((d) => d.ratio)), 2)}`)]),
      ...[1, 2, 3].map((n) => [`K39 ${n === 3 ? '3 oder mehr' : n} Bieter: Anteil (%) · Abschluss ÷ Basispreis`, ...deals.map((d) => { const x = d.filter((y) => (n === 3 ? y.n >= 3 : y.n === n)); return `${pc(x.length, d.length)} · ${n1(mean(x.map((y) => y.ratio)), 2)}`; })]),
    ]));
    md.push('K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:', ...table(['', ...LIGEN], [['alle Abschlüsse', ...deals.map((d) => `${pc(d.filter((y) => y.n >= 2).length, d.length)} · ${pc(d.filter((y) => y.all >= 2).length, d.length)}`)], ['ab Stärke 12', ...deals.map((d) => { const y = d.filter((z) => z.q >= 12); return `${pc(y.filter((z) => z.n >= 2).length, y.length)} · ${pc(y.filter((z) => z.all >= 2).length, y.length)} (${y.length} Fälle)`; })]]));
    md.push('N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:', ...table(['Bieter', ...LIGEN], [1, 2, 3].map((n) => [n === 3 ? '3 und mehr' : String(n), ...deals.map((d) => { const y = d.filter((z) => z.seen !== null && (n === 3 ? z.all >= 3 : z.all === n)); return `${n1(mean(y.map((z) => z.seen!)), 2)} (${y.length})`; })])));
    md.push('K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):', ...table(['Stärke', ...TYPES], [[7, 9], [9, 11], [11, 13], [13, 99]].map(([a, b]) => [b > 20 ? `ab ${a}` : `${a} bis unter ${b}`, ...TYPES.map((_, i) => { const y = all.filter((d) => d.q >= a && d.q < b && d.type === i); return `${n1(mean(y.map((d) => d.ratio)), 2)} (${y.length})`; })])));
    const qs = [7, 8, 9, 10, 11, 12, 13, 14];
    md.push('K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):', ...table(['Stärke', '1 Bieter', '2 Bieter', '3 und mehr', 'alle', 'Abschlüsse je Saison', 'Abgänge ohne Angebot je Saison'], qs.map((q) => { const x = all.filter((d) => Math.round(d.q) === q), f = (y: LAB.Deal[]) => n1(mean(y.map((d) => d.ratio)), 2); return [String(q), f(x.filter((d) => d.n === 1)), f(x.filter((d) => d.n === 2)), f(x.filter((d) => d.n >= 3)), f(x), n1(x.length / per), n1(sum(seasons, (s) => s.market?.gone?.[q] ?? 0) / per)]; })));
    const yrs = Math.max(...st.runs.map((r) => r.data.length)), x = Array.from({ length: yrs }, (_, i) => String(st.runs[0].data[i]?.season ?? i + 1));
    md.push(chart({ type: 'lines', title: 'Abschluss ÷ Basispreis je Saison', x, series: [9, 11, 13].map((q) => ({ name: `Stärke ${q}`, values: x.map((_, i) => { const v = st.runs.flatMap((r) => (r.data[i] ? LAB.dealsOf(r.data[i]) : [])).filter((d) => Math.abs(d.q - q) <= 0.5).map((d) => d.ratio); return v.length ? mean(v) : null; }) })) }), '');
    const offers = world('offers'), months = ['08', '09', '10', '11', '12', '01', '02', '03', '04', '05', '06', '07'], finals = world('finals');
    md.push('K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):', ...table(['Monat', 'Gebote', 'Abschlüsse', 'letzte Runden', 'davon in der Runde des ersten Gebots (%)'], months.map((m) => { const a = finals[`${m} gleiche Runde`] ?? 0, b = finals[`${m} später`] ?? 0; return [m, n1((offers[`Gebot ${m}`] ?? 0) / per, 0), n1((offers[`Abschluss ${m}`] ?? 0) / per, 0), n1((a + b) / per, 0), pc(a, a + b)]; })));
    const bids = world('bids');
    md.push('K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):', ...table(['Stand', ...TYPES], Object.entries(STAGE).map(([k, l]) => [l, ...TYPES.map((t) => { const v = ['legt drauf', 'bleibt', 'steigt aus'].map((w) => bids[`${t}|${k}|${w}`] ?? 0), s = sum(v, (y) => y); return s ? v.map((y) => pc(y, s)).join(' / ') : '–'; })])));
    const whys: LAB.Tally = {}; for (const d of all) if (d.why) whys[d.why] = (whys[d.why] ?? 0) + 1;
    const wt = sum(Object.values(whys), (v) => v);
    md.push('A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):', ...table(['Grund', 'Anteil'], Object.entries(whys).sort((a, b) => b[1] - a[1]).map(([k, v]) => [LAB.WHY[k] ?? k, pc(v, wt)])));
    const slots = sum(seasons, (s) => s.squads!.world.slots), waits = sum(seasons, (s) => s.squads!.world.waits);
    md.push(`A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz ${n1(waits / Math.max(1, slots))}-mal, auch an später besetzten:`, ...table(['letzter Grund', 'Plätze'], perWorld(world('reasons')).slice(0, 14)));
    md.push('A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):', ...table(['Grund', 'Versuche'], perWorld(world('asked')).slice(0, 8)));
    md.push('A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):', ...table(['Antwort', 'Anzahl'], perWorld(world('refused')).slice(0, 10)));

    md.push('### Welt (je Welt und Saison)', ...table(['K3 Abgänge', 'Zahl'], perWorld(world('out'))), ...table(['A25 Zugänge', 'Zahl'], perWorld(world('in'))), ...table(['K5 Talente', 'Zahl'], perWorld(world('talents'))));
    const line = (f: (s: (typeof seasons)[number]) => number | undefined) => x.map((_, i) => { const v = st.runs.map((r) => (r.data[i] ? f(r.data[i]) : undefined)).filter((y): y is number => y !== undefined); return v.length ? mean(v) : null; });
    md.push(chart({ type: 'lines', title: 'K4 Spieler je Stärkeband am 1. September', x, series: ['7–8', '9–10', '11–12', 'ab 13'].map((k) => ({ name: k, values: line((s) => s.squads?.world.bands[k]) })) }), '',
      ...[['Position', LAB.STOCK.slice(0, 3)], ['Herkunft', LAB.STOCK.slice(3, 5)], ['Alter', LAB.STOCK.slice(5)]].flatMap(([t, ks]) => [chart({ type: 'lines', title: `K4 Spieler nach ${t} am 1. September`, x, series: (ks as string[]).map((k) => ({ name: k, values: line((s) => s.squads?.world.stock[k]) })) }), '']),
      chart({ type: 'lines', title: 'A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff', x, series: [{ name: 'ab Stärke 11', values: line((s) => s.faStart.ge11) }, { name: 'ab Stärke 9', values: line((s) => s.faStart.ge9) }, { name: 'freie Cheftrainer', values: line((s) => s.squads?.world.freeStaff.Cheftrainer) }, { name: 'übrige freie Rollen', values: line((s) => s.squads?.world.freeStaff['übrige']) }] }), '');

    const goal = (k: 'wish' | 'goal' | 'final', lv: number) => { const r = rows[lv - 1].filter((y) => y[k] !== null); return GOALS.map((_, g) => pc(r.filter((y) => y[k] === g).length, r.length)).join(' / '); };
    md.push('### Vereinsführung', `Ziele in % (${GOALS.join(' / ')}):`, ...table(['K8, K27, K40', ...LIGEN], [['Wunschziel', ...LAB.LV.map((lv) => goal('wish', lv))], ['Planziel', ...LAB.LV.map((lv) => goal('goal', lv))], ['endgültiges Ziel', ...LAB.LV.map((lv) => goal('final', lv))],
      ['Planziel im Mai: Titel je Saison', ...each((r) => n1(r.filter((y) => y.may?.goal === 4).length / per))]]));
    const items = (r: Row[], when: 'may' | 'sep') => LAB.mergeTally(r.flatMap((y) => (y[when] ? [y[when]!.items] : [])));
    const played = each((r) => String(r.length)).map(Number);
    const situ = [...new Set(rows.flat().map((r) => r.sep?.situation).filter((v): v is string => !!v))];
    md.push('K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):', ...table(['', ...LIGEN], [
      ...situ.map((k) => [`Lage ${SITUATION[k] ?? k}`, ...each((r) => pc(r.filter((y) => y.sep?.situation === k).length, r.filter((y) => y.sep?.situation).length))]),
      ...Object.entries(POTS).map(([k, l]) => [`${l}: ganzer Sommer · davon im August`, ...rows.map((r, i) => { const a = items(r, 'sep')[k] ?? 0, m = items(r, 'may')[k] ?? 0; return `${T(a / Math.max(1, played[i]))} · ${T((a - m) / Math.max(1, played[i]))}`; })]),
      ['K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs', ...each((r) => { const y = r.filter((z) => (z.sep?.goal ?? 0) >= 3 && !z.dynasty); const t = items(y, 'sep'); return T(((t.invest ?? 0) + (t.youth ?? 0)) / Math.max(1, y.length)); })],
      ['K41 e Spielerbudget 1. September ÷ Mai', ...each((r) => n1(mean(r.filter((y) => y.may && y.sep && y.may.players > 0).map((y) => y.sep!.players / y.may!.players)), 2))],
      ['K42 stillgelegte Stufen im Nachwuchs je Verein', ...each((r) => n1(mean(r.map((y) => y.dormant)), 2))], ['K41 d Ausbau des Nachwuchses (0–1)', ...each((r) => n1(mean(r.map((y) => y.academy ?? 0)), 2))],
      ['K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld', ...each((r) => T(sum(r, (y) => (y.sep?.items.invest ?? 0) + (y.sep?.items.youth ?? 0)) / Math.max(1, r.length)))],
      ['K34 Absteiger: Budget Mai ÷ September', ...LAB.LV.map((lv, i) => n1(mean(rows[i].filter((y) => y.prev && y.prev < lv && y.may && y.sep?.players).map((y) => y.may!.players / y.sep!.players)), 2))],
      ['K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August', ...LAB.LV.map((lv, i) => { const y = rows[i].filter((z) => z.prev && z.prev < lv && z.may && z.sep); return y.length ? `${T(mean(y.map((z) => z.sep!.players - z.may!.players)))} · ${T(mean(y.map((z) => (z.sep!.items.youth ?? 0) - (z.may!.items.youth ?? 0))))}` : '–'; })],
    ]));
    // Entscheidung 1, Fehlbeträge (N3), Mäzene (N2), Absteiger (N4, K25 c), Aufhebungen (K19 a), Sponsorenfaktor (K15), Dynastie (K37 c)
    const richOf = (s: (typeof seasons)[number], lv: number) => LAB.richSquads(s, lv);
    md.push('Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):', chart({ type: 'lines', title: 'Kadergeld der vier Reichsten, das woanders landet', unit: '%', x, series: LAB.LV.map((lv) => ({ name: `Liga ${lv}`, values: line((s) => { const v = LAB.movedShare(richOf(s, lv)); return Number.isFinite(v) ? v : undefined; }) })) }), '');
    const down = rows.map((r, i) => r.filter((y) => y.prev && y.prev < i + 1)), place = (s: (typeof seasons)[number], id: string) => (s.clubs.find((c) => c.id === id) as { place?: number } | undefined)?.place;
    const downPlace = LAB.LV.map((lv) => seasons.flatMap((s) => LAB.squadRows(s, lv).filter((y) => y.prev && y.prev < lv).map((y) => place(s, y.id)).filter((v): v is number => !!v)));
    const patron = (r: Row[]) => r.filter((y) => y.may && y.may.backerMax > 0 && y.may.wish > 0), sponsored = LAB.LV.map((lv) => seasons.flatMap((s) => { const m = new Map(LAB.rowsOf(s, lv).map((y) => [y.id, y.revenue])); return LAB.squadRows(s, lv).filter((y) => y.sponsor !== null && m.has(y.id)).map((y) => [y.sponsor!, m.get(y.id)!]); }));
    md.push(...table(['ohne Ziel', ...LIGEN], [
      ['N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€)', ...each((r) => { const y = r.filter((z) => z.sep && z.sep.rest < 0); return `${y.length} von ${r.filter((z) => z.sep).length} · ${T(mean(y.map((z) => -z.sep!.rest)))}`; })],
      ['N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle', ...each((r) => { const y = patron(r); return `${n1(mean(y.map((z) => z.may!.wish - z.may!.goal)), 2)} · ${y.length}`; })],
      ['N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%)', ...each((r) => { const y = patron(r).filter((z) => z.may!.wish - z.may!.goal > 1); return `${y.length} · ${n1(100 * mean(y.map((z) => z.may!.backer / z.may!.backerMax)), 0)}`; })],
      ['N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle', ...down.map((r) => { const a = sum(r, (y) => y.importCut[0]); return `${n1(a / Math.max(1, r.length))} · ${n1(sum(r, (y) => y.importCut[1]) / (a || NaN))} · ${r.length}`; })],
      ['K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester)', ...downPlace.map((p) => (p.length ? `${n1(mean(p))} · ${Math.min(...p)} · ${Math.max(...p)}` : '–'))],
      ['K19 a Aufhebungen je Verein und Sommer', ...each((r) => n1(mean(r.map((y) => y.release.n)), 2))],
      ['K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet', ...sponsored.map((y) => `${n1(mean(y.map((z) => z[0])), 3)} · ${n1(sum(y, (z) => z[0] * z[1]) / (sum(y, (z) => z[1]) || NaN), 3)}`)],
      ['K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons', ...each((r) => { const y = r.filter((z) => z.dynasty && z.trust !== null); return `${n1(mean(y.map((z) => z.trust!)))} · ${y.length}`; })],
    ]));
    const byLv = (title: string, f: (s: (typeof seasons)[number], lv: number) => number[], unit = '') => md.push(chart({ type: 'lines', title, unit, x, series: LAB.LV.map((lv) => ({ name: `Liga ${lv}`, values: line((s) => { const v = f(s, lv); return v.length ? mean(v) : undefined; }) })) }), '');
    byLv('K15 Sponsorenfaktor aus dem Saisonziel je Saison', (s, lv) => LAB.squadRows(s, lv).filter((y) => y.sponsor !== null).map((y) => y.sponsor!));
    byLv('K41 e Sprung des Spielerbudgets von Mai bis 1. September', (s, lv) => LAB.squadRows(s, lv).filter((y) => y.may && y.sep && y.may.players > 0).map((y) => 100 * (y.sep!.players / y.may!.players - 1)), '%');
    byLv('K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt', (s, lv) => { const m = (r: Row[]) => mean(r.map((y) => y.academy ?? 0)), v = m(richOf(s, lv)) / m(LAB.squadRows(s, lv)); return Number.isFinite(v) ? [v] : []; }, '×');
    byLv('K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt', (s, lv) => { const m = LAB.rowsOf(s, lv), v = mean(LAB.richAndMiddle(m).rich.map((y) => y.revenue)) / mean(m.map((y) => y.revenue)); return Number.isFinite(v) ? [v] : []; }, '×');
    // K44: das Jahr nach einem Ausbau
    const after = st.runs.flatMap((r) => r.data.flatMap((s, i) => (i ? (s.squads?.clubs ?? []).flatMap((c) => { const o = r.data[i - 1].squads?.clubs.find((y) => y.id === c.id); return o?.sep && c.sep && o.sep.players > 0 && o.lv === c.lv ? [{ built: (o.sep.items.youth ?? 0) > 0, ch: c.sep.players / o.sep.players, goal: (c.goal ?? 0) - (o.goal ?? 0) }] : []; }) : [])));
    md.push('K44 Das Jahr nach einem Ausbau des Nachwuchses:', ...table(['', 'Spielerbudget gegen Vorjahr', 'Planziel (Stufen)', 'Fälle'], [true, false].map((b) => { const y = after.filter((z) => z.built === b); return [b ? 'mit Ausbau' : 'ohne Ausbau', n1(mean(y.map((z) => z.ch)), 2), n1(mean(y.map((z) => z.goal)), 2), String(y.length)]; })));
    const gaps = LAB.LV.map((lv) => LAB.rankGaps(seasons, lv));
    md.push('K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):', ...table(['', ...LIGEN], [...[...new Set(rows.flat().map((r) => r.style))].map((k) => [STYLE[k] ?? k, ...gaps.map((g) => { const y = g.filter((z) => z.row.style === k); return `${n1(mean(y.map((z) => z.gap)))} (${y.length} Fälle)`; })]), ...TYPES.map((t, i) => [`Bieter ${t}`, ...gaps.map((g) => n1(mean(g.filter((y) => y.row.bidder === i).map((y) => y.gap))))])]));
    // Mäzene und Dynastien
    const money = (lv: number) => seasons.flatMap((s) => { const m = LAB.rowsOf(s, lv); return LAB.squadRows(s, lv).filter((r) => r.patron).flatMap((r) => m.filter((y) => y.id === r.id)); });
    const reign = (lv: number) => st.runs.flatMap((r) => { const run = new Map<string, number>(), ends: number[] = []; for (const s of r.data) { const now = new Set(LAB.squadRows(s, lv).filter((y) => y.dynasty).map((y) => y.id)); for (const [id, k] of [...run]) if (!now.has(id)) { ends.push(k); run.delete(id); } for (const id of now) run.set(id, (run.get(id) ?? 0) + 1); } return [...ends, ...run.values()]; });
    md.push('K17, K37 Mäzene und Dynastien:', ...table(['', ...LIGEN], [['Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€)', ...LAB.LV.map((lv) => { const m = money(lv), y = m.filter((z) => z.src.subsidy > 0); return m.length ? `${pc(y.length, m.length)} · ${T(mean(y.map((z) => z.src.subsidy)))}` : '–'; })], ['Dynastien: Zahl · Ø Länge in Saisons · längste', ...LAB.LV.map((lv) => { const y = reign(lv); return y.length ? `${y.length} · ${n1(mean(y))} · ${Math.max(...y)}` : '0'; })]]));
  }
  return md;
}
