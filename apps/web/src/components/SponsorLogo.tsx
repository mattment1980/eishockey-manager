import type { CSSProperties } from 'react';
import type { Club, SponsorSlot } from '@ehm/schema';
import { dealOf } from '@ehm/core';
import { sponsorLogo, jerseyImage } from '../images.ts';
import { Scene } from './Scene.tsx';
import { isLightColor } from '../format.ts';

/**
 * Sponsorenlogo: Konzerne als fertiges Logo, alle anderen als Bildmarke mit dem Namen in Sportschrift daneben.
 * `light` = für helle Flächen (Bande, Eis, Trikot), sonst für dunkle Karten.
 */
export function SponsorLogo({ type, name, size = 36, light, stacked }: { type: string; name: string; size?: number; light?: boolean; stacked?: boolean }) {
  const logo = sponsorLogo(type, name);
  const cls = `sp-logo${light ? ' light' : ''}${stacked ? ' stacked' : ''}`;
  if (logo?.wordmark) return <span className={cls} title={name}><img src={logo.src} alt={name} style={{ height: size }} /></span>;
  return (
    <span className={cls} title={name} style={{ '--sp-size': `${size}px` } as CSSProperties}>
      {logo && <img src={logo.src} alt="" style={{ height: size, width: size }} />}
      <span className="sp-logo-name">{name}</span>
    </span>
  );
}

const slotLogo = (club: Club, season: number, slot: SponsorSlot, size: number, stacked = true, light = true) => {
  const x = dealOf(club, slot, season);
  return x ? <SponsorLogo type={x.type} name={x.name} size={size} light={light} stacked={stacked} /> : <span className="sp-free">frei</span>;
};

/** Helle Fläche? (relative Leuchtdichte einer Hex-Farbe) – auf dunklem Trikot steht der Name hell (UI-027) */
/**
 * Trikot in Vereinsfarbe mit dem Hauptsponsor auf der Brust. Design = Wahl der Trikotvorstellung (A-13, gilt bis Saisonende);
 * ohne Wahl das leere Trikot.
 */
export function JerseyPreview({ club, season, label = 'Trikot' }: { club: Club; season: number; label?: string }) {
  const design = club.summer?.media.jersey?.answer ?? null;
  return (
    <Scene img={jerseyImage(design, club.id, season)} className={`sp-show-jersey${design ? ' design' : ''}`} color={club.colors.primary}>
      <div className="sp-on-chest">{slotLogo(club, season, 'main', 44, true, isLightColor(club.colors.primary))}</div>
      {label && <span className="sp-show-label">{label}</span>}
    </Scene>
  );
}

/** Wo die Fans die Partner sehen: Trikot (Hauptsponsor), Bande und Eis */
export function SponsorShowcase({ club, season }: { club: Club; season: number }) {
  const logo = (slot: SponsorSlot, size: number, stacked = true) => slotLogo(club, season, slot, size, stacked);
  const style = { '--club': club.colors.primary } as CSSProperties;
  return (
    <div className="sp-show" style={style}>
      <JerseyPreview club={club} season={season} />
      <div className="sp-show-side">
        <Scene img="stadium/bande-leer" className="sp-show-boards">
          <div className="sp-on-boards">
            {(['boards', 'naming', 'business', 'outfitter'] as SponsorSlot[]).map((s) => <span key={s} className="sp-board">{logo(s, 24)}</span>)}
          </div>
          <span className="sp-show-label">Bande</span>
        </Scene>
        <Scene img="stadium/eis-mittelkreis" className="sp-show-ice">
          <div className="sp-on-ice">{logo('ice', 40)}</div>
          <span className="sp-show-label">Eis</span>
        </Scene>
      </div>
    </div>
  );
}
