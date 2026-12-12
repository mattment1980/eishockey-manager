import { runCommand } from '@ehm/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { World, Club, Player, Terms } from '@ehm/schema';
import type { OfferResponse } from '@ehm/core';
import { exportWorldJson, importWorldJson, feedbackJson, ensureHumanYouth, OUTDATED_SAVE, type FeedbackInfo } from '@ehm/data';
import { commander, setCommandErrorSink, type Action, type SaveGame } from './store/types.ts';
import { load, persist, fresh, withCompetition, withScouting, humanClubId, hasStoredTemplate, storeTemplate, readTemplate, loadDaySpeed, outdatedOnLoad } from './store/persistence.ts';
import { addDays, daysBetween, clubOf, rosterOf, squadOf } from '@ehm/core';
import { teamActions, type TeamActions } from './store/teamActions.ts';
import { businessActions, type BusinessActions } from './store/businessActions.ts';
import { summerActions, type SummerActions } from './store/summerActions.ts';
import { youthActions, type YouthActions } from './store/youthActions.ts';

/**
 * Spielstand (React-Kontext). Jede Eingabe des Managers läuft als Aktion über `act` (siehe store/types.ts);
 * die Aktionen sind nach Bereichen in store/*Actions.ts gruppiert.
 */
interface Store extends TeamActions, BusinessActions, SummerActions, YouthActions {
  world: World;
  club: Club | null;
  /** Einsatzkader (wer für den Verein aufläuft; mit Förderlizenz ohne abgegebene, mit aufgenommenen Förderspielern) */
  players: Player[];
  /** Vertragskader (Gehalt, Vertrag, Sommer; mit abgegebenen Förderspielern) */
  roster: Player[];
  byId: Map<string, Player>;
  clubById: Map<string, Club>;
  /** Läuft gerade eine Simulation? */
  simulating: boolean;
  /** Tages-Animation (Z-1): angezeigtes Datum, solange die Tage weiterlaufen (null = keine Animation) */
  ticker: string | null;
  /** Tages-Animation überspringen */
  /** Letzter Fehler beim Speichern im Browser (null = alles gespeichert) */
  saveError: string | null;
  /** Hinweis zu einer abgelehnten Eingabe (verschwindet nach einigen Sekunden) */
  cmdError: string | null;
  clearCmdError: () => void;
  /** Hinweis beim Start (z. B. veralteter Spielstand verworfen); null = keiner */
  loadNotice: string | null;
  dismissLoadNotice: () => void;
  chooseClub: (id: string) => void;
  /** Spieltage simulieren: `run` rechnet auf einer Kopie; Eingaben währenddessen werden danach erneut angewendet */
  simulate: (run: (w: World) => Promise<World>) => Promise<void>;
  newGame: () => void;
  makeOffer: (playerId: string, terms: Terms) => OfferResponse;
  /** Nachwuchstalent: Fördervertrag geben (Fehlertext, wenn nicht möglich) */
  signYouth: (playerId: string) => string | null;
  /** Z-5: Berater-Anruf beantworten; Fehlertext oder null */
  answerAgent: (callId: string, choice: 'sign' | 'tryout' | 'talks' | 'decline') => string | null;
  /** Sanierungsfall: kostenlose Vertragsauflösung anbieten (Antworttext) */
  offerTermination: (playerId: string) => string;
  /** Datenwerkstatt: Welt ändern (als Aktion, auch während einer Simulation sicher) */
  editWorld: (fn: (w: World) => World) => void;
  /** Vor Spielbeginn: Welt komplett ersetzen (z. B. nach Import oder Neuaufbau) */
  replaceWorld: (w: World) => void;
  /** Eigene Vorlage (Datensatz) im Browser */
  hasTemplate: boolean;
  saveTemplate: () => Promise<string | null>;
  loadTemplate: () => Promise<string | null>;
  /** Spielstand als JSON-Text (zum Herunterladen) */
  exportSave: () => string;
  /** Feedback-Datei (Beschreibung + Spielstand) als JSON-Text */
  exportFeedback: (info: FeedbackInfo) => string;
  /** Spielstand aus JSON-Text laden; gibt Fehlermeldungen zurück (leer = geladen) */
  importSave: (json: string) => string[];
}

const Ctx = createContext<Store | null>(null);

/** Lädt den Spielstand (IndexedDB) und zeigt bis dahin einen Ladebildschirm */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [initial, setInitial] = useState<SaveGame | null>(null);
  useEffect(() => {
    let alive = true;
    void load().then((s) => { if (alive) setInitial(s ?? fresh()); });
    return () => { alive = false; };
  }, []);
  if (!initial) return <div className="boot-screen"><p className="muted">Spielstand wird geladen …</p></div>;
  return <StoreInner initial={initial}>{children}</StoreInner>;
}

function StoreInner({ initial, children }: { initial: SaveGame; children: ReactNode }) {
  const [save, setSave] = useState<SaveGame>(initial);
  const [simulating, setSimulating] = useState(false);
  const [ticker, setTicker] = useState<string | null>(null);
  const skip = useRef(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cmdError, setCmdError] = useState<string | null>(null);
  useEffect(() => {
    let timer = 0;
    setCommandErrorSink((m) => { setCmdError(m); window.clearTimeout(timer); timer = window.setTimeout(() => setCmdError(null), 6000); });
    return () => { setCommandErrorSink(null); window.clearTimeout(timer); };
  }, []);
  const [hasTemplate, setHasTemplate] = useState(false);
  const [loadNotice, setLoadNotice] = useState<string | null>(outdatedOnLoad ? OUTDATED_SAVE : null);
  useEffect(() => { void hasStoredTemplate().then(setHasTemplate); }, []);
  /** Aktionen, die während einer laufenden Simulation ausgeführt wurden */
  const pending = useRef<Action[] | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  // Speichern gebündelt (große Welten): kurz nach der letzten Änderung, beim Verlassen sofort
  const latest = useRef(save);
  latest.current = save;
  useEffect(() => {
    const id = setTimeout(() => { void persist(save).then(setSaveError); }, 400);
    return () => clearTimeout(id);
  }, [save]);
  useEffect(() => {
    const flush = () => { void persist(latest.current); };
    const hide = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', hide); };
  }, []);

  const act = useCallback((a: Action) => {
    if (pending.current) pending.current.push(a);
    setSave((s) => ({ ...s, world: a(s.world, s.clubId) }));
  }, []);

  const simulate = useCallback(async (run: (w: World) => Promise<World>) => {
    if (pending.current) return; // läuft schon
    pending.current = [];
    setSimulating(true);
    try {
      const from = saveRef.current.world.date;
      const result = await run(saveRef.current.world);
      // Tages-Animation: Markierung springt Tag für Tag weiter, erst danach erscheint die neue Welt
      await animateDays(from, result.date, setTicker, skip);
      const actions = pending.current ?? [];
      setSave((s) => ({ ...s, world: actions.reduce((w, a) => a(w, s.clubId), result) }));
    } catch (err) {
      // Fehler in der Simulation: Spielstand bleibt unverändert, Meldung statt endlosem „Simuliere …“
      console.error(err);
      setSaveError(`Die Simulation ist auf einen Fehler gestoßen und wurde abgebrochen (${err instanceof Error ? err.message : String(err)}). Der Spielstand ist unverändert – bitte eine Sicherung herunterladen und melden.`);
    } finally {
      pending.current = null;
      setTicker(null);
      skip.current = false;
      setSimulating(false);
    }
  }, []);

  const store = useMemo<Store>(() => {
    const cmd = commander(act);
    const byId = new Map(save.world.players.map((p) => [p.id, p]));
    const clubById = new Map(save.world.clubs.map((c) => [c.id, c]));
    const club = clubOf(save.world, save.clubId) ?? null;
    return {
      world: save.world,
      club,
      byId,
      clubById,
      simulating,
      ticker,
      saveError,
      cmdError,
      clearCmdError: () => setCmdError(null),
      loadNotice,
      dismissLoadNotice: () => setLoadNotice(null),
      players: club ? squadOf(save.world, club.id) : [],
      roster: club ? rosterOf(save.world, club.id) : [],
      chooseClub: (id) =>
        setSave((s) => ({
          ...s,
          clubId: id,
          world: ensureHumanYouth(withScouting({ ...s.world, clubs: s.world.clubs.map((c) => (c.id === id ? { ...c, controller: { type: 'human' as const } } : c)) }, id), id),
        })),
      simulate,
      newGame: () => setSave(fresh()),
      makeOffer: (playerId, terms) => {
        if (!save.clubId) return { kind: 'invalid', text: 'Kein Verein gewählt.' };
        // Antwort für die Anzeige aus dem aktuellen Stand; die Aktion selbst läuft über die Warteschlange
        const r = runCommand(save.world, save.clubId, 'submitOffer', playerId, terms).reply!;
        cmd('submitOffer')(playerId, terms);
        return r.response;
      },
      offerTermination: (playerId) => {
        if (!save.clubId) return 'Kein Verein gewählt.';
        const r = runCommand(save.world, save.clubId, 'offerTermination', playerId).reply!;
        cmd('offerTermination')(playerId);
        return r.text;
      },
      signYouth: (playerId) => {
        const r = runCommand(save.world, save.clubId, 'signYouth', playerId);
        if (r.error) return r.error;
        cmd('signYouth')(playerId);
        return null;
      },
      answerAgent: (callId, choice) => {
        if (!save.clubId) return 'Kein Verein gewählt.';
        const r = runCommand(save.world, save.clubId, 'answerAgent', callId, choice);
        if (r.error) return r.error;
        cmd('answerAgent')(callId, choice);
        return null;
      },
      editWorld: (fn) => act((w) => fn(w)),
      ...teamActions(act),
      ...businessActions(act),
      ...summerActions(act),
      ...youthActions(act),
      replaceWorld: (w) => setSave((s) => ({ ...s, world: w })),
      hasTemplate,
      saveTemplate: async () => {
        const err = await storeTemplate(save.world);
        if (!err) setHasTemplate(true);
        return err;
      },
      loadTemplate: async () => {
        const raw = await readTemplate();
        if (!raw) return 'Keine Vorlage gespeichert.';
        const res = importWorldJson(raw);
        if (!res.ok) return res.errors[0] === OUTDATED_SAVE ? 'Veraltete Vorlage (Kader & Teams), bitte neu anlegen' : `Vorlage fehlerhaft: ${res.errors.slice(0, 2).join('; ')}`;
        setSave({ world: res.world, clubId: null });
        return null;
      },
      exportSave: () => exportWorldJson(save.world),
      exportFeedback: (info) => feedbackJson(save.world, info),
      importSave: (json) => {
        const res = importWorldJson(json);
        if (!res.ok) return res.errors;
        const clubId = humanClubId(res.world);
        setSave({ world: withScouting(withCompetition(res.world), clubId), clubId });
        return [];
      },
    };
  }, [save, simulating, ticker, saveError, cmdError, loadNotice, hasTemplate, act, simulate]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

/**
 * Tages-Animation (Z-1, reine Darstellung): von `from` bis `to` Tag für Tag (≈ 200 ms, schnell ≈ 90 ms);
 * lange Sprünge laufen in größeren Schritten, damit sie höchstens ≈ 3 s (schnell 1,5 s) dauern.
 * Klick oder Taste überspringt.
 */
async function animateDays(from: string, to: string, set: (d: string | null) => void, skip: { current: boolean }): Promise<void> {
  const speed = loadDaySpeed();
  const n = daysBetween(from, to);
  if (speed === 'off' || n <= 0 || !from || !to) return;
  const ms = speed === 'fast' ? 90 : 200;
  const cap = speed === 'fast' ? 1500 : 3000;
  const step = Math.max(1, Math.ceil((n * ms) / cap));
  const stop = () => { skip.current = true; };
  window.addEventListener('pointerdown', stop, true);
  window.addEventListener('keydown', stop, true);
  try {
    for (let i = step; i < n + step; i += step) {
      if (skip.current) break;
      set(addDays(from, Math.min(i, n)));
      await new Promise((r) => setTimeout(r, ms));
    }
  } finally {
    window.removeEventListener('pointerdown', stop, true);
    window.removeEventListener('keydown', stop, true);
  }
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider fehlt');
  return s;
}
