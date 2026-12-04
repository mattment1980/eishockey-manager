import type { Competition, Player, StatLine } from '@ehm/schema';
import { avgGrade, fmtAvg, fmtGrade, GRADES, compOf, formatDate } from '@ehm/core';
import { useStore } from '../store.tsx';
import { useUi } from '../uiContext.ts';

/** Farbstufe einer Note (1 = überragend … 6 = völlig daneben) */
export const gradeTone = (note: number) => (note <= 1.75 ? 'g1' : note <= 2.75 ? 'g2' : note <= 3.75 ? 'g3' : note <= 4.75 ? 'g4' : 'g5');

/** Einzelnote eines Spiels (Note ×2 gespeichert), Schild im TV-Look */
export function GradeChip({ g2, mark }: { g2: number | undefined; mark?: 'best' | 'worst' }) {
  if (g2 === undefined) return <span className="grade none" data-tip="ohne Bewertung (zu wenig Eiszeit)">o. B.</span>;
  return <span className={`grade ${gradeTone(g2 / 2)}${mark ? ` ${mark}` : ''}`}>{fmtGrade(g2)}</span>;
}

/** Notenschnitt aus Statistikzeilen; „–“ unter der Mindestzahl benoteter Spiele */
export function AvgGrade({ lines, min = GRADES.MIN_GAMES_AVG, chip }: { lines: (StatLine | undefined | null)[]; min?: number; chip?: boolean }) {
  const sum = lines.reduce((s, l) => s + (l?.gr ?? 0), 0);
  const n = lines.reduce((s, l) => s + (l?.gn ?? 0), 0);
  if (n < min) return <span className="muted" data-tip={n ? `erst ${n} benotete Spiele (Schnitt ab ${min})` : 'noch keine Note'}>–</span>;
  const v = avgGrade(sum, n)!;
  return chip ? <span className={`grade avg ${gradeTone(v)}`} data-tip={`Notenschnitt aus ${n} Spielen`}>{fmtAvg(v)}</span> : <span data-tip={`aus ${n} Spielen`}>{fmtAvg(v)}</span>;
}

/** Notenschnitt als Zahl zum Sortieren (null = zu wenige Spiele) */
export function avgOf(lines: (StatLine | undefined | null)[], min = GRADES.MIN_GAMES_AVG): number | null {
  const n = lines.reduce((s, l) => s + (l?.gn ?? 0), 0);
  return n >= min ? avgGrade(lines.reduce((s, l) => s + (l?.gr ?? 0), 0), n) : null;
}

/** Letzte Noten eines Spielers aus den gespeicherten Spielen (älteste zuerst) */
export function recentGrades(comp: Competition | null | undefined, playerId: string, max = 12): { date: string; g2: number; fixtureId: string }[] {
  if (!comp) return [];
  const out: { date: string; g2: number; fixtureId: string }[] = [];
  for (const f of comp.fixtures) {
    const gr = f.result?.grades;
    if (!gr) continue;
    const g2 = gr[0][playerId] ?? gr[1][playerId];
    if (g2 !== undefined) out.push({ date: f.date, g2, fixtureId: f.id });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date)).slice(-max);
}

/** Notenkurve: 1 oben, 6 unten; gestrichelt die Mitte (3,5) */
export function GradeCurve({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const w = 200, h = 44;
  const y = (note: number) => ((note - 1) / 5) * h;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${y(v)}`).join(' ');
  return (
    <svg className="grade-curve" width={w} height={h} viewBox={`-3 -3 ${w + 6} ${h + 6}`} aria-label="Verlauf der letzten Noten">
      <line x1={0} x2={w} y1={y(3.5)} y2={y(3.5)} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="3 3" />
      <polyline points={pts} fill="none" stroke="var(--ice)" strokeWidth="2" strokeLinejoin="round" />
      {values.map((v, i) => <circle key={i} cx={(i / (values.length - 1)) * w} cy={y(v)} r={2.5} fill="var(--ice)" />)}
    </svg>
  );
}

/** Noten-Kasten im Spielerprofil: Saisonschnitt, letzte Noten als Kurve und Schilder */
export function PlayerGrades({ player }: { player: Player }) {
  const { world } = useStore();
  const { openReport } = useUi();
  const comp = player.contract ? compOf(world, player.contract.clubId) : null;
  const lines = comp ? [comp.stats.regular[player.id], comp.stats.post[player.id]] : [];
  const n = lines.reduce((s, l) => s + (l?.gn ?? 0), 0);
  const recent = recentGrades(comp, player.id);
  if (!n && !recent.length) return null;
  return (
    <div className="dev-box grade-box">
      <div className="row-between">
        <span><b>Noten</b> <span className="muted small">diese Saison</span></span>
        <span className="small">Ø <AvgGrade lines={lines} min={1} chip /> <span className="muted">aus {n} Spielen</span></span>
      </div>
      {recent.length > 0 ? (
        <>
          <GradeCurve values={recent.map((x) => x.g2 / 2)} />
          <div className="grade-row">{recent.slice(-8).map((x) => <button key={x.fixtureId} onClick={() => openReport(x.fixtureId)} data-tip={`${formatDate(x.date)} – Spielbericht`}><GradeChip g2={x.g2} /></button>)}</div>
        </>
      ) : <p className="muted small">Einzelnoten gibt es nur für Spiele der eigenen Liga.</p>}
    </div>
  );
}
