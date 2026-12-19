import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Matchplan, Player, Position } from '@ehm/schema';
import { freshOf, autoMatchplan, isAvailable, injuryStatus, overall, toDisplay, toDisplay1, estimatedRating, coachGrid, isImport, offenseRating, defenseRating, unitChemistry, slotRating, positionFit, F_SLOTS, D_SLOTS, rulesOf, planCheck, slotsOption, belowYouthLicence, YOUNG, p12On } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { chemLabel, chemClass, chemTip } from '../squad/Locker.tsx';
import { PlayerName, useUi } from '../../ui.tsx';
import { EffectiveBadge, FitnessBar, YoungTag, ConditionIcons } from '../../components/Badges.tsx';
import { LoadLevelButton } from '../../components/Load.tsx';
import { compOf, nextFixtureOf, rotatePlan, squadOf } from '@ehm/core';
import { Avatar } from '../../components/Avatar.tsx';
import { fmt1 } from '../../format.ts';
import { PageBanner } from '../../components/Scene.tsx';

type Slot =
  | { k: 'F'; i: number; j: number }
  | { k: 'D'; i: number; j: number }
  | { k: 'G'; j: number }
  | { k: 'PPF' | 'PPD' | 'PKF' | 'PKD'; i: number; j: number };

const clone = (p: Matchplan): Matchplan => JSON.parse(JSON.stringify(p));

function get(plan: Matchplan, s: Slot): string {
  switch (s.k) {
    case 'F': return plan.forwardLines[s.i][s.j];
    case 'D': return plan.defensePairs[s.i][s.j];
    case 'G': return plan.goalies[s.j];
    case 'PPF': return plan.powerPlay[s.i].forwards[s.j];
    case 'PPD': return plan.powerPlay[s.i].defense[s.j];
    case 'PKF': return plan.penaltyKill[s.i].forwards[s.j];
    case 'PKD': return plan.penaltyKill[s.i].defense[s.j];
  }
}

function set(plan: Matchplan, s: Slot, id: string) {
  switch (s.k) {
    case 'F': plan.forwardLines[s.i][s.j] = id; break;
    case 'D': plan.defensePairs[s.i][s.j] = id; break;
    case 'G': plan.goalies[s.j] = id; break;
    case 'PPF': plan.powerPlay[s.i].forwards[s.j] = id; break;
    case 'PPD': plan.powerPlay[s.i].defense[s.j] = id; break;
    case 'PKF': plan.penaltyKill[s.i].forwards[s.j] = id; break;
    case 'PKD': plan.penaltyKill[s.i].defense[s.j] = id; break;
  }
}

const mainSlots = (): Slot[] => [
  ...[0, 1, 2, 3].flatMap((i) => [0, 1, 2].map((j) => ({ k: 'F', i, j }) as Slot)),
  ...[0, 1, 2].flatMap((i) => [0, 1].map((j) => ({ k: 'D', i, j }) as Slot)),
  { k: 'G', j: 0 }, { k: 'G', j: 1 },
];

/** Spieler einsetzen; ist er schon in einer anderen Position der Aufstellung, wird getauscht. */
function assign(plan: Matchplan, slot: Slot, id: string): Matchplan {
  const next = clone(plan);
  const old = get(next, slot);
  if (slot.k === 'F' || slot.k === 'D' || slot.k === 'G') {
    const from = mainSlots().find((s) => get(next, s) === id);
    if (from) set(next, from, old);
    else if (old && old !== id && slot.k !== 'G') {
      // Der verdrängte Spieler sitzt jetzt auf der Tribüne: in Über-/Unterzahl und im Penaltyschießen übernimmt der Neue seinen Platz
      for (const u of [...next.powerPlay, ...next.penaltyKill]) {
        for (const arr of [u.forwards, u.defense]) { const k = arr.indexOf(old); if (k >= 0 && !arr.includes(id)) arr[k] = id; }
      }
      const k = next.shootout.indexOf(old);
      if (k >= 0 && !next.shootout.includes(id)) next.shootout[k] = id;
    }
  } else {
    const unitKey = slot.k;
    const size = unitKey === 'PPF' ? 3 : 2;
    for (let j = 0; j < size; j++) {
      const s = { k: unitKey, i: slot.i, j } as Slot;
      if (get(next, s) === id) set(next, s, old);
    }
  }
  set(next, slot, id);
  return next;
}

const SHARES: Record<string, { f: number[]; d: number[] }> = {
  balanced: { f: [0.28, 0.27, 0.24, 0.21], d: [0.36, 0.33, 0.31] },
  standard: { f: [0.34, 0.3, 0.22, 0.14], d: [0.4, 0.34, 0.26] },
  top: { f: [0.4, 0.32, 0.18, 0.1], d: [0.45, 0.33, 0.22] },
};

function ChemChip({ ids }: { ids: string[] }) {
  const { world, byId } = useStore();
  const c = unitChemistry(world, ids, byId);
  return <span className={`chip ${chemClass(c)}`} data-tip={chemTip(c)}>{chemLabel(c)}</span>;
}


const slotKey = (s: Slot) => JSON.stringify(s);
const isSpecial = (s: Slot) => s.k !== 'F' && s.k !== 'D' && s.k !== 'G';

type Rate = (p: Player) => number;

/** Drag & Drop mit Zeiger (Maus und Touch über den Griff) */
function useDrag(onDrop: (id: string, slot: Slot) => void) {
  const [drag, setDrag] = useState<{ id: string; label: string; x: number; y: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const start = useRef<{ id: string; label: string; x: number; y: number; active: boolean } | null>(null);
  const dropRef = useRef(onDrop);
  dropRef.current = onDrop;
  const pos = useRef<{ x: number; y: number } | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    const target = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-slot]') as HTMLElement | null)?.dataset.slot ?? null;
    /** T-09: Seite scrollt beim Ziehen am oberen/unteren Rand mit (Kopfzeile und Reiterleiste ausgenommen) */
    const tick = () => {
      raf.current = 0;
      const p = pos.current;
      if (!p || !start.current?.active) return;
      const top = document.querySelector('.bc-head')?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector('.tabbar')?.getBoundingClientRect().top ?? window.innerHeight;
      const zone = 70;
      const dy = p.y < top + zone ? -Math.ceil((top + zone - p.y) / 4) : p.y > bottom - zone ? Math.ceil((p.y - (bottom - zone)) / 4) : 0;
      if (dy) {
        const before = window.scrollY;
        window.scrollBy(0, Math.max(-24, Math.min(24, dy)));
        if (window.scrollY !== before) setOver(target(p.x, p.y));
      }
      raf.current = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const st = start.current;
      if (!st) return;
      if (!st.active && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return;
      st.active = true;
      e.preventDefault();
      pos.current = { x: e.clientX, y: e.clientY };
      if (!raf.current) raf.current = requestAnimationFrame(tick);
      setDrag({ id: st.id, label: st.label, x: e.clientX, y: e.clientY });
      setOver(target(e.clientX, e.clientY));
    };
    const up = (e: PointerEvent) => {
      const st = start.current;
      start.current = null;
      pos.current = null;
      if (raf.current) { cancelAnimationFrame(raf.current); raf.current = 0; }
      if (!st?.active) return;
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-slot]') as HTMLElement | null;
      setDrag(null);
      setOver(null);
      // den Klick nach dem Ziehen nicht als Klick auf den Namen werten
      const stop = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
      window.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 50);
      if (el?.dataset.slot) dropRef.current(st.id, JSON.parse(el.dataset.slot) as Slot);
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const handle = (p: Player) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('select')) return;
      // Touch: nur über den Griff, damit die Seite scrollbar bleibt
      if (e.pointerType !== 'mouse' && !(e.target as HTMLElement).closest('.grip')) return;
      start.current = { id: p.id, label: `${p.firstName[0]}. ${p.lastName}`, x: e.clientX, y: e.clientY, active: false };
    },
  });
  return { drag, over, handle };
}

export function Lineup({ nav }: { nav?: ReactNode }) {
  const { club, players, world, setMatchplan, byId } = useStore();
  // P-25: was der Co-Trainer im nächsten Spiel von sich aus ändern würde (Markierung an den Plätzen)
  const rotMove = useMemo(() => {
    const m = new Map<string, 'rest' | 'dosed'>();
    if (!club?.matchplan) return m;
    const comp = compOf(world, club.id);
    const next = comp ? nextFixtureOf(comp, club.id) : null;
    for (const x of rotatePlan(world, club, club.matchplan, squadOf(world, club.id), next?.date ?? world.date).moves) if (x.by === 'coach') m.set(x.playerId, x.kind);
    return m;
  }, [world, club]);
  const { openPlayer } = useUi();
  const [msg, setMsg] = useState<string | null>(null);
  // Am Handy steht die Spielerliste über den Reihen: eingeklappt, damit die Reihen gleich im Bild sind (UI-012);
  // Spieler lassen sich dann über die Auswahl ▾ an jeder Position setzen
  const [poolOpen, setPoolOpen] = useState(() => typeof window === 'undefined' || !window.matchMedia?.('(max-width: 899px)').matches);
  const plan = club?.matchplan;
  const rules = rulesOf(world, club?.id ?? '');
  /** Aktuelle Stärke, wie das eigene Trainerteam sie einschätzt (P-22): Grundlage von Sortierung, Reihenschnitt und Anzeige */
  const grid = club ? coachGrid(world, club.id) : undefined;
  const cur = (p: Player, base?: number) => estimatedRating(p, grid, base);

  const skaters = useMemo(() => players.filter((p) => p.position !== 'G').sort((a, b) => cur(b) - cur(a)), [players, grid]);
  const goalies = useMemo(() => players.filter((p) => p.position === 'G').sort((a, b) => cur(b) - cur(a)), [players, grid]);

  const dressedSet = plan ? new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]) : new Set<string>();
  const drop = (id: string, slot: Slot) => {
    if (!plan) return;
    const p = byId.get(id);
    if (!p) return;
    if ((slot.k === 'G') !== (p.position === 'G')) { setMsg(slot.k === 'G' ? 'Nur Torhüter können ins Tor.' : 'Torhüter können nur auf die Torhüter-Positionen.'); return; }
    if (isSpecial(slot) && !dressedSet.has(id)) { setMsg('Für Über- und Unterzahl nur Spieler aus dem Spieltagskader einsetzen.'); return; }
    setMsg(null);
    setMatchplan(assign(plan, slot, id));
  };
  const { drag, over, handle } = useDrag(drop);
  if (!club || !plan) return null;

  const dressed = dressedSet;
  const own = new Set(players.map((p) => p.id));
  const imports = [...dressed].filter((id) => isImport(byId.get(id)!, 'DE')).length;
  const bench = players.filter((p) => !dressed.has(p.id)).sort((a, b) => cur(b) - cur(a));
  // K-18: gemeinsame Prüfung (Ausländer + Pflichtplätze junger Deutscher); Auffüllen aus der Akademie nur über der Lizenzschwelle
  const check = club && plan ? planCheck(world, club.id, plan) : null;
  const fillPossible = !!club && !!check && check.missing <= YOUNG.FILL_MAX && !belowYouthLicence(world, club);
  const preset = Object.entries(SHARES).find(([, v]) => v.f.join() === plan.forwardShares.join())?.[0] ?? 'custom';

  const unitAvg = (ids: string[], slots?: readonly Position[], rate: Rate = overall) => {
    const ps = ids.map((id, k) => [byId.get(id), slots?.[k]] as const).filter((x): x is readonly [Player, Position | undefined] => !!x[0]);
    return ps.length ? ps.reduce((s, [p, pos]) => s + cur(p, pos ? slotRating(p, pos) : rate(p)), 0) / ps.length : 0;
  };
  /** Positionsplatz eines Reihen-Slots (für den Abzug auf fremder Position) */
  const slotPos = (label: string): Position | null => (['LW', 'C', 'RW', 'LD', 'RD'].includes(label) ? (label as Position) : null);
  const malus = (p: Player, pos: Position | null) => (pos ? Math.round((1 - positionFit(p, pos)) * 100) : 0);
  /** Abzug auf fremder Position in Worten (T-12: keine Engine-Zahlen in der Oberfläche) */
  const malusWord = (m: number) => (m <= 4 ? 'etwas schwächer' : m <= 8 ? 'deutlich schwächer' : 'viel schwächer');

  const pick = (slot: Slot, label: string, list: Player[], rate: Rate = overall) => {
    const id = get(plan, slot);
    // O-68: Abgang ohne Ersatz steht noch im Plan, gehört aber nicht mehr zum Kader – Platz als frei zeigen
    const gone = byId.get(id) && !own.has(id) ? byId.get(id) : undefined;
    const p = gone ? undefined : byId.get(id);
    const key = slotKey(slot);
    const sp = slotPos(label);
    const base = (o: Player) => (sp ? slotRating(o, sp) : rate(o));
    const opt = (o: Player) => `${o.lastName} (${o.position}${malus(o, sp) ? ` · ${malusWord(malus(o, sp))}` : ''}, ${fmt1(toDisplay1(cur(o, base(o))))} · Basis ${fmt1(toDisplay1(base(o)))})${isImport(o, 'DE') ? ' ★' : ''}${!dressed.has(o.id) ? ' – Tribüne' : ''}${injuryStatus(o, world.date) === 'injured' ? ' ✚ verletzt' : injuryStatus(o, world.date) === 'knock' ? ' ✚ angeschlagen' : ''}`;
    return (
      <div key={key} className={`slot dnd ${over === key ? 'over' : ''} ${drag?.id === id ? 'dragging' : ''}`} data-slot={key} {...(p ? handle(p) : {})}>
        <span className="slot-label">{label}</span>
        {p ? (
          <div className="slot-player">
            <span className="grip" aria-hidden data-tip="Ziehen, um den Spieler auf eine andere Position zu setzen">⠿</span>
            <Avatar p={p} size={30} />
            <span className="slot-name">
              <PlayerName p={p} />
              {isImport(p, 'DE') && <span className="imp" data-tip="Importspieler (Ausländerlizenz)">★</span>}
              {club && <YoungTag p={p} world={world} clubId={club.id} />}
              {sp && p.position !== sp && (
                <span className="offpos" data-tip={`Spielt nicht auf seiner Stammposition (${p.position}) und ist als ${sp} ${malusWord(malus(p, sp))}.${p.retrain?.to === sp ? ` Umschulung auf ${sp} läuft (${Math.round(p.retrain.progress * 100)} %) und verringert den Abzug.` : ' Eine Positionsumschulung (Spielerprofil) baut den Abzug ab.'}`}>
                  {p.position} ↓
                </span>
              )}
            </span>
            <EffectiveBadge p={p} base={base(p)} />
            <i className="slot-break" aria-hidden />
            <ConditionIcons p={p} />
            {rotMove.get(p.id) && <span className="tag rot-tag" data-tip={`Der Co-Trainer will ihn im nächsten Spiel ${rotMove.get(p.id) === 'rest' ? 'pausieren lassen' : 'dosiert einsetzen (eine Reihe tiefer, keine Über- und Unterzahl)'}. Mit der Stufe „geschützt“ bleibt er, wo er ist.`}>{rotMove.get(p.id) === 'rest' ? 'Pause' : 'dosiert'}</span>}
            <FitnessBar value={freshOf(p.condition)} />
            <LoadLevelButton p={p} />
          </div>
        ) : gone ? <span className="slot-gone" data-tip="Im Kader ist niemand mehr frei. Am Spieltag füllt der Co-Trainer die Lücke notfalls mit der 4. Reihe oder dem Nachwuchs. Zieh einen Nachwuchsspieler hoch oder verpflichte einen Vereinslosen.">frei – {gone.lastName} hat den Verein verlassen</span> : <span className="muted">–</span>}
        <select className="slot-swap" value={id} onChange={(e) => drop(e.target.value, slot)} aria-label={`${label} wählen`} data-tip="Spieler aus Liste wählen">
          {list.map((o) => <option key={o.id} value={o.id}>{opt(o)}</option>)}
        </select>
      </div>
    );
  };

  const dressedSkaters = skaters.filter((p) => dressed.has(p.id));
  /** Wo steht der Spieler gerade? (für die Spielerliste links) */
  const placeOf = new Map<string, string>();
  plan.forwardLines.forEach((l, i) => l.forEach((id, j) => placeOf.set(id, `S${i + 1} ${F_SLOTS[j]}`)));
  plan.defensePairs.forEach((l, i) => l.forEach((id, j) => placeOf.set(id, `V${i + 1} ${D_SLOTS[j]}`)));
  plan.goalies.forEach((id, j) => placeOf.set(id, j === 0 ? 'Start' : 'Backup'));
  const GROUPS: [string, (p: Player) => boolean][] = [['Sturm', (p) => ['LW', 'C', 'RW'].includes(p.position)], ['Verteidigung', (p) => ['LD', 'RD'].includes(p.position)], ['Tor', (p) => p.position === 'G']];

  return (
    <div className="stack">
      <PageBanner img="ui/tab-reihen" title="Reihen" sub={club?.name ?? 'Aufstellung'} help="lineup" right={<button className="btn" data-tour="lu-auto" onClick={() => setMatchplan(autoMatchplan(players.filter((p) => isAvailable(p, world.date)), { countryCode: 'DE', importSlotsGame: rules.importSlotsGame, slots: slotsOption(world, club.id), grid, tactics: plan.tactics, keep: { specialTeams: plan.specialTeams, matchups: plan.matchups, rules: plan.rules, captain: plan.captain } }))}
          data-tip="Aufstellung nach Grundstärke automatisch bauen (Über-/Unterzahl inklusive)">
          Automatisch
        </button>} />
      {nav}
      <p className="muted small">Spieler aus der Spielerliste (oder aus einer Reihe) per Drag & Drop auf eine Position ziehen – am Handy über den Griff ⠿; am Rand scrollt die Seite mit. Oder über ▾ aus der Liste wählen. Belegte Positionen werden getauscht. Die große Zahl ist die <b>aktuelle Stärke</b> (Kondition, Frische, Form, Moral), der Balken die Frische. Der kleine Knopf am Platz ist die Belastungsstufe: voll, dosiert, Pause oder geschützt.</p>
      {rules.young && check && (
        <div className="rule-counters" data-tour="lu-rules">
          <span className={`rule-counter ${imports > rules.importSlotsGame ? 'bad' : 'ok'}`} data-tip="Ausländer auf dem Spielbericht (★ = Importspieler)">Ausländer {imports} von {rules.importSlotsGame}</span>
          <span className={`rule-counter ${check.u23 >= check.needU23 ? 'ok' : 'bad'}`} data-tip={`Pflichtplätze für junge Deutsche: ${check.needU23} der 18 Feldspieler-Plätze sind deutschen U23-Feldspielern vorbehalten${rules.young.u24 ? ' (einer davon darf ein U24 sein)' : ''}.`}>U23 {Math.min(check.u23, check.needU23)} von {check.needU23}</span>
          {check.needU21 > 0 && <span className={`rule-counter ${check.u21 >= check.needU21 ? 'ok' : 'bad'}`} data-tip={`Davon müssen ${check.needU21} Plätze mit deutschen U21-Feldspielern besetzt sein.`}>U21 {Math.min(check.u21, check.needU21)} von {check.needU21}</span>}
        </div>
      )}
      {rules.young && check && check.missing > 0 && (
        <div className="alert" data-tip="Der Spieltag wird nie gesperrt. Zuerst rücken eigene junge Deutsche von der Tribüne nach, dann füllt die Akademie auf – wenn sie den Mindeststandard der Liga erfüllt.">
          Am Spieltag {check.missing === 1 ? 'fehlt 1 Pflichtplatz' : `fehlen ${check.missing} Pflichtplätze`} für junge Deutsche.{' '}
          {fillPossible
            ? 'Der Co-Trainer repariert das: Er stellt junge Deutsche von der Tribüne auf oder füllt mit Nachwuchsspielern aus der eigenen Akademie auf (nur für das Spiel).'
            : 'Kann der Co-Trainer nicht mit jungen Deutschen von der Tribüne tauschen, spielst du mit 3 Reihen – aus dem Nachwuchs kommt nichts (Mindeststandard der Akademie nicht erfüllt).'}
        </div>
      )}
      {imports > rules.importSlotsGame && (
        <div className="alert">Zu viele Ausländer im Spieltagskader: {imports} von maximal {rules.importSlotsGame}. ★ = Importspieler</div>
      )}
      {msg && <div className="alert">{msg}</div>}

      <div className="lineup-grid">
        <aside className={`card pool-card${poolOpen ? '' : ' collapsed'}`} aria-label="Alle Spieler" data-tour="lu-pool">
          <h3 className="row-between">Spieler <span className="pool-head"><span className="muted small">{dressed.size} im Kader · {bench.length} Tribüne</span>
            <button className="btn small pool-toggle" onClick={() => setPoolOpen((o) => !o)} aria-expanded={poolOpen}>{poolOpen ? 'Liste einklappen' : 'Liste zeigen'}</button></span>
          </h3>
          {GROUPS.map(([g, of]) => (
            <div key={g} className="pool-group">
              <h4>{g}</h4>
              <ul className="plain pool">
                {[...players].filter(of).sort((a, b) => cur(b) - cur(a)).map((p) => {
                  const at = placeOf.get(p.id);
                  const inj = injuryStatus(p, world.date);
                  return (
                    <li key={p.id} className={`pool-item ${at ? '' : 'out'} ${drag?.id === p.id ? 'dragging' : ''}`} {...handle(p)} onClick={() => openPlayer(p.id)}>
                      <span className="grip" aria-hidden>⠿</span>
                      <span className={`pos pos-${p.position}`}>{p.position}</span>
                      <span className="pool-name"><PlayerName p={p} />{isImport(p, 'DE') && <span className="imp" data-tip="Importspieler (Ausländerlizenz)">★</span>}{club && <YoungTag p={p} world={world} clubId={club.id} />}{inj !== 'fit' && <span className="inj" data-tip={inj === 'injured' ? 'Verletzt' : 'Angeschlagen'}>✚</span>}</span>
                      <span className={`pool-at ${at ? '' : 'muted'}`} data-tip={at ? 'Aktuelle Position in der Aufstellung' : 'Nicht im Spieltagskader'}>{at ?? 'Tribüne'}</span>
                      <ConditionIcons p={p} />
                      <FitnessBar value={freshOf(p.condition)} />
                      <EffectiveBadge p={p} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        <div className="stack">
          <div className="lines-grid">
            {plan.forwardLines.map((_, i) => (
              <section key={`f${i}`} className="card line-card" data-tour={i === 0 ? 'lu-lines' : undefined}>
                <h3 className="row-between">{i + 1}. Sturmreihe <span className="row-gap"><span className="muted small" data-tip="Durchschnittliche aktuelle Stärke der Reihe">Ø {fmt1(toDisplay1(unitAvg(plan.forwardLines[i], F_SLOTS)))}</span><ChemChip ids={plan.forwardLines[i]} /></span></h3>
                {pick({ k: 'F', i, j: 0 }, 'LW', skaters)}
                {pick({ k: 'F', i, j: 1 }, 'C', skaters)}
                {pick({ k: 'F', i, j: 2 }, 'RW', skaters)}
              </section>
            ))}
            {plan.defensePairs.map((_, i) => (
              <section key={`d${i}`} className="card line-card">
                <h3 className="row-between">{i + 1}. Verteidigerpaar <span className="row-gap"><span className="muted small" data-tip="Durchschnittliche aktuelle Stärke des Paars">Ø {fmt1(toDisplay1(unitAvg(plan.defensePairs[i], D_SLOTS)))}</span><ChemChip ids={plan.defensePairs[i]} /></span></h3>
                {pick({ k: 'D', i, j: 0 }, 'LD', skaters)}
                {pick({ k: 'D', i, j: 1 }, 'RD', skaters)}
              </section>
            ))}
            <section className="card line-card" data-tour="lu-goalies">
              <h3>Torhüter</h3>
              {pick({ k: 'G', j: 0 }, 'Start', goalies)}
              {pick({ k: 'G', j: 1 }, 'Backup', goalies)}
            </section>
          </div>

          <div className="lines-grid">
            {[0, 1].map((i) => (
              <section key={`pp${i}`} className="card line-card special" data-tour={i === 0 ? 'lu-special' : undefined}>
                <h3>Überzahl {i + 1}</h3>
                {[0, 1, 2].map((j) => pick({ k: 'PPF', i, j }, 'F', dressedSkaters, offenseRating))}
                {[0, 1].map((j) => pick({ k: 'PPD', i, j }, 'D', dressedSkaters, offenseRating))}
              </section>
            ))}
            {[0, 1].map((i) => (
              <section key={`pk${i}`} className="card line-card special">
                <h3>Unterzahl {i + 1}</h3>
                {[0, 1].map((j) => pick({ k: 'PKF', i, j }, 'F', dressedSkaters, defenseRating))}
                {[0, 1].map((j) => pick({ k: 'PKD', i, j }, 'D', dressedSkaters, defenseRating))}
              </section>
            ))}
          </div>
          <p className="muted small">In Über- und Unterzahl zeigt die Zahl die (aktuelle) Offensiv- bzw. Defensivstärke.</p>

          <div className="lines-grid">
            <section className="card" data-tour="lu-captain">
              <div className="row-between">
                <h3>Kapitän</h3>
                <select className="select" value={plan.captain ?? ''} onChange={(e) => setMatchplan({ ...clone(plan), captain: e.target.value || null })} aria-label="Kapitän">
                  <option value="">Automatisch (bester Leader)</option>
                  {skaters.map((p) => <option key={p.id} value={p.id}>{p.lastName} ({p.position}, Führung {toDisplay(p.skater.leadership)})</option>)}
                </select>
              </div>
              {p12On()
                ? <p className="muted small">Der Kapitän ist eine Integrationsfigur: Seine Beziehungen zählen in der Kabine stärker, und er verstärkt den Leader-Effekt seiner Reihe. Ein Wechsel hat Folgen: Der Neue wächst daran, der bisherige Kapitän ist gekränkt – je größer sein Ego, desto mehr. Ein zweiter Wechsel in derselben Saison verunsichert die ganze Mannschaft.</p>
                : <p className="muted small">Der Kapitän zählt doppelt fürs Teamklima und verstärkt den Leader-Effekt seiner Reihe.</p>}
            </section>

            <section className="card" data-tour="lu-icetime">
              <div className="row-between">
                <h3>Eiszeit</h3>
                <select className="select" value={preset} onChange={(e) => {
                  const v = SHARES[e.target.value]; if (!v) return;
                  setMatchplan({ ...clone(plan), forwardShares: v.f, defenseShares: v.d });
                }} aria-label="Eiszeitverteilung">
                  <option value="balanced">Ausgeglichen</option>
                  <option value="standard">Standard</option>
                  <option value="top">Topreihen stark</option>
                  {preset === 'custom' && <option value="custom">Individuell</option>}
                </select>
              </div>
              <p className="muted small">Sturm {plan.forwardShares.map((x) => Math.round(x * 100)).join(' / ')} % · Verteidigung {plan.defenseShares.map((x) => Math.round(x * 100)).join(' / ')} %. Viel Eiszeit kostet Frische – bei dichtem Spielplan lohnt es sich, die Last zu verteilen.</p>
            </section>
          </div>
        </div>
      </div>
      {drag && <div className="drag-ghost" style={{ left: drag.x + 12, top: drag.y + 8 }}>{drag.label}</div>}
    </div>
  );
}
