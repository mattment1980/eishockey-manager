import { useMemo, useState } from 'react';
import { teamStrength, leaguesByLevel, leagueShort } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { PROFILE_LABEL, euro } from '../../labels.ts';
import logo from '../../assets/logo-large.webp';
import { Scene } from '../../components/Scene.tsx';

export function ClubSelect({ onWorkshop, onMenu }: { onWorkshop: () => void; onMenu: () => void }) {
  const { world, byId, chooseClub, newGame, hasTemplate, loadTemplate } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const leagues = leaguesByLevel(world).filter((l) => l.playable && world.clubs.some((c) => c.leagueId === l.id && c.matchplan));
  const [lid, setLid] = useState(() => leagues.find((l) => l.level === 2)?.id ?? leagues[0]?.id ?? '');
  const league = leagues.find((l) => l.id === lid) ?? leagues[0];
  // Schwierigkeit innerhalb der gewählten Liga
  const clubs = useMemo(
    () =>
      world.clubs
        .filter((c) => c.leagueId === league?.id && c.matchplan)
        .map((c) => ({ c, s: teamStrength(c.matchplan!, byId) }))
        .sort((a, b) => b.s - a.s),
    [world, byId, league],
  );
  const max = clubs[0]?.s ?? 1, min = clubs[clubs.length - 1]?.s ?? 0;
  const games = league ? (league.format.teams - 1) * league.format.roundRobins : 0;
  return (
    <div className="select-screen">
      <Scene img="ui/start-keyvisual" className="hero" pos="center 40%">
        <img className="hero-logo" src={logo} alt="Pro Hockey Manager" />
        <div className="hero-kicker">Testbuild</div>
        <h1>Wähle deinen Verein</h1>
        <p>Vier Ligen mit Auf- und Abstieg. Liga und Verein bestimmen den Schwierigkeitsgrad – in der Oberliga ist das Geld knapp, in der Hockey-Bundesliga die Konkurrenz stark.</p>
        <div className="row-gap wrap hero-actions">
          <button className="btn" onClick={onMenu}>‹ Hauptmenü</button>
          <button className="btn" onClick={onWorkshop} data-tip="Vereine und Spieler bearbeiten, eigene Daten (CSV/JSON) importieren">Editor</button>
          <button className="btn ghost" onClick={newGame} data-tip="Neue Liga mit zufälligen Fantasie-Spielern erzeugen">Neue Zufallswelt</button>
          {hasTemplate && <button className="btn ghost" onClick={() => { void loadTemplate().then(setMsg); }} data-tip="Den in der Datenwerkstatt gespeicherten Datensatz laden">Meine Vorlage laden</button>}
        </div>
        {msg && <p className="small">{msg}</p>}
      </Scene>
      <div className="segmented league-pick select-leagues">
        {leagues.map((l) => <button key={l.id} className={l.id === league?.id ? 'on' : ''} onClick={() => setLid(l.id)} data-tip={l.name}>{leagueShort(l)}</button>)}
      </div>
      {league && <p className="muted small select-league-info"><b>{league.name}</b> · {clubs.length} Vereine · {games} Hauptrundenspiele · {league.rules?.importSlotsRoster ?? '–'} Ausländerlizenzen</p>}
      <div className="club-grid">
        {clubs.map(({ c, s }) => {
          const rel = (s - min) / Math.max(1, max - min);
          const diff = rel > 0.7 ? 'Favorit' : rel > 0.35 ? 'Mittelfeld' : 'Außenseiter';
          return (
            <button key={c.id} className="club-card" onClick={() => chooseClub(c.id)} style={{ ['--club' as string]: c.colors.primary }}>
              <Crest club={c} size={52} />
              <div className="club-card-body">
                <strong>{c.name}</strong>
                <span>{PROFILE_LABEL[c.profile]} · Etat {euro(c.finances.budget)}</span>
                <div className="meter"><div style={{ width: `${20 + rel * 80}%` }} /></div>
                <small>{diff}</small>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
