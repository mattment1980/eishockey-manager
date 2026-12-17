import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Club, LeagueFormat, Matchplan } from '@ehm/schema';
import { Narrator, threeStars, fmtNum, type CommentaryContext, type MatchPreview, type MatchResult, type Side } from '@ehm/core';
import { useStore } from '../store.tsx';
import { PlayerName, useUi } from '../ui.tsx';
import { Crest } from './Crest.tsx';
import { Rink } from './Rink.tsx';
import { LiveRink, type SceneRun } from './LiveRink.tsx';
import { PressureMeter } from './PressureMeter.tsx';
import { buildTimeline, pressureSeries, PRESSURE_BIN } from '../rinkShow.ts';
import { sound } from '../sound.ts';
import { buildScenes, sceneMs } from '../scenes.ts';
import { computeLive, cutIndex, type LiveUnit } from '../live.ts';
import type { CSSProperties } from 'react';
import { mmss, pct } from '../labels.ts';
import { PageBanner } from './Scene.tsx';
import { PreviewCard, ThreeStars } from './MatchInfo.tsx';

type Speed = 'slow' | 'normal' | 'fast';
const SPEED: Record<Speed, number> = { slow: 20, normal: 40, fast: 120 }; // Spielsekunden pro Sekunde zwischen den Szenen (Normal mit Szenen ≈ 4½ Minuten)
/** Faktor auf die Länge der Szenen; auf Schnell gibt es nur Tor-Szenen */
const SCENE_FACTOR: Record<Speed, number> = { slow: 1.3, normal: 1, fast: 0.75 };
/** Drittelpause: so lange (echte ms) steht die Uhr bei 20:00, die Sirene ertönt (Wunsch Matthias) */
const BREAK_MS: Record<Speed, number> = { slow: 4500, normal: 3500, fast: 1500 };
/** Die Uhr hält so viele Spielsekunden vor dem Ereignis an (Ereigniszeiten sind gerundet) */
const SCENE_LEAD = 0.6;
type BookState = 'open' | 'booking' | 'done';

/**
 * Bucht das Ergebnis genau einmal: sobald das Spiel zu Ende ist (auch über „Zum Ergebnis“)
 * und spätestens, wenn die Live-Seite verlassen wird (anderer Reiter, Hauptmenü) –
 * so geht ein Live-Spiel nie mehr verloren (Wunsch Matthias, 29.11.2026).
 */
function useBooking(book: () => void | Promise<void>, finished: boolean) {
  const [state, setState] = useState<BookState>('open');
  const [error, setError] = useState<string | null>(null);
  const status = useRef<BookState>('open');
  const bookRef = useRef(book);
  bookRef.current = book;
  const mounted = useRef(false);
  const run = useRef(async () => {
    if (status.current !== 'open') return;
    status.current = 'booking';
    if (mounted.current) setState('booking');
    try {
      await bookRef.current();
      status.current = 'done';
      if (mounted.current) { setState('done'); setError(null); }
    } catch (err) {
      status.current = 'open';
      if (mounted.current) { setState('open'); setError(err instanceof Error ? err.message : String(err)); }
    }
  });
  useEffect(() => { if (finished) void run.current(); }, [finished]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // erst nach dem Abbau prüfen: im Entwicklungsmodus (StrictMode) wird die Seite sofort neu eingehängt
      setTimeout(() => { if (!mounted.current) void run.current(); }, 0);
    };
  }, []);
  return { state, error };
}

type LiveTab = 'ticker' | 'team' | 'lines' | 'players' | 'map' | 'coach';

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
const visible = (c: Club) => (luminance(c.colors.primary) < 0.12 ? c.colors.secondary : c.colors.primary);

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Zwei gut unterscheidbare Trikotfarben für die Eisfläche (Gäste weichen auf die Zweitfarbe aus) */
function rinkColors(a: Club, b: Club): [string, string] {
  const ca = visible(a);
  const dist = (x: string, y: string) => { const [p, q] = [rgb(x), rgb(y)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const options = [b.colors.primary, b.colors.secondary].filter((c) => luminance(c) >= 0.12 && luminance(c) <= 0.93);
  const cb = options.find((c) => dist(c, ca) > 120) ?? options[0] ?? '#94a3b8';
  return [ca, dist(cb, ca) > 60 ? cb : '#94a3b8'];
}

interface Props {
  result: MatchResult;
  sides: [Club, Club];
  mySide: Side;
  plan: Matchplan;
  format: LeagueFormat;
  playoff: boolean;
  subtitle?: string;
  doneLabel: string;
  /** Ergebnis buchen (Spieltag bzw. Testspiel) – läuft automatisch am Spielende, spätestens beim Verlassen der Seite */
  book: () => void | Promise<void>;
  /** Live-Seite schließen (nach dem Buchen) */
  onDone: () => void;
  /** Hinweis, solange gebucht wird */
  bookingLabel?: string;
  /** Hintergrundwissen für den Kommentar (Tabelle, Saisonzahlen, Derby …) */
  context: CommentaryContext;
  /** Vorbericht: wird vor dem Anpfiff gezeigt, das Spiel startet erst mit „Anpfiff“ */
  preview?: MatchPreview;
  /** Zuschauer – klein in der Anzeigetafel (T-05) */
  spectators?: number;
}

export function LiveMatch({ result, sides, mySide, plan, format, playoff, subtitle, doneLabel, book, onDone, bookingLabel, context, preview, spectators }: Props) {
  const { byId } = useStore();
  const [now, setNow] = useState(0);
  const [kickedOff, setKickedOff] = useState(!preview);
  const [playing, setPlaying] = useState(!preview);
  const [speed, setSpeed] = useState<Speed>('normal');
  // Am PC läuft der Ticker neben der Eisfläche, unten startet dann „Team“
  const [tab, setTab] = useState<LiveTab>(() => (typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1100px)').matches ? 'team' : 'ticker'));

  // Live-Spiel beginnt oben, damit Anzeigetafel, Eis und Ticker gemeinsam im Bild sind
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  // Kommentar: Ticker und Szenen-Texte aus dem Katalog (gleiches Spiel = gleiche Sätze)
  const narrator = useMemo(() => new Narrator(result, context), [result, context]);
  const ticker = narrator.ticker();
  const endT = useMemo(() => Math.max(...result.events.map((e) => e.t), ...result.ticker.map((t) => t.t), narrator.endT), [result, narrator]);
  const finished = now >= endT;
  const booking = useBooking(book, finished);
  const timeline = useMemo(() => buildTimeline(result), [result]);
  // B-19: Reiter und Menü gesperrt, bis das Ergebnis gebucht ist (das Ergebnis steht schon vor dem Anpfiff fest)
  const { setLiveLock } = useUi();
  const locked = booking.state !== 'done';
  useEffect(() => { setLiveLock(locked); }, [locked, setLiveLock]);
  useEffect(() => () => setLiveLock(false), [setLiveLock]);

  const sceneMode = speed === 'fast' ? 'goals' : 'all';
  const allScenes = useMemo(() => (timeline ? buildScenes(timeline, byId, sides, narrator) : []), [timeline, byId, sides, narrator]);
  const scenes = useMemo(() => (sceneMode === 'goals' ? allScenes.filter((s) => s.kind === 'goal') : allScenes), [allScenes, sceneMode]);
  const nowRef = useRef(0);
  /** laufende Szene: Index, Startzeit (echte ms), angehaltene Zeit */
  const active = useRef<{ scene: SceneRun['scene']; start: number; pausedAt: number | null } | null>(null);
  const doneUntil = useRef(-1); // Spielsekunde, bis zu der Szenen erledigt sind
  // Drittelenden, nach denen es weitergeht (Pause mit Sirene); das letzte Spielende zählt nicht dazu
  const breaks = useMemo(() => result.events.filter((e, i) => e.type === 'periodEnd' && result.events[i + 1]?.type === 'periodStart').map((e) => e.t), [result]);
  const hold = useRef<{ t: number; start: number; pausedAt: number | null } | null>(null);
  const doneBreak = useRef(-1);
  const [inBreak, setInBreak] = useState(false);
  const [run, setRun] = useState<SceneRun | null>(null);

  useEffect(() => {
    if (!playing || finished) {
      for (const x of [active.current, hold.current]) if (x && x.pausedAt === null) x.pausedAt = performance.now();
      return;
    }
    for (const x of [active.current, hold.current]) {
      if (x?.pausedAt != null) { x.start += performance.now() - x.pausedAt; x.pausedAt = null; }
    }
    let last = performance.now();
    let raf = 0;
    const factor = SCENE_FACTOR[speed];
    const loop = (ts: number) => {
      const dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      const a = active.current;
      if (a) {
        // Szene läuft: Spieluhr steht; danach weiter direkt hinter dem Ereignis
        const sc = a.scene;
        if (ts - a.start >= sceneMs(sc, factor)) {
          active.current = null;
          setRun(null);
          doneUntil.current = sc.t;
          nowRef.current = Math.max(nowRef.current, sc.t + 0.01);
          setNow(nowRef.current);
        }
      } else if (hold.current) {
        // Drittelpause: Uhr steht bei 20:00, danach beginnt der nächste Abschnitt
        const h = hold.current;
        if (ts - h.start >= BREAK_MS[speed]) {
          hold.current = null;
          setInBreak(false);
          doneBreak.current = h.t;
          nowRef.current = h.t;
          setNow(h.t);
        }
      } else {
        const n = nowRef.current;
        const next = Math.min(endT, n + dt * SPEED[speed]);
        const k = scenes.findIndex((sc) => sc.t > doneUntil.current && sc.t - SCENE_LEAD <= next);
        const b = breaks.find((t) => t > doneBreak.current && t <= next);
        if (b !== undefined && b < n - 1) doneBreak.current = b; // übersprungen
        if (b !== undefined && b >= n - 1 && (k < 0 || scenes[k].t - SCENE_LEAD > b)) {
          nowRef.current = b - 0.002;
          hold.current = { t: b, start: ts, pausedAt: null };
          setInBreak(true);
          sound.play('buzzer');
          setNow(nowRef.current);
        } else if (k >= 0 && scenes[k].t - SCENE_LEAD >= n - 1) {
          nowRef.current = Math.max(n, scenes[k].t - SCENE_LEAD);
          const st = { scene: scenes[k], start: ts, pausedAt: null as number | null };
          active.current = st;
          setRun({ scene: scenes[k], factor, elapsed: () => (st.pausedAt ?? performance.now()) - st.start });
        } else {
          if (k >= 0) doneUntil.current = scenes[k].t; // übersprungen (z. B. nach Tempo-Wechsel)
          nowRef.current = next;
        }
        setNow(nowRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, endT, finished, scenes, breaks]);

  // ---- Ton: Hallenrauschen nach Druck, Torhorn und Jubel, Pfiff bei Strafen, Sirene am Drittelende
  const soundOn = useSyncExternalStore((fn) => sound.subscribe(fn), () => sound.settings.game);
  useEffect(() => { sound.setLive(true); return () => sound.setLive(false); }, []);
  const pressure = useMemo(() => (timeline ? pressureSeries(timeline) : []), [timeline]);
  const bin = Math.floor(now / PRESSURE_BIN);
  useEffect(() => { sound.setAmbience(Math.abs(pressure[bin] ?? 0) * 1.4, !playing || finished); }, [pressure, bin, playing, finished]);
  /** Heimtor: Horn und Jubel; Gästetor: nur der Jubel des Gästeblocks */
  const goalSound = (side: Side) => {
    if (side === 0) { sound.play('horn'); sound.play('crowdGoal'); } else sound.play('crowdGoal', 0.3);
  };
  // in Szenen genau im Moment des Tores bzw. des Pfiffs (Pause wird berücksichtigt)
  useEffect(() => {
    if (!run) return;
    const sc = run.scene;
    const idx = sc.kind === 'goal' ? sc.beats.findIndex((b) => b.flash === 'goal') : sc.kind === 'penalty' ? 1 : -1;
    if (idx < 0) return;
    const at = sc.beats.slice(0, idx).reduce((x, b) => x + b.ms, 0) * run.factor;
    let fired = false;
    const fire = () => { if (fired) return; fired = true; if (sc.kind === 'goal') goalSound(sc.side); else sound.play('whistle'); };
    const id = setInterval(() => { if (run.elapsed() >= at) fire(); }, 50);
    // Szene übersprungen (Startzeit weit zurückgesetzt): Tor trotzdem hörbar machen
    return () => { clearInterval(id); if (sc.kind === 'goal' && run.elapsed() >= at) fire(); };
  }, [run]);
  const prevNow = useRef(0);
  const heard = useRef(0);
  useEffect(() => {
    const prev = prevNow.current;
    prevNow.current = now;
    if (now <= prev || now - prev > 60) { heard.current = cutIndex(ticker, now); return; } // Sprung (z. B. „Zum Ergebnis“): still
    // Schlusssirene (Drittelenden mit Pause spielen die Sirene selbst)
    if (result.events.some((e) => e.type === 'periodEnd' && e.t > prev && e.t <= now && !breaks.includes(e.t))) sound.play('buzzer');
    // ohne Szenen (kein Ablauf aufgezeichnet): Töne aus dem Ticker
    const cut = cutIndex(ticker, now);
    if (!timeline) for (const l of ticker.slice(heard.current, cut)) {
      if (l.type === 'goal' && l.team !== undefined) goalSound(l.team);
      if (l.type === 'penalty') sound.play('whistle');
    }
    heard.current = cut;
  }, [now]);

  const evCut = cutIndex(result.events, now);
  const live = useMemo(() => computeLive(result.events, evCut), [result, evCut]);

  const starts = result.events.filter((e) => e.type === 'periodStart');
  const current = [...starts].reverse().find((e) => e.t <= now) ?? starts[0];
  const periodNo = current?.period ?? 1;
  const periodLen = periodNo > 3 && !playoff ? format.regularOvertime.minutes * 60 : 1200;
  const elapsed = Math.min(periodLen, Math.max(0, now - (current?.t ?? 0)));
  const periodName = periodNo <= 3 ? `${periodNo}. Drittel` : playoff ? `${periodNo - 3}. Verlängerung` : 'Verlängerung';
  const shownScore: [number, number] = finished ? result.score : [live.teams[0].goals, live.teams[1].goals];
  const tickerNow = ticker.slice(0, cutIndex(ticker, now)).reverse();
  const colors: [string, string] = mySide === 0 ? [visible(sides[0]), '#94a3b8'] : ['#94a3b8', visible(sides[1])];
  const nameOf = (id: string) => { const p = byId.get(id); const c = context.players[id]; return p ? `${p.firstName[0]}. ${p.lastName}` : c ? `${c.first[0]}. ${c.last} (Nachwuchs)` : id; };
  const me = sides[mySide];
  const iceColors = useMemo(() => rinkColors(sides[0], sides[1]), [sides]);
  const freshLine = tickerNow.find((t) => t.type !== 'coach');
  const caption = freshLine && now - freshLine.t < 8 ? freshLine.text : undefined;
  const showRink = !!result.replay && !finished && kickedOff;
  const moment = matchMoment();
  const stars = useMemo(() => threeStars(result), [result]);

  /** Stimmungsbild zum Spielstand: Vorbericht, Tor (4 Sekunden), Verlängerung, Penaltyschießen, Ergebnis */
  function matchMoment(): { img: string; title: string; sub: string; color: string } {
    const mine = me.colors.primary;
    if (finished) {
      const won = result.score[mySide] > result.score[mySide === 0 ? 1 : 0];
      return won ? { img: 'match/sieg', title: 'Sieg!', sub: `${me.shortName} gewinnt ${result.score[0]}:${result.score[1]}`, color: mine }
        : { img: 'match/niederlage', title: 'Niederlage', sub: `${result.score[0]}:${result.score[1]} – Kopf hoch`, color: mine };
    }
    if (tickerNow.length === 0) return { img: playoff ? 'match/playoffs' : 'match/vorbericht', title: 'Gleich geht’s los', sub: `${sides[0].name} gegen ${sides[1].name}`, color: mine };
    const goal = tickerNow.find((t) => t.type === 'goal');
    if (goal && goal.team !== undefined && now - goal.t < (timeline ? 4 : SPEED[speed] * 4)) return { img: 'match/torjubel', title: `Tor für ${sides[goal.team].shortName}!`, sub: `${live.teams[0].goals}:${live.teams[1].goals}`, color: sides[goal.team].colors.primary };
    if (tickerNow.some((t) => t.type === 'shootout')) return { img: 'match/penalty', title: 'Penaltyschießen', sub: 'Die Entscheidung', color: mine };
    if (periodNo > 3) return { img: 'match/verlaengerung', title: periodName, sub: 'Das nächste Tor entscheidet', color: mine };
    return { img: 'match/bully', title: periodName, sub: subtitle ?? '', color: mine };
  }

  return (
    <div className="stack">
      <div className="live-layout">
        <div className="live-main">
          <section className="scoreboard">
            {subtitle && <div className="sb-sub">{subtitle}</div>}
            <div className="sb-team arena" style={{ '--club': sides[0].colors.primary } as CSSProperties}><span className="sb-crest"><Crest club={sides[0]} size={48} /></span><span>{sides[0].shortName}</span></div>
            <div className="sb-mid">
              <div className="sb-score"><b>{shownScore[0]}</b><b>{shownScore[1]}</b></div>
              <div className="sb-clock">
                {finished ? `Ende${result.decidedIn === 'OT' ? ' n.V.' : result.decidedIn === 'SO' ? ' n.P.' : ''}` : inBreak ? `${periodName} · Ende` : `${periodName} · ${mmss(elapsed)}`}
              </div>
              {spectators ? <div className="sb-crowd">{fmtNum(spectators)} Zuschauer</div> : null}
            </div>
            <div className="sb-team away arena" style={{ '--club': sides[1].colors.primary } as CSSProperties}><span className="sb-crest"><Crest club={sides[1]} size={48} /></span><span>{sides[1].shortName}</span></div>
          </section>
          {!kickedOff && preview && <PreviewCard preview={preview} sides={sides} />}
          {kickedOff && (!showRink || tickerNow.length === 0) && <div className="live-moment" style={{ '--club': moment.color } as CSSProperties}><PageBanner img={moment.img} title={moment.title} sub={moment.sub} /></div>}
          {showRink && <LiveRink result={result} now={now} run={run} sides={sides} colors={iceColors} byId={byId} caption={caption} />}
          {finished && <ThreeStars stars={stars} />}
          {timeline && (showRink || finished) && <PressureMeter tl={timeline} now={finished ? endT : now} sides={sides} colors={iceColors} />}
        </div>
        <aside className="live-side">
          {!kickedOff ? (
            <div className="controls">
              <button className="btn primary big" onClick={() => { setKickedOff(true); setPlaying(true); }} data-tour="kickoff">Anpfiff</button>
              <button className="btn ghost" onClick={() => { setKickedOff(true); active.current = null; setRun(null); hold.current = null; setInBreak(false); doneBreak.current = endT; doneUntil.current = endT; nowRef.current = endT; setNow(endT); }}>Zum Ergebnis</button>
            </div>
          ) : !finished ? (
            <div className="controls">
              <div className="segmented small-seg">
                {(['slow', 'normal', 'fast'] as Speed[]).map((s) => (
                  <button key={s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>{s === 'slow' ? 'Langsam' : s === 'normal' ? 'Normal' : 'Schnell'}</button>
                ))}
              </div>
              <button className="btn" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Weiter'}</button>
              <button className="btn ghost" onClick={() => sound.update({ game: !soundOn })} data-tip="Spielgeräusche an/aus (Musik und Lautstärken unter Verein › Ton)">{soundOn ? 'Ton aus' : 'Ton an'}</button>
              {run && <button className="btn ghost" onClick={() => { const a = active.current; if (a) a.start = -1e9; }}>Szene überspringen</button>}
              <button className="btn ghost" onClick={() => { active.current = null; setRun(null); hold.current = null; setInBreak(false); doneBreak.current = endT; doneUntil.current = endT; nowRef.current = endT; setNow(endT); }}>Zum Ergebnis</button>
            </div>
          ) : (
            <>
              {booking.error && <div className="alert">Das Ergebnis konnte nicht gebucht werden ({booking.error}). Es wird beim Verlassen der Seite noch einmal versucht.</div>}
              <button className="btn primary big block" onClick={onDone} disabled={booking.state !== 'done'}>{booking.state === 'done' ? doneLabel : (bookingLabel ?? 'Ergebnis wird gebucht …')}</button>
            </>
          )}
          <section className="card flush live-ticker">
            <h3 className="live-ticker-head">Ticker</h3>
            <ul className="ticker">
              {tickerNow.length === 0 && <li className="muted">Gleich geht's los …</li>}
              {tickerNow.map((t, i) => (
                <li key={i} className={`tk-${t.type}`}>
                  <span className="tk-time">{t.period <= 3 ? `${t.period}.` : 'OT'} {t.clock}</span>
                  <span className="tk-text">{t.text}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <div className="tabs">
        {([['ticker', 'Ticker'], ['team', 'Team'], ['lines', 'Reihen'], ['players', 'Spieler'], ['map', 'Schüsse'], ['coach', 'Coaching']] as [LiveTab, string][]).map(([id, l]) => (
          <button key={id} className={`${tab === id ? 'on' : ''}${id === 'ticker' ? ' tab-ticker' : ''}`} onClick={() => setTab(id)}>{l}</button>
        ))}
      </div>

      {tab === 'ticker' && (
        <section className="card flush tab-ticker-panel">
          <ul className="ticker">
            {tickerNow.length === 0 && <li className="muted">Gleich geht's los …</li>}
            {tickerNow.map((t, i) => (
              <li key={i} className={`tk-${t.type}`}>
                <span className="tk-time">{t.period <= 3 ? `${t.period}.` : 'OT'} {t.clock}</span>
                <span className="tk-text">{t.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'team' && <TeamTable live={live} names={[sides[0].shortName, sides[1].shortName]} result={finished ? result : null} />}

      {tab === 'lines' && (
        <section className="card">
          <h3>{me.shortName}: Reihen bei 5-gegen-5</h3>
          <UnitTable title="Sturm" units={live.lines[mySide]} labels={plan.forwardLines.map((l, i) => <>{i + 1}: {l.map((id, k) => <span key={id}>{k ? ' – ' : ''}{byId.get(id) ? <PlayerName p={byId.get(id)!} /> : id}</span>)}</>)} toi={finished ? result.lineStats[mySide].lines.map((u) => u.toi) : null} />
          <UnitTable title="Verteidigung" units={live.pairs[mySide]} labels={plan.defensePairs.map((l, i) => <>{i + 1}: {l.map((id, k) => <span key={id}>{k ? ' – ' : ''}{byId.get(id) ? <PlayerName p={byId.get(id)!} /> : id}</span>)}</>)} toi={finished ? result.lineStats[mySide].pairs.map((u) => u.toi) : null} />
          <p className="muted small">Corsi = Schussversuche für:gegen, xG = erwartete Tore, während die Einheit auf dem Eis ist.</p>
        </section>
      )}

      {tab === 'players' && (
        <section className="card flush">
          <table className="stats">
            <thead><tr><th>Spieler</th><th>T</th><th>A</th><th>S</th><th>xG</th>{finished && <th>+/-</th>}{finished && <th>Eis</th>}<th>Chk</th><th>SM</th></tr></thead>
            <tbody>
              {[...new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat()])]
                .map((id) => ({ id, s: live.players.get(id) ?? { g: 0, a: 0, sog: 0, att: 0, hits: 0, pim: 0, xg: 0 }, f: result.playerStats.find((p) => p.playerId === id) }))
                .sort((x, y) => y.s.g + y.s.a - (x.s.g + x.s.a) || y.s.xg - x.s.xg)
                .map(({ id, s, f }) => (
                  <tr key={id}>
                    <td>{byId.get(id) ? <PlayerName p={byId.get(id)!} /> : nameOf(id)}</td><td>{s.g}</td><td>{s.a}</td><td>{s.sog}</td><td>{s.xg.toFixed(2).replace('.', ',')}</td>
                    {finished && <td>{f ? (f.plusMinus > 0 ? '+' : '') + f.plusMinus : ''}</td>}
                    {finished && <td>{f ? mmss(f.toi) : ''}</td>}
                    <td>{s.hits}</td><td>{s.pim}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {finished && (
            <div className="goalie-line">
              {result.playerStats.filter((p) => p.team === mySide && p.shotsAgainst > 0).map((g) => (
                <span key={g.playerId}>Torhüter {byId.get(g.playerId) ? <PlayerName p={byId.get(g.playerId)!} /> : nameOf(g.playerId)}: {g.saves}/{g.shotsAgainst} Paraden ({pct(g.saves / g.shotsAgainst)})</span>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'coach' && (
        <section className="card">
          <h3>Coaching-Regeln {me.shortName}</h3>
          {!finished && (
            <ul className="plain small">
              {tickerNow.filter((t) => t.type === 'coach' && t.team === mySide).map((t, i) => <li key={i}><span className="muted">{t.period <= 3 ? `${t.period}.` : 'OT'} {t.clock}</span> {t.text}</li>)}
              {tickerNow.filter((t) => t.type === 'coach' && t.team === mySide).length === 0 && <li className="muted">Noch keine Regel ausgelöst. Den vollständigen Bericht gibt es nach dem Spiel.</li>}
            </ul>
          )}
          {finished && (
            <table className="stats">
              <thead><tr><th>Regel</th><th>×</th><th>Zeit</th><th>Tore</th><th>Schüsse</th></tr></thead>
              <tbody>
                {result.rules.filter((r) => r.team === mySide).map((r) => (
                  <tr key={r.ruleId} className={r.activations ? '' : 'dim-row'}>
                    <td>{r.name}</td><td>{r.activations}</td><td>{r.activeSeconds ? mmss(r.activeSeconds) : '–'}</td>
                    <td>{r.activations ? `${r.goalsFor}:${r.goalsAgainst}` : '–'}</td><td>{r.activations ? `${r.shotsFor}:${r.shotsAgainst}` : '–'}</td>
                  </tr>
                ))}
                {result.rules.filter((r) => r.team === mySide).length === 0 && <tr><td colSpan={5} className="muted">Keine Regeln aktiv.</td></tr>}
              </tbody>
            </table>
          )}
          {finished && (
            <>
              <h3 style={{ marginTop: 16 }}>Reihe gegen Reihe (5-gegen-5)</h3>
              <p className="muted small">Gemeinsame Eiszeit deiner Sturmreihen gegen die gegnerischen Reihen, darunter Schussversuche für:gegen.</p>
              <table className="stats matrix">
                <thead><tr><th>{me.shortName} ↓ / Gegner →</th>{[0, 1, 2, 3].map((k) => <th key={k}>R{k + 1}</th>)}</tr></thead>
                <tbody>
                  {[0, 1, 2, 3].map((i) => (
                    <tr key={i}>
                      <td>Reihe {i + 1}</td>
                      {[0, 1, 2, 3].map((k) => {
                        const [h, a] = mySide === 0 ? [i, k] : [k, i];
                        const toi = result.lineMatrix.toi[h][a];
                        const sf = mySide === 0 ? result.lineMatrix.shotsHome[h][a] : result.lineMatrix.shotsAway[h][a];
                        const sa = mySide === 0 ? result.lineMatrix.shotsAway[h][a] : result.lineMatrix.shotsHome[h][a];
                        return <td key={k} className={sf + sa >= 4 ? (sf / (sf + sa) >= 0.55 ? 'good' : sf / (sf + sa) <= 0.45 ? 'bad' : '') : ''}>{mmss(toi)}<div className="muted small">{sf}:{sa}</div></td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {finished && (result.emptyNetGoals[0] + result.emptyNetGoals[1] > 0) && <p className="muted small">Tore ins leere Tor: {sides[0].shortName} {result.emptyNetGoals[0]}, {sides[1].shortName} {result.emptyNetGoals[1]}</p>}
        </section>
      )}

      {tab === 'map' && (
        <section className="card">
          <Rink events={result.events.slice(0, evCut)} colors={colors} mySide={mySide} />
        </section>
      )}
    </div>
  );
}

function TeamTable({ live, names, result }: { live: ReturnType<typeof computeLive>; names: [string, string]; result: MatchResult | null }) {
  const [a, b] = live.teams;
  const rows: [string, string | number, string | number, number?, number?][] = [
    ['Tore', a.goals, b.goals],
    ['Schüsse aufs Tor', a.sog, b.sog, a.sog, b.sog],
    ['Schussversuche (Corsi)', a.attempts, b.attempts, a.attempts, b.attempts],
    ['Expected Goals (xG)', a.xg.toFixed(2).replace('.', ','), b.xg.toFixed(2).replace('.', ','), a.xg, b.xg],
    ['Geblockte Schüsse', a.blocked, b.blocked],
    ['Überzahl', `${a.ppg}/${a.pp}`, `${b.ppg}/${b.pp}`],
    ['Strafminuten', a.pim, b.pim],
    ['Bullys', a.faceoffs, b.faceoffs, a.faceoffs, b.faceoffs],
    ['Breakout sauber', a.breakouts ? pct(a.breakoutsClean / a.breakouts) : '–', b.breakouts ? pct(b.breakoutsClean / b.breakouts) : '–', a.breakouts ? a.breakoutsClean / a.breakouts : 0, b.breakouts ? b.breakoutsClean / b.breakouts : 0],
    ['Kontrollierte Eintritte', `${a.entryCtlOk}/${a.entryCtl}`, `${b.entryCtlOk}/${b.entryCtl}`],
    ['Dump-ins zurückerobert', `${a.dumpsOk}/${a.dumps}`, `${b.dumpsOk}/${b.dumps}`],
    ['Checks', a.hits, b.hits],
    ['Puckverluste', a.giveaways, b.giveaways],
  ];
  if (result) rows.push(['Zeit in Angriffszone', mmss(result.teamStats[0].ozoneTime), mmss(result.teamStats[1].ozoneTime)]);
  return (
    <section className="card">
      <div className="cmp-head"><span>{names[0]}</span><span /><span>{names[1]}</span></div>
      {rows.map(([label, x, y, nx, ny]) => (
        <div key={label} className="cmp-row">
          <div className="cmp-vals"><b>{x}</b><span>{label}</span><b>{y}</b></div>
          {nx !== undefined && ny !== undefined && nx + ny > 0 && (
            <div className="cmp-bar"><div style={{ width: `${(nx / (nx + ny)) * 100}%` }} /></div>
          )}
        </div>
      ))}
    </section>
  );
}

function UnitTable({ title, units, labels, toi }: { title: string; units: LiveUnit[]; labels: React.ReactNode[]; toi: number[] | null }) {
  return (
    <table className="stats units">
      <thead><tr><th>{title}</th><th>Corsi</th><th>xG</th><th>Tore</th>{toi && <th>Eis</th>}</tr></thead>
      <tbody>
        {units.map((u, i) => {
          const share = u.cf + u.ca ? u.cf / (u.cf + u.ca) : 0.5;
          return (
            <tr key={i}>
              <td className="unit-name">{labels[i]}</td>
              <td className={share >= 0.55 ? 'good' : share <= 0.45 ? 'bad' : ''}>{u.cf}:{u.ca}</td>
              <td>{u.xgf.toFixed(1).replace('.', ',')}:{u.xga.toFixed(1).replace('.', ',')}</td>
              <td>{u.gf}:{u.ga}</td>
              {toi && <td>{mmss(toi[i])}</td>}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
