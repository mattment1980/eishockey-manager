import { fitWord } from '../labels.ts';
import { stateIcon } from '../images.ts';
import type { Player, World } from '@ehm/schema';
import { freshOf, p25On, overall, estimatedRating, coachGrid, conditionFlags, toDisplay1, CATEGORY, type PlayerView, youngClass, dropsOutNext, homeNation, rulesOf } from '@ehm/core';
import { fmt1 } from '../format.ts';
import { useStore } from '../store.tsx';

/** Gesamtstärke nach Scouting-Kenntnis */
export function OverallBadge({ v }: { v: PlayerView }) {
  const o = v.overall;
  if ('exact' in o) return <span className="rating" data-tip="Gesamtstärke auf der Position (1–20)">{o.exact}</span>;
  if ('range' in o) return <span className="rating range-badge" data-tip="Gesamtstärke laut Scouts (Spanne)">{o.range[0]}–{o.range[1]}</span>;
  if ('category' in o) return <span className="rating cat-badge" data-tip="Grobe Einschätzung der Scouts">{o.category}</span>;
  return <span className="rating" data-tip="Stärke unbekannt">?</span>;
}

/** Sortierwert aus der Schätzung (exakt, Spannenmitte oder Kategorie) */
export function viewSortValue(v: PlayerView): number {
  const o = v.overall;
  if ('exact' in o) return o.exact;
  if ('range' in o) return (o.range[0] + o.range[1]) / 2;
  if ('category' in o) return 5 + CATEGORY.indexOf(o.category as (typeof CATEGORY)[number]) * 3;
  return 0;
}

/** Eigener Spieler: Grundstärke mit Nachkommastelle */
export function RatingBadge({ p, base }: { p: Player; base?: number }) {
  const b = base ?? overall(p);
  return <span className="rating" data-tip="Grundstärke auf der Position (1–20, ohne Form, Moral und Tagesverfassung)">{fmt1(toDisplay1(b))}</span>;
}

/** Aktuelle Stärke (Fitness, Form, Moral) mit Pfeil gegenüber dem Grundwert – so, wie das eigene Trainerteam sie einschätzt (P-22) */
export function EffectiveBadge({ p, base }: { p: Player; base?: number }) {
  const { world, club } = useStore();
  const b = base ?? overall(p);
  const eff = toDisplay1(estimatedRating(p, club ? coachGrid(world, club.id) : undefined, b));
  const diff = Math.round((eff - toDisplay1(b)) * 10) / 10;
  const cls = diff >= 0.2 ? 'up' : diff <= -0.2 ? 'down' : '';
  return (
    <span className={`rating eff ${cls}`} data-tip={`Aktuelle Stärke ${fmt1(eff)} – Grundwert ${fmt1(toDisplay1(b))}, eingeschätzt vom Trainerteam nach ${p25On() ? `Kondition ${Math.round(p.condition.conditioning)}, Frische` : 'Fitness'} ${Math.round(freshOf(p.condition))} %, Form ${Math.round(p.condition.form)} und Moral ${Math.round(p.condition.morale)}. Ein besseres Trainerteam schätzt genauer.`}>
      {fmt1(eff)}{cls === 'up' ? '▲' : cls === 'down' ? '▼' : ''}
    </span>
  );
}

/**
 * Auffällige Werte als Symbole (P-22, Konzept 7): Form, Moral, Fitness je hoch oder niedrig; unauffällig = keine Anzeige.
 * Vorläufig Emojis (A-47: eigene Zeichen im TV-Look). Tooltips ohne Wirkungszahlen.
 */
const COND_ICONS = {
  form: { 1: ['🔥', 'In Topform – bei ihm läuft gerade viel zusammen'], [-1]: ['🧊', 'Außer Form – bei ihm klappt gerade wenig'] },
  morale: { 1: ['😀', 'Bestens gelaunt – fühlt sich im Verein sehr wohl'], [-1]: ['☹️', 'Unzufrieden – die Stimmung ist schlecht'] },
  fitness: { 1: ['💪', 'Topfit'], [-1]: ['🛏️', 'Müde – braucht Erholung'] },
} as const;
export function ConditionIcons({ p }: { p: Player }) {
  const f = conditionFlags(p.condition);
  const out = (['form', 'morale', 'fitness'] as const).flatMap((k) => {
    const v = f[k];
    if (!v) return [];
    const [icon, tip] = COND_ICONS[k][v];
    // P-12 12c: Symbole im TV-Look (Paket 40c) statt Emojis, Richtung über Farbe bzw. Spiegelung
    const img = stateIcon(k === 'morale' ? 'moral' : k);
    return [<span key={k} className={`cond-icon ${k} ${v > 0 ? 'up' : 'down'}${img ? ' img' : ''}`} data-tip={tip}>{img ? <img src={img.src} alt="" /> : icon}</span>];
  });
  return out.length ? <span className="cond-icons">{out}</span> : null;
}

/** Kleine Fitness-Anzeige */
export function FitnessBar({ value }: { value: number }) {
  const cls = value >= 92 ? '' : value >= 82 ? 'warn' : 'bad';
  return <span className={`fitbar ${cls}`} data-tip={`${fitWord()} zum nächsten Spiel: ${Math.round(value)} % – sinkt mit Eiszeit und dichtem Spielplan, erholt sich an freien Tagen`}><i style={{ width: `${value}%` }} /></span>;
}

/**
 * K-18: Kennzeichen junger Deutscher für die Pflichtplätze auf dem Spielbericht (U21 / U23 / U24) aus Sicht des Vereins `clubId`
 * (nur in Ligen mit der Regel), dazu „fällt nächste Saison raus“ und „hochgezogen“. Ohne Regel wird nichts angezeigt.
 */
export function YoungTag({ p, world, clubId }: { p: Player; world: World; clubId: string }) {
  const young = rulesOf(world, clubId).young;
  if (!young) return null;
  const nation = homeNation(world, clubId);
  const c = youngClass(p, world.season, nation);
  if (!c || (c === 'u24' && !young.u24)) return null;
  const last = dropsOutNext(p, world.season, nation, young);
  const tip = `${c === 'u21' ? 'U21' : c === 'u23' ? 'U23' : 'U24'} mit deutschem Pass: zählt für die Pflichtplätze junger Deutscher auf dem Spielbericht${c === 'u24' ? ' (höchstens ein U24)' : ''}.${last ? ' Fällt in der nächsten Saison aus den Pflichtplätzen heraus.' : ''}${p.youth?.upUntil ? ' Aus der U20 hochgezogen.' : ''}`;
  return <span className={`tag young-tag${last ? ' last' : ''}`} data-tip={tip}>{c.toUpperCase()}{p.youth?.upUntil ? ' ↑' : ''}{last ? ' ⏳' : ''}</span>;
}
