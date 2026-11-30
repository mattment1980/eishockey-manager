import { cityClassOf, CITY_CLASS_TEXT, fansOf, fanLoyalty, loyaltyLabel, FAN_SEGMENTS, FAN_SEGMENT_LABEL, FAN_SEGMENT_TEXT, leagueOfClub } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PROFILE_LABEL } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';
import { cityImage } from '../../images.ts';
import { MarketValueCard } from './Sponsors.tsx';
import { BackerCard } from './Backers.tsx';

/** Reiter „Standort“ (Wirtschaft D3): Stadt, Ansehen bei Sponsoren, Fansegmente mit Loyalität, Geldgeber */
export function LocationView() {
  const { world, club } = useStore();
  if (!club) return null;
  const fans = fansOf(club);
  const L = fanLoyalty(club);
  const cls = cityClassOf(club);
  return (
    <div className="stack">
      <Scene img={cityImage(club.city, cls)} className="city-scene">
        <div className="pb-text">
          <span className="pb-sub">{CITY_CLASS_TEXT[cls]}{leagueOfClub(world, club.id).region ? ` · ${club.region === 'north' ? 'Norden' : 'Süden'}` : ''}</span>
          <h2>{club.city}</h2>
        </div>
      </Scene>

      <section className="kpis">
        <div className="kpi" data-tip="Einwohnerklasse der Stadt – bestimmt den Standort-Faktor im Ansehen bei Sponsoren"><span>Stadt</span><strong>Klasse {cls}</strong></div>
        <div className="kpi"><span>Vereinstyp</span><strong>{PROFILE_LABEL[club.profile]}</strong></div>
        <div className="kpi"><span>Liga</span><strong>{leagueOfClub(world, club.id).name}</strong></div>
        <div className="kpi" data-tip="Fanbasis (Größe, langfristig) und Treue aller Fans (gewichtet)"><span>Fanbasis</span><strong>{Math.round(club.fanBase)} · {loyaltyLabel(L)}</strong></div>
      </section>

      <MarketValueCard />

      <section className="card fan-segments" data-tour="fan-segments">
        <h3>Fans</h3>
        <p className="muted small">Treue wächst und schrumpft langsam über die Jahre (Saisonwechsel) – getrennt von der Fanstimmung, die nach Ergebnissen, Preisen und Ereignissen schwankt.</p>
        <ul className="plain">
          {FAN_SEGMENTS.map((k) => (
            <li key={k} className="seg">
              <div className="row-between"><b>{FAN_SEGMENT_LABEL[k]}</b><span className="small">{Math.round(fans[k].share * 100)} % · {loyaltyLabel(fans[k].loyalty)}</span></div>
              <span className="attr-bar" data-tip={`Treue ${Math.round(fans[k].loyalty)} von 100`}><span className={fans[k].loyalty >= 60 ? 'hi' : fans[k].loyalty >= 45 ? 'mid' : 'lo'} style={{ width: `${fans[k].loyalty}%` }} /></span>
              <span className="muted small">{FAN_SEGMENT_TEXT[k]}</span>
            </li>
          ))}
        </ul>
        <p className="muted small">Treue Fans: mehr Dauerkarten, weniger Preisempfindlichkeit, Zuschauer bleiben auch in schwachen Phasen. Wachsen lässt sie: Eigengewächse, gute Stimmung über die Saison, Erlebnis in der Halle, Familienaktionen, Erfolg. Ein Abstieg kostet viel Treue.</p>
      </section>

      <BackerCard />
    </div>
  );
}
