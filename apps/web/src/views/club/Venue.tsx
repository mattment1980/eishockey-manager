/**
 * Verein › Ausbau (S-02a): Draufsicht der Halle mit Blöcken (Unter-/Oberrang), Logen, VIP und Räumen; Ausbau mit Bauzeit
 * und Finanzierung (Eigenmittel oder Kredit); Besitzmodell, Übernahme, Neubau. Regeln in `core/venue/`.
 */
import { useMemo, useState } from 'react';
import type { Club, Facility, VenueBlock, VenueSide, VenueTier, World } from '@ehm/schema';
import { FACILITIES } from '@ehm/schema';
import {
  venueOptions, orderVenueBuild, venueUpkeep, mothballKeys, dormantLevels, reopenFee, CONFIG, type MothballKey, loanRates, venueRental, annuity, closedShare, buildAt, blockLabel, totalSeats,
  SIDES, TIERS, VENUE, SIDE_LABEL, KIND_LABEL, FACILITY_LABEL, FACILITY_HINT, LEVEL_LABEL, COMFORT_LABEL, COMFORT_HINT, OWNERSHIP_LABEL, OWNERSHIP_HINT,
  logeIncome, awayMin, levelOfClub,
  formatDate, fmtK, fmtNum, type VenueOption, type Funding, OPERATOR, venueShortfalls, licenceGrace, ROOMS, seasonLabel,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Scene } from '../../components/Scene.tsx';
import { arenaPhoto, roomImage, ownershipImage, buildImage } from '../../images.ts';

type Sel = { kind: 'slot'; side: VenueSide; tier: VenueTier; slot: number } | { kind: 'rooms' } | { kind: 'arena' } | null;

// ── Geometrie der Draufsicht ───────────────────────────────────────────────
const RINK = { x: 230, y: 165, w: 300, h: 140 };
const GAP = 10, DEPTH = 52, GAP2 = 6, PAD = 3;
/** Rechteck eines Steckplatzes */
function slotRect(side: VenueSide, tier: VenueTier, slot: number): { x: number; y: number; w: number; h: number } {
  const n = VENUE.SLOTS[side];
  const off = GAP + (tier === 'upper' ? DEPTH + GAP2 : 0);
  if (side === 'N' || side === 'S') {
    const w = RINK.w / n;
    const x = RINK.x + slot * w + PAD / 2;
    const y = side === 'N' ? RINK.y - off - DEPTH : RINK.y + RINK.h + off;
    return { x, y, w: w - PAD, h: DEPTH };
  }
  const h = RINK.h / n;
  const y = RINK.y + slot * h + PAD / 2;
  const x = side === 'W' ? RINK.x - off - DEPTH : RINK.x + RINK.w + off;
  return { x, y, w: DEPTH, h: h - PAD };
}
/** Logenreihe: Streifen an der Außenkante des Unterrang-Blocks */
function logeRect(side: VenueSide, slot: number) {
  const r = slotRect(side, 'lower', slot);
  return side === 'N' ? { x: r.x, y: r.y, w: r.w, h: 7 } : { x: r.x, y: r.y + r.h - 7, w: r.w, h: 7 };
}

const COLOR = { standing: '#f59e0b', seated: '#3b82f6', business: '#c084fc' };

function StadiumMap({ club, sel, onSelect }: { club: Club; sel: Sel; onSelect: (s: Sel) => void }) {
  const v = club.venue;
  const blockAt = (side: VenueSide, tier: VenueTier, slot: number) => v.blocks.find((b) => b.side === side && b.tier === tier && b.slot === slot);
  const isSel = (side: VenueSide, tier: VenueTier, slot: number) => sel?.kind === 'slot' && sel.side === side && sel.tier === tier && sel.slot === slot;
  const arenaBuild = v.builds.find((b) => b.key.startsWith('newArena'));
  const lv = v.facilities;
  const dots = (n: number, x: number, y: number) => [0, 1, 2].map((i) => <circle key={i} cx={x + i * 9} cy={y} r={3} className={i < n ? 'vn-dot on' : 'vn-dot'} />);
  const room = (x: number, y: number, rows: [string, number][]) => (
    <g className="vn-room" onClick={() => onSelect({ kind: 'rooms' })}>
      <rect x={x} y={y} width={118} height={rows.length * 17 + 8} className={sel?.kind === 'rooms' ? 'vn-room-box sel' : 'vn-room-box'} />
      {rows.map(([label, n], i) => (
        <g key={label}>
          <text x={x + 6} y={y + 16 + i * 17} className="vn-room-text">{label}</text>
          {dots(n, x + 92, y + 12 + i * 17)}
        </g>
      ))}
    </g>
  );
  return (
    <svg viewBox="96 30 568 410" className="vn-map" role="img" aria-label={`Draufsicht ${club.arena.name}`}>
      <defs>
        <pattern id="vn-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="rgba(4,6,12,0.55)" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="#fbbf24" strokeWidth="3" />
        </pattern>
      </defs>
      {/* Eisfläche */}
      <rect x={RINK.x} y={RINK.y} width={RINK.w} height={RINK.h} rx={38} className="vn-ice" />
      <line x1={RINK.x + RINK.w / 2} y1={RINK.y} x2={RINK.x + RINK.w / 2} y2={RINK.y + RINK.h} stroke="#ef4444" strokeWidth={3} />
      <line x1={RINK.x + RINK.w * 0.33} y1={RINK.y} x2={RINK.x + RINK.w * 0.33} y2={RINK.y + RINK.h} stroke="#3b82f6" strokeWidth={3} />
      <line x1={RINK.x + RINK.w * 0.67} y1={RINK.y} x2={RINK.x + RINK.w * 0.67} y2={RINK.y + RINK.h} stroke="#3b82f6" strokeWidth={3} />
      <circle cx={RINK.x + RINK.w / 2} cy={RINK.y + RINK.h / 2} r={18} fill="none" stroke="#3b82f6" strokeWidth={1.5} />
      {/* Blöcke und freie Steckplätze */}
      {SIDES.flatMap((side) => TIERS.flatMap((tier) => Array.from({ length: VENUE.SLOTS[side] }, (_, slot) => {
        const r = slotRect(side, tier, slot);
        const b = blockAt(side, tier, slot);
        const running = buildAt(v, side, tier, slot);
        const lowerThere = tier === 'lower' || !!blockAt(side, 'lower', slot);
        const cls = `vn-slot${isSel(side, tier, slot) ? ' sel' : ''}`;
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2 + 5;
        if (!b) {
          return (
            <g key={`${side}${tier}${slot}`} className={cls} onClick={() => onSelect({ kind: 'slot', side, tier, slot })}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} className={running ? 'vn-empty building' : lowerThere ? 'vn-empty' : 'vn-empty far'} />
              {running && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#vn-hatch)" />}
              <text x={cx} y={cy} className="vn-plus">{running ? 'Bau' : lowerThere ? '+' : ''}</text>
            </g>
          );
        }
        const closed = closedShare(v, b);
        return (
          <g key={`${side}${tier}${slot}`} className={cls} onClick={() => onSelect({ kind: 'slot', side, tier, slot })}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={COLOR[b.kind]} className="vn-block" />
            {closed > 0 && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#vn-hatch)" />}
            {b.loges > 0 && <rect {...logeRect(side, slot)} fill={COLOR.business} stroke="#04060c" strokeWidth={1} />}
            <text x={cx} y={cy} className="vn-seats">{fmtNum(b.seats)}</text>
          </g>
        );
      })))}
      {/* Räume in den Ecken */}
      {room(100, 34, [['VIP', lv.vip], ['Kioske', lv.kiosks]])}
      {room(542, 34, [['Presse', lv.press], ['Komfort', v.comfort]])}
      {room(100, 382, [['Heimkabine', lv.homeLocker], ['Gästekabine', lv.awayLocker]])}
      {room(542, 382, [['Medizin', lv.medical], ['Kraftraum', lv.gym]])}
      {arenaBuild && <text x={380} y={RINK.y + 24} className="vn-ice-text strong">Neubau läuft – fertig {formatDate(arenaBuild.ready)}</text>}
    </svg>
  );
}

/** Eine Bauoption mit Kosten, Bauzeit und Finanzierung (zweistufig: wählen, dann bestätigen) */
function OptionRow({ world, club, o }: { world: World; club: Club; o: VenueOption }) {
  const { orderVenueBuild: order } = useStore();
  const [pending, setPending] = useState<Funding | null>(null);
  const check = (f: Funding) => (o.blocked ? o.blocked : orderVenueBuild(world, club.id, o.key, f).error ?? null);
  const errCash = check('cash'), errLoan = check('loan');
  const errOp = o.operatorOnly ? check('operator') : null;
  const rate = annuity(o.cost, o.years);
  const city = o.cost < o.total && !o.operatorOnly;
  const opRent = Math.round(o.total * OPERATOR.RENT_SHARE);
  return (
    <div className={`inv-row vn-opt${o.blocked ? ' off' : ''}`}>
      <div className="row-between"><b>{o.label}</b><span className="small">{o.operatorOnly ? `Betreiber · Miete +${fmtK(opRent)}/Saison` : fmtK(o.cost)}</span></div>
      <p className="muted small">
        {o.weeks ? `Bauzeit ${o.weeks} Wochen (fertig ${formatDate(addWeeks(world.date, o.weeks))})` : 'sofort'}
        {city ? ` · Gesamt ${fmtK(o.total)}, die Stadt trägt ${fmtK(o.total - o.cost)}` : ''}
        {o.seats ? ` · ${o.seats > 0 ? '+' : ''}${fmtNum(o.seats)} Plätze` : ''}
        {o.blocked ? ` · ${o.blocked}` : ''}
      </p>
      {!o.blocked && (pending ? (
        <div className="row-between small vn-confirm">
          <span>{pending === 'cash' ? `${fmtK(o.cost)} sofort vom Konto` : pending === 'operator' ? `Der Betreiber baut, die Miete steigt dauerhaft um ${fmtK(opRent)} je Saison` : `Kredit: ${fmtK(rate)} je Saison über ${o.years} Jahre`} – {pending === 'operator' ? 'beantragen' : 'wirklich bauen'}?</span>
          <span className="row">
            <button className="btn small primary" onClick={() => { order(o.key, pending); setPending(null); }}>{pending === 'operator' ? 'Beantragen' : 'Bauen'}</button>
            <button className="btn small" onClick={() => setPending(null)}>Abbrechen</button>
          </span>
        </div>
      ) : o.operatorOnly ? (
        <div className="row small vn-fund">
          <button className="btn small" disabled={!!errOp} data-tip={errOp ?? `Der Betreiber baut und trägt die Kosten (${fmtK(o.total)}); dafür steigt die Miete dauerhaft`} onClick={() => setPending('operator')}>Beim Betreiber beantragen</button>
          {errOp && <span className="muted small">{errOp}</span>}
        </div>
      ) : (
        <div className="row small vn-fund">
          <button className="btn small" disabled={!!errCash} data-tip={errCash ?? `${fmtK(o.cost)} sofort aus Eigenmitteln (Konto ${fmtK(club.finances.balance)})`} onClick={() => setPending('cash')}>Eigenmittel</button>
          <button className="btn small" disabled={!!errLoan} data-tip={errLoan ?? `Rate ${fmtK(rate)} je Saison über ${o.years} Jahre (${Math.round(VENUE.LOAN.RATE * 100)} % Zins)`} onClick={() => setPending('loan')}>Kredit · {fmtK(rate)}/Saison</button>
        </div>
      ))}
    </div>
  );
}

const addWeeks = (iso: string, w: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + w * 7);
  return d.toISOString().slice(0, 10);
};

function SlotPanel({ world, club, sel }: { world: World; club: Club; sel: Extract<Sel, { kind: 'slot' }> }) {
  const v = club.venue;
  const b: VenueBlock | undefined = v.blocks.find((x) => x.side === sel.side && x.tier === sel.tier && x.slot === sel.slot);
  const running = buildAt(v, sel.side, sel.tier, sel.slot);
  const opts = venueOptions(club).filter((o) => {
    const k = o.key.split(':');
    if (k[0] === 'block' || k[0] === 'convert') return k[1] === sel.side && k[2] === sel.tier && Number(k[3]) === sel.slot;
    if (k[0] === 'loges') return sel.tier === 'lower' && k[1] === sel.side && Number(k[2]) === sel.slot;
    return false;
  });
  const closed = b ? closedShare(v, b) : 0;
  return (
    <section className="card" data-tour="vn-detail">
      {(b?.loges || running) ? <Scene img={running ? buildImage(running.key) : 'stadium/logen'} className="card-scene" color={club.colors.primary} /> : null}
      <div className="row-between">
        <h3>{blockLabel(sel)}</h3>
        <span className="muted small">{SIDE_LABEL[sel.side]}</span>
      </div>
      {b ? (
        <p className="small">
          <b>{fmtNum(b.seats)} {KIND_LABEL[b.kind]}</b>
          {b.loges ? ` · ${b.loges} Logen (${b.loges * VENUE.LOGE_SEATS} Business-Plätze)` : ''}
          {closed > 0 ? <span className="down"> · wegen Bauarbeiten {Math.round(closed * 100)} % gesperrt</span> : ''}
        </p>
      ) : <p className="muted small">Freier Platz für einen neuen Block{sel.tier === 'upper' ? ' im Oberrang' : ''}.</p>}
      {running && <p className="small">Baustelle: {running.label} – fertig am <b>{formatDate(running.ready)}</b>.</p>}
      {opts.map((o) => <OptionRow key={o.key} world={world} club={club} o={o} />)}
    </section>
  );
}

function RoomsPanel({ world, club }: { world: World; club: Club }) {
  const v = club.venue;
  const opts = venueOptions(club);
  const of = (key: string) => opts.find((o) => o.key === key);
  const running = (key: string) => v.builds.find((b) => b.key === key || b.key === key.replace('facility:', 'reopen:') || (key === 'comfort' && b.key === 'reopen:comfort'));
  const rows: { key: string; title: string; level: number; hint: string; now: string }[] = [
    { key: 'comfort', title: 'Komfort der Halle', level: v.comfort, hint: COMFORT_HINT, now: COMFORT_LABEL[v.comfort] },
    ...FACILITIES.map((f: Facility) => ({ key: `facility:${f}`, title: FACILITY_LABEL[f], level: v.facilities[f], hint: FACILITY_HINT[f], now: LEVEL_LABEL[v.facilities[f]] })),
  ];
  return (
    <section className="card" data-tour="vn-rooms">
      <h3>Komfort und Räume</h3>
      <p className="muted small">Jede Stufe kostet einmalig den Bau und danach laufend Unterhalt. Mannschaftsräume wirken über dein Personal: Ein Top-Raum ohne guten Physio oder Athletiktrainer bringt wenig.</p>
      {rows.map((r) => {
        const o = of(r.key), run = running(r.key);
        return (
          <div key={r.key} className="vn-room-row with-img">
            <Scene img={roomImage(r.key.replace('facility:', ''), r.level)} className="thumb row-img" color={club.colors.primary} />
          <div className="row-between"><span className="yo-thumb-title"><b>{r.title}</b></span><span className="small">Stufe {r.level} · {r.now}</span></div>
            <p className="muted small">{r.hint}</p>
            {run ? <p className="small">Im Bau: {run.label} – fertig am <b>{formatDate(run.ready)}</b>.</p>
              : o && !dormantLevels(v, mkey(r.key)) ? <OptionRow world={world} club={club} o={o} /> : !o ? <p className="muted small">Voll ausgebaut.</p> : null}
            {!run && <Mothball club={club} k={mkey(r.key)} level={r.level} />}
          </div>
        );
      })}
    </section>
  );
}

const mkey = (key: string) => key.replace('facility:', '') as MothballKey;

/** P-09 E21: Stufen stilllegen (wirken nicht, kleiner Erhalt) bzw. wieder öffnen (Gebühr, Wartezeit) */
function Mothball({ club, k, level }: { club: Club; k: MothballKey; level: number }) {
  const { mothballVenue, reopenVenue } = useStore();
  if (!club.venue.blocks.length || !mothballKeys(club).includes(k)) return null;
  const d = dormantLevels(club.venue, k);
  const months = CONFIG.VENUE.MOTHBALL.MONTHS;
  return (
    <div className="sp-actions small">
      {d > 0 && <span className="muted">Stillgelegt: {d} {d === 1 ? 'Stufe' : 'Stufen'} (wirken nicht, kleiner Erhalt).</span>}
      {d > 0 && <button className="btn small" data-tip={`Gebühr ${fmtK(reopenFee(club, k))}, fertig nach ${months} Monaten`} onClick={() => reopenVenue(k)}>Wieder öffnen ({fmtK(reopenFee(club, k))})</button>}
      {level > 0 && <button className="btn small" data-tip={`Spart den Großteil des Unterhalts. Wieder öffnen kostet eine Gebühr und dauert ${months} Monate.`} onClick={() => mothballVenue(k, 1)}>Eine Stufe stilllegen</button>}
    </div>
  );
}

function ArenaPanel({ world, club }: { world: World; club: Club }) {
  const v = club.venue;
  const opts = venueOptions(club).filter((o) => o.group === 'arena');
  return (
    <section className="card" data-tour="vn-arena">
      <Scene img={v.builds.some((b) => b.key.startsWith('newArena')) ? 'stadium/neubau' : ownershipImage(v.ownership)} className="card-scene" />
      <h3>Besitz und Neubau</h3>
      <p className="small"><b>{OWNERSHIP_LABEL[v.ownership]}</b> – {OWNERSHIP_HINT[v.ownership]}</p>
      {opts.map((o) => <OptionRow key={o.key} world={world} club={club} o={o} />)}
    </section>
  );
}

/** Verein › Ausbau */
export function VenueView() {
  const { world, club } = useStore();
  const [sel, setSel] = useState<Sel>(null);
  const [view, setView] = useState<'plan' | 'innen' | 'aussen'>('plan');
  const money = useMemo(() => {
    if (!club) return null;
    const lv = levelOfClub(world, club.id);
    const have = club.venue.facilities.awayLocker, need = awayMin(lv), up = lv > 1 ? awayMin(lv - 1) : null;
    const away = have < need ? { bad: true, text: `Stufe ${have} – Pflicht ${need}`, tip: 'Unter dem Standard der Liga: Strafe je Saison und keine Aufstiegslizenz. In Komfort und Räume ausbauen.' }
      : up !== null && have < up ? { bad: false, text: `erfüllt · Aufstieg: Stufe ${up}`, tip: `Für die Lizenz der höheren Liga braucht ihr Stufe ${up} (fertig oder bis zum Saisonstart gebaut).` }
      : { bad: false, text: have === need ? 'erfüllt (Heimvorteil)' : 'erfüllt', tip: have === need ? 'Genau auf dem Pflichtstandard: Gäste fühlen sich nicht zu wohl – ein kleiner Heimvorteil.' : 'Über dem Pflichtstandard: komfortabel für die Gäste.' };
    // Lizenzauflagen der Liga (S-02b)
    const short = venueShortfalls(club, lv);
    const grace = licenceGrace(club, world.season);
    const lic = !short.length ? { bad: false, text: 'erfüllt', tip: 'Alle Mindeststufen der Liga für Räume und Komfort sind erfüllt.' }
      : { bad: !grace, text: grace ? `${short.length} offen · Frist Saisonende ${seasonLabel(club.venue.licenceUntil ?? world.season)}` : `${short.length} offen · Strafe ${fmtK(short.length * (ROOMS.LICENCE_FINE[lv] ?? 0))}/Saison`,
        tip: `Fehlt: ${short.map((s) => `${s.key === 'comfort' ? 'Komfort' : FACILITY_LABEL[s.key]} Stufe ${s.need} (jetzt ${s.have})`).join(', ')}. ${grace ? 'Nach einem Aufstieg habt ihr bis zum Ende der ersten Saison Zeit.' : 'Die Strafe läuft, bis alles gebaut ist.'} In einer Betreiberhalle zieht der Betreiber bei Auflagen mit.` };
    return { upkeep: venueUpkeep(club), rates: loanRates(club.venue, world.season), rental: venueRental(club), loges: logeIncome(world, club), away, lic };
  }, [club, world]);
  if (!club || !money) return null;
  const v = club.venue;
  const seats = club.arena.seats ?? { standing: 0, seated: 0, business: 0 };
  const full = totalSeats(v);
  return (
    <div className="stack">
      <section className="kpis" data-tour="vn-kpis">
        <div className="kpi" data-tip={OWNERSHIP_HINT[v.ownership]}><span>Halle</span><strong>{OWNERSHIP_LABEL[v.ownership]}</strong></div>
        <div className="kpi" data-tip={full !== club.arena.capacity ? `Wegen Bauarbeiten sind ${fmtNum(full - club.arena.capacity)} Plätze gesperrt` : 'Alle Plätze nutzbar'}>
          <span>Plätze</span><strong>{fmtNum(club.arena.capacity)}{full !== club.arena.capacity ? ` von ${fmtNum(full)}` : ''}</strong>
        </div>
        <div className="kpi"><span>Steh / Sitz / Business</span><strong>{fmtNum(seats.standing)} / {fmtNum(seats.seated)} / {fmtNum(seats.business)}</strong></div>
        <div className="kpi" data-tip={COMFORT_LABEL[v.comfort]}><span>Komfort</span><strong>Stufe {v.comfort} von 3</strong></div>
        <div className="kpi" data-tip={`Anlagen ${fmtK(money.upkeep.facilities)}${money.upkeep.building ? ` · Gebäude ${fmtK(money.upkeep.building)}` : ''}`}><span>Unterhalt / Saison</span><strong>{fmtK(money.upkeep.total)}</strong></div>
        <div className="kpi" data-tip={v.loans.length ? v.loans.map((l) => `${l.label}: ${fmtK(l.perYear)} bis ${l.untilSeason}/${String(l.untilSeason + 1).slice(2)}`).join(' · ') : 'Keine Kredite'}><span>Kreditraten / Saison</span><strong>{fmtK(money.rates)}</strong></div>
        {money.rental > 0 && <div className="kpi" data-tip="Konzerte und Messen in der eigenen Halle"><span>Vermietung / Saison</span><strong className="up">{fmtK(money.rental)}</strong></div>}
        {money.loges.loges > 0 && <div className="kpi" data-tip={`Logen werden für die ganze Saison an Firmen vermietet – je ${fmtK(money.loges.perLoge)}. Wie viele weggehen, hängt am Ansehen bei Sponsoren und an der Treue der Business-Fans.${money.loges.operator ? ' Die Hälfte der Miete behält der Betreiber der Halle, der die Logen gebaut hat.' : ''}`}><span>Logen vermietet</span><strong>{money.loges.rented} von {money.loges.loges} · {fmtK(money.loges.total)}</strong></div>}
        {money.away && <div className="kpi" data-tip={money.away.tip}><span>Gästekabine (Lizenz)</span><strong className={money.away.bad ? 'down' : ''}>{money.away.text}</strong></div>}
        <div className="kpi" data-tip={money.lic.tip}><span>Lizenzauflagen</span><strong className={money.lic.bad ? 'down' : ''}>{money.lic.text}</strong></div>
      </section>

      <section className="card" data-tour="vn-map">
        <div className="row-between">
          <h3>{club.arena.name}</h3>
          <div className="tabs vn-view">
            {(['plan', 'innen', 'aussen'] as const).map((x) => <button key={x} className={view === x ? 'on' : ''} onClick={() => setView(x)}>{x === 'plan' ? 'Plan' : x === 'innen' ? 'Innen' : 'Außen'}</button>)}
          </div>
        </div>
        {view === 'plan' ? <StadiumMap club={club} sel={sel} onSelect={setSel} />
          : <Scene img={arenaPhoto(club.arena.capacity, v.comfort, v.facilities.vip, view)} className="vn-photo" />}
        <div className="vn-legend small">
          <span><i style={{ background: COLOR.standing }} />Stehplätze</span>
          <span><i style={{ background: COLOR.seated }} />Sitzplätze</span>
          <span><i style={{ background: COLOR.business }} />Logen</span>
          <span><i className="hatch" />Baustelle</span>
          <span><i className="empty" />frei (+ = baubar)</span>
          <button className="btn small" onClick={() => setSel({ kind: 'rooms' })}>Komfort und Räume</button>
          <button className="btn small" onClick={() => setSel({ kind: 'arena' })}>Besitz und Neubau</button>
        </div>
        {v.builds.length > 0 && (
          <div className="vn-builds small">
            <b>Baustellen</b>
            {v.builds.map((b) => <span key={b.key}>{b.label} – fertig {formatDate(b.ready)} ({b.funding === 'cash' ? 'Eigenmittel' : 'Kredit'})</span>)}
          </div>
        )}
      </section>

      {sel?.kind === 'slot' ? <SlotPanel world={world} club={club} sel={sel} />
        : sel?.kind === 'rooms' ? <RoomsPanel world={world} club={club} />
        : sel?.kind === 'arena' ? <ArenaPanel world={world} club={club} />
        : <section className="card" data-tour="vn-detail"><p className="muted small">Klick auf einen Block, ein freies Feld (+) oder eine Raum-Ecke: Dort siehst du, was sich bauen lässt, was es kostet und wie lange es dauert. Gebaut wird auch während der Saison – betroffene Plätze sind dann gesperrt. Bezahlt wird aus Eigenmitteln oder per Kredit; Raten und Unterhalt plant der Vorstand im Etat ein.</p></section>}
    </div>
  );
}
