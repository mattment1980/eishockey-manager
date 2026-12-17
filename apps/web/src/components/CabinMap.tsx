/**
 * P-12 12c Kabinengrafik (R12, Entscheidung Matthias 14.12.2026): Stakeholder-Map der Kabine. Freunde ziehen sich an, Feinde stoßen sich ab,
 * Integrationsfiguren rücken in die Mitte, Lager bilden Inseln – die Anordnung folgt nur den Beziehungen, die der Trainer sieht (`cabinMap`).
 * Feste Startpositionen aus der Kennung: gleiche Kabine = gleiches Bild. Darüberfahren hebt die Linien eines Spielers hervor, Klick öffnet ihn.
 */
import { useMemo, useState } from 'react';
import { cabinMap, hash01, relationLabel, type CabinMap as MapData } from '@ehm/core';
import type { Player, World } from '@ehm/schema';
import { portraitUrl } from '../portraits.ts';
import { useUi } from '../ui.tsx';

const W = 960, H = 580, CX = W / 2, CY = H / 2 + 20, R = 26;
/** Platzbedarf je Spieler: Bild mit Namen darunter */
const LABEL_W = 78, LABEL_H = 68;

interface Pos { id: string; x: number; y: number; vx: number; vy: number }

/** Kräfte-Anordnung (nur Darstellung): Abstoßung, Federn für Freundschaft, Schub für Feindschaft, Mitte für Integrationsfiguren */
function layout(data: MapData): Map<string, { x: number; y: number }> {
  const pts: Pos[] = data.nodes.map((n) => {
    const a = hash01(`kabine:${n.p.id}`) * Math.PI * 2, r = 140 + hash01(`kabine-r:${n.p.id}`) * 110;
    return { id: n.p.id, x: CX + Math.cos(a) * r * 1.5, y: CY + Math.sin(a) * r * 0.9, vx: 0, vy: 0 };
  });
  const at = new Map(pts.map((p) => [p.id, p]));
  const node = new Map(data.nodes.map((n) => [n.p.id, n]));
  for (let it = 0; it < 360; it++) {
    const t = 1 - it / 360;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j];
      let dx = a.x - b.x, dy = a.y - b.y;
      const d2 = Math.max(400, dx * dx + dy * dy), d = Math.sqrt(d2);
      const f = 4200 / d2;
      dx /= d; dy /= d;
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
    }
    for (const e of data.edges) {
      const a = at.get(e.a), b = at.get(e.b);
      if (!a || !b) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy));
      const k = e.value > 0 ? (e.value / 100) * 0.045 * (d - 95) : (e.value / 100) * 0.03 * Math.max(0, 260 - d);
      a.vx += (dx / d) * k; a.vy += (dy / d) * k; b.vx -= (dx / d) * k; b.vy -= (dy / d) * k;
    }
    for (const p of pts) {
      const n = node.get(p.id)!;
      const g = n.hub ? 0.03 : n.outsider ? 0.002 : 0.008;
      const campX = n.camp === 0 ? -170 : n.camp === 1 ? 170 : 0;
      p.vx += (CX + campX - p.x) * g; p.vy += (CY - p.y) * g * 1.6;
      p.x += p.vx * t; p.y += p.vy * t; p.vx *= 0.55; p.vy *= 0.55;
      p.x = Math.max(R + 8, Math.min(W - R - 8, p.x)); p.y = Math.max(R + 70, Math.min(H - R - 22, p.y));
    }
  }
  // zum Schluss Platz für Bild und Namen: kein Kasten (Breite LABEL_W, Höhe LABEL_H) überdeckt einen anderen (UI-020)
  for (let it = 0; it < 80; it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j];
      const ox = LABEL_W - Math.abs(a.x - b.x), oy = LABEL_H - Math.abs(a.y - b.y);
      if (ox <= 0 || oy <= 0) continue;
      moved = true;
      // in der Richtung mit der kleineren Überdeckung auseinanderschieben
      if (ox * 0.6 < oy) { const s = (a.x < b.x ? -1 : 1) * (ox / 2 + 0.5); a.x += s; b.x -= s; }
      else { const s = (a.y < b.y ? -1 : 1) * (oy / 2 + 0.5); a.y += s; b.y -= s; }
      for (const p of [a, b]) { p.x = Math.max(R + 8, Math.min(W - R - 8, p.x)); p.y = Math.max(R + 70, Math.min(H - R - 22, p.y)); }
    }
    if (!moved) break;
  }
  return new Map(pts.map((p) => [p.id, { x: p.x, y: p.y }]));
}

export function CabinMap({ world, clubId }: { world: World; clubId: string }) {
  const { openPlayer } = useUi();
  const data = useMemo(() => cabinMap(world, clubId), [world, clubId]);
  const pos = useMemo(() => layout(data), [data]);
  const [hover, setHover] = useState<string | null>(null);
  const coach = data.coach ? world.staff.find((s) => s.id === data.coach!.id) : undefined;
  const coachAt = { x: CX, y: 34 };
  const lit = (a: string, b?: string) => !hover || hover === a || hover === b;
  // gleiche Nachnamen im Kader mit Initiale unterscheiden (UI-020)
  const twins = useMemo(() => { const c = new Map<string, number>(); for (const n of data.nodes) c.set(n.p.lastName, (c.get(n.p.lastName) ?? 0) + 1); return c; }, [data]);
  const name = (p: Player) => ((twins.get(p.lastName) ?? 0) > 1 ? `${p.firstName[0]}. ${p.lastName}` : p.lastName);
  const list = (f: (n: MapData['nodes'][number]) => boolean) => data.nodes.filter(f).map((n) => n.p);
  const hubs = list((n) => n.hub), outsiders = list((n) => n.outsider), trouble = list((n) => n.trouble);
  return (
    <div className="cmap">
      <div className="cmap-scroll">
      <svg className="cmap-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Beziehungen in der Kabine">
        <defs>
          <radialGradient id="cmap-ice" cx="50%" cy="55%" r="65%">
            <stop offset="0%" stopColor="#12213c" /><stop offset="100%" stopColor="#070d1a" />
          </radialGradient>
          <filter id="cmap-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          {data.nodes.map((n) => <clipPath key={n.p.id} id={`cm-${n.p.id}`}><circle cx={0} cy={0} r={R - 3} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill="url(#cmap-ice)" />
        {/* Eisfläche als Andeutung: Mittelkreis und Linien im Hintergrund */}
        <g className="cmap-rink">
          <circle cx={CX} cy={CY} r={120} /><circle cx={CX} cy={CY} r={6} />
          <line x1={CX} y1={64} x2={CX} y2={H - 10} /><line x1={W * 0.18} y1={64} x2={W * 0.18} y2={H - 10} /><line x1={W * 0.82} y1={64} x2={W * 0.82} y2={H - 10} />
        </g>
        {data.camps && (
          <g className="cmap-camps">
            <text x={CX - 300} y={84}>Lager um {world.players.find((p) => p.id === data.camps![0].leader)?.lastName}</text>
            <text x={CX + 300} y={84} textAnchor="end">Lager um {world.players.find((p) => p.id === data.camps![1].leader)?.lastName}</text>
          </g>
        )}
        {/* Trainer oben am Rand mit seinen Linien */}
        {coach && data.coach!.edges.map((e) => {
          const p = pos.get(e.p); if (!p) return null;
          return <line key={`c${e.p}`} className={`cmap-coach-edge ${e.value > 0 ? 'good' : 'bad'}${lit(e.p, 'coach') ? '' : ' dim'}`} x1={coachAt.x} y1={coachAt.y} x2={p.x} y2={p.y} />;
        })}
        {data.edges.map((e) => {
          const a = pos.get(e.a), b = pos.get(e.b); if (!a || !b) return null;
          const w = 1 + (Math.abs(e.value) / 100) * 4;
          return <line key={`${e.a}-${e.b}`} className={`cmap-edge ${e.value > 0 ? 'good' : 'bad'}${lit(e.a, e.b) ? (hover ? ' lit' : '') : ' dim'}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={w}>
            <title>{relationLabel(e.value)}</title>
          </line>;
        })}
        {coach && (
          <g className="cmap-coach" transform={`translate(${coachAt.x},${coachAt.y})`} onMouseEnter={() => setHover('coach')} onMouseLeave={() => setHover(null)}>
            <rect x={-74} y={-16} width={148} height={32} />
            <text y={5}>Trainer {coach.lastName}</text>
          </g>
        )}
        {data.nodes.map((n) => {
          const p = pos.get(n.p.id)!;
          const cls = ['cmap-node', n.hub && 'hub', n.outsider && 'out', n.trouble && 'trouble', n.camp === 0 && 'campA', n.camp === 1 && 'campB', hover && !lit(n.p.id) && !data.edges.some((e) => (e.a === hover && e.b === n.p.id) || (e.b === hover && e.a === n.p.id)) && 'dim'].filter(Boolean).join(' ');
          return (
            <g key={n.p.id} className={cls} transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`}
              onMouseEnter={() => setHover(n.p.id)} onMouseLeave={() => setHover(null)} onClick={() => openPlayer(n.p.id)}>
              {n.hub && <circle className="cmap-halo" r={R + 9} filter="url(#cmap-glow)" />}
              <circle className="cmap-ring" r={R} />
              <image href={portraitUrl(n.p, world.date)} x={-R + 3} y={-R + 3} width={(R - 3) * 2} height={(R - 3) * 2} clipPath={`url(#cm-${n.p.id})`} preserveAspectRatio="xMidYMin slice" />
              <text className="cmap-name" y={R + 14}>{name(n.p)}</text>
            </g>
          );
        })}
      </svg>
      </div>
      <p className="cmap-swipe muted small">Karte zum Ansehen seitlich wischen</p>
      <aside className="cmap-side">
        <div className="cmap-legend">
          <span><i className="good" /> versteht sich gut</span>
          <span><i className="bad" /> Spannungen</span>
          <span><i className="halo" /> Integrationsfigur</span>
          <span><i className="out" /> Außenseiter</span>
          <span><i className="trouble" /> Unruhestifter</span>
        </div>
        {hubs.length > 0 && <p className="small"><b className="ice">Halten die Kabine zusammen:</b> {hubs.map(name).join(', ')}</p>}
        {outsiders.length > 0 && <p className="small"><b className="muted">Noch nicht angekommen:</b> {outsiders.map(name).join(', ')}</p>}
        {trouble.length > 0 && <p className="small"><b className="loss">Unruhestifter:</b> {trouble.map(name).join(', ')}</p>}
        {data.camps && <p className="small"><b className="warn">Zwei Lager</b> – die Kabine ist gespalten.</p>}
        {!data.edges.length && <p className="small">Das Trainerteam kennt noch keine engen Freundschaften oder offenen Spannungen.</p>}
        <p className="muted small">Das Trainerteam sieht nur, was es weiß: Je besser der Draht zu einem Spieler, desto mehr erfährt es über seine Beziehungen. Ein Psychologe hilft.</p>
      </aside>
    </div>
  );
}
