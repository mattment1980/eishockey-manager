import { useEffect, useRef, useState } from 'react';
import { LAB } from '@ehm/data';
import { download } from '../../download.ts';
import { loadClubs, runSeries } from '../../lab/runner.ts';

type Scenario = { name: string; params: Record<string, number> };
const f1 = (x: number) => x.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const f2 = (x: number) => x.toLocaleString('de-DE', { maximumFractionDigits: 2 });
const WORLD = 2026;

/**
 * Spielserie (X-12, Wunsch Matthias 02.12.2026): zwei Vereine n-mal gegeneinander, je Szenario eigene Stellschrauben –
 * Szenarien aus der aktuellen Einstellung der Schieberegler oder als Stufen eines Parameters (Sensitivität).
 */
export function SeriesPanel({ current }: { current: Record<string, number> }) {
  const [clubs, setClubs] = useState<LAB.LabClub[] | null>(null);
  const [home, setHome] = useState('');
  const [away, setAway] = useState('');
  const [games, setGames] = useState(200);
  const [neutral, setNeutral] = useState(false);
  const [list, setList] = useState<Scenario[]>([{ name: 'Basis (Spielwerte)', params: {} }]);
  const [sweep, setSweep] = useState({ path: LAB.LAB_PARAMS[0].path, from: LAB.LAB_PARAMS[0].min, to: LAB.LAB_PARAMS[0].max, steps: 5 });
  const [run, setRun] = useState<{ phase: 'idle' | 'running' | 'done' | 'error'; done: number; total: number; message?: string }>({ phase: 'idle', done: 0, total: 0 });
  const [res, setRes] = useState<{ list: Scenario[]; stats: LAB.SeriesStats[]; home: string; away: string } | null>(null);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    loadClubs(WORLD).then((cs) => { setClubs(cs); setHome(cs[0]?.id ?? ''); setAway(cs[Math.min(cs.length - 1, 13)]?.id ?? ''); }).catch(() => setClubs([]));
  }, []);

  const name = (id: string) => clubs?.find((c) => c.id === id)?.name ?? id;
  const param = LAB.LAB_PARAMS.find((p) => p.path === sweep.path)!;
  const addCurrent = () => {
    if (!Object.keys(current).length) return;
    const letter = String.fromCharCode(65 + list.filter((s) => /^Szenario /.test(s.name)).length);
    setList([...list, { name: `Szenario ${letter}`, params: current }]);
  };
  const addSweep = () => {
    const n = Math.max(2, Math.min(12, sweep.steps));
    const vals = Array.from({ length: n }, (_, i) => sweep.from + ((sweep.to - sweep.from) * i) / (n - 1)).map((v) => Math.round(v / param.step) * param.step);
    setList([...list, ...vals.map((v) => ({ name: `${param.label} = ${f2(v)}`, params: { ...current, [param.path]: Number(v.toFixed(6)) } }))]);
  };

  async function start() {
    const opts = list.map((s) => ({ worldSeed: WORLD, home, away, games, params: s.params, neutral }));
    setRes(null);
    setRun({ phase: 'running', done: 0, total: games * list.length });
    const { stop, result } = runSeries(opts, (done) => setRun((r) => ({ ...r, done })));
    stopRef.current = stop;
    try {
      const stats = await result;
      setRes({ list, stats, home, away });
      setRun((r) => ({ ...r, phase: 'done' }));
    } catch (err) {
      setRun((r) => ({ ...r, phase: 'error', message: err instanceof Error ? err.message : String(err) }));
    }
  }

  const exportCsv = () => {
    if (!res) return;
    const head = 'szenario;parameter;spiele;heimsieg_pct;heimsieg_von;heimsieg_bis;verlaengerung_pct;penalty_pct;tore;tore_heim;tore_gast;schuesse;zehn_plus_pct;th6_pct;ueberzahl_pct';
    const rows = res.list.map((s, i) => { const m = LAB.seriesSummary(res.stats[i]); return [s.name, JSON.stringify(s.params), res.stats[i].games, m.homeWinPct, m.homeWinLo, m.homeWinHi, m.otPct, m.soPct, m.goals, m.goalsHome, m.goalsAway, m.shots, m.ge10Pct, m.ga6Pct, m.ppPct].join(';'); });
    download('labor-spielserie.csv', [head, ...rows].join('\n'), 'text/csv');
  };
  const running = run.phase === 'running';
  const levels = [1, 2, 3];

  return (
    <>
      <section className="card lab-run">
        <h3>Spielserie</h3>
        {!clubs ? <p className="muted">Startwelt wird erzeugt …</p> : (
          <div className="lab-bar lab-series-bar">
            {([['Heim', home, setHome], ['Gast', away, setAway]] as const).map(([lbl, v, set]) => (
              <label key={lbl}>{lbl}
                <select value={v} onChange={(e) => set(e.target.value)} disabled={running}>
                  {levels.map((lv) => (
                    <optgroup key={lv} label={`Liga ${lv}`}>
                      {clubs.filter((c) => c.level === lv).map((c) => <option key={c.id} value={c.id}>{c.name} ({f1(c.strength)})</option>)}
                    </optgroup>
                  ))}
                </select>
              </label>
            ))}
            <label>Spiele je Szenario
              <select value={games} onChange={(e) => setGames(Number(e.target.value))} disabled={running}>
                {[50, 100, 200, 500, 1000].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="lab-check"><input type="checkbox" checked={neutral} onChange={(e) => setNeutral(e.target.checked)} disabled={running} /> neutraler Ort (ohne Heimvorteil)</label>
          </div>
        )}
        <p className="muted small">Startwelt {WORLD} zu Saisonbeginn, Stärke in Klammern. Jedes Spiel hat einen eigenen Zufallswert; Szenarien sind damit direkt vergleichbar.</p>
      </section>

      <section className="card lab-run">
        <h3>Szenarien ({list.length})</h3>
        <ul className="lab-scen">
          {list.map((s, i) => (
            <li key={i}>
              <span><strong>{s.name}</strong> <code>{Object.keys(s.params).length ? JSON.stringify(s.params) : 'Spielwerte'}</code></span>
              {i > 0 && <button className="btn ghost small" disabled={running} onClick={() => setList(list.filter((_, k) => k !== i))}>✕</button>}
            </li>
          ))}
        </ul>
        <div className="row-gap wrap">
          <button className="btn" disabled={running || !Object.keys(current).length} onClick={addCurrent} data-tip="Übernimmt die oben geänderten Stellschrauben">Aktuelle Einstellung hinzufügen</button>
          {list.length > 1 && <button className="btn ghost" disabled={running} onClick={() => setList(list.slice(0, 1))}>Szenarien leeren</button>}
        </div>
        <div className="lab-sweep">
          <strong>Parameter in Stufen</strong>
          <select value={sweep.path} onChange={(e) => { const p = LAB.LAB_PARAMS.find((x) => x.path === e.target.value)!; setSweep({ ...sweep, path: p.path, from: p.min, to: p.max }); }} disabled={running}>
            {LAB.LAB_GROUPS.map((g) => <optgroup key={g} label={g}>{LAB.LAB_PARAMS.filter((p) => p.group === g).map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}</optgroup>)}
          </select>
          <label>von <input type="number" step={param.step} value={sweep.from} onChange={(e) => setSweep({ ...sweep, from: Number(e.target.value) })} /></label>
          <label>bis <input type="number" step={param.step} value={sweep.to} onChange={(e) => setSweep({ ...sweep, to: Number(e.target.value) })} /></label>
          <label>Stufen <input type="number" min={2} max={12} value={sweep.steps} onChange={(e) => setSweep({ ...sweep, steps: Number(e.target.value) })} /></label>
          <button className="btn" disabled={running} onClick={addSweep}>Stufen hinzufügen</button>
        </div>
        <p className="muted small">Spielwert: {f2(Number(LAB.readParam(param.path)))} · {param.text}</p>
        <div className="row-gap wrap">
          {!running
            ? <button className="btn primary" disabled={!home || !away || home === away} onClick={start}>Serie rechnen ({games * list.length} Spiele)</button>
            : <button className="btn ghost" onClick={() => { stopRef.current(); setRun({ phase: 'idle', done: 0, total: 0 }); }}>Abbrechen</button>}
          {res && <button className="btn" onClick={exportCsv}>Ergebnis als CSV</button>}
        </div>
        {running && <div className="lab-progress"><div style={{ width: `${(100 * run.done) / Math.max(1, run.total)}%` }} /><span>{run.done} / {run.total} Spiele</span></div>}
        {run.phase === 'error' && <p className="loss">Fehler: {run.message}</p>}
      </section>

      {res && (
        <section className="card lab-result">
          <h3>{name(res.home)} – {name(res.away)}</h3>
          <div className="table-wrap">
            <table className="table lab-table">
              <thead><tr><th>Szenario</th><th>Heimsiege</th><th>95-%-Bereich</th><th>Verl.</th><th>Penalty</th><th>Tore</th><th>Heim : Gast</th><th>Schüsse</th><th>10+ Tore</th><th>Überzahl</th></tr></thead>
              <tbody>
                {res.list.map((s, i) => {
                  const m = LAB.seriesSummary(res.stats[i]);
                  return (
                    <tr key={i}>
                      <td>{s.name}</td>
                      <td><span className="lab-bar-cell"><span style={{ width: `${m.homeWinPct}%` }} /></span> {f1(m.homeWinPct)} %</td>
                      <td className="muted">{f1(m.homeWinLo)}–{f1(m.homeWinHi)} %</td>
                      <td>{f1(m.otPct)} %</td><td>{f1(m.soPct)} %</td>
                      <td>{f2(m.goals)}</td><td>{f2(m.goalsHome)} : {f2(m.goalsAway)}</td><td>{f1(m.shots)}</td>
                      <td>{f1(m.ge10Pct)} %</td><td>{f1(m.ppPct)} %</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="muted small">Überlappen sich die 95-%-Bereiche zweier Szenarien deutlich, ist der Unterschied bei dieser Spielzahl eher Zufall – dann mehr Spiele je Szenario wählen.</p>
        </section>
      )}
    </>
  );
}
