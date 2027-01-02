import { useEffect, useState } from 'react';
import type { Player, Position, World } from '@ehm/schema';
import { optionOpen, p12On, playerTraitIds, type PsycheSeen, ageOn, injuryStatus, leaguesByLevel, leagueShort, type PlayerView, type AttrView, clubOf, youngClass } from '@ehm/core';
import { NATION_LABEL, SKATER_LABEL, GOALIE_LABEL, PSYCHE_LABEL, TRAIT_LABEL, euro } from '../labels.ts';
import { TraitTile } from './CharacterProfile.tsx';

/**
 * Gemeinsame Spielerfilter für Markt und Scouting: Position, Altersgruppe, Herkunft (Inländer/Import),
 * Nationalität, Stärke, Talent, Vertragsstatus, Gesundheit, Schusshand, Gehalt, Kenntnisstand, Fähigkeiten.
 * Die Auswahl wird je Ansicht im Browser gemerkt.
 */

export const ALL_POSITIONS: Position[] = ['C', 'LW', 'RW', 'LD', 'RD', 'G'];
export const POS_GROUPS: { id: string; label: string; pos: Position[] }[] = [
  { id: 'all', label: 'Alle', pos: [] }, { id: 'F', label: 'Sturm', pos: ['C', 'LW', 'RW'] },
  { id: 'D', label: 'Verteidigung', pos: ['LD', 'RD'] }, { id: 'G', label: 'Tor', pos: ['G'] },
];
export const AGE_PRESETS: { label: string; min: number; max: number }[] = [
  { label: 'U20', min: 16, max: 19 }, { label: 'U23', min: 16, max: 22 }, { label: '23–29', min: 23, max: 29 }, { label: '30+', min: 30, max: 40 },
];

/** Mittelwert der Kategorien in Anzeigepunkten */
const CAT_MID: Record<string, number> = { 'sehr schwach': 4, schwach: 8, solide: 11, stark: 14, 'sehr stark': 17 };
export const LEVELS: { value: number; label: string }[] = [
  { value: 0, label: 'egal' }, { value: 10, label: 'mind. solide' }, { value: 13, label: 'mind. stark' }, { value: 16, label: 'sehr stark' },
];

/** Geschätzter Wert (Anzeigepunkte) oder null, wenn unbekannt */
export function estimate(v: AttrView): number | null {
  if ('exact' in v) return v.exact;
  if ('range' in v) return (v.range[0] + v.range[1]) / 2;
  if ('category' in v) return CAT_MID[v.category] ?? null;
  return null;
}
/** Geschätzte Talentsterne oder null, wenn unbekannt */
export function talentEstimate(v: PlayerView): number | null {
  const t = v.talent;
  if ('stars' in t) return t.stars;
  if ('range' in t) return (t.range[0] + t.range[1]) / 2;
  return null;
}

export interface AttrFilter { key: string; min: number }
export interface PlayerFilter {
  /** leer = alle Positionen */
  positions: Position[];
  ageMin: number; ageMax: number;
  /** 'young' (K-18): deutsche U23-Feldspieler der laufenden Saison */
  origin: 'all' | 'domestic' | 'import' | 'young';
  /** leer = alle Nationalitäten */
  nations: string[];
  /** leer = alle Ligen; Liga-IDs, „free“ = vereinslos */
  leagues: string[];
  overallMin: number;
  talentMin: number;
  contract: 'all' | 'free' | 'expiring' | 'contracted';
  healthyOnly: boolean;
  shoots: 'all' | 'L' | 'R';
  maxSalary: number;
  minKnowledge: number;
  attrs: AttrFilter[];
  showUnknown: boolean;
  sort: 'overall' | 'talent' | 'age' | 'salary' | 'knowledge';
  /** P-12 12c: gesuchte Charakterzüge (alle müssen bekannt sein) und Grundeigenschaften (hoch bzw. niedrig, nach eurem Wissen) */
  traits: string[];
  psyche: { key: string; dir: 'hi' | 'lo' }[];
}
export const DEFAULT_FILTER: PlayerFilter = {
  positions: [], ageMin: 16, ageMax: 40, origin: 'all', nations: [], leagues: [], overallMin: 0, talentMin: 0, contract: 'all',
  healthyOnly: false, shoots: 'all', maxSalary: 0, minKnowledge: 1, attrs: [], showUnknown: false, sort: 'overall', traits: [], psyche: [],
};

const ATTR_OPTIONS: { key: string; label: string }[] = [
  ...Object.entries(SKATER_LABEL).map(([k, l]) => ({ key: k, label: l })),
  ...Object.entries(GOALIE_LABEL).map(([k, l]) => ({ key: `g:${k}`, label: `Torhüter: ${l}` })),
];

/** Filter mit Merken im Browser (je Ansicht eigener Schlüssel) */
export function useStoredFilter(key: string): [PlayerFilter, (f: PlayerFilter) => void] {
  const storageKey = `ehm.filter.${key}`;
  const [f, setF] = useState<PlayerFilter>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? { ...DEFAULT_FILTER, ...JSON.parse(raw) } : DEFAULT_FILTER;
    } catch { return DEFAULT_FILTER; }
  });
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(f)); } catch { /* egal */ } }, [f, storageKey]);
  return [f, setF];
}

/** Anzahl aktiver Filter (für die Beschriftung des Knopfs) */
export function activeCount(f: PlayerFilter): number {
  return (f.ageMin > 16 || f.ageMax < 40 ? 1 : 0) + (f.nations.length ? 1 : 0) + (f.leagues?.length ? 1 : 0) + (f.overallMin ? 1 : 0) + (f.talentMin ? 1 : 0)
    + (f.contract !== 'all' ? 1 : 0) + (f.healthyOnly ? 1 : 0) + (f.shoots !== 'all' ? 1 : 0) + (f.maxSalary ? 1 : 0)
    + (f.minKnowledge > 1 ? 1 : 0) + f.attrs.filter((a) => a.min).length + (f.traits?.length ?? 0) + (f.psyche?.length ?? 0)
    + (f.positions.length && !POS_GROUPS.some((g) => g.pos.join() === f.positions.join()) ? 1 : 0);
}

const isDomestic = (p: Player, countryCode: string) => p.nationalities.includes(countryCode);

/** Filter, die ohne Scouting-Einschätzung auskommen (schnell, vor `playerView`) */
export function matchesBasic(world: World, p: Player, f: PlayerFilter, countryCode = 'DE'): boolean {
  if (f.positions.length && !f.positions.includes(p.position)) return false;
  if (f.origin === 'domestic' && !isDomestic(p, countryCode)) return false;
  if (f.origin === 'import' && isDomestic(p, countryCode)) return false;
  if (f.origin === 'young') { const c = youngClass(p, world.season, countryCode); if (c !== 'u21' && c !== 'u23') return false; }
  if (f.nations.length && !p.nationalities.some((n) => f.nations.includes(n))) return false;
  if (f.shoots !== 'all' && p.shoots !== f.shoots) return false;
  if (f.leagues?.length) {
    const lid = p.contract ? clubOf(world, p.contract!.clubId)?.leagueId ?? '' : 'free';
    if (!f.leagues.includes(lid)) return false;
  }
  if (f.contract === 'free' && p.contract) return false;
  if (f.contract === 'contracted' && !p.contract) return false;
  if (f.contract === 'expiring' && (!p.contract || p.contract.untilSeason !== world.season || (p.nextContract && !optionOpen(world, p)))) return false;
  if (f.healthyOnly && injuryStatus(p, world.date) !== 'fit') return false;
  const age = ageOn(p.birthDate, world.date);
  return age >= f.ageMin && age <= f.ageMax;
}

/** Filter auf Basis der Scouting-Einschätzung */
export function matchesView(p: Player, v: PlayerView, f: PlayerFilter, salary?: number, seen?: PsycheSeen[]): boolean {
  if (v.level < f.minKnowledge) return false;
  // P-12: Züge nur, soweit sie bekannt sind; Grundeigenschaften nach der Spanne (hoch = sicher ab Feld 4, niedrig = sicher bis Feld 2)
  if (f.traits?.length) {
    const known = new Set(p.traits.slice(0, v.traitsVisible).filter((t) => t.strength >= 50).map((t) => t.id as string));
    if (!f.traits.every((t) => known.has(t))) return false;
  }
  if (f.psyche?.length) {
    if (!seen) return false;
    if (!f.psyche.every((q) => { const s = seen.find((x) => x.key === q.key); return !!s && (q.dir === 'hi' ? s.lo >= 4 : s.hi <= 2); })) return false;
  }
  if (f.maxSalary && salary !== undefined && salary > f.maxSalary) return false;
  if (f.overallMin) {
    const e = estimate(v.overall);
    if (e === null ? !f.showUnknown : e < f.overallMin) return false;
  }
  if (f.talentMin) {
    const t = talentEstimate(v);
    if (t === null ? !f.showUnknown : t < f.talentMin) return false;
  }
  return f.attrs.every((a) => {
    if (!a.min) return true;
    const isG = a.key.startsWith('g:');
    if (isG !== (p.position === 'G')) return false;
    const view = v.attrs[isG ? a.key.slice(2) : a.key];
    const e = view ? estimate(view) : null;
    return e === null ? f.showUnknown : e >= a.min;
  });
}

/** Schnellleiste: Positionsgruppe und Herkunft */
export function QuickFilters({ f, setF, children }: { f: PlayerFilter; setF: (f: PlayerFilter) => void; children?: React.ReactNode }) {
  const group = POS_GROUPS.find((g) => g.pos.join() === f.positions.join())?.id ?? '';
  return (
    <div className="quick-filters">
      <div className="segmented small-seg">
        {POS_GROUPS.map((g) => <button key={g.id} className={group === g.id ? 'on' : ''} onClick={() => setF({ ...f, positions: g.pos })}>{g.label}</button>)}
      </div>
      <div className="segmented small-seg">
        {([['all', 'Alle'], ['domestic', 'Inländer'], ['import', 'Import'], ['young', 'Junge Deutsche']] as [PlayerFilter['origin'], string][]).map(([id, l]) => (
          <button key={id} className={f.origin === id ? 'on' : ''} onClick={() => setF({ ...f, origin: id })}
            data-tip={id === 'domestic' ? 'Spieler mit deutschem Pass (keine Ausländerlizenz nötig)' : id === 'import' ? 'Spieler ohne deutschen Pass (brauchen eine Ausländerlizenz)' : id === 'young' ? 'Deutsche Feldspieler der Jahrgänge U23 und jünger – sie zählen für die Pflichtplätze auf dem Spielbericht' : undefined}>{l}</button>
        ))}
        {children}
      </div>
    </div>
  );
}

/** Ausführliche Filter */
export function FilterPanel({ f, setF, nations, salary = true, contract = true, world }: {
  f: PlayerFilter; setF: (f: PlayerFilter) => void;
  /** für die Ligaauswahl */
  world?: World;
  /** vorhandene Nationalitäten mit Anzahl (für die Auswahl) */
  nations: [string, number][];
  salary?: boolean; contract?: boolean;
}) {
  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const preset = AGE_PRESETS.find((a) => a.min === f.ageMin && a.max === f.ageMax)?.label ?? (f.ageMin === 16 && f.ageMax === 40 ? 'alle' : '');
  return (
    <section className="card filters">
      <div className="filter-row">
        <span>Position</span>
        <div className="chip-row">
          {ALL_POSITIONS.map((pos) => (
            <button key={pos} className={`fchip ${f.positions.includes(pos) ? 'on' : ''}`} onClick={() => setF({ ...f, positions: toggle(f.positions, pos) })}>{pos}</button>
          ))}
        </div>
      </div>
      <div className="filter-row">
        <span>Alter</span>
        <div className="chip-row">
          <button className={`fchip ${preset === 'alle' ? 'on' : ''}`} onClick={() => setF({ ...f, ageMin: 16, ageMax: 40 })}>alle</button>
          {AGE_PRESETS.map((a) => <button key={a.label} className={`fchip ${preset === a.label ? 'on' : ''}`} onClick={() => setF({ ...f, ageMin: a.min, ageMax: a.max })}>{a.label}</button>)}
          <span className="range-pair">
            <input type="number" min={16} max={40} value={f.ageMin} onChange={(e) => setF({ ...f, ageMin: Number(e.target.value) || 16 })} aria-label="Mindestalter" />
            <span>bis</span>
            <input type="number" min={16} max={40} value={f.ageMax} onChange={(e) => setF({ ...f, ageMax: Number(e.target.value) || 40 })} aria-label="Höchstalter" />
          </span>
        </div>
      </div>
      {world && (
        <div className="filter-row">
          <span>Liga {f.leagues?.length ? <button className="linkbtn small" onClick={() => setF({ ...f, leagues: [] })}>alle</button> : <small className="muted">(keine Auswahl = alle)</small>}</span>
          <div className="chip-row">
            {leaguesByLevel(world).filter((l) => l.playable).map((l) => (
              <button key={l.id} className={`fchip ${f.leagues?.includes(l.id) ? 'on' : ''}`} onClick={() => setF({ ...f, leagues: toggle(f.leagues ?? [], l.id) })} data-tip={l.name}>{leagueShort(l)}</button>
            ))}
            <button className={`fchip ${f.leagues?.includes('free') ? 'on' : ''}`} onClick={() => setF({ ...f, leagues: toggle(f.leagues ?? [], 'free') })}>vereinslos</button>
          </div>
        </div>
      )}
      <div className="filter-row">
        <span>Nationalität {f.nations.length ? <button className="linkbtn small" onClick={() => setF({ ...f, nations: [] })}>alle</button> : <small className="muted">(keine Auswahl = alle)</small>}</span>
        <div className="chip-row">
          {nations.map(([n, c]) => (
            <button key={n} className={`fchip ${f.nations.includes(n) ? 'on' : ''}`} onClick={() => setF({ ...f, nations: toggle(f.nations, n) })}>
              {NATION_LABEL[n] ?? n} <small>{c}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="filter-grid">
        <label className="filter-row">
          <span>Gesamtstärke</span>
          <select className="select" value={f.overallMin} onChange={(e) => setF({ ...f, overallMin: Number(e.target.value) })}>
            {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </label>
        <label className="filter-row">
          <span>Talent</span>
          <select className="select" value={f.talentMin} onChange={(e) => setF({ ...f, talentMin: Number(e.target.value) })}>
            {[0, 2, 3, 3.5, 4, 4.5].map((v) => <option key={v} value={v}>{v ? `mind. ${String(v).replace('.', ',')} ★` : 'egal'}</option>)}
          </select>
        </label>
        {contract && (
          <label className="filter-row">
            <span>Vertrag</span>
            <select className="select" value={f.contract} onChange={(e) => setF({ ...f, contract: e.target.value as PlayerFilter['contract'] })}>
              <option value="all">egal</option>
              <option value="free">vereinslos</option>
              <option value="expiring">läuft zum Saisonende aus</option>
              <option value="contracted">unter Vertrag</option>
            </select>
          </label>
        )}
        {salary && (
          <label className="filter-row">
            <span>Max. Gehaltsvorstellung</span>
            <select className="select" value={f.maxSalary} onChange={(e) => setF({ ...f, maxSalary: Number(e.target.value) })}>
              {[0, 40000, 60000, 80000, 100000, 130000, 160000].map((v) => <option key={v} value={v}>{v ? euro(v) : 'egal'}</option>)}
            </select>
          </label>
        )}
        <div className="filter-row">
          <span>Schusshand</span>
          <div className="segmented small-seg">
            {([['all', 'egal'], ['L', 'links'], ['R', 'rechts']] as [PlayerFilter['shoots'], string][]).map(([id, l]) => (
              <button key={id} className={f.shoots === id ? 'on' : ''} onClick={() => setF({ ...f, shoots: id })}>{l}</button>
            ))}
          </div>
        </div>
        <div className="filter-row">
          <span>Kenntnisstand</span>
          <div className="segmented small-seg">
            {[1, 2, 3, 4].map((l) => <button key={l} className={f.minKnowledge === l ? 'on' : ''} onClick={() => setF({ ...f, minKnowledge: l })}>{l === 1 ? 'alle' : `ab ${l}`}</button>)}
          </div>
        </div>
      </div>
      <label className="check"><input type="checkbox" checked={f.healthyOnly} onChange={(e) => setF({ ...f, healthyOnly: e.target.checked })} /> Nur gesunde Spieler (ohne Verletzung)</label>
      <h4>Fähigkeiten</h4>
      {f.attrs.map((a, i) => (
        <div key={i} className="attr-filter">
          <select className="select" value={a.key} onChange={(e) => setF({ ...f, attrs: f.attrs.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)) })}>
            {ATTR_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
          <select className="select" value={a.min} onChange={(e) => setF({ ...f, attrs: f.attrs.map((x, j) => (j === i ? { ...x, min: Number(e.target.value) } : x)) })}>
            {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <button className="btn ghost" onClick={() => setF({ ...f, attrs: f.attrs.filter((_, j) => j !== i) })} aria-label="Filter entfernen">✕</button>
        </div>
      ))}
      {f.attrs.length < 4 && <button className="btn" onClick={() => setF({ ...f, attrs: [...f.attrs, { key: 'skating', min: 10 }] })}>+ Fähigkeit hinzufügen</button>}
      {p12On() && <CharacterFilter f={f} setF={setF} />}
      <label className="check"><input type="checkbox" checked={f.showUnknown} onChange={(e) => setF({ ...f, showUnknown: e.target.checked })} /> Spieler mit unbekannten Werten trotzdem zeigen</label>
      <p className="muted small">Stärke-, Talent- und Fähigkeitsfilter nutzen eure Scouting-Einschätzung: exakte Werte bei Stufe 4, die Mitte der Spanne bei Stufe 3, die Kategorie bei Stufe 2. Bei Stufe 1 sind die Werte unbekannt. Die Auswahl bleibt gespeichert.</p>
      <button className="btn ghost" onClick={() => setF({ ...DEFAULT_FILTER, sort: f.sort })}>Filter zurücksetzen</button>
    </section>
  );
}

/** Sortierung */
export function SortSelect({ f, setF, salary = true }: { f: PlayerFilter; setF: (f: PlayerFilter) => void; salary?: boolean }) {
  return (
    <select className="select" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as PlayerFilter['sort'] })} aria-label="Sortierung">
      <option value="overall">nach Stärke</option>
      <option value="talent">nach Talent</option>
      <option value="age">nach Alter</option>
      {salary && <option value="salary">nach Gehaltsvorstellung</option>}
      <option value="knowledge">nach Kenntnisstand</option>
    </select>
  );
}

/** Nationalitäten einer Spielerliste mit Anzahl, häufigste zuerst */
export function nationCounts(players: Player[]): [string, number][] {
  const m = new Map<string, number>();
  for (const p of players) for (const n of p.nationalities) m.set(n, (m.get(n) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** P-12 12c: Suche nach Charakterzügen (Symbole) und Grundeigenschaften – nur, was ihr über den Spieler wisst */
function CharacterFilter({ f, setF }: { f: PlayerFilter; setF: (f: PlayerFilter) => void }) {
  const traits = f.traits ?? [], psyche = f.psyche ?? [];
  const ids = playerTraitIds();
  const toggle = (id: string) => setF({ ...f, traits: traits.includes(id) ? traits.filter((x) => x !== id) : [...traits, id] });
  const options = Object.entries(PSYCHE_LABEL).flatMap(([key, l]) => [{ key, dir: 'hi' as const, label: `${l.name}: ${l.high}` }, { key, dir: 'lo' as const, label: `${l.name}: ${l.low}` }]);
  return (
    <>
      <h4>Charakter</h4>
      <div className="trait-filter">
        {ids.map((id) => (
          <button key={id} className={`trait-pick ${traits.includes(id) ? 'on' : ''}`} onClick={() => toggle(id)}><TraitTile id={id} small /><span>{TRAIT_LABEL[id].name}</span></button>
        ))}
      </div>
      <div className="attr-filter">
        <select className="select" value="" onChange={(e) => { const o = options[Number(e.target.value)]; if (o && !psyche.some((q) => q.key === o.key)) setF({ ...f, psyche: [...psyche, { key: o.key, dir: o.dir }] }); }}>
          <option value="">+ Grundeigenschaft …</option>
          {options.map((o, i) => <option key={i} value={i}>{o.label}</option>)}
        </select>
        {psyche.map((q) => <button key={q.key} className="fchip on" onClick={() => setF({ ...f, psyche: psyche.filter((x) => x.key !== q.key) })}>{PSYCHE_LABEL[q.key].name}: {q.dir === 'hi' ? PSYCHE_LABEL[q.key].high : PSYCHE_LABEL[q.key].low} ✕</button>)}
      </div>
      <p className="muted small">Gefunden wird nur, was ihr über einen Spieler wisst – unbekannte Züge und Eigenschaften zählen nicht.</p>
    </>
  );
}
