import type { CSSProperties } from 'react';
import type { FactItem } from '../play/facts.ts';
import { inkOn } from './LiveRink.tsx';

/** Faktenticker (I-75, Prototyp): neueste Zeile oben, keine Wertung */
export function FactFeed({ items, colors, teams, face }: { items: FactItem[]; colors: [string, string]; teams: [string, string]; face: (id: string) => string | undefined }) {
  return (
    <ul className="ff">
      {items.map((x, i) => (
        <li key={`${x.t}-${x.title}-${i}`} className={`ff-${x.kind}`} style={x.team !== undefined ? ({ '--club': colors[x.team], '--ink': inkOn(colors[x.team]) } as CSSProperties) : undefined}>
          <time>{x.kind === 'period' || x.kind === 'end' ? '' : x.clock}</time>
          {x.team !== undefined && <i>{teams[x.team]}</i>}
          {x.kind === 'goal' && x.player && face(x.player) && <img src={face(x.player)} alt="" />}
          <div><b>{x.title}</b>{x.detail && <span>{x.detail}</span>}</div>
          {x.score && <strong>{x.score}</strong>}
        </li>
      ))}
    </ul>
  );
}
