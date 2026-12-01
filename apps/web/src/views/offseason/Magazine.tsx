import { useMemo } from 'react';
import type { Player } from '@ehm/schema';
import { seasonLabel, seasonPreview, MAGAZINE, overall, toDisplay, ageOn, type PreviewTeam } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName, ClubName } from '../../ui.tsx';
import { Crest } from '../../components/Crest.tsx';
import { Scene } from '../../components/Scene.tsx';

const season = seasonLabel;

/** Saisonvorschau als Sonderheft des Magazins „Eiszeit“ */
export function Magazine() {
  const { world, club } = useStore();
  const pv = useMemo(() => (world.competitions.length ? seasonPreview(world, club?.id) : null), [world, club?.id]);
  if (!pv || !club) return null;
  const cover = pv.favorites[0];
  return (
    <section data-tour="so-magazine" className="card magazine">
      <header className="mag-mast">
        <div>
          <div className="mag-name">{MAGAZINE.name}</div>
          <div className="mag-claim">{MAGAZINE.claim}</div>
        </div>
        <div className="mag-issue">
          <b>Sonderheft</b>
          <span>Saisonvorschau {season(pv.season)}</span>
          <span className="muted small">Ausgabe {pv.issue}/{String(pv.season).slice(2)}</span>
        </div>
      </header>

      <div className="mag-cover">
        <Crest club={cover.club} size={64} />
        <div>
          <div className="mag-kicker">Titelgeschichte</div>
          <h2 className="mag-headline">{pv.headline}</h2>
          <p>{cover.comment}</p>
        </div>
        <Scene img="media/eiszeit-cover" className="mag-cover-img" />
      </div>

      <div className="mag-cols">
        <div className="mag-col">
          <h3 className="mag-h">Power-Ranking</h3>
          <ol className="mag-ranking">
            {pv.teams.map((t) => <RankLine key={t.club.id} t={t} mine={t.club.id === club.id} />)}
          </ol>
        </div>
        <div className="mag-col">
          <h3 className="mag-h">Die Favoriten</h3>
          {pv.favorites.map((t) => <TeamBox key={t.club.id} t={t} label={`Platz ${t.rank}`} />)}
          {pv.sleeper && <><h3 className="mag-h">Geheimtipp</h3><TeamBox t={pv.sleeper} label="Unser Tipp" /></>}
          <h3 className="mag-h">{pv.dangerLabel}</h3>
          {pv.danger.map((t) => <TeamBox key={t.club.id} t={t} label={`Platz ${t.rank}`} />)}
        </div>
      </div>

      {pv.own && (
        <div className="mag-own">
          <div className="mag-kicker">Kadercheck</div>
          <div className="row-between">
            <h3 className="mag-h"><Crest club={club} size={28} /> {club.name}</h3>
            <span className={`mag-grade g-${pv.own.grade}`} data-tip="Note der Redaktion für den Kader">{pv.own.grade}</span>
          </div>
          <p><b>Prognose: Platz {pv.own.team.rank}.</b> {pv.own.verdict}</p>
          <div className="mag-own-grid">
            <div><h4>Stärken</h4><ul>{pv.own.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>
            <div><h4>Schwächen</h4><ul>{pv.own.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul></div>
            <div>
              <h4>Spieler im Blick</h4>
              <ul>
                {pv.own.team.star && <li>Star: <PlayerTag p={pv.own.team.star} /></li>}
                {pv.own.newcomer && <li>Neuzugang: <PlayerTag p={pv.own.newcomer} /></li>}
                {pv.own.youngster && <li>Junges Talent: <PlayerTag p={pv.own.youngster} age={ageOn(pv.own.youngster.birthDate, world.date)} /></li>}
              </ul>
            </div>
          </div>
        </div>
      )}
      <p className="muted small mag-foot">{MAGAZINE.name} ist ein erfundenes Fachmagazin. Das Ranking beruht auf der Kaderstärke vor dem ersten Spieltag.</p>
    </section>
  );
}

function RankLine({ t, mine }: { t: PreviewTeam; mine: boolean }) {
  const trend = t.lastPlace == null ? null : t.lastPlace - t.rank;
  return (
    <li className={mine ? 'mine' : ''}>
      <span className="mag-rank">{t.rank}</span>
      <span className="mag-team"><ClubName c={t.club} crest={18} /></span>
      <span className="mag-str" data-tip="Kaderstärke">{t.strength.toFixed(1)}</span>
      <span className={`mag-trend ${trend == null ? '' : trend > 0 ? 'up' : trend < 0 ? 'down' : ''}`} data-tip={t.lastPlace ? `Vorjahr: Platz ${t.lastPlace}` : 'neu in der Liga'}>
        {trend == null ? 'neu' : trend > 0 ? `▲${trend}` : trend < 0 ? `▼${-trend}` : '='}
      </span>
      <span className="mag-comment small">{t.comment}</span>
    </li>
  );
}

function TeamBox({ t, label }: { t: PreviewTeam; label: string }) {
  return (
    <div className="mag-box">
      <div className="row-between"><b><ClubName c={t.club} crest={20} full /></b><span className="tag">{label}</span></div>
      <p className="small">{t.comment}</p>
      <div className="muted small">
        Sturm {t.unitRanks.F}. · Abwehr {t.unitRanks.D}. · Tor {t.unitRanks.G}.
        {t.arrivals.length + t.departures.length > 0 && ` · ${t.arrivals.length} Zugänge, ${t.departures.length} Abgänge`}
      </div>
    </div>
  );
}

function PlayerTag({ p, age }: { p: Player; age?: number }) {
  return <span><PlayerName p={p} /> <span className="muted small">({p.position}{age ? `, ${age} J` : ''}, Stärke {toDisplay(overall(p))})</span></span>;
}
