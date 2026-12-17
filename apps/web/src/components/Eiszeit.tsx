/**
 * Magazin „Eiszeit“ (L-02): Ausgabe lesen (PC zweispaltig, Handy Seiten zum Wischen), Fenster beim Erscheinen
 * („Lesen“ / „Später lesen“) und Archiv unter Statistiken › Eiszeit. Rein darstellend.
 */
import { useRef, useState, type ReactNode } from 'react';
import type { MagazineIssue, MagazineStar, Club } from '@ehm/schema';
import { MAGAZINE, formatDate, formatMonth, seasonLabel } from '@ehm/core';
import { useStore } from '../store.tsx';
import { Sheet } from './Sheet.tsx';
import { Scene } from './Scene.tsx';
import { Crest } from './Crest.tsx';
import { ClubName, PlayerNameId } from './Names.tsx';
import { sceneImage } from '../images.ts';
import { portraitUrl } from '../portraits.ts';
import { GradeChip } from './Grade.tsx';

const KIND: Record<MagazineIssue['kind'], string> = { month: '', playoffs: 'Playoff-Ausgabe', final: 'Saisonfinale' };
const pad = (n: number) => String(n).padStart(2, '0');
/** Bild mit Rückfall: fehlt das eigene Bild (Pakete 21–23), nimmt die Ausgabe ein vorhandenes */
const img = (key: string, fallback: string) => (sceneImage(key) ? key : fallback);
/** Allgemeines Titelbild wechselt mit der Ausgabe, damit aufeinanderfolgende Hefte nicht gleich aussehen (UI-038) */
const NEUTRAL_COVERS = ['zweikampf', 'zuschauer', 'torhueter', 'serie'];
const coverOf = (i: MagazineIssue) => (i.cover === 'zweikampf' ? NEUTRAL_COVERS[i.no % NEUTRAL_COVERS.length] : i.cover);
export const coverKey = (i: MagazineIssue) => img(`magazine/cover-${coverOf(i)}`, 'media/eiszeit-cover');
export const issueTitle = (i: MagazineIssue) => `${MAGAZINE.name} – ${i.league} · Ausgabe ${i.no}`;

/** Kopf mit Titelbild, Magazinname, Liga, Ausgabe, Monat, Schlagzeile */
function Cover({ i, clubs }: { i: MagazineIssue; clubs: Map<string, Club> }) {
  const tint = i.coverClub ? clubs.get(i.coverClub)?.colors.primary : undefined;
  return (
    <Scene img={coverKey(i)} className="ez-cover" color={tint}>
      <div className="ez-mast">
        <div className="mag-name">{MAGAZINE.name}</div>
        <div className="ez-mast-meta">
          <span>{i.league}</span>
          <b>Ausgabe {i.no}{KIND[i.kind] ? ` · ${KIND[i.kind]}` : ''}</b>
          <span>{formatMonth(i.month)} · {formatDate(i.date)}</span>
        </div>
      </div>
      <div className="ez-cover-text">
        <div className="mag-kicker">Titelgeschichte</div>
        <h2 className="ez-headline">{i.headline}</h2>
        {i.sub && <p className="ez-sub">{i.sub}</p>}
      </div>
    </Scene>
  );
}

function Rubrik({ title, img: key, children, className = '' }: { title: string; img: string; children: ReactNode; className?: string }) {
  return (
    <section className={`ez-page ${className}`}>
      <Scene img={img(`magazine/${key}`, 'media/zeitung-hintergrund')} className="ez-rubrik"><span className="ez-rubrik-title">{title}</span></Scene>
      {children}
    </section>
  );
}

function Initials({ name }: { name: string }) {
  return <span className="ez-initials">{name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span>;
}

function StarCard({ s, clubs }: { s: MagazineStar; clubs: Map<string, Club> }) {
  const { byId, world } = useStore();
  const p = byId.get(s.id);
  const c = clubs.get(s.clubId);
  return (
    <div className={`ez-star pos-${s.pos}`}>
      <div className="ez-star-head">
        {p ? <img className="ez-face" src={portraitUrl(p, world.date)} alt="" loading="lazy" /> : <span className="ez-face" />}
        <div>
          <b><PlayerNameId id={s.id} /></b>
          <div className="muted small">{c && <Crest club={c} size={14} />} {c?.shortName} · {s.pos === 'G' ? 'Tor' : s.pos === 'D' ? 'Verteidigung' : 'Sturm'}</div>
        </div>
        <GradeChip g2={Math.round(s.avg * 2)} />
      </div>
      <div className="ez-star-stats small">
        {s.pos === 'G'
          ? <>{s.gp} Sp · Fq {s.sv != null ? (s.sv * 100).toFixed(1).replace('.', ',') : '–'} % · {s.gsax != null ? `${s.gsax > 0 ? '+' : ''}${String(s.gsax).replace('.', ',')} gehaltene Tore über Erwartung` : ''}{s.so ? ` · ${s.so}× zu null` : ''}</>
          : <>{s.gp} Sp · {s.g} T · {s.a} V · {s.pm > 0 ? '+' : ''}{s.pm} · Ø {s.avg.toFixed(2).replace('.', ',')}</>}
      </div>
      <p className="small">{s.text}</p>
    </div>
  );
}

/** Eine komplette Ausgabe */
export function EiszeitIssue({ issue: i }: { issue: MagazineIssue }) {
  const { world, club, clubById } = useStore();
  const clubs = clubById;
  const pages = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const N = 5 + (i.youth ? 1 : 0) + (i.stadium ? 1 : 0);
  const onScroll = () => { const el = pages.current; if (el) setPage(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))); };
  const goPage = (n: number) => { const el = pages.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' }); };
  const col = i.column;
  const iv = i.interview;
  const ivPlayer = iv ? world.players.find((p) => p.id === iv.personId) : undefined;
  const team = (pos: 'G' | 'D' | 'F') => i.team.filter((s) => s.pos === pos);
  return (
    <article className="ez" data-tour="eiszeit-issue">
      <Cover i={i} clubs={clubs} />
      <div className="ez-dots" aria-hidden>{Array.from({ length: N }, (_, k) => <button key={k} className={k === page ? 'on' : ''} onClick={() => goPage(k)} />)}</div>
      <div className="ez-pages" ref={pages} onScroll={onScroll}>
        <Rubrik title={i.lead.title} img="rubrik-leitartikel" className="ez-lead">
          {i.lead.paras.map((p, k) => <p key={k} className={k === 0 ? 'ez-first' : ''}>{p}</p>)}
        </Rubrik>

        <Rubrik title={`Kolumne · ${col.name}`} img="rubrik-kolumne" className="ez-column">
          <div className="ez-author">
            {sceneImage(`columnists/kolumnist-${pad(col.portrait)}`) ? <Scene img={`columnists/kolumnist-${pad(col.portrait)}`} className="ez-author-img" /> : <Initials name={col.author} />}
            <div><b>{col.author}</b><div className="muted small">schreibt über {club?.name}</div></div>
          </div>
          <h3 className="ez-col-title">{col.title}</h3>
          {col.paras.map((p, k) => <p key={k}>{p}</p>)}
        </Rubrik>

        <Rubrik title="Team des Monats" img="rubrik-team-des-monats" className="ez-team">
          {i.teamIntro && <p className="muted small">{i.teamIntro}</p>}
          <div className="ez-rink">
            <div className="ez-line f">{team('F').map((s) => <StarCard key={s.id} s={s} clubs={clubs} />)}</div>
            <div className="ez-line d">{team('D').map((s) => <StarCard key={s.id} s={s} clubs={clubs} />)}</div>
            <div className="ez-line g">{team('G').map((s) => <StarCard key={s.id} s={s} clubs={clubs} />)}</div>
          </div>
          {!i.team.length && <p className="muted small">Zu wenige Spiele in diesem Zeitraum für ein Team des Monats.</p>}
        </Rubrik>

        <Rubrik title="Power-Ranking" img="rubrik-power-ranking" className="ez-ranking">
          <ol className="mag-ranking">
            {i.ranking.map((r) => {
              const c = clubs.get(r.clubId);
              const move = r.prev == null ? null : r.prev - r.rank;
              return (
                <li key={r.clubId} className={r.clubId === club?.id ? 'mine' : ''}>
                  <span className="mag-rank">{r.rank}</span>
                  <span className="mag-team">{c ? <ClubName c={c} crest={18} /> : '–'}</span>
                  <span className="mag-str small" data-tip="Bilanz im Zeitraum: Siege – Siege n. V./n. P. – Niederlagen n. V./n. P. – Niederlagen">{r.rec.join('-')}</span>
                  <span className={`mag-trend ${move == null ? '' : move > 0 ? 'up' : move < 0 ? 'down' : ''}`} data-tip={r.prev ? `Vormonat: Platz ${r.prev}` : 'erstes Ranking'}>
                    {move == null ? '–' : move > 0 ? `▲${move}` : move < 0 ? `▼${-move}` : '='}
                  </span>
                  <span className="mag-comment small">{r.text}</span>
                </li>
              );
            })}
          </ol>
        </Rubrik>

        <Rubrik title="Interview" img="rubrik-interview" className="ez-interview">
          {iv ? (
            <>
              <div className="ez-author">
                {ivPlayer ? <img className="ez-face big" src={portraitUrl(ivPlayer, world.date)} alt="" loading="lazy" /> : <Initials name={iv.name} />}
                <div><b>{ivPlayer ? <PlayerNameId id={iv.personId} full /> : iv.name}</b><div className="muted small">{iv.role}{clubs.get(iv.clubId) ? ` · ${clubs.get(iv.clubId)!.name}` : ''}</div></div>
              </div>
              <p className="ez-intro">{iv.intro}</p>
              {iv.qa.map((x, k) => <div key={k} className="ez-qa"><p className="ez-q">{x.q}</p><p>{x.a}</p></div>)}
            </>
          ) : <p className="muted small">In dieser Ausgabe kein Interview.</p>}
        </Rubrik>

        {i.youth && (
          <Rubrik title={`Nachwuchs · ${i.youth.title}`} img="rubrik-nachwuchs" className="ez-youth">
            {i.youth.playerId && world.players.some((p) => p.id === i.youth!.playerId) && (
              <div className="ez-author">
                <img className="ez-face big" src={portraitUrl(world.players.find((p) => p.id === i.youth!.playerId)!, world.date)} alt="" loading="lazy" />
                <div><b><PlayerNameId id={i.youth.playerId} full /></b><div className="muted small">Talent des Monats</div></div>
              </div>
            )}
            {i.youth.paras.map((p, k) => <p key={k} className={k === 0 ? 'ez-first' : ''}>{p}</p>)}
          </Rubrik>
        )}

        {i.stadium && (
          <Rubrik title={`Rund ums Stadion · ${i.stadium.title}`} img="rubrik-stadion" className="ez-stadium">
            {i.stadium.paras.map((p, k) => <p key={k} className={k === 0 ? 'ez-first' : ''}>{p}</p>)}
          </Rubrik>
        )}
      </div>
      <p className="muted small mag-foot">{MAGAZINE.name} ist ein erfundenes Fachmagazin. Noten: Schulnoten 1–6 aus den Spielen des Monats.</p>
    </article>
  );
}

/** Fenster beim Erscheinen einer neuen Ausgabe (vom Info-Fenster nach den Meldungen aufgerufen) */
export function EiszeitPopup() {
  const { club, clubById, markMagazine } = useStore();
  const [reading, setReading] = useState<number | null>(null);
  const issues = club?.magazine?.issues ?? [];
  if (reading != null) {
    const i = issues.find((x) => x.no === reading);
    return i ? <Sheet onClose={() => setReading(null)} label={issueTitle(i)} wide><EiszeitIssue issue={i} /></Sheet> : null;
  }
  const fresh = [...issues].reverse().find((x) => !x.seen);
  if (!fresh) return null;
  const later = () => { for (const x of issues) if (!x.seen) markMagazine(x.no, 'seen'); };
  return (
    <Sheet onClose={later} label="Neue Ausgabe Eiszeit">
      <div className="ez-popup">
        <Scene img={coverKey(fresh)} className="ez-popup-cover" color={fresh.coverClub ? clubById.get(fresh.coverClub)?.colors.primary : undefined}>
          <span className="mag-name">{MAGAZINE.name}</span>
        </Scene>
        <div>
          <div className="mag-kicker">Neu am Kiosk · {fresh.league} · Ausgabe {fresh.no}{KIND[fresh.kind] ? ` · ${KIND[fresh.kind]}` : ''}</div>
          <h2 className="ez-headline small">{fresh.headline}</h2>
          <p className="muted">{fresh.sub}</p>
          <p className="small">Leitartikel, Kolumne zu {club?.city}, Team des Monats, Power-Ranking und Interview.</p>
          <div className="st-row">
            <button className="btn primary" onClick={() => { later(); markMagazine(fresh.no, 'read'); setReading(fresh.no); }}>Lesen</button>
            <button className="btn ghost" onClick={later} data-tip="Die Ausgabe bleibt unter Statistiken › Eiszeit">Später lesen</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/** Archiv: alle Ausgaben der Saison, ältere Saisons mit Titel */
export function EiszeitArchive() {
  const { club, markMagazine } = useStore();
  const [open, setOpen] = useState<number | null>(null);
  const mag = club?.magazine;
  const issues = [...(mag?.issues ?? [])].reverse();
  const cur = open != null ? mag?.issues.find((x) => x.no === open) : undefined;
  const past = [...(mag?.archive ?? [])].reverse();
  return (
    <div className="stack" data-tour="eiszeit-archive">
      <Scene img="magazine/kopf-eis" className="ez-archive-head" color={club?.colors.primary}>
        <span className="mag-name">{MAGAZINE.name}</span>
        <span className="ez-archive-claim">{issues.length ? `${issues[0].league} · ${issues.length} ${issues.length === 1 ? 'Ausgabe' : 'Ausgaben'} in dieser Saison` : 'Das Hockey-Magazin'}</span>
      </Scene>
      {!issues.length && <p className="muted pad">Noch keine Ausgabe in dieser Saison – „Eiszeit“ erscheint am Ende jedes Monats (September bis April) und nach den Playoffs. Die Saisonvorschau (Ausgabe 0) gibt es in der Sommerpause.</p>}
      <div className="ez-shelf">
        {issues.map((i) => (
          <button key={i.no} className="ez-shelf-item" onClick={() => { setOpen(i.no); if (!i.read) markMagazine(i.no, 'read'); }}>
            <Scene img={coverKey(i)} className="ez-shelf-cover"><span className="mag-name">{MAGAZINE.name}</span>{!i.read && <span className="tag pos ez-new">neu</span>}</Scene>
            <span className="small"><b>Ausgabe {i.no}</b> · {KIND[i.kind] || formatMonth(i.month)}</span>
            <span className="ez-shelf-head">{i.headline}</span>
          </button>
        ))}
      </div>
      {past.length > 0 && (
        <section className="card">
          <h3>Frühere Ausgaben</h3>
          <ul className="plain small">
            {past.map((a) => <li key={`${a.season}-${a.no}`}><span className="muted">{seasonLabel(a.season)} · Ausgabe {a.no} · {formatMonth(a.month)}:</span> {a.headline}</li>)}
          </ul>
        </section>
      )}
      {cur && <Sheet onClose={() => setOpen(null)} label={issueTitle(cur)} wide><EiszeitIssue issue={cur} /></Sheet>}
    </div>
  );
}
