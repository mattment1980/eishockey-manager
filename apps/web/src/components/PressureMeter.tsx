import { useMemo } from 'react';
import type { Club } from '@ehm/schema';
import { PRESSURE_BIN, pressureSeries, type Timeline } from '../rinkShow.ts';
import { isLightColor } from '../format.ts';

interface Props {
  tl: Timeline;
  /** Spielsekunde */
  now: number;
  sides: [Club, Club];
  colors: [string, string];
}

const W = 1000, H = 34; // halbe Höhe

/**
 * Druckmeter unter der Eisfläche: Verlauf des Drucks über das Spiel (oben Heim, unten Gäste),
 * Tore als Punkte, Drittelpausen als Linien, links die aktuelle Tendenz.
 */
export function PressureMeter({ tl, now: now0, sides, colors }: Props) {
  const now = Math.max(0, now0); // vor dem Anpfiff kann die Uhr leicht negativ sein
  const series = useMemo(() => pressureSeries(tl), [tl]);
  const periods = useMemo(() => tl.events.filter((e) => e.type === 'periodStart' && e.t > 0).map((e) => e.t), [tl]);
  // Achse: reguläre Spielzeit, Verlängerung erst wenn sie läuft (sonst verrät die Grafik sie)
  const span = Math.max(3600, now);
  const x = (t: number) => (t / span) * W;
  const upto = now / PRESSURE_BIN;
  const pts: [number, number][] = [];
  for (let i = 0; i <= Math.floor(upto) && i < series.length; i++) pts.push([x(i * PRESSURE_BIN), -series[i] * H]);
  const k = Math.floor(upto);
  if (k + 1 < series.length) {
    const f = upto - k;
    pts.push([x(now), -(series[k] + (series[k + 1] - series[k]) * f) * H]);
  }
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const area = pts.length ? `${line} L${pts[pts.length - 1][0].toFixed(1)} 0 L0 0 Z` : '';
  const cur = pts.length ? -pts[pts.length - 1][1] / H : 0;
  const lead = cur > 0.15 ? 0 : cur < -0.15 ? 1 : null;
  const goals = tl.goals.filter((g) => g.t <= now);
  return (
    <div className="pressure">
      <div className="pm-now">
        <span className="pm-label">Druck</span>
        <b style={{ color: lead === null ? undefined : colors[lead] }}>{lead === null ? 'ausgeglichen' : sides[lead].shortName}</b>
        <span className="pm-bar"><i style={{ width: `${Math.round(Math.abs(cur) * 100)}%`, background: lead === null ? '#94a3b8' : colors[lead], marginLeft: cur < 0 ? 'auto' : undefined }} /></span>
      </div>
      <div className="pm-chart-wrap">
      <svg viewBox={`0 ${-H - 4} ${W} ${2 * H + 8}`} preserveAspectRatio="none" className="pm-chart" role="img" aria-label="Druckverlauf">
        <defs>
          <clipPath id="pm-top"><rect x="0" y={-H - 4} width={W} height={H + 4} /></clipPath>
          <clipPath id="pm-bot"><rect x="0" y="0" width={W} height={H + 4} /></clipPath>
        </defs>
        <rect x="0" y={-H} width={W} height={H} className="pm-bg" />
        <rect x="0" y="0" width={W} height={H} className="pm-bg alt" />
        {[1200, 2400, ...periods.filter((t) => t > 3600)].map((t) => <line key={t} x1={x(t)} x2={x(t)} y1={-H} y2={H} className="pm-period" />)}
        <path d={area} fill={colors[0]} opacity="0.55" clipPath="url(#pm-top)" />
        <path d={area} fill={colors[1]} opacity="0.55" clipPath="url(#pm-bot)" />
        <path d={line} fill="none" className="pm-line" />
        <line x1="0" x2={W} y1="0" y2="0" className="pm-axis" />
        <line x1={x(now)} x2={x(now)} y1={-H} y2={H} className="pm-now-line" />
      </svg>
      <div className="pm-goals">
        {goals.map((g) => <i key={g.t} data-tip={`Tor ${sides[g.team].shortName}`} style={{ left: `${(x(g.t) / W) * 100}%`, top: g.team === 0 ? '14%' : '86%', background: colors[g.team] }} />)}
      </div>
      </div>
      <div className="pm-sides">{[0, 1].map((i) => <span key={i} className="pm-chip" style={{ background: colors[i], color: isLightColor(colors[i]) ? '#0b1324' : '#fff' }}>{sides[i].shortName}</span>)}</div>
    </div>
  );
}
