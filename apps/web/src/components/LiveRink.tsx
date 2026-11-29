import { useEffect, useMemo, useRef, useState } from 'react';
import type { MatchResult, Side } from '@ehm/core';
import type { Club, Player } from '@ehm/schema';
import { RinkLines } from './Rink.tsx';
import { buildTimeline, frameAt, chanceAt, BENCH, GOAL_X, type Chance, type Pt, type RinkFrame } from '../rinkShow.ts';

interface Dot { x: number; y: number; side: Side; goalie?: boolean; box?: boolean; op: number; gone?: boolean }

interface Props {
  result: MatchResult;
  /** Spielsekunde */
  now: number;
  sides: [Club, Club];
  colors: [string, string];
  byId: Map<string, Player>;
  /** große Chancen des Spiels (für die Einblendung) */
  chances: Chance[];
  /** aktuelle Ticker-Zeile (falls frisch) */
  caption?: string;
}

/** Schriftfarbe auf einer Vereinsfarbe */
function inkOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const l = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return l > 0.6 ? '#0b1220' : '#fff';
}

/** Tempo der Nachführung (pro echter Sekunde): Spieler gleiten, die Scheibe folgt schneller */
const K_PLAYER = 5.5;
const K_PUCK = 14;

/** Eisfläche mit Spielern: spielt den Ablauf der Engine ab (Prototyp AP 1, Schritt 1) */
export function LiveRink({ result, now, chances, sides, colors, byId, caption }: Props) {
  const tl = useMemo(() => buildTimeline(result), [result]);
  const nowRef = useRef(now);
  nowRef.current = now;
  const dots = useRef(new Map<string, Dot>());
  const puck = useRef<Pt>([100, 42.5]);
  const frame = useRef<RinkFrame | null>(null);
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
      const kp = 1 - Math.exp(-dt * K_PLAYER);
      const seen = new Set<string>();
      for (const p of f.players) {
        seen.add(p.id);
        let d = dots.current.get(p.id);
        if (!d || d.gone) {
          // neu auf dem Eis: kommt von der Bank (Torhüter und Strafbank direkt)
          const [bx, by] = p.goalie || p.box ? [p.x, p.y] : BENCH[p.side];
          d = { x: d?.x ?? bx, y: d?.y ?? by, side: p.side, op: d?.op ?? 0.2 };
          dots.current.set(p.id, d);
        }
        // Wechsel Eis ↔ Strafbank ohne Gleiten über die Bande
        if (!!d.box !== !!p.box) { d.x = p.x; d.y = p.y; }
        d.x += (p.x - d.x) * kp;
        d.y += (p.y - d.y) * kp;
        d.goalie = p.goalie; d.box = p.box; d.gone = false;
        d.op = Math.min(1, d.op + dt * 3);
      }
      for (const [id, d] of dots.current) {
        if (seen.has(id)) continue;
        // vom Eis: zur Bank fahren und ausblenden
        const [bx, by] = BENCH[d.side];
        d.gone = true;
        const kb = 1 - Math.exp(-dt * K_PLAYER * 2);
        d.x += (bx - d.x) * kb;
        d.y += (by - d.y) * kb;
        d.op -= dt * 3.5;
        if (d.op <= 0) dots.current.delete(id);
      }
      if (f.shot) puck.current = f.puck;
      else {
        const k = 1 - Math.exp(-dt * K_PUCK);
        puck.current = [puck.current[0] + (f.puck[0] - puck.current[0]) * k, puck.current[1] + (f.puck[1] - puck.current[1]) * k];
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
  const carrierDot = f?.carrier ? dots.current.get(f.carrier) : undefined;
  const situation = f ? phaseLabel(f, sides) : '';
  const chance = chanceAt(chances, now);
  const banner = f?.goal ? null : chance ? chanceBanner(chance, now, sides, last) : null;

  return (
    <figure className="live-rink">
      <svg viewBox="-4 -13 208 111" className="rink" role="img" aria-label="Eisfläche">
        {/* Strafbänke oben, Spielerbänke unten */}
        <rect x="83" y="-11" width="14" height="8" className="lr-box" />
        <rect x="103" y="-11" width="14" height="8" className="lr-box" />
        <rect x="62" y="87" width="34" height="8" className="lr-bench" style={{ stroke: colors[0] }} />
        <rect x="104" y="87" width="34" height="8" className="lr-bench" style={{ stroke: colors[1] }} />
        <RinkLines />
        {[[31, 20.5], [31, 64.5], [169, 20.5], [169, 64.5], [100, 42.5], [80, 20.5], [80, 64.5], [120, 20.5], [120, 64.5]].map(([cx, cy]) => (
          <circle key={`d${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#d94848" />
        ))}
        {/* Tor-Blitz */}
        {f?.goal && f.goal.age < 2.5 && (
          <rect x={GOAL_X[f.goal.side] + (f.goal.side === 0 ? 0 : -3)} y="40" width="3" height="5" fill={colors[f.goal.side]} className="lr-net-flash" />
        )}
        {/* Schussspur */}
        {f?.shot && (
          <line x1={f.shot.from[0]} y1={f.shot.from[1]} x2={puck.current[0]} y2={puck.current[1]} stroke={colors[f.shot.side]} strokeWidth="0.9" strokeDasharray={f.shot.kind === 'goal' ? undefined : '1.6 1.2'} opacity="0.8" />
        )}
        {[...dots.current.entries()].map(([id, d]) => (
          <g key={id} opacity={Math.max(0, d.op)} transform={`translate(${d.x.toFixed(2)} ${d.y.toFixed(2)})`} className={id === f?.carrier ? 'lr-dot carrier' : 'lr-dot'}>
            <title>{byId.get(id) ? `${byId.get(id)!.firstName} ${byId.get(id)!.lastName}` : id}</title>
            {id === f?.carrier && <circle r="5.2" className="lr-ring" />}
            {d.goalie
              ? <rect x="-3.3" y="-3.3" width="6.6" height="6.6" fill={colors[d.side]} stroke="#0b1220" strokeWidth="0.8" />
              : <circle r="3.2" fill={colors[d.side]} stroke="#0b1220" strokeWidth="0.7" />}
          </g>
        ))}
        <circle cx={puck.current[0]} cy={puck.current[1]} r="1.15" fill="#0b1220" stroke="#fff" strokeWidth="0.35" />
        {carrierDot && f?.carrier && (
          <text x={carrierDot.x} y={carrierDot.y - 6.5} className="lr-name" textAnchor="middle">{last(f.carrier)}</text>
        )}
        {banner && (
          <g className="lr-goal">
            <polygon points="46,-12 154,-12 150,-1 42,-1" fill={banner.side === null ? '#0b1220' : colors[banner.side]} />
            <text x="100" y="-4.4" textAnchor="middle" className="lr-banner" style={{ fill: banner.side === null ? '#fff' : inkOn(colors[banner.side]) }}>{banner.text}</text>
          </g>
        )}
        {f?.goal && (
          <g className="lr-goal">
            <polygon points="62,-12 142,-12 138,-1 58,-1" fill={colors[f.goal.side]} />
            <text x="78" y="-3.6" textAnchor="middle" className="lr-goal-big" style={{ fill: inkOn(colors[f.goal.side]) }}>TOR!</text>
            <text x="116" y="-4.6" textAnchor="middle" className="lr-goal-small" style={{ fill: inkOn(colors[f.goal.side]) }}>{last(f.goal.scorer)} · {sides[f.goal.side].shortName}</text>
          </g>
        )}
      </svg>
      <figcaption className="lr-caption">
        <span className="lr-chip">{f?.strength ?? '5v5'}</span>
        <span className="lr-sit">{situation}</span>
        {caption && <span className="lr-text">{caption}</span>}
      </figcaption>
    </figure>
  );
}

/** Einblendung zur großen Chance: vorher „Große Chance …“, danach das Ergebnis */
function chanceBanner(c: Chance, now: number, sides: [Club, Club], last: (id: string) => string): { text: string; side: Side | null } | null {
  const e = c.ev;
  const shooter = last(e.players?.shooter ?? e.players?.scorer ?? '');
  if (now < c.t) return { text: `GROSSE CHANCE · ${sides[e.team].shortName}${shooter ? ' · ' + shooter : ''}`, side: e.team };
  if (e.type === 'goal') return null;
  if (e.result === 'saved') return { text: `GEHALTEN · ${last(e.players?.goalie ?? '')}`, side: (1 - e.team) as Side };
  return { text: `VORBEI · ${shooter}`, side: null };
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
