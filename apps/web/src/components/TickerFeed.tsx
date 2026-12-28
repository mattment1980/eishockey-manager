import type { CSSProperties } from 'react';
import type { TickerItem } from '../play/headline.ts';
import { inkOn } from './LiveRink.tsx';

/** Ticker mit Schlagzeilen (I-75, Prototyp): neueste Zeile oben */
export function TickerFeed({ items, colors, face }: { items: TickerItem[]; colors: [string, string]; face: (id: string) => string | undefined }) {
  return (
    <ul className="tf">
      {items.map((x) => {
        const c = x.team !== undefined ? colors[x.team] : undefined, img = x.face && face(x.face);
        return (
          <li key={`${x.t}-${x.text}`} className={`tf-${x.rank} tf-k-${x.kind}`} style={c ? ({ '--club': c, '--ink': inkOn(c) } as CSSProperties) : undefined}>
            {img && <img src={img} alt="" />}
            <div>
              {(x.rank !== 'break') && <time>{x.period <= 3 ? `${x.period}.` : 'OT'} {x.clock}</time>}
              {x.head && <b>{x.head}</b>}
              <p>{x.text}</p>
            </div>
            {x.score && <strong>{x.score}</strong>}
          </li>
        );
      })}
    </ul>
  );
}
