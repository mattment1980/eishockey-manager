import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { World, Club, Player, Terms } from '@ehm/schema';
import { submitOffer, signYouth, type OfferResponse } from '@ehm/core';
import { exportWorldJson, importWorldJson } from '@ehm/data';
import type { Action, SaveGame } from './store/types.ts';
import { TEMPLATE_KEY, load, persist, fresh, withCompetition, withScouting, humanClubId } from './store/persistence.ts';
import { teamActions, type TeamActions } from './store/teamActions.ts';
import { businessActions, type BusinessActions } from './store/businessActions.ts';
import { summerActions, type SummerActions } from './store/summerActions.ts';

/**
 * Spielstand (React-Kontext). Jede Eingabe des Managers läuft als Aktion über `act` (siehe store/types.ts);
 * die Aktionen sind nach Bereichen in store/*Actions.ts gruppiert.
 */
interface Store extends TeamActions, BusinessActions, SummerActions {
  world: World;
  club: Club | null;
  players: Player[];
  byId: Map<string, Player>;
  clubById: Map<string, Club>;
  /** Läuft gerade eine Simulation? */
  simulating: boolean;
  /** Letzter Fehler beim Speichern im Browser (null = alles gespeichert) */
  saveError: string | null;
  chooseClub: (id: string) => void;
  /** Spieltage simulieren: `run` rechnet auf einer Kopie; Eingaben währenddessen werden danach erneut angewendet */
  simulate: (run: (w: World) => Promise<World>) => Promise<void>;
  newGame: () => void;
  makeOffer: (playerId: string, terms: Terms) => OfferResponse;
  /** Nachwuchstalent: Fördervertrag geben (Fehlertext, wenn nicht möglich) */
  signYouth: (playerId: string) => string | null;
  /** Datenwerkstatt: Welt ändern (als Aktion, auch während einer Simulation sicher) */
  editWorld: (fn: (w: World) => World) => void;
  /** Vor Spielbeginn: Welt komplett ersetzen (z. B. nach Import oder Neuaufbau) */
  replaceWorld: (w: World) => void;
  /** Eigene Vorlage (Datensatz) im Browser */
  hasTemplate: boolean;
  saveTemplate: () => string | null;
  loadTemplate: () => string | null;
  /** Spielstand als JSON-Text (zum Herunterladen) */
  exportSave: () => string;
  /** Spielstand aus JSON-Text laden; gibt Fehlermeldungen zurück (leer = geladen) */
  importSave: (json: string) => string[];
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveGame>(() => load() ?? fresh());
  const [simulating, setSimulating] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasTemplate, setHasTemplate] = useState(() => { try { return !!localStorage.getItem(TEMPLATE_KEY); } catch { return false; } });
  /** Aktionen, die während einer laufenden Simulation ausgeführt wurden */
  const pending = useRef<Action[] | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => setSaveError(persist(save)), [save]);

  const act = useCallback((a: Action) => {
    if (pending.current) pending.current.push(a);
    setSave((s) => ({ ...s, world: a(s.world, s.clubId) }));
  }, []);

  const simulate = useCallback(async (run: (w: World) => Promise<World>) => {
    if (pending.current) return; // läuft schon
    pending.current = [];
    setSimulating(true);
    try {
      const result = await run(saveRef.current.world);
      const actions = pending.current ?? [];
      setSave((s) => ({ ...s, world: actions.reduce((w, a) => a(w, s.clubId), result) }));
    } catch (err) {
      // Fehler in der Simulation: Spielstand bleibt unverändert, Meldung statt endlosem „Simuliere …“
      console.error(err);
      setSaveError(`Die Simulation ist auf einen Fehler gestoßen und wurde abgebrochen (${err instanceof Error ? err.message : String(err)}). Der Spielstand ist unverändert – bitte eine Sicherung herunterladen und melden.`);
    } finally {
      pending.current = null;
      setSimulating(false);
    }
  }, []);

  const store = useMemo<Store>(() => {
    const byId = new Map(save.world.players.map((p) => [p.id, p]));
    const clubById = new Map(save.world.clubs.map((c) => [c.id, c]));
    const club = save.world.clubs.find((c) => c.id === save.clubId) ?? null;
    return {
      world: save.world,
      club,
      byId,
      clubById,
      simulating,
      saveError,
      players: club ? save.world.players.filter((p) => p.contract?.clubId === club.id) : [],
      chooseClub: (id) =>
        setSave((s) => ({
          ...s,
          clubId: id,
          world: withScouting({ ...s.world, clubs: s.world.clubs.map((c) => (c.id === id ? { ...c, controller: { type: 'human' as const } } : c)) }, id),
        })),
      simulate,
      newGame: () => setSave(fresh()),
      makeOffer: (playerId, terms) => {
        if (!save.clubId) return { kind: 'invalid', text: 'Kein Verein gewählt.' };
        // Antwort für die Anzeige aus dem aktuellen Stand; die Aktion selbst läuft über die Warteschlange
        const r = submitOffer(save.world, playerId, save.clubId, terms);
        act((w, clubId) => (clubId ? submitOffer(w, playerId, clubId, terms).world : w));
        return r.response;
      },
      signYouth: (playerId) => {
        const r = signYouth(save.world, playerId);
        if (r.error) return r.error;
        act((w) => signYouth(w, playerId).world);
        return null;
      },
      editWorld: (fn) => act((w) => fn(w)),
      ...teamActions(act),
      ...businessActions(act),
      ...summerActions(act),
      replaceWorld: (w) => setSave((s) => ({ ...s, world: w })),
      hasTemplate,
      saveTemplate: () => {
        try {
          localStorage.setItem(TEMPLATE_KEY, JSON.stringify(save.world));
          setHasTemplate(true);
          return null;
        } catch {
          return 'Die Vorlage konnte nicht im Browser gespeichert werden (Speicher voll?). Bitte als Datei exportieren.';
        }
      },
      loadTemplate: () => {
        const raw = localStorage.getItem(TEMPLATE_KEY);
        if (!raw) return 'Keine Vorlage gespeichert.';
        const res = importWorldJson(raw);
        if (!res.ok) return `Vorlage fehlerhaft: ${res.errors.slice(0, 2).join('; ')}`;
        setSave({ world: res.world, clubId: null });
        return null;
      },
      exportSave: () => exportWorldJson(save.world),
      importSave: (json) => {
        const res = importWorldJson(json);
        if (!res.ok) return res.errors;
        const clubId = humanClubId(res.world);
        setSave({ world: withScouting(withCompetition(res.world), clubId), clubId });
        return [];
      },
    };
  }, [save, simulating, saveError, hasTemplate, act, simulate]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider fehlt');
  return s;
}
