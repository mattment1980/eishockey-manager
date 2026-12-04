import { useEffect, useState, type CSSProperties } from 'react';
import type { FeedPost } from '@ehm/schema';
import { addDays } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { Avatar } from '../../components/Avatar.tsx';
import { SponsorLogo } from '../../components/SponsorLogo.tsx';
import { Scene } from '../../components/Scene.tsx';
import { sceneImage } from '../../images.ts';

const FROM: Record<FeedPost['from'], string> = { fan: 'Fan', ultra: 'Fanclub', player: 'Spieler', sponsor: 'Sponsor', oppFan: 'Gegner-Fan', oppClub: 'Gegner', club: 'Verein' };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} Tsd.` : String(n));

/** „heute“, „gestern“, „Mo 28.12.“ */
function when(date: string, today: string): string {
  if (date === today) return 'heute';
  if (date === addDays(today, -1)) return 'gestern';
  const wd = WD[new Date(`${date}T12:00:00Z`).getUTCDay()];
  return `${wd} ${date.slice(8, 10)}.${date.slice(5, 7)}.`;
}

/** Bild nur zeigen, wenn die Datei da ist (Bilder liefert Matthias nach) */
function useLoaded(src: string | undefined): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    const im = new Image();
    im.onload = () => { if (alive) setOk(true); };
    im.src = src;
    return () => { alive = false; };
  }, [src]);
  return ok;
}

function FeedAvatar({ post }: { post: FeedPost }) {
  const { byId, clubById, world } = useStore();
  const [kind, ref, ...rest] = post.avatar.split(':');
  if (kind === 'player') {
    const p = byId.get(ref) ?? world.players.find((x) => x.id === ref);
    if (p) return <Avatar p={p} size={36} />;
  }
  if (kind === 'club') { const c = clubById.get(ref); if (c) return <span className="feed-av crest"><Crest club={c} size={30} /></span>; }
  if (kind === 'sponsor') return <span className="feed-av logo"><SponsorLogo type={ref} name={rest.join(':')} size={30} /></span>;
  return <ImgAvatar img={kind === 'img' ? post.avatar.slice(4) : ''} name={post.name} />;
}

function ImgAvatar({ img, name }: { img: string; name: string }) {
  const im = sceneImage(img);
  const ok = useLoaded(im?.src);
  const hue = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 360;
  return (
    <span className="feed-av" style={{ background: ok && im ? `center / cover url('${im.src}')` : `hsl(${hue} 45% 32%)` }} aria-hidden="true">
      {!ok && name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function FeedImage({ img, tint }: { img: string; tint?: string }) {
  const { clubById } = useStore();
  const im = sceneImage(img);
  const ok = useLoaded(im?.src);
  if (!ok) return null;
  return <Scene img={img} className="feed-img" color={tint ? clubById.get(tint)?.colors.primary : undefined} />;
}

export function Post({ post, today }: { post: FeedPost; today: string }) {
  return (
    <li className={`feed-post from-${post.from} tone-${post.tone}`}>
      <FeedAvatar post={post} />
      <div className="feed-body">
        <div className="feed-who">
          <b>{post.name}</b>
          <span className="muted small">@{post.handle} · {when(post.date, today)}</span>
          <span className="feed-from">{FROM[post.from]}</span>
        </div>
        <p className="feed-text">{post.text}</p>
        {post.image && <FeedImage img={post.image} tint={post.tint} />}
        <div className="feed-stats muted small"><span aria-label="Gefällt mir">♥ {k(post.likes)}</span><span aria-label="Kommentare">💬 {k(post.comments)}</span></div>
      </div>
    </li>
  );
}

/** Social-Media-Feed des Vereins (L-07) – reine Stimmung, ohne Wirkung */
export function FeedPanel() {
  const { club, world } = useStore();
  const [all, setAll] = useState(false);
  if (!club) return null;
  const posts = club.feed.posts;
  const shown = posts.slice(0, all ? posts.length : 12);
  return (
    <section className="card flush wk-feedcard" data-tour="week-feed" style={{ '--club': club.colors.primary } as CSSProperties}>
      <div className="row-between card-title"><h3>Im Netz</h3><span className="muted small">#{club.shortName}</span></div>
      {posts.length ? (
        <ul className="feed">
          {shown.map((p, i) => <Post key={`${p.date}-${p.def}-${i}`} post={p} today={world.date} />)}
        </ul>
      ) : (
        <p className="muted small feed-empty">Noch ruhig im Netz. Nach den ersten Spielen melden sich Fans, Spieler und Sponsoren.</p>
      )}
      {posts.length > 12 && <button className="btn ghost small feed-more" onClick={() => setAll(!all)}>{all ? 'weniger' : `alle ${posts.length} anzeigen`}</button>}
    </section>
  );
}
