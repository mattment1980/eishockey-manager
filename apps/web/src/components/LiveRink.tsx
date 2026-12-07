import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { MatchResult, Side } from '@ehm/core';
import type { Club, Player } from '@ehm/schema';
import { RinkLines } from './Rink.tsx';
import { buildTimeline, frameAt, unitsAt, BENCH, GOAL_X, type Pt, type RinkFrame } from '../rinkShow.ts';
import { beatAt, type Scene } from '../scenes.ts';

interface Dot { x: number; y: number; side: Side; goalie?: boolean; op: number; gone?: boolean }

export interface SceneRun {
  scene: Scene;
  /** vergangene echte Millisekunden der Szene (steht bei Pause still) */
  elapsed: () => number;
  /** Faktor auf die Takt-Längen (Tempo-Stufe) */
  factor: number;
}

interface Props {
  result: MatchResult;
  /** Spielsekunde */
  now: number;
  sides: [Club, Club];
  colors: [string, string];
  byId: Map<string, Player>;
  /** laufende Szene oder null (dann nur Zone und Scheibe) */
  run: SceneRun | null;
  /** aktuelle Ticker-Zeile (falls frisch) */
  caption?: string;
}

/** Schriftfarbe auf einer Vereinsfarbe */
function inkOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const l = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return l > 0.6 ? '#0b1220' : '#fff';
}

/** Färbung der Zone: helle Vereinsfarben abdunkeln, sonst verschwinden sie auf dem Eis */
function zoneTint(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
  if (l < 0.65) return hex;
  const mix = c.map((v, i) => Math.round(v * 0.5 + [30, 41, 59][i] * 0.5));
  return `rgb(${mix.join(',')})`;
}

const K_PLAYER = 3.2; // Nachführung in der Szene (pro echter Sekunde)
/** Höchsttempo eines Spielers in der Szene (Einheiten je echter Sekunde bei Tempo Normal) – keine springenden Spieler */
const V_SCENE = 42;
const K_PUCK = 6;
/** Tempo der gespielten Scheibe (Einheiten je Sekunde): Pass, frei gespielt (Einwurf, Abpraller, Bully), Schuss */
const V_PASS = 55, V_FREE = 65, V_SHOT = 130;
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

/** Drittel, in dem gespielt wird, und wer die Scheibe hat */
function zoneOf(f: RinkFrame): { x: number; w: number; side: Side | null } {
  const zone = (z: 'left' | 'mid' | 'right') => (z === 'left' ? { x: 0, w: 75 } : z === 'mid' ? { x: 75, w: 50 } : { x: 125, w: 75 });
  const t = f.team;
  switch (f.phase) {
    case 'offense': return { ...zone(t === 0 ? 'right' : 'left'), side: t };
    case 'breakout': return { ...zone(t === 0 ? 'left' : 'right'), side: t };
    case 'neutral': return { ...zone('mid'), side: t };
    case 'faceoff': return { ...zone(t === null ? 'mid' : t === 0 ? 'left' : 'right'), side: null };
    default: return { ...zone('mid'), side: null };
  }
}

/** Eisfläche: im Grundbild Zone in Vereinsfarbe und Scheibe, in Szenen die Spieler (AP 1, Prototyp 2) */
export function LiveRink({ result, now, sides, colors, byId, run, caption }: Props) {
  const tl = useMemo(() => buildTimeline(result), [result]);
  const nowRef = useRef(now);
  nowRef.current = now;
  const runRef = useRef(run);
  runRef.current = run;
  const dots = useRef(new Map<string, Dot>());
  const puck = useRef<Pt>([100, 42.5]);
  const frame = useRef<RinkFrame | null>(null);
  const beat = useRef<{ i: number; p: number } | null>(null);
  /** Scheibe in der Szene: an wessen Schläger sie gerade klebt */
  const pk = useRef<{ stuck: string | null; moving: boolean }>({ stuck: null, moving: false });
  const [, redraw] = useState(0);

  useEffect(() => {
    if (!tl) return;
    let last = performance.now();
    let raf = 0;
    const loop = (ts: number) => {
      const dt = Math.max(0, Math.min(0.1, (ts - last) / 1000));
      last = ts;
      const f = frameAt(tl, nowRef.current);
      frame.current = f;
      const r = runRef.current;
      const kp = 1 - Math.exp(-dt * K_PLAYER);
      const seen = new Set<string>();
      if (r) {
        const b = beatAt(r.scene, r.elapsed(), r.factor);
        const fresh = beat.current === null;
        beat.current = b;
        const B = r.scene.beats[b.i];
        for (const a of r.scene.actors) {
          const tgt = B.targets.get(a.id);
          if (!tgt) continue;
          seen.add(a.id);
          let d = dots.current.get(a.id);
          if (!d || d.gone) { d = { x: tgt[0], y: tgt[1], side: a.side, goalie: a.goalie, op: 0 }; dots.current.set(a.id, d); }
          // nachführen, aber nie schneller als ein Eishockeyspieler läuft
          const dx = (tgt[0] - d.x) * kp, dy = (tgt[1] - d.y) * kp;
          const step = Math.hypot(dx, dy), cap = V_SCENE * dt / Math.max(0.25, r.factor);
          const k = step > cap && step > 0 ? Math.max(0, cap) / step : 1;
          d.x += dx * k;
          d.y += dy * k;
          d.op = Math.min(1, d.op + dt * 2.5);
        }
        // Scheibe: klebt am Schläger des Führenden; ein Pass fliegt zum Empfänger (wo immer er gerade ist);
        // frei gespielt (Schuss, Einwurf, Bully) ist sie schnell am Ziel und liegt dann still – nie gleitet sie allein über das Eis
        const P = pk.current;
        if (fresh) { puck.current = [...B.puck[0]]; P.stuck = null; P.moving = false; }
        const off = r.scene.side === 0 ? 1.6 : -1.6;
        const live = (id?: string | null) => { const d = id ? dots.current.get(id) : undefined; return d && !d.gone ? d : undefined; };
        const stick = (d: Dot): Pt => [d.x + off, d.y + 0.8];
        const cd = live(B.carrier), td = live(B.to);
        // gespielte Scheibe: zügig und gleichmäßig zum Ziel, dort liegt sie bzw. ist sie angenommen
        const fly = (to: Pt, v: number) => {
          const dx = to[0] - puck.current[0], dy = to[1] - puck.current[1], l = Math.hypot(dx, dy), st = v * dt / Math.max(0.25, r.factor);
          puck.current = l <= st ? to : [puck.current[0] + dx / l * st, puck.current[1] + dy / l * st];
          return l <= st;
        };
        if (td) {
          if (P.stuck === B.to || fly(stick(td), V_PASS)) { P.stuck = B.to!; puck.current = stick(td); P.moving = false; } else P.moving = true;
        } else if (cd) {
          const s = stick(cd);
          if (P.stuck === B.carrier || Math.hypot(s[0] - puck.current[0], s[1] - puck.current[1]) < 3.5) { P.stuck = B.carrier; puck.current = s; }
          // ein Pass, der noch unterwegs ist, fliegt weiter zum Annehmenden; eine liegende Scheibe wartet, bis er da ist
          else if ((P.moving || b.p > 0.55) && fly(s, V_PASS)) { P.stuck = B.carrier; P.moving = false; }
        } else {
          P.stuck = null;
          P.moving = !fly(B.puck[1], B.shot ? V_SHOT : V_FREE);
        }
      } else {
        beat.current = null;
        const k = 1 - Math.exp(-dt * K_PUCK);
        puck.current = [puck.current[0] + (f.puck[0] - puck.current[0]) * k, puck.current[1] + (f.puck[1] - puck.current[1]) * k];
      }
      for (const [id, d] of dots.current) {
        if (seen.has(id)) continue;
        d.gone = true;
        const [bx, by] = BENCH[d.side];
        d.x += (bx - d.x) * kp * 0.3;
        d.y += (by - d.y) * kp * 0.3;
        d.op -= dt * 2.2;
        if (d.op <= 0) dots.current.delete(id);
      }
      redraw((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tl]);

  if (!tl) return null;
  const f = frame.current;
  const last = (id: string) => byId.get(id)?.lastName ?? '';
  const scene = run?.scene ?? null;
  const b = beat.current;
  const B = scene && b ? scene.beats[b.i] : null;
  const zone = f && !scene ? zoneOf(f) : null;
  const carrier = B?.carrier ?? null;
  const carrierDot = carrier ? dots.current.get(carrier) : undefined;
  const goalFlash = B?.flash === 'goal';
  const units = unitsAt(tl, now);

  return (
    <figure className={`live-rink${scene ? ' in-scene' : ''}`}>
      <svg viewBox="-4 -13 208 102" className="rink" role="img" aria-label="Eisfläche">
        <defs>
          <clipPath id="lr-clip"><rect x="0" y="0" width="200" height="85" rx="28" /></clipPath>
          <radialGradient id="lr-lampglow"><stop offset="0" stopColor="#ff3b3b" stopOpacity="0.95" /><stop offset="1" stopColor="#ff3b3b" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x="83" y="-11" width="14" height="8" className="lr-box" />
        <rect x="103" y="-11" width="14" height="8" className="lr-box" />
        {!scene && (
          <>
            <text x="80" y="-5.2" textAnchor="end" className="lr-unit" style={{ fill: colors[0] }}>{units[0]}</text>
            <text x="120" y="-5.2" textAnchor="start" className="lr-unit" style={{ fill: colors[1] }}>{units[1]}</text>
          </>
        )}
        <RinkLines />
        {zone && (
          <rect x={zone.x} y="0" width={zone.w} height="85" clipPath="url(#lr-clip)" className="lr-zone"
            style={{ fill: zone.side === null ? '#94a3b8' : zoneTint(colors[zone.side]), opacity: zone.side === null ? 0.16 : 0.36 }} />
        )}
        {[[31, 20.5], [31, 64.5], [169, 20.5], [169, 64.5], [100, 42.5], [80, 20.5], [80, 64.5], [120, 20.5], [120, 64.5]].map(([cx, cy]) => (
          <circle key={`d${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#d94848" />
        ))}
        {[...dots.current.entries()].map(([id, d]) => (
          <g key={id} opacity={Math.max(0, d.op)} transform={`translate(${d.x.toFixed(2)} ${d.y.toFixed(2)})`} className="lr-dot">
            <title>{byId.get(id) ? `${byId.get(id)!.firstName} ${byId.get(id)!.lastName}` : id}</title>
            {id === carrier && <circle r="5.2" className="lr-ring" />}
            {d.goalie
              ? <rect x="-3.3" y="-3.3" width="6.6" height="6.6" fill={colors[d.side]} stroke="#0b1220" strokeWidth="0.8" />
              : <circle r="3.2" fill={colors[d.side]} stroke="#0b1220" strokeWidth="0.7" />}
            {byId.get(id)?.number !== undefined && <text className="lr-num" textAnchor="middle" y="1.15" style={{ fill: inkOn(colors[d.side]) }}>{byId.get(id)!.number}</text>}
          </g>
        ))}
        <circle cx={puck.current[0]} cy={puck.current[1]} r={scene ? 1.15 : 1.6} fill="#0b1220" stroke="#fff" strokeWidth="0.4" />
        {carrierDot && carrier && <text x={carrierDot.x} y={carrierDot.y - 6.5} className="lr-name" textAnchor="middle">{last(carrier)}</text>}
        {goalFlash && scene && <GoalShow key={scene.t} side={scene.side} color={colors[scene.side]} scorer={scene.goal?.scorer ?? ''} score={scene.goal?.score ?? ''} />}
        {scene && !goalFlash && (
          <g className="lr-goal">
            <polygon points="46,-12 154,-12 150,-1 42,-1" fill={colors[scene.side]} />
            <text x="100" y="-4.2" textAnchor="middle" className="lr-banner" style={{ fill: inkOn(colors[scene.side]) }}>{scene.title}</text>
          </g>
        )}
      </svg>
      {scene && b ? (
        <ol className="lr-commentary" style={{ '--club': colors[scene.side] } as CSSProperties}>
          {/* nur die letzten Sätze; der aktuelle steht unten und ist immer zu sehen (auch am Handy) */}
          {(() => {
            // Sätze ohne Fortsetzungs-Takte; der aktuelle Satz ist der letzte bis zum laufenden Takt
            const lines = scene.beats.slice(0, b.i + 1).map((x, i) => ({ x, i })).filter(({ x }) => !x.sub && x.text);
            const flash = scene.beats.slice(0, b.i + 1).some((x) => x.flash) && scene.beats[b.i].flash !== undefined;
            return lines.slice(-3).map(({ x, i }, k, arr) => (
              <li key={i} className={k === arr.length - 1 ? `now${flash || x.flash ? ' goal' : ''}` : ''}>{x.text}</li>
            ));
          })()}
        </ol>
      ) : (
        <figcaption className="lr-caption">
          <span className="lr-chip">{f?.strength ?? '5v5'}</span>
          <span className="lr-sit">{f ? phaseLabel(f, sides) : ''}</span>
          {caption && <span className="lr-text">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** Tor-Show: Torlampe, Netz und Halle blinken, Ringe vom Tor aus, großes „TOOOR!“ mit Schütze und Spielstand */
function GoalShow({ side, color, scorer, score }: { side: Side; color: string; scorer: string; score: string }) {
  const gx = GOAL_X[side];
  const lampX = side === 0 ? 196.5 : 3.5;
  const ink = inkOn(color);
  return (
    <g className="lr-goalshow">
      <rect x="0" y="0" width="200" height="85" rx="28" fill={color} className="lr-gs-flash" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={gx} cy="42.5" r="4" fill="none" stroke={color} strokeWidth="1.4" className="lr-gs-ring" style={{ animationDelay: `${i * 0.33}s` }} />
      ))}
      <rect x={gx + (side === 0 ? 0 : -3)} y="40" width="3" height="5" fill="#ff2d2d" className="lr-net-flash" />
      <g className="lr-lamp">
        <circle cx={lampX} cy="42.5" r="9" fill="url(#lr-lampglow)" className="lr-lamp-glow" />
        <rect x={lampX - 2.2} y="37" width="4.4" height="6" rx="2.2" fill="#ff2d2d" stroke="#7f1d1d" strokeWidth="0.5" className="lr-lamp-bulb" />
        <rect x={lampX - 2.8} y="43" width="5.6" height="2.6" fill="#334155" />
      </g>
      <g className="lr-tor">
        <text x="100" y="46" textAnchor="middle" className="lr-tor-big" style={{ fill: color }}>TOOOR!</text>
        <g className="lr-tor-sub">
          <rect x="62" y="52" width="76" height="10" fill={color} />
          <text x="100" y="59.2" textAnchor="middle" style={{ fill: ink }}>{scorer.toUpperCase()} · {score}</text>
        </g>
      </g>
    </g>
  );
}

function phaseLabel(f: RinkFrame, sides: [Club, Club]): string {
  const t = f.team !== null ? sides[f.team].shortName : '';
  switch (f.phase) {
    case 'faceoff': return 'Bully';
    case 'breakout': return `Spielaufbau ${t}`;
    case 'neutral': return `${t} im Vorwärtsgang`;
    case 'loose': return 'Scheibe frei';
    case 'offense': return `${t} im Angriffsdrittel`;
    default: return '';
  }
}
