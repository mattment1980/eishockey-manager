import { useState } from 'react';
import { p12On, playerView, ageOn, availability, endContract as tryEndContract, endContractFee, endsWithSeason, leavesAfter, firstYearYouth, nextYouthTeam, replaceYouth as tryReplaceYouth, marketInfo, regionOf, REGION_LABEL, scoutsOf, formatDate, fmtNum } from '@ehm/core';
import { useStore } from '../store.tsx';
import { PlayerSheet } from './PlayerSheet.tsx';
import { Negotiation } from './Negotiation.tsx';
import { ClubName } from './Names.tsx';
import { RetrainCell } from '../views/offseason/SummerPlans.tsx';
import { CombineCard } from '../views/offseason/Combine.tsx';

/** Profil eines Spielers – eigener Spieler mit allen Werten, fremder nach Scouting-Stand mit Scouting- und Angebotsknopf */
export function PlayerProfile({ id, onClose }: { id: string; onClose: () => void }) {
  const { world, club, byId, clubById, toggleWatch, suspendPlayer, liftSuspension, endContract, replaceYouth } = useStore();
  const [susp, setSusp] = useState(false);
  const [ending, setEnding] = useState(false);
  const [nego, setNego] = useState(false);
  const p = byId.get(id);
  if (!p || !club) return null;
  const own = p.contract?.clubId === club.id;
  const st = world.scouting[club.id];
  const watched = !!st?.watch.includes(p.id);
  const av = availability(world, p, club.id);
  const info = av.ok ? marketInfo(world, p, club.id) : null;
  const other = p.contract ? clubById.get(p.contract.clubId) : undefined;
  const clubName = other ? <ClubName c={other} full /> : p.tryout ? `vereinslos (Tryout bis ${p.tryout.until.slice(8, 10)}.${p.tryout.until.slice(5, 7)}.)` : 'vereinslos';
  if (nego) return <Negotiation player={p} onClose={() => setNego(false)} />;
  // Offenes Angebot: immer zeigen, bis wann sich der Spieler entscheidet (S-13)
  const myOffer = world.market.offers.find((o) => o.playerId === p.id && o.clubId === club.id && o.status === 'open');
  const decideBy = world.market.decideBy[p.id];
  const offerNote = myOffer && (
    <p className="offer-status small" data-tip="Bei einem klar besseren Angebot kann er sich auch früher entscheiden. Überzeugt ihn bis zur Frist keines, verlängert er sie.">
      Euer Angebot liegt vor (seit {formatDate(myOffer.date)}, {fmtNum(myOffer.terms.salary)} € im Jahr). {p.lastName} entscheidet sich {decideBy ? <>spätestens am <b>{formatDate(decideBy)}</b></> : 'in den nächsten Wochen'}.
    </p>
  );

  if (own) {
    return (
      <PlayerSheet player={p} date={world.date} onClose={onClose} clubName={club.name} world={world} footer={p12On() && (
          <div className="sheet-suspend">
            {p.suspended > 0 ? (
              <>
                <span className="small"><b className="loss">Suspendiert</b> – {p.suspended >= 12 ? 'bis auf Weiteres' : `noch ${p.suspended} ${p.suspended === 1 ? 'Spiel' : 'Spiele'}`}, nicht in der Kabine</span>
                <button className="btn small" onClick={() => liftSuspension(p.id)}>Sperre aufheben</button>
              </>
            ) : susp ? (
              <>
                <span className="small">Suspendieren für</span>
                {[[1, '1 Spiel'], [3, '3 Spiele'], [12, 'bis auf Weiteres']].map(([g, l]) => <button key={g} className="btn small" onClick={() => { suspendPlayer(p.id, g as number); setSusp(false); }}>{l}</button>)}
                <button className="btn small ghost" onClick={() => setSusp(false)}>Abbrechen</button>
              </>
            ) : (
              <button className="btn small ghost" onClick={() => setSusp(true)} data-tip="Er fehlt im Kader und in der Kabine. Seine Freunde nehmen es übel, seine Gegner atmen auf – und die Mannschaft sieht, dass du durchgreifst.">Suspendieren …</button>
            )}
          </div>
        
        )}>
        {p.position !== 'G' && (
          <div className="sheet-retrain">
            <span className="muted small" data-tip="Positionsumschulung: dauert je nach Wechsel 3 bis 12 Monate, im Sommer geht es schneller. Auf fremder Position spielt ein Spieler schwächer – ein Seitenwechsel kostet wenig, vom Flügel ins Zentrum schon mehr, zwischen Sturm und Abwehr sehr viel; die Umschulung baut den Abzug schrittweise ab.">Umschulung</span>
            <RetrainCell p={p} />
          </div>
        )}
        <CombineCard p={p} />
        {offerNote}
        {firstYearYouth(world, p) && (() => {
          const { error } = tryReplaceYouth(world, club.id, p.id);
          return (
            <button className="btn small ghost" disabled={!!error} onClick={() => { replaceYouth(p.id); onClose(); }}
              data-tip={error ?? `Im ersten Jahr seines Fördervertrags darf er ohne Abfindung gehen, wenn ihr einen stärkeren Spieler vom Markt geholt habt. ${p.youthClub === club.id && nextYouthTeam(p, world.season) !== 'pro' ? 'Er geht zurück in euren Nachwuchs.' : 'Zurückholen könnt ihr ihn nicht.'}`}>Ohne Abfindung ersetzen</button>
          );
        })()}
        {!endsWithSeason(world, p) && !leavesAfter(world, p) && !p.nextContract && (() => {
          const { error } = tryEndContract(world, club.id, p.id);
          return ending ? (
            <div className="sheet-suspend">
              <span className="small">{error ?? <>Aufhebungsvertrag: {p.lastName} geht zum Saisonende und kann nicht zurückgeholt werden. Abfindung <b>{fmtNum(endContractFee(world, p))} €</b>, sofort fällig.</>}</span>
              {!error && <button className="btn small" onClick={() => { endContract(p.id); setEnding(false); }}>Vertrag aufheben</button>}
              <button className="btn small ghost" onClick={() => setEnding(false)}>Abbrechen</button>
            </div>
          ) : (
            <button className="btn small ghost" onClick={() => setEnding(true)} data-tip="Der Vertrag endet mit dieser Saison. Die Abfindung zahlst du sofort, dafür sind Platz und Gehalt für die nächste Saison frei.">Vertrag zum Saisonende aufheben</button>
          );
        })()}
        {av.ok && <button className="btn primary block" onClick={() => setNego(true)}>{info?.myOffer ? 'Verlängerungsangebot ansehen / ändern' : 'Vertrag verlängern'}</button>}
      </PlayerSheet>
    );
  }
  const view = playerView(world, club.id, p, ageOn(p.birthDate, world.date));
  const region = regionOf(p);
  const scoutHere = scoutsOf(world, club.id).some((s) => (s.region ?? 'DE') === region);
  return (
    <PlayerSheet player={p} date={world.date} onClose={onClose} view={view} clubName={clubName}>
      <div className="sheet-actions">
        {offerNote}
        <button className={`btn block ${watched ? '' : 'primary'}`} onClick={() => toggleWatch(p.id)}
          data-tip="Deine Scouts beobachten ihn bevorzugt – auch außerhalb ihrer Einsatzregion (dort etwas langsamer).">
          {watched ? '✓ Wird gescoutet – Auftrag beenden' : 'Scoute diesen Spieler'}
        </button>
        {watched && view.level < 4 && (
          <p className="muted small">{scoutHere ? 'Ein Scout ist in seiner Region im Einsatz – schneller Fortschritt.' : `Kein Scout in der Region ${REGION_LABEL[region]} – die Scouts reisen hin, das dauert länger.`}</p>
        )}
        {av.ok
          ? <button className="btn block" onClick={() => setNego(true)}>{info?.myOffer ? 'Angebot ansehen / ändern' : 'Vertragsangebot machen'}</button>
          : <p className="muted small">Kein Angebot möglich: {p.lastName} {av.reason}.</p>}
      </div>
    </PlayerSheet>
  );
}
