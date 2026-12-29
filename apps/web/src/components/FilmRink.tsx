import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Player } from '@ehm/schema';
import { RinkLines } from './Rink.tsx';
import { GoalShow, inkOn } from './LiveRink.tsx';
import { FPS, type Film, type FilmFrame } from '../play/film.ts';

interface Props {
  film: Film;
  colors: [string, string];
  byId: Map<string, Pick<Player, 'firstName' | 'lastName' | 'number'>>;
  /** vergangene Sekunden der Szene (steht bei Pause still) */
  elapsed: () => number;
  title: string;
  goal?: { scorer: string; score: string };
  /** Linien zwischen Spielern (Index), um eine Formation sichtbar zu machen */
  links?: (frame: FilmFrame) => [number, number][];
}

/** Eisfläche für einen durchgehenden Spielzug (I-75, Prototyp) – gleiche Bausteine und Farben wie `LiveRink` */
export function FilmRink({ film, colors, byId, elapsed, title, links, goal }: Props) {
  const [, redraw] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const loop = () => { redraw((n) => (n + 1) % 1e6); raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, []);
  const t = Math.min(film.seconds, Math.max(0, elapsed()));
  const f = Math.min(film.frames.length - 1, t * FPS), i = Math.floor(f), k = f - i;
  const A = film.frames[i], B = film.frames[Math.min(film.frames.length - 1, i + 1)];
  const mix = (a: number, b: number) => a + (b - a) * k;
  const puck = [mix(A.puck[0], B.puck[0]), mix(A.puck[1], B.puck[1])];
  // Spur der gespielten Scheibe (Pass und Schuss)
  const trail = A.holder < 0 ? film.frames.slice(Math.max(0, i - 7), i + 1).filter((x) => x.holder < 0).map((x) => x.puck) : [];
  const scored = film.goalAt !== null && t >= film.goalAt;
  const lines = film.lines.filter((l) => l.t <= t).slice(-3);
  const shot = film.shooter && t >= film.shooter.t && !scored ? film.shooter.i : -1;
  const label = shot >= 0 ? shot : A.holder >= 0 && film.players[A.holder].side === film.side ? A.holder : -1;
  const fade = Math.min(1, t / 0.35);
  return (
    <figure className="live-rink in-scene">
      <svg viewBox="-4 -13 208 102" className="rink" role="img" aria-label="Eisfläche">
        <defs><radialGradient id="lr-lampglow"><stop offset="0" stopColor="#ff3b3b" stopOpacity="0.95" /><stop offset="1" stopColor="#ff3b3b" stopOpacity="0" /></radialGradient></defs>
        <RinkLines />
        {[[31, 20.5], [31, 64.5], [169, 20.5], [169, 64.5], [100, 42.5], [80, 20.5], [80, 64.5], [120, 20.5], [120, 64.5]].map(([cx, cy]) => <circle key={`d${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#d94848" />)}
        {trail.length > 1 && <polyline points={[...trail, puck].map((p) => p.map((x) => x.toFixed(1)).join()).join(' ')} fill="none" stroke="#0b1220" strokeOpacity="0.28" strokeWidth="1" strokeLinecap="round" />}
        {links?.(A).map(([a, b]) => <line key={`l${a}-${b}`} x1={mix(A.p[a * 4], B.p[a * 4])} y1={mix(A.p[a * 4 + 1], B.p[a * 4 + 1])} x2={mix(A.p[b * 4], B.p[b * 4])} y2={mix(A.p[b * 4 + 1], B.p[b * 4 + 1])} stroke="#0b1220" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2 1.4" />)}
        {film.players.map((p, n) => {
          const x = mix(A.p[n * 4], B.p[n * 4]), y = mix(A.p[n * 4 + 1], B.p[n * 4 + 1]);
          const hx = A.p[n * 4 + 2], hy = A.p[n * 4 + 3], c = colors[p.side], no = byId.get(p.id)?.number;
          return (
            <g key={p.id} opacity={fade} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} className="lr-dot">
              <title>{byId.get(p.id) ? `${byId.get(p.id)!.firstName} ${byId.get(p.id)!.lastName}` : p.id}</title>
              {n === label && <circle r="5" className="lr-ring" />}
              {!p.goalie && <line x1={hx * 2.6 - hy * 1.3} y1={hy * 2.6 + hx * 1.3} x2={hx * 5 - hy * 1.3} y2={hy * 5 + hx * 1.3} stroke="#0b1220" strokeWidth="0.8" strokeLinecap="round" />}
              {p.goalie ? <rect x="-3.3" y="-3.3" width="6.6" height="6.6" fill={c} stroke="#0b1220" strokeWidth="0.8" /> : <circle r="3.2" fill={c} stroke="#0b1220" strokeWidth="0.7" />}
              {no !== undefined && <text className="lr-num" textAnchor="middle" y="1.15" style={{ fill: inkOn(c) }}>{no}</text>}
            </g>
          );
        })}
        <circle cx={puck[0]} cy={puck[1]} r="1.25" fill="#0b1220" stroke="#fff" strokeWidth="0.4" />
        {label >= 0 && <text x={mix(A.p[label * 4], B.p[label * 4])} y={Math.max(4, mix(A.p[label * 4 + 1], B.p[label * 4 + 1]) - 6.5)} className="lr-name" textAnchor="middle">{byId.get(film.players[label].id)?.lastName ?? ''}</text>}
        {scored && goal ? <GoalShow side={film.side} color={colors[film.side]} scorer={goal.scorer} score={goal.score} /> : !scored && (
          <g className="lr-goal">
            <polygon points="46,-12 154,-12 150,-1 42,-1" fill={colors[film.side]} />
            <text x="100" y="-4.2" textAnchor="middle" className="lr-banner" style={{ fill: inkOn(colors[film.side]) }}>{title}</text>
          </g>
        )}
      </svg>
      <ol className="lr-commentary" style={{ '--club': colors[film.side] } as CSSProperties}>
        {lines.map((l, n) => <li key={l.t} className={n === lines.length - 1 ? `now${scored ? ' goal' : ''}` : ''}>{l.text}</li>)}
      </ol>
    </figure>
  );
}
