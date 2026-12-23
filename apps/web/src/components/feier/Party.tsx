import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { MAGAZINE, seasonLabel } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { ClubName, PlayerName } from '../../ui.tsx';
import { Crest } from '../Crest.tsx';
import { Avatar } from '../Avatar.tsx';
import { Scene } from '../Scene.tsx';
import { Post } from '../../views/matchday/Feed.tsx';
import { partyImages, sceneImage } from '../../images.ts';
import { sound } from '../../sound.ts';
import { buildSlides, partyData, type PartyData, type SlideKind } from './show.ts';

const TITLE: Partial<Record<SlideKind, string>> = {
  playoffs: 'Der Weg zum Titel', table: 'Abschlusstabelle', best: 'Die Besten der Saison', fans: 'So feiert das Netz', team: 'Die Meistermannschaft',
};

/** Meisterfeier: Bilder und Folien laufen von selbst; Tippen rechts/links blättert, ein Klick auf einen Namen hält an */
export function Party({ onClose }: { onClose: () => void }) {
  const { world, club } = useStore();
  const data = useMemo(() => (club ? partyData(world, club.id) : null), [world, club]);
  const slides = useMemo(() => (data ? buildSlides(data.key, partyImages) : []), [data]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const last = i >= slides.length - 1;
  const go = useCallback((d: number) => setI((n) => Math.max(0, Math.min(slides.length - 1, n + d))), [slides.length]);

  useEffect(() => { root.current?.focus(); sound.setParty(true); sound.play('crowdGoal'); return () => sound.setParty(false); }, []);
  // nächstes Bild vorab laden, damit der Wechsel nicht blitzt
  useEffect(() => {
    const im = sceneImage(slides[i + 1]?.img);
    for (const src of [im?.src, im?.mask]) if (src) new Image().src = src;
  }, [i, slides]);

  if (!data || !club) return null;
  const s = slides[i];
  const onKey = (e: React.KeyboardEvent) => {
    if (document.querySelector('.sheet-backdrop')) return; // Tasten gehören dem Fenster darüber
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === ' ' && !(e.target as HTMLElement).closest('button')) { e.preventDefault(); setPaused((p) => !p); }
  };
  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    go(e.clientX < window.innerWidth * 0.3 ? -1 : 1);
  };
  const holdOnName = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('.pname, .cname')) setPaused(true); };
  return (
    <div ref={root} className={`mf mf-k-${s.kind}${paused ? ' paused' : ''}`} role="dialog" aria-modal="true" aria-label="Meisterfeier" tabIndex={-1}
      style={{ '--club': club.colors.primary } as CSSProperties} onKeyDown={onKey} onClick={onTap} onClickCapture={holdOnName}>
      <Scene key={s.img} img={s.img} className="mf-bg" />
      <header className="mf-bar">
        <div className="mf-progress" aria-hidden="true">
          {slides.map((x, n) => (
            <span key={n} className={n < i ? 'done' : n === i ? 'on' : ''}>
              {n === i && <i key={i} style={{ animationDuration: `${x.seconds}s` }} onAnimationEnd={() => { if (!last) go(1); }} />}
            </span>
          ))}
        </div>
        <button className="btn mf-btn" onClick={() => setPaused(!paused)}>{paused ? 'Weiter' : 'Pause'}</button>
        <button className="btn mf-btn" onClick={onClose}>{last ? 'Fertig' : 'Überspringen'}</button>
      </header>
      {s.kind !== 'photo' && (
        <div className="mf-slide" key={i}>
          {TITLE[s.kind] && <h2 className="mf-title">{TITLE[s.kind]}</h2>}
          <SlideBody kind={s.kind} d={data} />
        </div>
      )}
    </div>
  );
}

function SlideBody({ kind, d }: { kind: SlideKind; d: PartyData }) {
  switch (kind) {
    case 'trophy': return <Trophy d={d} />;
    case 'playoffs': return <Road d={d} />;
    case 'table': return <Standings d={d} />;
    case 'best': return <BestPlayers d={d} />;
    case 'fans': return <Reactions d={d} />;
    case 'paper': return <Paper d={d} />;
    case 'team': return <Team d={d} />;
    default: return null;
  }
}

function Trophy({ d }: { d: PartyData }) {
  return (
    <>
      <div className="mf-league">{d.league}</div>
      <h1 className="mf-champion"><span>Meister {d.year}</span><b>{d.club.name}</b></h1>
      {d.champions.length > 0 && (
        <div className="mf-past">
          <span>Die letzten Meister</span>
          <ul>{d.champions.map((c) => <li key={c.year}><b>{c.year}</b> {c.name}</li>)}</ul>
        </div>
      )}
    </>
  );
}

function Road({ d }: { d: PartyData }) {
  const { clubById } = useStore();
  return (
    <ol className="mf-road">
      {d.road.map((r) => {
        const opp = clubById.get(r.opponent);
        return (
          <li key={r.round}>
            <span className="mf-round">{r.round}</span>
            {opp && <span className="mf-opp"><Crest club={opp} size={34} /><ClubName c={opp} auto /></span>}
            <b className="mf-score">{r.won}:{r.lost}</b>
            <span className="mf-games">{r.games.map((g) => <span key={g.id} className={g.own > g.opp ? 'win' : ''}>{g.own}:{g.opp}{g.extra === 'OT' ? ' n. V.' : g.extra === 'SO' ? ' n. P.' : ''}</span>)}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Standings({ d }: { d: PartyData }) {
  const { clubById } = useStore();
  return (
    <table className="stats mf-table">
      <thead><tr><th>#</th><th>Verein</th><th>Sp</th><th>Tore</th><th>Pkt</th></tr></thead>
      <tbody>
        {d.table.map((r, n) => {
          const c = clubById.get(r.clubId);
          return c && (
            <tr key={r.clubId} className={c.id === d.club.id ? 'me' : ''}>
              <td>{n + 1}</td><td><ClubName c={c} crest={18} auto /></td><td>{r.gp}</td><td>{r.gf}:{r.ga}</td><td><b>{r.pts}</b></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function BestPlayers({ d }: { d: PartyData }) {
  return (
    <ul className="mf-best">
      {d.best.map((b) => (
        <li key={b.label}>
          <Avatar p={b.player} size={96} clubId={d.club.id} />
          <span className="mf-round">{b.label}</span>
          <b><PlayerName p={b.player} full /></b>
          <span>{b.value}</span>
        </li>
      ))}
    </ul>
  );
}

function Reactions({ d }: { d: PartyData }) {
  const { world } = useStore();
  return <ul className="mf-posts">{d.posts.map((p) => <Post key={p.def} post={p} today={world.date} />)}</ul>;
}

function Paper({ d }: { d: PartyData }) {
  const fans = partyImages('fans');
  return (
    <article className="mf-paper">
      <div className="mf-paper-mast"><span className="mag-name">{MAGAZINE.name}</span><b>Sonderausgabe</b><span>Saison {seasonLabel(d.comp.year)}</span></div>
      <h2>{d.paper.headline}</h2>
      <p className="mf-paper-sub">{d.paper.sub}</p>
      {fans.length > 0 && <Scene img={fans[d.year % fans.length]} className="mf-paper-img" />}
      <div className="mf-paper-text">{d.paper.paras.map((p) => <p key={p}>{p}</p>)}</div>
    </article>
  );
}

function Team({ d }: { d: PartyData }) {
  return (
    <>
      <ul className="mf-team">
        {d.team.map((p) => <li key={p.id}><Avatar p={p} size={56} clubId={d.club.id} /><PlayerName p={p} /></li>)}
      </ul>
      {d.coach && <p className="mf-coach">Cheftrainer: <b>{d.coach.firstName} {d.coach.lastName}</b></p>}
    </>
  );
}
