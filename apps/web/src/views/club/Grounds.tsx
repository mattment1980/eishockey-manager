/**
 * Verein › Stadion & Gelände › Vereinsgelände (P-23, Entwurf B): Band „Ansehen des Vereins“, Bauflächen als Karten mit Bildern,
 * Detailansicht der gewählten Fläche (Stufenleiter, nächster Schritt, Unterhalt, Renovieren). Inhalt aus `core` (`groundsView`);
 * Bilder nur über `groundsImage`. Welche Darstellung der große Bildschirm zeigt, steht in `GROUNDS_DISPLAY` (V28).
 */
import { useState } from 'react';
import type { Club } from '@ehm/schema';
import { GROUNDS_DECAY_IMAGE, type GroundsPlotView, formatDate, fmtK, groundsTotals, groundsView, prestigeStand } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Scene } from '../../components/Scene.tsx';
import { groundsImage } from '../../images.ts';
import { euro } from '../../labels.ts';

/** Darstellung des Geländes am großen Bildschirm: Karten (Entwurf B) – das Geländebild (Entwurf A) ist ein Versuch und noch nicht gebaut */
const GROUNDS_DISPLAY: 'cards' = 'cards';

/** Farbe des Zustands */
const toneOf = (p: GroundsPlotView) => `t-${p.level === 0 ? 'free' : p.condition === 'Neu' ? 'new' : p.stage === 0 ? 'ok' : p.stage === 1 ? 'warn' : 'bad'}`;

/** Bild einer Baufläche oder Platzhalter mit Namen (B10); fehlt nur das Verfallsbild, wird das Bild der Stufe abgedunkelt */
function PlotPicture({ p, big }: { p: GroundsPlotView; big?: boolean }) {
  const decayed = p.stage >= GROUNDS_DECAY_IMAGE;
  const key = groundsImage(p.key, p.level, decayed);
  if (!key) return <div className={`gr-pic ph${big ? ' big' : ''}`}><span>{p.level ? p.name : 'Baufläche frei'}</span></div>;
  return <Scene img={key} className={`gr-pic${big ? ' big' : ''}${decayed && !key.endsWith('-verfall') ? ' dim' : ''}`} />;
}

function Ladder({ p }: { p: GroundsPlotView }) {
  return (
    <div className="gr-ladder" role="img" aria-label={`Stufe ${p.level} von ${p.max}`}>
      {Array.from({ length: p.max }, (_, i) => <span key={i} className={i < p.level ? 'on' : ''} />)}
    </div>
  );
}

/** Knopf für den nächsten Schritt (Bauen, Renovieren) oder der Sperrgrund */
function NextAction({ p, onPick }: { p: GroundsPlotView; onPick: () => void }) {
  const { orderGroundsBuild, renovateGrounds } = useStore();
  if (p.building) return <div className="gr-note">Im Bau: {p.building.label} – fertig {formatDate(p.building.due)}</div>;
  if (p.renovate) return <button className="btn primary gr-act" disabled={!!p.renovate.blocked} data-tip={p.renovate.blocked ?? undefined} onClick={() => renovateGrounds(p.key)}>Renovieren · {euro(p.renovate.price)}</button>;
  if (p.key === 'statues') return <button className="btn gr-act" onClick={onPick}>{p.next ? 'Statuen in der Ruhmeshalle' : p.level >= p.max ? 'Alle Sockel belegt' : 'Wartet auf Legenden'}</button>;
  if (!p.next) return <div className="gr-note">Höchste Stufe erreicht</div>;
  if (p.next.blocked && p.next.blocked !== 'Nicht genug Geld auf dem Konto') return <div className="gr-note">{p.next.blocked}</div>;
  return (
    <button className="btn primary gr-act" disabled={!!p.next.blocked} data-tip={p.next.blocked ?? `Bauzeit ${p.next.months} Monate`} onClick={() => orderGroundsBuild(p.key)}>
      {p.next.label} · {euro(p.next.price)}
    </button>
  );
}

function PlotCard({ p, on, onSelect, onHall }: { p: GroundsPlotView; on: boolean; onSelect: () => void; onHall: () => void }) {
  return (
    <article className={`gr-card${on ? ' on' : ''}`} onClick={onSelect}>
      <PlotPicture p={p} />
      <div className="gr-body">
        <div className="gr-head"><h3>{p.name}</h3><span className={`gr-state ${toneOf(p)}`}>{p.condition}</span></div>
        <Ladder p={p} />
        <div className="muted small">{p.key === 'statues' ? `${p.level} von ${p.max} Sockeln` : `Stufe ${p.level} von ${p.max}`}</div>
        <div className="gr-foot" onClick={(e) => e.stopPropagation()}><NextAction p={p} onPick={onHall} /></div>
      </div>
    </article>
  );
}

function PlotDetail({ p, onHall }: { p: GroundsPlotView; onHall: () => void }) {
  const { setGroundsUpkeep, renovateGrounds } = useStore();
  return (
    <aside className="card gr-detail" data-tour="gr-detail">
      <PlotPicture p={p} big />
      <div className="muted small">Ausgewählt</div>
      <h3>{p.name}</h3>
      <div className="gr-chips"><span className="gr-chip">{p.key === 'statues' ? `${p.level} von ${p.max} Sockeln` : `Stufe ${p.level} von ${p.max}`}</span><span className={`gr-state ${toneOf(p)}`}>{p.condition}</span></div>
      <ol className="gr-steps">
        {p.steps.map((s, i) => (
          <li key={i} className={s.built ? 'built' : i === p.level ? 'next' : ''}>
            <span className="gr-num">{i + 1}</span><span className="gr-name">{s.name}</span>
            <span className="gr-price">{s.built ? 'gebaut' : euro(s.price)}</span>
          </li>
        ))}
      </ol>
      <NextAction p={p} onPick={onHall} />
      {p.key !== 'statues' && p.upkeepOn !== null && (
        <div className="gr-upkeep">
          <div className="row-between"><span className="muted">Unterhalt je Saison</span><strong>{euro(p.upkeep)}</strong></div>
          <label className="gr-check"><input type="checkbox" checked={p.upkeepOn} onChange={(e) => setGroundsUpkeep(p.key, e.target.checked)} /> Unterhalt zahlen</label>
          <p className="muted small">Ohne Unterhalt verfällt das Bauwerk, erst langsam, dann schneller. Wieder einschalten hält den Zustand, zurück holt es nur eine Renovierung.</p>
        </div>
      )}
      {p.key === 'statues' && p.statues.length > 0 && (
        <ul className="gr-statues">
          {p.statues.map((s) => (
            <li key={s.legendId}>
              <span className="gr-name">{s.name}</span><span className="muted small">{s.condition}</span>
              <label className="gr-check small"><input type="checkbox" checked={s.upkeepOn} onChange={(e) => setGroundsUpkeep(`statue:${s.legendId}`, e.target.checked)} /> Unterhalt {fmtK(s.upkeep)}</label>
              {s.renovate && <button className="btn small" disabled={!!s.renovate.blocked} onClick={() => renovateGrounds(`statue:${s.legendId}`)}>Renovieren · {fmtK(s.renovate.price)}</button>}
            </li>
          ))}
        </ul>
      )}
      {(p.key === 'museum' || p.key === 'statues') && <button className="btn ghost" onClick={onHall}>Ruhmeshalle betreten</button>}
    </aside>
  );
}

/** Band „Ansehen des Vereins“: Balken des Geländes, Marke der Erwartung, Satz in Worten – ohne Zahlen (V18) */
export function PrestigeBand({ club, season }: { club: Club; season: number }) {
  const s = prestigeStand(club, season);
  return (
    <section className="gr-band" data-tour="gr-band">
      <div className="gr-band-text">
        <div className="muted gr-kicker">Ansehen des Vereins</div>
        <div className={`gr-title t-${s.tone}`}>{s.title}</div>
        <div className="muted small">{s.text}</div>
      </div>
      <div className="gr-band-bar">
        <div className="gr-bar"><i style={{ width: `${s.bar * 100}%` }} /><b style={{ left: `${s.mark * 100}%` }} /></div>
        <div className="gr-legend small"><span><i className="have" />Vereinsgelände heute</span><span><i className="want" />Erwartung der Vereinsführung</span></div>
      </div>
    </section>
  );
}

export function GroundsView({ onHall }: { onHall: () => void }) {
  const { world, club } = useStore();
  const [sel, setSel] = useState<string>('office');
  if (!club) return null;
  const plots = groundsView(club, world.date);
  const t = groundsTotals(club);
  const cur = plots.find((p) => p.key === sel) ?? plots[0];
  return (
    <div className="stack">
      <PrestigeBand club={club} season={world.season} />
      <div className={`gr-layout ${GROUNDS_DISPLAY}`}>
        <div className="gr-cards" data-tour="gr-cards">
          {plots.map((p) => <PlotCard key={p.key} p={p} on={p.key === cur.key} onSelect={() => setSel(p.key)} onHall={onHall} />)}
        </div>
        <PlotDetail p={cur} onHall={onHall} />
      </div>
      <section className="gr-totals card">
        <span><span className="muted">Unterhalt Vereinsgelände je Saison</span> <strong>{euro(t.upkeep)}</strong></span>
        <span><span className="muted">Wert der Bauten</span> <strong>{euro(t.value)}</strong></span>
        <span><span className="muted">Bauten ohne Unterhalt</span> <strong>{t.neglected}</strong></span>
      </section>
    </div>
  );
}
