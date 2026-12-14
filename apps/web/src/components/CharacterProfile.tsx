/**
 * P-12 12c Reiter „Charakterprofil“ im Spielerblatt (Entscheidung Matthias 14.12.2026): Grundeigenschaften als Balken mit Spanne nach Wissen,
 * Charakterzüge als Symbole (Erklärung beim Darüberfahren), Bindung und Beziehungen bei eigenen Spielern, Einschätzung des Psychologen bei
 * fremden. Nur Worte, keine Zahlen (R9).
 */
import type { Player } from '@ehm/schema';
import { BOND_LABEL, psycheView, psychFit, relationsSeen, type PsycheSeen } from '@ehm/core';
import { useStore } from '../store.tsx';
import { PSYCHE_LABEL, TRAIT_LABEL } from '../labels.ts';
import { traitIcon } from '../images.ts';
import { PlayerName } from '../ui.tsx';

const FIELDS = 5;

function PsycheBar({ s }: { s: PsycheSeen }) {
  const l = PSYCHE_LABEL[s.key];
  const word = s.hi <= 2 ? l.low : s.lo >= 4 ? l.high : s.lo === s.hi && s.lo === 3 ? 'mittel' : s.hi - s.lo >= 2 ? 'noch unklar' : s.hi <= 3 ? `eher ${l.low}` : `eher ${l.high}`;
  return (
    <div className="cp-psy" data-tip={l.text}>
      <span className="cp-psy-name">{l.name}</span>
      <span className="cp-fields">
        {Array.from({ length: FIELDS }, (_, i) => <i key={i} className={i + 1 >= s.lo && i + 1 <= s.hi ? (s.hi > s.lo ? 'on range' : 'on') : ''} />)}
      </span>
      <span className="cp-psy-word">{word}</span>
    </div>
  );
}

/** Symbol eines Charakterzugs: Bild aus Paket 40, bis dahin Monogramm-Kachel im TV-Look */
export function TraitTile({ id, small }: { id: Player['traits'][number]['id']; small?: boolean }) {
  const t = TRAIT_LABEL[id];
  const img = traitIcon(id);
  return (
    <span className={`cp-trait ${t.tone}${small ? ' small' : ''}`} data-tip={`${t.name}: ${t.text}`}>
      <span className="cp-trait-icon">{img ? <img src={img.src} alt="" /> : t.name.slice(0, 2)}</span>
      {!small && <span className="cp-trait-name">{t.name}</span>}
    </span>
  );
}

export function CharacterProfile({ player: p, traitsVisible }: { player: Player; traitsVisible?: number }) {
  const { world, club } = useStore();
  if (!club) return null;
  const own = p.contract?.clubId === club.id;
  const view = psycheView(world, p, club.id);
  const traits = traitsVisible === undefined ? p.traits : p.traits.slice(0, traitsVisible);
  const hidden = p.traits.length - traits.length;
  const unknownIcon = traitIcon('unbekannt');
  const rel = own ? relationsSeen(world, club.id, p) : null;
  const friend = p.bestFriend ? world.players.find((x) => x.id === p.bestFriend) : undefined;
  const fit = !own ? psychFit(world, club.id, p) : null;
  return (
    <div className="cp">
      <section className="cp-block">
        <h4>Grundeigenschaften</h4>
        {view.seen.length ? (
          <>
            <div className="cp-psy-list">{view.seen.map((s) => <PsycheBar key={s.key} s={s} />)}</div>
            {view.seen.length < Object.keys(PSYCHE_LABEL).length && <p className="muted small">Bisher sind nur die auffälligsten Seiten bekannt.</p>}
            {view.malleable && <p className="small">{view.malleable === 'formbar' ? 'Lässt sich noch prägen – Erlebnisse im Verein verändern ihn spürbar.' : view.malleable === 'gefestigt' ? 'Gefestigter Charakter – ändert sich kaum noch.' : 'Verändert sich langsam mit dem, was er erlebt.'}</p>}
          </>
        ) : <p className="muted small">{own ? 'Noch zu kurz im Verein, um ihn wirklich zu kennen.' : 'Über seinen Charakter wissen wir noch nichts – mehr Scouting nötig.'}</p>}
      </section>

      <section className="cp-block">
        <h4>Charakterzüge</h4>
        <div className="cp-traits">
          {traits.map((t) => <TraitTile key={t.id} id={t.id} />)}
          {hidden > 0 && <span className="cp-trait unknown" data-tip="Weitere Charakterzüge – mehr Scouting bzw. mehr Zeit im Verein nötig"><span className="cp-trait-icon">{unknownIcon ? <img src={unknownIcon.src} alt="" /> : '?'}</span><span className="cp-trait-name">{hidden} unbekannt</span></span>}
          {!traits.length && !hidden && <p className="muted small">Keine besonderen Charakterzüge.</p>}
        </div>
      </section>

      {own && (
        <section className="cp-block">
          <h4>Im Verein</h4>
          <dl className="cp-facts">
            {p.bond && <div data-tip="Wie verbunden er sich dem Verein fühlt – Zeit im Verein, Freunde, Trainer, gehaltene Versprechen"><dt>Bindung</dt><dd>{BOND_LABEL(p.bond.value)}</dd></div>}
            {p.fanFavorite && <div><dt>Fans</dt><dd>Publikumsliebling</dd></div>}
            {friend && <div><dt>Bester Freund</dt><dd><PlayerName p={friend} /></dd></div>}
          </dl>
          {rel && (rel.friends.length > 0 || rel.tensions.length > 0) ? (
            <div className="cp-rel">
              {rel.friends.length > 0 && <p className="small"><span className="win">Versteht sich gut mit</span> {rel.friends.slice(0, 4).map((x, i) => <span key={x.id}>{i ? ', ' : ''}<PlayerName p={x} /></span>)}</p>}
              {rel.tensions.length > 0 && <p className="small"><span className="loss">Spannungen mit</span> {rel.tensions.slice(0, 4).map((x, i) => <span key={x.id}>{i ? ', ' : ''}<PlayerName p={x} /></span>)}</p>}
            </div>
          ) : <p className="muted small">Über seine Beziehungen in der Kabine weiß das Trainerteam noch wenig.</p>}
        </section>
      )}

      {fit && (
        <section className="cp-block">
          <h4>Einschätzung des Psychologen</h4>
          {fit.good.length > 0 && <p className="small"><span className="win">Passt zu</span> {fit.good.map((x, i) => <span key={x.id}>{i ? ', ' : ''}<PlayerName p={x} /></span>)}</p>}
          {fit.bad.length > 0 && <p className="small"><span className="loss">Schwierig mit</span> {fit.bad.map((x, i) => <span key={x.id}>{i ? ', ' : ''}<PlayerName p={x} /></span>)}</p>}
          <p className="small">Mit dem Trainer: <b>{fit.coach === 'gut' ? 'dürfte gut passen' : fit.coach === 'schwierig' ? 'könnte schwierig werden' : 'offen'}</b></p>
        </section>
      )}
    </div>
  );
}
