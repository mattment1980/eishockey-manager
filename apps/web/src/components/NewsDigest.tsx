/**
 * Info-Fenster (E-03/E-05, Matthias 01.12.2026):
 * - „Neues aus dem Verein“: nach jedem Zeitschritt alle neuen Meldungen, deren Art im Katalog `NEWS_TOPIC` popup = true hat,
 *   gebündelt nach Gruppen (Bild, Knopf zum passenden Reiter, je Gruppe abschaltbar).
 * - Entscheidungen (Zufallsereignisse mit Auswahl) als eigenes Fenster mit Bild und Antworten.
 * Während eines Live-Spiels wartet beides (`digestHold`), damit nichts vom Ergebnis verraten wird.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { News } from '@ehm/schema';
import { NEWS_GROUP, NEWS_TOPIC, rehabView, squadOf, pendingCtx, pendingApproach, formatDate, summerOf, openReports, uncoveredNeeds, OFFSEASON_PHASES, type NewsGroup } from '@ehm/core';
import { useStore } from '../store.tsx';
import { useZ5Window } from './Z5Windows.tsx';
import { Sheet } from './Sheet.tsx';
import { Scene } from './Scene.tsx';
import { newsImage, physioFullImage } from '../images.ts';
import { InjuryWays } from './Load.tsx';
import { PlayerName } from '../ui.tsx';
import { PendingEventCard, PressCard } from '../views/club/Events.tsx';
import { digestHold, groupOff, setGroupOff } from '../digest.ts';
import { stateIcon } from '../images.ts';
import { EiszeitPopup } from './Eiszeit.tsx';
import { ApproachCard } from '../views/youth/Poach.tsx';
import { DirectorReportCard } from './DirectorReport.tsx';

import type { Tab } from '../App.tsx';

/** Darstellung je Gruppe: Bild und Sprung in den passenden Reiter */
const LOOK: Record<NewsGroup, { img: string; tab: Tab; go: string }> = {
  injuries: { img: 'ui/tab-medizin', tab: 'roster', go: 'Zum Kader' },
  events: { img: 'ui/tab-spieltag', tab: 'match', go: 'Zur Woche' },
  market: { img: 'ui/tab-markt', tab: 'roster', go: 'Zum Kader › Markt' },
  finance: { img: 'ui/tab-verein', tab: 'overview', go: 'Zum Verein › Finanzen' },
  sponsors: { img: 'ui/tab-sponsoren', tab: 'overview', go: 'Zum Verein › Sponsoren' },
  staff: { img: 'ui/tab-staff', tab: 'staff', go: 'Zum Staff' },
  summer: { img: 'summer/saisonfinale', tab: 'match', go: 'Zur Sommerpause' },
  youth: { img: 'youth/tab-uebersicht', tab: 'youth', go: 'Zum Nachwuchs' },
  other: { img: 'ui/leer-nachrichten', tab: 'match', go: 'Zur Woche' },
};
const ORDER: NewsGroup[] = ['injuries', 'events', 'market', 'finance', 'sponsors', 'staff', 'summer', 'youth', 'other'];

const keyOf = (n: News) => `${n.date}|${n.text}`;
const popupWorthy = (n: News) => n.mine && NEWS_TOPIC[n.topic]?.popup && !groupOff(NEWS_TOPIC[n.topic].group);

export function NewsDigest({ go }: { go: (t: Tab) => void }) {
  const { world, club, simulating, readAwayPost, askPsychologist } = useStore();
  // P-12: Frühwarnung im eigenen Fenster (Entscheidung Matthias 14.12.2026)
  const [warn, setWarn] = useState<News | null>(null);
  // P-25: kein Platz beim Physio – eigenes Fenster mit der Wahl je Spieler (Entscheidung Matthias 15.12.2026)
  const [physio, setPhysio] = useState<{ texts: string[]; ids: string[] } | null>(null);
  const held = useSyncExternalStore(digestHold.subscribe, digestHold.get);
  const [items, setItems] = useState<News[]>([]);
  const seen = useRef<{ clubId: string; date: string; keys: Set<string> } | null>(null);

  // Neue Meldungen seit dem letzten Stand sammeln (während einer Simulation erst am Ende)
  useEffect(() => {
    if (simulating || !club) return;
    const keys = new Set(world.market.news.map(keyOf));
    const prev = seen.current;
    seen.current = { clubId: club.id, date: world.date, keys };
    // Erster Stand, anderer Verein, Spielstand geladen (Datum zurück oder keine Überschneidung): nichts nachmelden
    if (!prev || prev.clubId !== club.id || world.date < prev.date) return;
    if (prev.keys.size && !world.market.news.some((n) => prev.keys.has(keyOf(n)))) return;
    const fresh = world.market.news.filter((n) => !prev.keys.has(keyOf(n)) && n.date >= prev.date && popupWorthy(n));
    if (fresh.length) setItems((old) => [...fresh, ...old]);
    const warning = world.market.news.find((n) => n.mine && n.topic === 'calm.warning' && !prev.keys.has(keyOf(n)) && n.date >= prev.date);
    if (warning) setWarn(warning);
    const full = world.market.news.filter((n) => n.mine && n.topic === 'load.physio' && !prev.keys.has(keyOf(n)) && n.date >= prev.date);
    if (full.length) setPhysio({ texts: full.map((n) => n.text), ids: squadOf(world, club.id).filter((p) => { const v = rehabView(world, club.id, p.id); return !!v?.open && v.way === 'wait'; }).map((p) => p.id) });
  }, [world.market.news, world.date, simulating, club]);

  // Entscheidung: eigenes Fenster, bis beantwortet oder „Später“
  const pend = club ? pendingCtx(world, club.id) : null;
  const pendKey = pend ? `${pend.def.id}|${world.date}` : null;
  const [laterKey, setLaterKey] = useState<string | null>(null);
  // P-12 Pressekonferenz: einmal je Termin als Fenster, danach im Reiter Woche
  const press = club?.events.press;
  const pressKey = press && press.questions.some((q) => !press.answered.includes(q.id)) ? `pk|${press.date}` : null;
  const [laterPress, setLaterPress] = useState<string | null>(null);
  // Abwerbe-Anfrage im Nachwuchs (S-01b): ebenfalls eigenes Fenster
  const appr = club ? pendingApproach(world, club.id) : null;
  const apprKey = appr ? `${appr.player.id}|${appr.date}` : null;
  const [laterAppr, setLaterAppr] = useState<string | null>(null);
  // Meldung des Sportdirektors (Z-4)
  const reps = club ? openReports(world, club.id) : [];
  const repKey = reps.length ? reps.map((r) => r.playerId).join(',') : null;
  const [laterRep, setLaterRep] = useState<string | null>(null);

  // Z-5: Baustelle, Berater-Anrufe, Tryout-Ende, Meilensteine
  const z5 = useZ5Window();

  if (held || simulating) return null;

  // Urlaubspost (Sommerpause, Sprung über rund zwei Wochen): alle eigenen Meldungen seit dem Abflug in einem Fenster
  const away = club ? summerOf(world, club.id).away : undefined;
  const post = away ? world.market.news.filter((n) => n.mine && n.date >= away && !groupOff(NEWS_TOPIC[n.topic].group)) : [];
  if (away || items.length) {
    const list0 = away ? post : items;
    const groups = ORDER.map((g) => [g, list0.filter((n) => NEWS_TOPIC[n.topic].group === g)] as const).filter(([, l]) => l.length);
    const close = () => { setItems([]); if (away) readAwayPost(); };
    const title = away ? 'Urlaubspost' : 'Neues aus dem Verein';
    const needs = away && club && world.offseason ? uncoveredNeeds(world, club.id, OFFSEASON_PHASES[world.offseason.phase]?.newSeason ? world.season : world.season + 1) : [];
    return (
      <Sheet onClose={close} label={title} wide>
        <h2 className="digest-title">{title}</h2>
        {away && <p className="muted small">Was zwischen dem {formatDate(away)} und dem {formatDate(world.date)} passiert ist{post.length ? '' : ': nichts Besonderes – ruhige Tage'}.</p>}
        {away && needs.length > 0 && <p className="alert small">Offene Stellen für die neue Saison ohne Suchauftrag: {needs.map((n) => `${n.label} (${n.missing})`).join(', ')} – Suchaufträge unter Kader › Planer.</p>}
        <div className="digest">
          {groups.map(([g, list]) => (
            <section key={g} className="digest-group">
              <Scene img={list.map((n) => newsImage(n.topic, n.text)).find(Boolean) ?? LOOK[g].img} className="digest-scene" color={club?.colors.primary}><span className="digest-label">{NEWS_GROUP[g].label}</span></Scene>
              <ul className="digest-list">
                {list.map((n) => <li key={keyOf(n)}><small className="muted" data-tip={formatDate(n.date)}>{`${+n.date.slice(8, 10)}.${+n.date.slice(5, 7)}.`}</small><span>{n.text}</span></li>)}
              </ul>
              <div className="digest-actions">
                <button className="btn small" onClick={() => { close(); go(LOOK[g].tab); }}>{LOOK[g].go} ›</button>
                <button className="btn ghost small" onClick={() => { setGroupOff(g, true); setItems((old) => old.filter((n) => NEWS_TOPIC[n.topic].group !== g)); }}
                  data-tip="Diese Meldungen erscheinen dann nur noch in der Nachrichtenliste. Wieder einschalten: Hauptmenü › Einstellungen.">
                  Nicht mehr im Fenster zeigen
                </button>
              </div>
            </section>
          ))}
        </div>
        <div className="st-row digest-foot">
          <button className="btn primary" onClick={close}>Weiter</button>
        </div>
      </Sheet>
    );
  }

  if (pend && pendKey !== laterKey && !groupOff('events')) {
    return (
      <Sheet onClose={() => setLaterKey(pendKey)} label="Entscheidung">
        <PendingEventCard />
        <div className="st-row">
          <button className="btn ghost" onClick={() => setLaterKey(pendKey)} data-tip="Die Karte bleibt im Reiter Woche – vor dem nächsten Spiel musst du (oder der Co-Trainer) entscheiden.">Später entscheiden</button>
        </div>
      </Sheet>
    );
  }
  if (physio && club) {
    const waiting = physio.ids.map((id) => world.players.find((p) => p.id === id)).filter((p) => !!p && !!rehabView(world, club.id, p.id));
    return (
      <Sheet onClose={() => setPhysio(null)} label="Physio ausgelastet">
        <Scene img={physioFullImage()} className="digest-scene" color={club.colors.primary}><span className="digest-label">Physio ausgelastet</span></Scene>
        {physio.texts.map((t) => <p key={t}>{t}</p>)}
        <p className="muted small">Ohne Aufbau kommt er pünktlich zurück, ist aber nicht austrainiert. Die Spezialklinik übernimmt den Aufbau gegen Geld. Ein besserer Physio betreut mehr Spieler gleichzeitig.</p>
        <ul className="plain physio-full">
          {waiting.map((p) => <li key={p!.id}><b><PlayerName p={p!} /></b><InjuryWays p={p!} /></li>)}
        </ul>
        <div className="st-row digest-foot">
          <button className="btn primary" onClick={() => setPhysio(null)}>Weiter</button>
          <button className="btn ghost" onClick={() => { setPhysio(null); go('staff'); }}>Zum Staff</button>
        </div>
      </Sheet>
    );
  }
  if (warn) {
    const psy = world.staff.some((s) => s.role === 'psychologist' && s.contract?.clubId === club?.id);
    return (
      <Sheet onClose={() => setWarn(null)} label="Frühwarnung">
        <section className="card warn-card">
          <div className="warn-head">{stateIcon('warnsignal') && <img src={stateIcon('warnsignal')!.src} alt="" />}<h3>Frühwarnung</h3></div>
          <p className="warn-text">{warn.text}</p>
          <p className="muted small">Die Stimmung in der Kabine kippt. Jetzt helfen Gespräche, ein gemeinsamer Termin oder ein klares Signal – später wird es teurer.</p>
          <div className="btn-row">
            <button className="btn primary" onClick={() => { askPsychologist(); setWarn(null); }}>{psy ? 'Psychologen um Rat fragen' : 'Co-Trainer um Rat fragen'}</button>
            <button className="btn" onClick={() => { setWarn(null); go('roster'); }}>Zur Kabine</button>
            <button className="btn ghost" onClick={() => setWarn(null)}>Verstanden</button>
          </div>
        </section>
      </Sheet>
    );
  }
  if (pressKey && pressKey !== laterPress && !groupOff('events')) {
    return (
      <Sheet onClose={() => setLaterPress(pressKey)} label="Pressekonferenz">
        <PressCard />
        <div className="st-row">
          <button className="btn ghost" onClick={() => setLaterPress(pressKey)} data-tip="Die Fragen bleiben im Reiter Woche – bis zur Frist kannst du noch antworten.">Später antworten</button>
        </div>
      </Sheet>
    );
  }
  if (appr && apprKey !== laterAppr) {
    return (
      <Sheet onClose={() => setLaterAppr(apprKey)} label="Entscheidung Nachwuchs">
        <ApproachCard />
        <div className="st-row">
          <button className="btn ghost" onClick={() => setLaterAppr(apprKey)} data-tip="Die Anfrage bleibt im Reiter Nachwuchs › Übersicht – nach zwei Wochen entscheidet der Nachwuchsleiter.">Später entscheiden</button>
        </div>
      </Sheet>
    );
  }
  // Z-4: Meldung des Sportdirektors (eigenes Fenster, bis „Gesehen“ oder „Später“)
  if (repKey && repKey !== laterRep) {
    return (
      <Sheet onClose={() => setLaterRep(repKey)} label="Meldung des Sportdirektors" wide>
        <DirectorReportCard onDone={() => setLaterRep(repKey)} onLater={() => setLaterRep(repKey)} />
      </Sheet>
    );
  }
  if (z5) return z5;
  // Magazin „Eiszeit“: neue Ausgabe nach den Meldungen und Entscheidungen
  return <EiszeitPopup />;
}

/** Einstellungen: welche Gruppen im Info-Fenster erscheinen (Hauptmenü › Einstellungen) */
export function NewsSettingsCard() {
  const [, force] = useState(0);
  const groups: NewsGroup[] = ['injuries', 'events', 'market', 'finance', 'sponsors'];
  return (
    <section className="card">
      <h3>Info-Fenster</h3>
      <p className="muted small">Wichtige Meldungen erscheinen nach jedem Schritt gebündelt in einem Fenster „Neues aus dem Verein“; Entscheidungen öffnen ein eigenes Fenster. Alles steht außerdem in den Nachrichten im Reiter Woche.</p>
      <div className="sound-rows">
        {groups.map((g) => (
          <label key={g} className="check">
            <input type="checkbox" checked={!groupOff(g)} onChange={(e) => { setGroupOff(g, !e.target.checked); force((x) => x + 1); }} />
            {NEWS_GROUP[g].label}{g === 'events' ? ' (inkl. Entscheidungen)' : ''}
          </label>
        ))}
      </div>
    </section>
  );
}
