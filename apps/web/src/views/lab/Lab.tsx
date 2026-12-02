import { useMemo, useRef, useState } from 'react';
import { LAB } from '@ehm/data';
import { download } from '../../download.ts';
import { cachedBasis, rememberBasis, runJobs, workerCount, type Job } from '../../lab/runner.ts';
import { SeriesPanel } from './Series.tsx';

type Params = Record<string, number>;
const fmt = (x: number, step = 0.01) => {
  if (!Number.isFinite(x)) return '–';
  const digits = step >= 1 ? 0 : Math.min(4, Math.max(0, Math.ceil(-Math.log10(step))));
  return x.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: digits });
};
const fmtVal = (x: number) => (Number.isFinite(x) ? x.toLocaleString('de-DE', { maximumFractionDigits: Math.abs(x) >= 100 ? 0 : 2 }) : '–');
const SYM: Record<string, string> = { 'grün': '✓', gelb: '~', rot: '✗' };
const defaults = (): Params => Object.fromEntries(LAB.LAB_PARAMS.map((p) => [p.path, Number(LAB.readParam(p.path))]));

/**
 * Entwickler-Labor (X-12, Wunsch Matthias 02.12.2026): Stellschrauben nach Themen ändern, daraus ein Testszenario bauen und
 * entweder im Browser gegen die Basis rechnen (Web Worker, mehrere Kerne) oder als JSON für `scripts/labor.ts` weitergeben.
 * Nur Entwicklungswerkzeug – das laufende Spiel bleibt unberührt (die Werte gelten nur in den Labor-Workern).
 */
export function Lab({ onClose }: { onClose: () => void }) {
  const base = useMemo(defaults, []);
  const [vals, setVals] = useState<Params>(base);
  const [profil, setProfil] = useState<keyof typeof LAB.PROFILE>('schnell');
  const [open, setOpen] = useState<string | null>(LAB.LAB_GROUPS[0]);
  const [state, setState] = useState<{ phase: 'idle' | 'running' | 'done' | 'error'; done: number; total: number; message?: string }>({ phase: 'idle', done: 0, total: 0 });
  const [result, setResult] = useState<ReturnType<typeof LAB.vergleiche> | null>(null);
  const [all, setAll] = useState(false);
  const [mode, setMode] = useState<'langzeit' | 'serie'>('langzeit');
  const stopRef = useRef<() => void>(() => {});

  const changed = LAB.LAB_PARAMS.filter((p) => Math.abs(vals[p.path] - base[p.path]) > 1e-12);
  const scenario: Record<string, number> = Object.fromEntries(changed.map((p) => [p.path, vals[p.path]]));
  const json = JSON.stringify(scenario);
  const prof = LAB.PROFILE[profil];

  const loadPreset = (key: string) => {
    const v = LAB.VARIANTEN[key];
    if (!v) return;
    const next = { ...base };
    for (const [path, value] of Object.entries(v.params)) {
      if (Array.isArray(value)) value.forEach((x, i) => { if (`${path}.${i}` in next) next[`${path}.${i}`] = Number(x); });
      else if (value && typeof value === 'object') for (const [k, x] of Object.entries(value)) { if (`${path}.${k}` in next) next[`${path}.${k}`] = Number(x); }
      else if (path in next) next[path] = Number(value);
    }
    setVals(next);
  };

  async function start() {
    const seeds = Array.from({ length: prof.welten }, (_, i) => 2026 + i);
    const haveBasis = cachedBasis(profil);
    const jobs: Job[] = [
      ...(haveBasis ? [] : seeds.map((seed) => ({ key: 'basis', seed, seasons: prof.saisons, params: {} }))),
      ...seeds.map((seed) => ({ key: 'variante', seed, seasons: prof.saisons, params: scenario })),
    ];
    setResult(null);
    setState({ phase: 'running', done: 0, total: jobs.length * prof.saisons });
    const { stop, result: res } = runJobs(jobs, (done) => setState((s) => ({ ...s, done })));
    stopRef.current = stop;
    try {
      const out = await res;
      const basis = haveBasis ?? out.get('basis') ?? [];
      if (!haveBasis) rememberBasis(profil, basis);
      setResult(LAB.vergleiche(basis, out.get('variante') ?? []));
      setState((s) => ({ ...s, phase: 'done' }));
    } catch (err) {
      setState((s) => ({ ...s, phase: 'error', message: err instanceof Error ? err.message : String(err) }));
    }
  }
  const cancel = () => { stopRef.current(); setState({ phase: 'idle', done: 0, total: 0 }); };
  const copy = () => { void navigator.clipboard?.writeText(json); };
  const running = state.phase === 'running';
  const shown = result ? (all ? result.zeilen : result.zeilen.filter((z) => z.wichtig)).slice().sort((a, b) => (b.wechsel ? 10 : 0) + b.gewicht - (a.wechsel ? 10 : 0) - a.gewicht) : [];
  const estimate = Math.ceil(((cachedBasis(profil) ? 1 : 2) * prof.welten) / workerCount(prof.welten * 2)) * prof.saisons * 70;

  return (
    <div className="lab">
      <header className="lab-head">
        <button className="btn ghost" onClick={onClose}>‹ Hauptmenü</button>
        <div>
          <div className="td-kicker">Entwicklerwerkzeug</div>
          <h2>Parameter-Labor</h2>
          <p className="muted small">Stellschrauben ändern, als Szenario gegen die Basis rechnen. Das laufende Spiel bleibt unberührt.</p>
        </div>
      </header>

      <nav className="lab-tabs">
        <button className={mode === 'langzeit' ? 'active' : ''} onClick={() => setMode('langzeit')}>Langzeit-Test<small>ganze Welten über mehrere Saisons</small></button>
        <button className={mode === 'serie' ? 'active' : ''} onClick={() => setMode('serie')}>Spielserie<small>zwei Teams n-mal, Szenarien und Stufen</small></button>
      </nav>

      <section className="card lab-bar">
        <label>Vorlage
          <select defaultValue="" onChange={(e) => { if (e.target.value === '__reset') setVals(base); else loadPreset(e.target.value); e.target.value = ''; }}>
            <option value="" disabled>– Variante laden –</option>
            {Object.entries(LAB.VARIANTEN).map(([k, v]) => <option key={k} value={k}>{k}: {v.text}</option>)}
            <option value="__reset">Alles zurücksetzen</option>
          </select>
        </label>
        {mode === 'langzeit' && <label>Umfang
          <select value={profil} onChange={(e) => setProfil(e.target.value as keyof typeof LAB.PROFILE)} disabled={running}>
            {Object.entries(LAB.PROFILE).map(([k, v]) => <option key={k} value={k}>{k}: {v.welten} Welten × {v.saisons} Saisons</option>)}
          </select>
        </label>}
        <div className="lab-count"><strong>{changed.length}</strong> geändert</div>
      </section>

      <div className="lab-groups">
        {LAB.LAB_GROUPS.map((g) => {
          const ps = LAB.LAB_PARAMS.filter((p) => p.group === g);
          const n = ps.filter((p) => Math.abs(vals[p.path] - base[p.path]) > 1e-12).length;
          return (
            <section key={g} className="card lab-group">
              <button className="lab-group-head" onClick={() => setOpen(open === g ? null : g)} aria-expanded={open === g}>
                <span>{g}</span>{n > 0 && <span className="chip top">{n} geändert</span>}<span className="muted">{open === g ? '▾' : '▸'}</span>
              </button>
              {open === g && ps.map((p) => {
                const v = vals[p.path], d = base[p.path], diff = Math.abs(v - d) > 1e-12;
                return (
                  <div key={p.path} className={`lab-param ${diff ? 'changed' : ''}`}>
                    <div className="lab-param-top">
                      <span data-tip={p.text}>{p.label}</span>
                      <span className="lab-val">
                        <input type="number" value={v} step={p.step} onChange={(e) => setVals({ ...vals, [p.path]: Number(e.target.value) })} />
                        {diff && <button className="btn ghost small" onClick={() => setVals({ ...vals, [p.path]: d })} data-tip="Zurück auf den Spielwert">↺ {fmt(d, p.step)}</button>}
                      </span>
                    </div>
                    <input type="range" min={Math.min(p.min, v)} max={Math.max(p.max, v)} step={p.step} value={v} onChange={(e) => setVals({ ...vals, [p.path]: Number(e.target.value) })} />
                    <div className="muted small">{p.text} <code>{p.path}</code></div>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>

      {mode === 'serie' && <SeriesPanel current={scenario} />}

      {mode === 'langzeit' && <section className="card lab-run">
        <h3>Szenario</h3>
        <pre className="lab-json">{changed.length ? JSON.stringify(scenario, null, 1) : '{} – noch nichts geändert'}</pre>
        <div className="row-gap wrap">
          <button className="btn" disabled={!changed.length} onClick={copy}>JSON kopieren</button>
          <button className="btn" disabled={!changed.length} onClick={() => download('labor-szenario.json', JSON.stringify(scenario, null, 2), 'application/json')}>Als Datei speichern</button>
          {!running
            ? <button className="btn primary" disabled={!changed.length} onClick={start}>Im Browser rechnen</button>
            : <button className="btn ghost" onClick={cancel}>Abbrechen</button>}
        </div>
        <p className="muted small">
          Im Browser: {prof.welten} Welten × {prof.saisons} Saisons auf diesem Gerät mit {workerCount(prof.welten * 2)} parallelen Läufen, grob {Math.max(1, Math.round(estimate / 60))} Min{cachedBasis(profil) ? ' (Basis schon gerechnet)' : ''}. Am Handy deutlich langsamer.
          Für Claude: JSON kopieren und als Variante an <code>scripts/labor.ts</code> geben.
        </p>
        {running && (
          <div className="lab-progress"><div style={{ width: `${(100 * state.done) / Math.max(1, state.total)}%` }} /><span>{state.done} / {state.total} Saisons</span></div>
        )}
        {state.phase === 'error' && <p className="loss">Fehler: {state.message}</p>}
      </section>}

      {mode === 'langzeit' && result && (
        <section className="card lab-result">
          <h3>Ergebnis</h3>
          <p>Kennzahlen im Ziel: Basis <strong>{result.gruenBasis}</strong> → Variante <strong>{result.gruenVariante}</strong> von {result.zeilen.length}</p>
          <p className="muted small">„klar“ ab 3 Welten, „Tendenz“ bei 2 Welten (Unterschied größer als die doppelte Streuung), sonst „eher Zufall“. Profil {profil} – Kandidaten mit größerem Umfang bestätigen.</p>
          <label className="small"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> alle Kennzahlen zeigen</label>
          <div className="table-wrap">
            <table className="table lab-table">
              <thead><tr><th>Kennzahl</th><th>Liga</th><th>Ziel</th><th>Basis</th><th>Variante</th><th>Δ</th><th>Einschätzung</th></tr></thead>
              <tbody>
                {shown.map((z) => (
                  <tr key={z.key} className={z.wechsel ? 'lab-switch' : ''}>
                    <td>{z.label}</td><td>{z.liga}</td><td className="muted">{z.ziel}</td>
                    <td>{SYM[z.ampelBasis] ?? ''} {fmtVal(z.basis)}</td>
                    <td>{SYM[z.ampelVariante] ?? ''} {fmtVal(z.variante)}</td>
                    <td>{z.diff > 0 ? '+' : ''}{fmtVal(z.diff)}</td>
                    <td>{z.urteil}</td>
                  </tr>
                ))}
                {!shown.length && <tr><td colSpan={7} className="muted">Keine nennenswerten Unterschiede und kein Ampelwechsel.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
