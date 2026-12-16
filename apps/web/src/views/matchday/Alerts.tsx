import type { Fixture } from '@ehm/schema';
import { lineupQuestion, shortageFor, isTemp, youngRuleFor, rulesOf, fillStrength, toDisplay1 } from '@ehm/core';
import { useEffect } from 'react';
import { useStore } from '../../store.tsx';
import { digestHold } from '../../digest.ts';
import { PlayerName } from '../../ui.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import type { PendingLive } from '../../store/persistence.ts';

/** Pflichthinweise vor dem Anpfiff: Aufstellung, Personalnot, unterbrochenes Live-Spiel */
export function Alerts({ issues, askClosed, setAskClosed, stuck, next, paused, resumeLive, bookPaused, locked, onLineup }: {
  issues: ReturnType<typeof lineupQuestion>; askClosed: string | null; setAskClosed: (v: string | null) => void; stuck: string[]; next: Fixture | null;
  paused: PendingLive | null; resumeLive: (p: PendingLive) => void; bookPaused: (p: PendingLive) => void; locked: boolean; onLineup: () => void;
}) {
  const { world, club, byId, clubById, coverLineup } = useStore();
  // Solange die Frage zur Aufstellung offen ist, warten Sammelfenster und Einzelfenster (z. B. „Physio ausgelastet“) – nie zwei Fenster übereinander
  const asking = !!club && issues.length > 0 && askClosed !== world.prepared;
  useEffect(() => (asking ? digestHold.add() : undefined), [asking]);
  if (!club) return null;
  return (
    <>
      {issues.length > 0 && (
        <section className="card lineup-ask" role="alert">
          <h3>Aufstellung prüfen</h3>
          <p className="small">So können wir nicht spielen: {issues.map((x, i) => <span key={x.playerId}>{i ? ', ' : ''}{byId.get(x.playerId) ? <PlayerName p={byId.get(x.playerId)!} /> : 'ein Spieler'} ({x.reason})</span>)}.</p>
          <div className="st-row">
            <button className="btn primary" onClick={coverLineup} disabled={locked}>KI stellt auf</button>
            <button className="btn" onClick={onLineup}>Selbst anpassen</button>
          </div>
        </section>
      )}
      {asking && (
        <Sheet onClose={() => setAskClosed(world.prepared)} label="Aufstellung prüfen">
          <h3>So können wir nicht spielen</h3>
          <p>Vor dem Anpfiff fallen aus deiner gespeicherten Aufstellung aus:</p>
          <ul className="lineup-ask-list">
            {issues.map((x) => <li key={x.playerId}>{byId.get(x.playerId) ? <PlayerName p={byId.get(x.playerId)!} /> : 'Ein Spieler'} – {x.reason}</li>)}
          </ul>
          <p className="muted small">„KI stellt auf“ ersetzt nur die Ausfälle durch die besten freien Spieler, der Rest deiner Aufstellung bleibt. Oder du stellst selbst um.</p>
          <div className="st-row">
            <button className="btn primary" onClick={() => { coverLineup(); setAskClosed(world.prepared); }}>KI stellt auf</button>
            <button className="btn" onClick={() => { setAskClosed(world.prepared); onLineup(); }}>Selbst anpassen</button>
          </div>
        </Sheet>
      )}
      {stuck.length > 0 && issues.length === 0 && next && (() => {
        const sh = shortageFor(world, club.id, next);
        // Stärke der Platzhalter aus der eigenen U20 (K-18 1i)
        const fs = toDisplay1(fillStrength(world, club).skater);
        const [lo, hi] = [Math.round(fs - 0.3), Math.round(fs + 0.3)];
        const real = sh.temps.filter((p) => !isTemp(p.id));
        const fake = sh.temps.filter((p) => isTemp(p.id));
        return (
          <div className="alert" data-tip="Zuerst helfen U20-Spieler aus dem eigenen Nachwuchs aus. Reicht das nicht, gibt es Platzhalter nur für dieses Spiel – sie stehen nie im Kader.">
            Personalnot – kein gesunder Ersatz für {stuck.map((id, i) => <span key={id}>{i ? ', ' : ''}{byId.get(id) ? <PlayerName p={byId.get(id)!} /> : 'einen Spieler'}</span>)}.
            {sh.threeLines && ' Wir spielen mit drei Sturmreihen.'}
            {real.length > 0 && <> Aus der U20 helfen aus: {real.map((p, i) => <span key={p.id}>{i ? ', ' : ''}<PlayerName p={p} /> ({p.position})</span>)}.</>}
            {fake.length > 0 && ` ${fake.length === 1 ? 'Ein Nachwuchsspieler hilft' : `${fake.length} Nachwuchsspieler helfen`} aus (${fake.map((p) => p.position).join(', ')}; Stärke ${lo}–${hi}).`}
            {' '}Verstärkung gibt es im Kader › Markt.
          </div>
        );
      })()}
      {next && issues.length === 0 && rulesOf(world, club.id).young && (() => {
        // K-18: Pflichtplätze junger Deutscher – Hinweis, was am Spieltag passiert (nie gesperrt)
        const y = youngRuleFor(world, club.id, next);
        if (!y.threeLines && !y.temps.length && !y.swaps.length) return null;
        const n = y.kinds.empty;
        return (
          <div className="alert" data-tip="Auf dem Spielbericht sind Plätze für junge Deutsche vorbehalten. Zuerst spielen eigene Spieler mit Vertrag, dann Hochgezogene, dann Nachwuchsspieler aus der Akademie (nur dieses Spiel, wenn die Akademie den Mindeststandard erfüllt).">
            {y.threeLines && `Am Spieltag ${n === 1 ? 'fehlt 1 Pflichtplatz' : `fehlen ${n} Pflichtplätze`} für junge Deutsche – du spielst mit 3 Reihen.`}
            {y.swaps.length > 0 && <>Pflichtplätze: Der Co-Trainer stellt {y.swaps.map((s, i) => <span key={s.in}>{i ? ', ' : ''}{byId.get(s.in) ? <PlayerName p={byId.get(s.in)!} /> : 'einen jungen Spieler'}</span>)} für {y.swaps.length === 1 ? 'einen älteren Spieler' : 'ältere Spieler'} auf. </>}
            {y.temps.length > 0 && `${y.temps.length === 1 ? 'Ein Pflichtplatz wird' : `${y.temps.length} Pflichtplätze werden`} mit Nachwuchsspielern aus der Akademie aufgefüllt (${y.temps.map((p) => p.position).join(', ')}).`}
            {' '}Unter „Reihen“ siehst du die Zähler.
          </div>
        );
      })()}
      {paused && next && paused.fixtureId === next.id && (
        <section className="card resume-live" role="alert">
          <h3>Live-Spiel unterbrochen</h3>
          <p className="small">Das Spiel gegen {clubById.get(next.home === club.id ? next.away : next.home)!.shortName} wurde nicht zu Ende geschaut. Das Ergebnis stand beim Anpfiff schon fest und ist gesichert.</p>
          <div className="st-row">
            <button className="btn primary" onClick={() => resumeLive(paused)} disabled={locked}>Weiterschauen</button>
            <button className="btn" onClick={() => bookPaused(paused)} disabled={locked}>Ergebnis übernehmen</button>
          </div>
        </section>
      )}
    </>
  );
}
