/**
 * Abwerbung im Nachwuchs (S-01b Teil 2): Anfrage eines anderen Vereins (Entscheidungsfenster und Übersicht)
 * und „Top-Talente der Liga“ mit Angebot an den Spieler. Regeln in `core/youthPoach.ts`.
 */
import { useState } from 'react';
import type { Player } from '@ehm/schema';
import { pendingApproach, topTalents, poachChance, trainingFee, canOfferHousing, boardingPlaces, levelOfClub, leagueOfClub, youthStars, ageOn, TEAM_LABEL, formatDate, addDays, POACH, type PoachOffer } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName, ClubName } from '../../ui.tsx';
import { Scene } from '../../components/Scene.tsx';
import { Stars } from '../../components/Talent.tsx';
import { euro } from '../../labels.ts';

/** Einschätzung in Worten (keine Zahlen der Spielberechnung in der Oberfläche) */
const chanceWord = (v: number) => (v < 0.2 ? 'kaum Chancen' : v < 0.4 ? 'eher skeptisch' : v < 0.6 ? 'offen' : v < 0.8 ? 'gute Chancen' : 'sehr gute Chancen');

/** Offene Anfrage eines anderen Vereins: Fördergeld, Perspektive oder ziehen lassen */
export function ApproachCard() {
  const { world, club, resolveApproach } = useStore();
  if (!club) return null;
  const pa = pendingApproach(world, club.id);
  if (!pa) return null;
  const { player: p, from } = pa;
  const team = p.youth!.team === 'u20' ? 'U20' : 'U17';
  return (
    <section className="card event-card" data-tour="yo-approach">
      <Scene img="youth/abwerbung" className="card-scene tall" />
      <div className="muted small">Nachwuchs · Entscheidung gefragt (bis {formatDate(addDays(pa.date, POACH.DECIDE_DAYS))}, sonst entscheidet der Nachwuchsleiter)</div>
      <h3><ClubName c={from} full /> will <PlayerName p={p} /> abwerben</h3>
      <p>Dein Talent aus der {team} ({ageOn(p.birthDate, world.date)} J, <Stars value={youthStars(world, club, p)} />) hat ein Angebot vorliegen. Der Verein zahlt die Ausbildungsentschädigung von {euro(pa.fee)}, wenn er wechselt.</p>
      <div className="event-options">
        <button className="btn event-option" onClick={() => resolveApproach('bonus')}>
          <b>Fördergeld zahlen</b>
          <span className="small muted">{euro(pa.bonus)} – er bleibt sicher und ist ein Jahr gebunden</span>
          <span className="event-pick">Wählen ›</span>
        </button>
        <button className="btn event-option" onClick={() => resolveApproach('promise')}>
          <b>Perspektive versprechen</b>
          <span className="small muted">kostet nichts – {pa.stay >= 0.7 ? 'er bleibt wahrscheinlich' : pa.stay >= 0.45 ? 'ob er bleibt, ist offen' : 'er wird wohl trotzdem gehen'}; ab 17 musst du ihn in den nächsten Monaten einmal hochziehen</span>
          <span className="event-pick">Wählen ›</span>
        </button>
        <button className="btn event-option" onClick={() => resolveApproach('release')}>
          <b>Ziehen lassen</b>
          <span className="small muted">{euro(pa.fee)} Ausbildungsentschädigung</span>
          <span className="event-pick">Wählen ›</span>
        </button>
      </div>
      <p className="muted small">Ohne Entscheidung verspricht der Nachwuchsleiter eine Perspektive.</p>
    </section>
  );
}

const MONEY = [0, 5_000, 10_000, 20_000, 30_000];

/** Top-Talente der KI-Vereine in der eigenen Liga mit Angebot */
export function TopTalents() {
  const { world, club } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [more, setMoreState] = useState(false);
  const setMore = () => setMoreState(!more);
  const [lvSel, setLv] = useState<number | null>(null);
  if (!club) return null;
  // Ligastufen mit KI-Vereinen (Name der Liga des ersten Vereins je Stufe)
  const byLevel = new Map<number, Set<string>>();
  for (const c of world.clubs) if (c.matchplan && c.id !== club.id) { const l = levelOfClub(world, c.id); byLevel.set(l, (byLevel.get(l) ?? new Set()).add(leagueOfClub(world, c.id).name)); }
  // mehrere Staffeln einer Stufe (z. B. Oberliga Nord und Süd) unter einem Namen
  const levels = [...byLevel.entries()].sort((a, b) => a[0] - b[0]).map(([l, names]) => {
    const list = [...names].sort();
    const words = list[0].split(' ');
    return [l, list.length > 1 ? `${words.slice(0, -1).join(' ')} ${list.map((n) => n.split(' ').at(-1)).join('/')}` : list[0]] as const;
  });
  const lv = lvSel ?? levelOfClub(world, club.id);
  // Sortiert nach der Einschätzung des eigenen Nachwuchsleiters (nicht nach dem echten Potenzial), die besten 20
  const all = topTalents(world, club.id, lv).map((p) => ({ p, est: youthStars(world, club, p) })).sort((a, b) => b.est - a.est || a.p.birthDate.localeCompare(b.p.birthDate));
  const list = (more ? all : all.slice(0, 20)).map((x) => x.p);
  return (
    <section className="card flush" data-tour="yo-top">
      <h3 className="card-title">Top-Talente <span className="small muted">{all.length} Spieler</span></h3>
      {levels.length > 1 && <div className="pad"><div className="segmented small-seg">{levels.map(([l, name]) => <button key={l} className={lv === l ? 'on' : ''} onClick={() => setLv(l)}>{name}</button>)}</div></div>}
      <p className="muted small pad">Die besten Nachwuchsspieler der anderen Vereine je Liga – Einschätzung deines Nachwuchsleiters (je besser die Jugendscouts, desto genauer). Wechselt einer, bekommt sein Verein die feste Ausbildungsentschädigung; ihn selbst musst du mit einem Angebot überzeugen. Talente aus Vereinen mit besserer Akademie oder höherer Liga wechseln nur selten. Ein Versuch je Spieler und Saison.</p>
      {list.length ? (
        <div className="scroll-x"><table className="stats youth-plan">
          <thead><tr><th>Pos</th><th>Spieler</th><th>Verein</th><th>Alter</th><th>Talent</th><th>Entschädigung</th><th /></tr></thead>
          <tbody>
            {list.map((p) => {
              const from = world.clubs.find((c) => c.id === p.youthClub)!;
              const tried = club.academy.tried.includes(p.id);
              return (
                <Row key={p.id} p={p} fromName={<ClubName c={from} />} fee={trainingFee(p, world.season)} tried={tried} open={open === p.id} toggle={() => setOpen(open === p.id ? null : p.id)} />
              );
            })}
          </tbody>
        </table></div>
      ) : <p className="muted pad">Keine Top-Talente bekannt.</p>}
      {all.length > 20 && <div className="pad"><button className="btn small ghost" onClick={setMore}>{more ? 'nur die besten 20' : `alle ${all.length} zeigen`}</button></div>}
    </section>
  );
}

function Row({ p, fromName, fee, tried, open, toggle }: { p: Player; fromName: React.ReactNode; fee: number; tried: boolean; open: boolean; toggle: () => void }) {
  const { world, club } = useStore();
  if (!club) return null;
  return (
    <>
      <tr>
        <td><span className={`pos pos-${p.position}`}>{p.position}</span></td>
        <td><PlayerName p={p} /> <span className="tag small">{TEAM_LABEL[p.youth!.team === 'u20' ? 'u20' : 'u17']}</span></td>
        <td>{fromName}</td>
        <td>{ageOn(p.birthDate, world.date)}</td>
        <td><Stars value={youthStars(world, club, p)} /></td>
        <td>{euro(fee)}</td>
        <td>{tried ? <span className="muted small">angesprochen</span> : <button className="btn small" onClick={toggle}>{open ? 'schließen' : 'Angebot'}</button>}</td>
      </tr>
      {open && !tried && <tr><td colSpan={7}><OfferForm p={p} fee={fee} done={toggle} /></td></tr>}
    </>
  );
}

function OfferForm({ p, fee, done }: { p: Player; fee: number; done: () => void }) {
  const { world, club, poachTalent } = useStore();
  const [offer, setOffer] = useState<PoachOffer>({ promise: false, housing: false, money: 0 });
  if (!club) return null;
  const housing = canOfferHousing(world, club);
  const bp = boardingPlaces(world, club);
  const chance = poachChance(world, club.id, p, offer);
  return (
    <div className="poach-offer">
      <label className="switch"><input type="checkbox" checked={offer.promise} onChange={(e) => setOffer({ ...offer, promise: e.target.checked })} /> Perspektive versprechen <span className="muted small">(ab 17 einmal zu den Profis hochziehen)</span></label>
      <label className="switch" data-tip={housing ? 'Belegt einen Platz, bis er den Nachwuchs verlässt' : bp.total ? 'Alle Internatsplätze belegt' : 'Nur mit eigenem Internat (Akademie › Wohnraum)'}><input type="checkbox" disabled={!housing} checked={offer.housing && housing} onChange={(e) => setOffer({ ...offer, housing: e.target.checked })} /> Internatsplatz {bp.total > 0 && <span className="muted small">({bp.total - bp.used} von {bp.total} frei)</span>}</label>
      <div className="row-gap small">Fördergeld:
        <div className="segmented small-seg">{MONEY.map((m) => <button key={m} className={offer.money === m ? 'on' : ''} onClick={() => setOffer({ ...offer, money: m })}>{m ? euro(m) : 'keins'}</button>)}</div>
      </div>
      <div className="row-between">
        <span className="small">Einschätzung: <b>{chanceWord(chance)}</b> · Kosten bei Zusage {euro(fee + offer.money)}</span>
        <button className="btn small primary" onClick={() => { poachTalent(p.id, offer); done(); }}>Angebot machen</button>
      </div>
    </div>
  );
}
