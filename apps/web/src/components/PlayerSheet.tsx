import type { Player } from '@ehm/schema';
import { GOALIE_ATTRIBUTES } from '@ehm/schema';
import {
  overall, toDisplay, toDisplay1, estimatedRating, coachGrid, ageOn, talentStars, formLabel, fitnessLabel, PERK_LABEL, PROMISE_LABEL, ROLE_LABEL,
  attrChange, ovrChange, devFactors, injuryStatus, injuryLabel, prognosisText, formatDate, type PlayerView, type AttrView,
} from '@ehm/core';
import type { World } from '@ehm/schema';
import { DevArrow, DevSparkline } from './DevArrow.tsx';
import { DevTempo } from './DevTempo.tsx';
import type { Perks } from '@ehm/schema';
import type { ReactNode, CSSProperties } from 'react';
import { useStore } from '../store.tsx';
import { portraitUrl } from '../portraits.ts';
import { SKATER_GROUPS, SKATER_LABEL, GOALIE_LABEL, TRAIT_LABEL, POSITION_LABEL, NATION_LABEL, euro } from '../labels.ts';
import { KnowledgeDots } from './KnowledgeDots.tsx';
import { Talent } from './Talent.tsx';
import { Sheet } from './Sheet.tsx';
import { CareerStats } from './CareerStats.tsx';
import { PlayerGrades } from './Grade.tsx';
import { fmt1 } from '../format.ts';
import { ConditionIcons } from './Badges.tsx';
import { CharacterProfile } from './CharacterProfile.tsx';
import { useState } from 'react';
import { CONFIG, conditioningView, leavesAfter, optionOpen, p12On } from '@ehm/core';
import { InjuryWays, LoadIcon, LoadTrail } from './Load.tsx';

const CAT_WIDTH: Record<string, number> = { 'sehr schwach': 25, schwach: 42, solide: 58, stark: 74, 'sehr stark': 90 };
export const moodLabel = (m: number) => (m >= 75 ? 'euphorisch' : m >= 62 ? 'gut' : m >= 48 ? 'okay' : m >= 35 ? 'gereizt' : 'unzufrieden');

function Bar({ label, view, change }: { label: string; view: AttrView; change?: number }) {
  if ('exact' in view) {
    const d = view.exact;
    const tone = d >= 15 ? 'hi' : d >= 11 ? 'mid' : d >= 7 ? 'lo' : 'bad';
    return (
      <div className="attr">
        <span>{label}</span>
        <div className="attr-bar"><div className={tone} style={{ width: `${d * 5}%` }} /></div>
        <b className={tone}>{d}<DevArrow delta={change} /></b>
      </div>
    );
  }
  if ('range' in view) {
    const [lo, hi] = view.range;
    return (
      <div className="attr">
        <span>{label}</span>
        <div className="attr-bar"><div className="range" style={{ marginLeft: `${lo * 5}%`, width: `${(hi - lo) * 5}%` }} /></div>
        <b className="muted">{lo}–{hi}</b>
      </div>
    );
  }
  if ('category' in view) {
    return (
      <div className="attr cat">
        <span>{label}</span>
        <div className="attr-bar"><div className="fuzzy" style={{ width: `${CAT_WIDTH[view.category] ?? 50}%` }} /></div>
        <b className="muted small">{view.category}</b>
      </div>
    );
  }
  return (
    <div className="attr">
      <span>{label}</span>
      <div className="attr-bar" />
      <b className="muted">?</b>
    </div>
  );
}

interface Props {
  player: Player;
  date: string;
  /** Welt (für Entwicklungsfaktoren eigener Spieler) */
  world?: World;
  onClose: () => void;
  /** Ansicht nach Scouting-Kenntnis (fehlt = alles exakt, eigener Spieler) */
  view?: PlayerView;
  clubName?: ReactNode;
  /** Zusätzliche Aktionen (Scouting, Angebot …) */
  children?: ReactNode;
  /** harte Aktionen (Suspendieren) am Ende des Blatts, nicht unter dem Kopf (UI-043) */
  footer?: ReactNode;
}

export function PlayerSheet({ player, date, onClose, view, clubName, children, world, footer }: Props) {
  const p = player;
  const age = ageOn(p.birthDate, date);
  const exact = (v: number): AttrView => ({ exact: toDisplay(v) });
  const attrView = (k: string, raw: number) => (view ? view.attrs[k] : exact(raw));
  const traits = view ? p.traits.slice(0, view.traitsVisible) : p.traits;
  const hiddenTraits = view ? Math.max(0, p.traits.length - view.traitsVisible) : 0;
  const ov = view?.overall;
  const base = overall(p);
  const talent = view ? view.talent : { stars: talentStars(p.hidden.potential) };
  const { clubById, world: storeWorld, club } = useStore();
  const team = p.contract ? clubById.get(p.contract.clubId) : undefined;
  const cond = p.condition;
  const [tab, setTab] = useState<'profil' | 'charakter'>('profil');
  const p12 = p12On();
  const kv = conditioningView(club ?? undefined, p, date);

  return (
    <Sheet onClose={onClose} label={`${p.firstName} ${p.lastName}`} wide>
      <div className="ph-head" style={{ '--club': team?.colors.primary ?? '#4b5563' } as CSSProperties}>
        <div className="ph-photo arena"><img src={portraitUrl(p, date)} alt="" loading="lazy" /></div>
        <div className="ph-id">
          <div className="ph-pos">
            <span className="ph-chip">{p.position} · {POSITION_LABEL[p.position]}</span>
            <span className="muted small">{p.shoots === 'L' ? 'schießt links' : 'schießt rechts'}</span>
          </div>
          <span className="ph-first">{p.firstName}</span>
          <h2 className="ph-last">{p.lastName}</h2>
          <div className="ph-meta">
            {age} Jahre · {p.nationalities.map((n) => NATION_LABEL[n] ?? n).join(' / ')}{clubName ? <> · {clubName}</> : ''}
          </div>
          <div className="sheet-talent"><span className="muted small">Talent</span> <Talent view={talent} /></div>
        </div>
        {ov ? (
          <div className="ph-rating" data-tip="Gesamtstärke laut Scouting">
            <span>{'category' in ov ? 'Einschätzung' : 'Gesamt'}</span>
            {'category' in ov ? <b className="ph-word">{ov.category}</b> : 'exact' in ov ? <b>{ov.exact}</b> : 'range' in ov ? <b>{ov.range[0]}–{ov.range[1]}</b> : <b className="ph-word">unbekannt</b>}
          </div>
        ) : (
          <div className="ph-rating" data-tip="Grundstärke auf der Position; darunter die aktuelle Stärke mit Fitness, Form und Moral, wie das Trainerteam sie einschätzt">
            <span>Gesamt</span>
            <b>{fmt1(toDisplay1(base))}</b>
            <small>aktuell <strong>{fmt1(toDisplay1(estimatedRating(p, club ? coachGrid(storeWorld, club.id) : undefined, base)))}</strong> <DevArrow delta={ovrChange(p)} /> <ConditionIcons p={p} /></small>
          </div>
        )}
      </div>

      {p12 && (
        <div className="tabs ph-tabs">
          <button className={tab === 'profil' ? 'on' : ''} onClick={() => setTab('profil')}>Profil</button>
          <button className={tab === 'charakter' ? 'on' : ''} onClick={() => setTab('charakter')}>Charakterprofil</button>
        </div>
      )}
      {p12 && tab === 'charakter' ? <CharacterProfile player={p} traitsVisible={view?.traitsVisible} /> : <>
      {view && view.level < 4 && (
        <div className="scout-note">
          <KnowledgeDots level={view.level} />
          <span>
            {view.level === 1 && 'Kaum bekannt – nur ein grober Eindruck. Lass ihn scouten, um mehr zu erfahren.'}
            {view.level === 2 && 'Grob bekannt – Einschätzungen in Kategorien.'}
            {view.level === 3 && 'Gut bekannt – Werte als Spannen.'}
          </span>
        </div>
      )}
      {view && view.level === 1 && (
        <p className="small">Stärken laut Berichten: <b>{view.strengths.map((k) => (p.position === 'G' ? GOALIE_LABEL[k as keyof typeof GOALIE_LABEL] : SKATER_LABEL[k as keyof typeof SKATER_LABEL])).join(', ')}</b></p>
      )}
      {view && <p className="small muted">Entwicklung: {view.potential}</p>}
      {children}

      {!view && (
        <div className="cond-grid four">
            <div className="good" data-tip="Kondition: das Höchstniveau über Wochen. Training und Spiele bauen sie auf, Pausen bauen sie ab. Sie bestimmt, wie viel aus der Frische wird und wie schnell er sich erholt."><span><LoadIcon name={kv.untrained ? 'nicht-austrainiert' : 'kondition'} mono={kv.untrained ? '!' : 'K'} /> Kondition <small>{kv.untrained ? 'nicht austrainiert' : `Ziel ${Math.round(kv.target)}`}</small></span><b>{Math.round(kv.value)}{kv.trend > 0 ? ' ▲' : kv.trend < 0 ? ' ▼' : ''}</b><i><em style={{ width: `${kv.value}%` }} /></i></div>
            <div className="good" data-tip="Frische: die Erholung über Tage. Sinkt mit der Eiszeit und hartem Training, erholt sich an spielfreien Tagen. Wer müde ist, spielt schwächer und verletzt sich eher."><span>Frische <small>{fitnessLabel(cond.freshness)}</small></span><b>{Math.round(cond.freshness)} %</b><i><em style={{ width: `${cond.freshness}%` }} /></i></div>
          <div className="ice" data-tip="Form folgt den Noten der letzten Spiele (50 = normal): Wer besser spielt, als man von ihm erwarten darf, kommt in Form. Gute und schlechte Phasen halten einige Wochen."><span>Form <small>{formLabel(cond.form)}</small></span><b>{Math.round(cond.form)}</b><i><em style={{ width: `${cond.form}%` }} /></i></div>
          <div className="warn" data-tip="Moral hängt von Ergebnissen, Eiszeit, Rolle, Versprechen, Kabine und Trainer ab. Wer mehr spielt, als seine Rolle erwarten lässt, ist stolz."><span>Moral <small>{moodLabel(cond.morale)}</small></span><b>{Math.round(cond.morale)}</b><i><em style={{ width: `${cond.morale}%` }} /></i></div>
        </div>
      )}
      {!view && <LoadTrail p={p} />}

      {!view && world && (
        <div className="dev-box">
          <div className="row-between">
            <span><b>Entwicklung</b> <span className="muted small">seit Saisonbeginn</span> <DevArrow delta={ovrChange(p)} always /></span>
            <span className="small">Tempo <DevTempo f={devFactors(world, p, date)} /></span>
          </div>
          {p.dev.history.length < 2 ? <p className="muted small">Noch kein Verlauf – die Kurve beginnt mit dem ersten Monatsschritt.</p> : <DevSparkline values={p.dev.history.map((h) => h.ovr)} />}
          <p className="muted small">Monatlich kleine Schritte während der Saison, im Sommer der große Schritt. Pfeile an den Werten zeigen die Veränderung seit Saisonbeginn.</p>
        </div>
      )}

      <PlayerGrades player={p} />

      {!p12 && (traits.length > 0 || hiddenTraits > 0) && (
        <div className="traits">
          {traits.map((t) => (
            <span key={t.id} className={`trait ${TRAIT_LABEL[t.id].tone}`} data-tip={TRAIT_LABEL[t.id].text}>{TRAIT_LABEL[t.id].name}</span>
          ))}
          {hiddenTraits > 0 && <span className="trait unknown" data-tip="Weitere Charakterzüge – mehr Scouting nötig">+ {hiddenTraits} unbekannt</span>}
        </div>
      )}
      {!p12 && traits.length > 0 && (
        <ul className="plain small muted">
          {traits.map((t) => <li key={t.id}><b>{TRAIT_LABEL[t.id].name}:</b> {TRAIT_LABEL[t.id].text}</li>)}
        </ul>
      )}

      {(!view || view.level >= 2) && <div className="attr-cols">{p.position === 'G' && p.goalie ? (
        <div className="attr-group">
          <h4>Torhüter</h4>
          {GOALIE_ATTRIBUTES.map((k) => <Bar key={k} label={GOALIE_LABEL[k]} view={attrView(k, p.goalie![k])} change={view ? undefined : attrChange(p, k, true)} />)}
        </div>
      ) : (
        SKATER_GROUPS.map((g) => (
          <div key={g.title} className="attr-group">
            <h4>{g.title}</h4>
            {g.keys.map((k) => <Bar key={k} label={SKATER_LABEL[k]} view={attrView(k, p.skater[k])} change={view ? undefined : attrChange(p, k)} />)}
          </div>
        ))
      )}</div>}

      <InjuryBox player={p} date={date} />
      <CareerStats player={p} />

      {!view && (
        <div className="attr-group">
          <h4>Vertrag</h4>
          {p.contract && (
            <>
              <div className="row-between small"><span>Gehalt</span><b>{euro(p.contract.salary)} / Jahr</b></div>
              <div className="row-between small"><span>Vertrag bis</span><b>Saisonende {p.contract.untilSeason + 1}</b></div>
              <div className="row-between small"><span>Rolle</span><b>{ROLE_LABEL[p.contract.role]}</b></div>
              {(Object.keys(p.contract.perks) as (keyof Perks)[]).filter((k) => p.contract!.perks[k] > 0).map((k) => (
                <div key={k} className="row-between small"><span>{PERK_LABEL[k].title}</span><b>{PERK_LABEL[k].levels[p.contract!.perks[k]]}</b></div>
              ))}
              {p.contract.bonus.perPoint > 0 && <div className="row-between small"><span>Punkteprämie</span><b>{euro(p.contract.bonus.perPoint)}</b></div>}
              {p.contract.bonus.playoffs > 0 && <div className="row-between small"><span>Playoffprämie</span><b>{euro(p.contract.bonus.playoffs)}</b></div>}
              {(p.contract.bonus.final ?? 0) > 0 && <div className="row-between small"><span>Finalprämie</span><b>{euro(p.contract.bonus.final!)}</b></div>}
              {(p.contract.bonus.title ?? 0) > 0 && <div className="row-between small"><span>Meisterprämie</span><b>{euro(p.contract.bonus.title!)}</b></div>}
              {p.contract.clauses.exit && <div className="row-between small"><span>Klausel</span><b>Ausstiegsklausel</b></div>}
              {p.contract.clauses.relegation && <div className="row-between small"><span>Klausel</span><b>Abstiegsklausel</b></div>}
              {p.contract.promises.map((pr) => (
                <div key={pr.type} className="row-between small"><span>Versprechen: {PROMISE_LABEL[pr.type]}</span><b className={pr.status === 'ok' ? 'win' : 'loss'}>{pr.status === 'ok' ? 'eingehalten' : pr.status === 'risk' ? 'gefährdet' : 'gebrochen'}</b></div>
              ))}
            </>
          )}
          {world && p.contract && leavesAfter(world, p) && <div className="row-between small"><span>Nach dieser Saison</span><b>{p.leaving?.why === 'abroad' ? 'geht in eine stärkere Liga' : 'hört auf'}</b></div>}
          {p.nextContract && <div className="row-between small"><span>Vorvertrag</span><b>ab {(p.nextContract.fromSeason ?? 0)}/{String((p.nextContract.fromSeason ?? 0) + 1).slice(2)} · {euro(p.nextContract.salary)}</b></div>}
          {world && optionOpen(world, p) && <div className="row-between small"><span data-tip="Er darf noch zu einem Verein wechseln, der nächste Saison in einer höheren Liga spielt">Aufstiegsoption</span><b>bis {formatDate(`${world.season + 1}-${CONFIG.CLIMB.OPTION_UNTIL}`)}</b></div>}
        </div>
      )}
      {view && (
        <div className="attr-group">
          <h4>Vertrag</h4>
          <div className="row-between small"><span>Status</span><b>{p.contract ? `unter Vertrag bis ${p.contract.untilSeason + 1}` : 'vereinslos'}</b></div>
          {p.nextContract && <div className="row-between small"><span>Vorvertrag</span><b>ab {p.nextContract.fromSeason ?? ''}</b></div>}
        </div>
      )}
      </>}
      {footer}
    </Sheet>
  );
}

/** Verletzung und Verletzungshistorie */
function InjuryBox({ player: p, date }: { player: Player; date: string }) {
  const st = injuryStatus(p, date);
  if (st === 'fit' && !p.injuries.length) return null;
  return (
    <div className="attr-group">
      <h4>Gesundheit</h4>
      {st !== 'fit' && p.injury && (
        <p className={`small inj-now ${st}`}>
          <b>{st === 'injured' ? 'Verletzt' : 'Angeschlagen'}:</b> {injuryLabel(p.injury.kind)} seit {formatDate(p.injury.date)} · {prognosisText(p.injury, date)}
          {p.injury.relapses ? ` · ${p.injury.relapses}× Rückfall` : ''}
        </p>
      )}
      {st !== 'fit' && <InjuryWays p={p} />}
      {p.injuries.length > 0 && (
        <ul className="plain small muted">
          {[...p.injuries].reverse().slice(0, 6).map((x, i) => <li key={i}>{formatDate(x.date)}: {injuryLabel(x.kind)} – {x.days} Tage</li>)}
        </ul>
      )}
      {p.injuries.length >= 3 && <p className="small muted">Fällt häufiger aus – womöglich verletzungsanfällig.</p>}
    </div>
  );
}
