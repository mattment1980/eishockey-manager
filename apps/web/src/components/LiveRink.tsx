import { useEffect, useMemo, useRef, useState } from 'react';
import type { MatchResult, Side } from '@ehm/core';
import type { Club, Player } from '@ehm/schema';
import { RinkLines } from './Rink.tsx';
import { buildTimeline, frameAt, BENCH, GOAL_X, type Pt, type RinkFrame } from '../rinkShow.ts';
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

const K_PLAYER = 3.2; // Nachführung in der Szene (pro echter Sekunde)
const K_PUCK = 6;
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
  const [, redraw] = useState(0);

  useEffect(() => {
    if (!tl) return;
    let last = performance.now();
    let raf = 0;
    const loop = (ts: number) => {
      const dt = Math.min(0.1, (ts - last) / 1000);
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
          d.x += (tgt[0] - d.x) * kp;
          d.y += (tgt[1] - d.y) * kp;
          d.op = Math.min(1, d.op + dt * 2.5);
        }
        const p = ease(Math.min(1, b.p * 1.25));
        const target: Pt = [B.puck[0][0] + (B.puck[1][0] - B.puck[0][0]) * p, B.puck[0][1] + (B.puck[1][1] - B.puck[0][1]) * p];
        if (fresh) puck.current = target;
        else { const k = 1 - Math.exp(-dt * K_PUCK * 2); puck.current = [puck.current[0] + (target[0] - puck.current[0]) * k, puck.current[1] + (target[1] - puck.current[1]) * k]; }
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

  return (
    <figure className={`live-rink${scene ? ' in-scene' : ''}`}>
      <svg viewBox="-4 -13 208 111" className="rink" role="img" aria-label="Eisfläche">
        <defs><clipPath id="lr-clip"><rect x="0" y="0" width="200" height="85" rx="28" /></clipPath></defs>
        <rect x="83" y="-11" width="14" height="8" className="lr-box" />
        <rect x="103" y="-11" width="14" height="8" className="lr-box" />
        <rect x="62" y="87" width="34" height="8" className="lr-bench" style={{ stroke: colors[0] }} />
        <rect x="104" y="87" width="34" height="8" className="lr-bench" style={{ stroke: colors[1] }} />
        <RinkLines />
        {zone && (
          <rect x={zone.x} y="0" width={zone.w} height="85" clipPath="url(#lr-clip)" className="lr-zone"
            style={{ fill: zone.side === null ? '#94a3b8' : colors[zone.side], opacity: zone.side === null ? 0.18 : 0.34 }} />
        )}
        {[[31, 20.5], [31, 64.5], [169, 20.5], [169, 64.5], [100, 42.5], [80, 20.5], [80, 64.5], [120, 20.5], [120, 64.5]].map(([cx, cy]) => (
          <circle key={`d${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#d94848" />
        ))}
        {goalFlash && scene && (
          <rect x={GOAL_X[scene.side] + (scene.side === 0 ? 0 : -3)} y="40" width="3" height="5" fill={colors[scene.side]} className="lr-net-flash" />
        )}
        {[...dots.current.entries()].map(([id, d]) => (
          <g key={id} opacity={Math.max(0, d.op)} transform={`translate(${d.x.toFixed(2)} ${d.y.toFixed(2)})`} className="lr-dot">
            <title>{byId.get(id) ? `${byId.get(id)!.firstName} ${byId.get(id)!.lastName}` : id}</title>
            {id === carrier && <circle r="5.2" className="lr-ring" />}
            {d.goalie
              ? <rect x="-3.3" y="-3.3" width="6.6" height="6.6" fill={colors[d.side]} stroke="#0b1220" strokeWidth="0.8" />
              : <circle r="3.2" fill={colors[d.side]} stroke="#0b1220" strokeWidth="0.7" />}
          </g>
        ))}
        <circle cx={puck.current[0]} cy={puck.current[1]} r={scene ? 1.15 : 1.6} fill="#0b1220" stroke="#fff" strokeWidth="0.4" />
        {carrierDot && carrier && <text x={carrierDot.x} y={carrierDot.y - 6.5} className="lr-name" textAnchor="middle">{last(carrier)}</text>}
        {scene && (
          <g className="lr-goal">
            <polygon points="46,-12 154,-12 150,-1 42,-1" fill={colors[scene.side]} />
            <text x="100" y="-4.2" textAnchor="middle" className="lr-banner" style={{ fill: inkOn(colors[scene.side]) }}>{goalFlash ? 'TOR!' : scene.title}</text>
          </g>
        )}
      </svg>
      {scene && b ? (
        <ol className="lr-commentary">
          {scene.beats.slice(0, b.i + 1).map((x, i) => (
            <li key={i} className={i === b.i ? `now${x.flash ? ' goal' : ''}` : ''}>{x.text}</li>
          ))}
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
