import type { Player } from '@ehm/schema';
import { expiringStaff, staffDemand, STAFF_ROLE_LABEL, ROLE_MAIN, toDisplay, ageOn, captainOf, hasTrait, overall, CAPTAIN_PICK, summerOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { euro } from '../../labels.ts';

/** Kaderplanung: auslaufende Staff-Verträge verlängern oder auslaufen lassen */
export function StaffTalks() {
  const { world, club, extendStaff, setStaffLeave } = useStore();
  if (!club) return null;
  const list = expiringStaff(world, club.id);
  const leave = new Set(summerOf(world, club?.id).staffLeave ?? []);
  return (
    <section data-tour="so-staff" className="card">
      <h3>Staff-Verträge <span className="muted small">{list.length ? `${list.length} ${list.length === 1 ? 'läuft' : 'laufen'} aus` : 'alle verlängert'}</span></h3>
      <p className="muted small">
        Verlängern zur Forderung des Staff-Mitglieds (Marktwert, mindestens 3 % mehr als bisher; je weiteres Jahr 3 % Rabatt) – oder auslaufen lassen:
        Dann geht die Person zum Saisonwechsel auf den Staff-Markt, und du suchst Ersatz im Reiter Staff. Ohne Entscheidung verlängert der Vorstand um ein Jahr.
      </p>
      {list.length === 0 ? <p className="small">Keine offenen Staff-Verträge.</p> : (
        <table className="stats staff-talks">
          <thead><tr><th>Funktion</th><th>Name</th><th>Alter</th><th data-tip="Hauptwert der Funktion (1–20)">Wert</th><th>bisher</th><th>Verlängern</th></tr></thead>
          <tbody>
            {list.map((s) => {
              const out = leave.has(s.id);
              return (
                <tr key={s.id} className={out ? 'leaving' : ''}>
                  <td>{STAFF_ROLE_LABEL[s.role]}</td>
                  <td>{s.firstName} {s.lastName}</td>
                  <td>{ageOn(s.birthDate, world.date)}</td>
                  <td><b>{toDisplay(s.ratings[ROLE_MAIN[s.role]])}</b></td>
                  <td>{euro(s.contract!.salary)}</td>
                  <td>
                    {out ? (
                      <span className="st-row small"><span className="tag down">geht zum Saisonwechsel</span><button className="btn ghost small" onClick={() => setStaffLeave(s.id, false)}>Doch verhandeln</button></span>
                    ) : (
                      <span className="btn-row">
                        {[1, 2, 3].map((y) => (
                          <button key={y} className="btn small" onClick={() => extendStaff(s.id, y)} data-tip={`bis ${world.season + y + 1} · ${euro(staffDemand(s, y))} pro Jahr`}>
                            {y} {y === 1 ? 'Jahr' : 'Jahre'} · {euro(staffDemand(s, y))}
                          </button>
                        ))}
                        <button className="btn ghost small" onClick={() => setStaffLeave(s.id, true)}>Nicht verlängern</button>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** Kaderplanung: Kapitän für die neue Saison wählen */
export function CaptainChoice() {
  const { world, club, roster: players, chooseCaptain } = useStore();
  if (!club) return null;
  // Spieler, die auch in der neuen Saison im Kader stehen (keine Torhüter)
  const stays = (p: Player) => p.position !== 'G' && (p.nextContract ? p.nextContract.clubId === club.id : (p.contract?.untilSeason ?? 0) > world.season);
  const cands = players.filter(stays).sort((a, b) => b.skater.leadership + (hasTrait(b, 'leader') ? 40 : 0) - (a.skater.leadership + (hasTrait(a, 'leader') ? 40 : 0)) || overall(b) - overall(a));
  const current = captainOf(world, club);
  const chosen = club.matchplan?.captain ?? '';
  const done = !!summerOf(world, club?.id).captainSet;
  const leaves = current && !stays(current);
  return (
    <section className="card">
      <h3>Kapitän für die neue Saison {done && <span className="tag up">gewählt</span>}</h3>
      <p className="muted small">
        Die Beziehungen des Kapitäns zählen in der Kabine deutlich stärker als die der anderen; als Leader verstärkt er seine Reihe. Ein neuer Kapitän freut sich (Moral +{CAPTAIN_PICK.NEW}),
        ein abgesetzter ist enttäuscht ({CAPTAIN_PICK.DEPOSED}, Teamplayer {CAPTAIN_PICK.DEPOSED_TEAMPLAYER}).
        {current ? <> Bisher: <PlayerName p={current} />{leaves ? ' – verlässt den Verein.' : chosen ? '.' : ' (automatisch).'}</> : null}
      </p>
      <div className="st-row small">
        <select className="select" value={chosen} onChange={(e) => chooseCaptain(e.target.value || null)} aria-label="Kapitän wählen">
          <option value="">Automatisch (bester Leader)</option>
          {cands.map((p) => <option key={p.id} value={p.id}>{p.lastName}, {p.firstName} · {p.position} · Führung {toDisplay(p.skater.leadership)}{hasTrait(p, 'leader') ? ' · Leader' : ''}</option>)}
        </select>
        {!done && <button className="btn small" onClick={() => chooseCaptain(chosen || null)}>Bestätigen</button>}
      </div>
    </section>
  );
}
