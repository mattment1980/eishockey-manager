import type { CSSProperties } from 'react';
import type { Club } from '@ehm/schema';
import type { MatchPreview, Star } from '@ehm/core';
import { useStore } from '../store.tsx';
import { PlayerName, ClubName } from '../ui.tsx';
import { Avatar } from './Avatar.tsx';
import { Crest } from './Crest.tsx';
import { Scene } from './Scene.tsx';

const d1 = (v: number) => v.toFixed(1).replace('.', ',');
const FORM_CLASS: Record<string, string> = { S: 'S', SnV: 'SnV', NnV: 'NnV', N: 'N' };
const ROLE_TEXT = { home: 'Favorit', away: 'Außenseiter', open: 'offen' } as const;

/** Vorbericht vor dem Anpfiff (Live-Spiel): Schlagzeile, Tabelle/Form, Stärke, Schlüsselduell, Ausfälle, Saisonduelle */
export function PreviewCard({ preview: pv, sides }: { preview: MatchPreview; sides: [Club, Club] }) {
  const { byId, club } = useStore();
  // Saisonduelle immer aus Sicht des eigenen Vereins (UI-047); Ergebnisse kommen aus Sicht von sides[0]
  const me = sides[1].id === club?.id ? 1 : 0;
  const name = (id: string) => { const p = byId.get(id); return p ? <PlayerName p={p} /> : id; };
  const total = pv.teams[0].strength + pv.teams[1].strength || 1;
  const role = (i: 0 | 1) => (pv.role === 'open' ? ROLE_TEXT.open : (pv.role === 'home') === (i === 0) ? ROLE_TEXT.home : ROLE_TEXT.away);
  // Schlüsselduell: bester Scorer des Heimteams gegen Torhüter der Gäste (und umgekehrt)
  const duels = ([0, 1] as const).map((i) => ({ s: pv.teams[i].topScorer, g: pv.teams[1 - i].goalie, i })).filter((d) => d.s && d.g);
  return (
    <section className="card flush preview-card" data-tour="preview">
      <Scene img="match/vorbericht" className="pv-head" color={sides[0].colors.primary}>
        <span className="pv-kicker">Vorbericht{pv.friendly ? ' · Testspiel' : pv.derby ? ' · Derby' : pv.topGame ? ' · Spitzenspiel' : ''}</span>
        <b className="pv-headline">{pv.headline}</b>
      </Scene>
      <div className="pv-teams">
        {sides.map((c, i) => {
          const t = pv.teams[i];
          return (
            <div key={c.id} className={`pv-team${i ? ' away' : ''}`} style={{ '--club': c.colors.primary } as CSSProperties}>
              <span className="pv-crest"><Crest club={c} size={40} /></span>
              <span className="pv-name"><ClubName c={c} /><small>{t.place ? `Platz ${t.place}` : pv.friendly ? 'Vorbereitung' : 'Saisonstart'} · {role(i as 0 | 1)}</small></span>
              <span className="formpills">{t.form.map((f, k) => <i key={k} className={`fp fp-${FORM_CLASS[f]}`}>{f.startsWith('S') ? 'S' : 'N'}{f.endsWith('nV') ? <sup>V</sup> : null}</i>)}</span>
            </div>
          );
        })}
      </div>
      <div className="mu-compare pv-compare">
        <span>{d1(pv.teams[0].strength / 10)}</span>
        <i style={{ '--a': sides[0].colors.primary, '--b': sides[1].colors.primary, '--p': `${(pv.teams[0].strength / total) * 100}%` } as CSSProperties} data-tip="Kaderstärke der Aufstellung (1–20)" />
        <span>{d1(pv.teams[1].strength / 10)}</span>
      </div>
      <div className="pv-grid">
        {duels.length > 0 && (
          <div>
            <h4>Schlüsselduell</h4>
            <ul className="plain small">
              {duels.map((d) => (
                <li key={d.i}>{name(d.s!.playerId)} <span className="muted">({d.s!.goals} T, {d.s!.points} P)</span> gegen {name(d.g!.playerId)}{d.g!.svPct != null && <span className="muted"> (Fangquote {d1(d.g!.svPct * 100)} %)</span>}</li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h4>Ausfälle</h4>
          <ul className="plain small">
            {sides.map((c, i) => (
              <li key={c.id}><b>{c.shortName}:</b> {pv.teams[i].absent.length ? pv.teams[i].absent.map((a, k) => <span key={a.playerId}>{k ? ', ' : ''}{name(a.playerId)} <span className="muted">({a.reason})</span></span>) : <span className="muted">keine</span>}</li>
            ))}
          </ul>
        </div>
        {pv.meetings.length > 0 && (
          <div>
            <h4>Duelle der Saison</h4>
            <p className="small">{pv.meetings.map((m) => `${m.score[me]}:${m.score[1 - me]}${m.decidedIn === 'OT' ? ' n.V.' : m.decidedIn === 'SO' ? ' n.P.' : ''}`).join(' · ')} <span className="muted">(aus Sicht {sides[me].shortName})</span></p>
          </div>
        )}
      </div>
    </section>
  );
}

const STAR_LABEL = ['1. Star', '2. Star', '3. Star'];

/** Three Stars als drei Karten mit Porträt (nach dem Spiel; aus dem Ergebnis oder gespeichert am Spiel) */
export function ThreeStars({ stars, title = 'Three Stars' }: { stars: Pick<Star, 'playerId' | 'reason'>[]; title?: string }) {
  const { byId, clubById } = useStore();
  if (!stars.length) return null;
  return (
    <section className="card flush stars-card" data-tour="stars">
      <Scene img="match/three-stars" className="stars-head"><b>{title}</b></Scene>
      <ol className="stars-list">
        {stars.map((s, i) => {
          const p = byId.get(s.playerId);
          const club = p ? clubById.get(p.contract?.clubId ?? '') : undefined;
          return (
            <li key={s.playerId} className={`star star-${i + 1}`} style={{ '--club': club?.colors.primary ?? '#4b5563' } as CSSProperties}>
              <span className="star-rank">{'★'.repeat(3 - i)}<small>{STAR_LABEL[i]}</small></span>
              {p && <Avatar p={p} size={i === 0 ? 64 : 52} />}
              <span className="star-who">{p ? <PlayerName p={p} /> : s.playerId}<small>{club?.shortName ?? ''}{p ? ` · ${p.position}` : ''}</small></span>
              <span className="star-why small">{s.reason}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
