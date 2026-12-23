import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useStore } from '../../store.tsx';
import { digestHold } from '../../digest.ts';
import { loadUiFlag, saveUiFlag } from '../../store/persistence.ts';
import { partyFlag, titleOf } from './show.ts';
import { Party } from './Party.tsx';

const EVENT = 'ehm-feier';
/** Meisterfeier der laufenden Saison erneut ansehen */
export const openParty = () => window.dispatchEvent(new Event(EVENT));

/**
 * Meisterfeier (P-31): öffnet sich einmal nach dem Finalsieg des eigenen Vereins – erst wenn Live-Spiel und Tagesablauf fertig sind.
 * Bis sie gesehen ist, warten Sommer-Termine (`children`) und „Neues aus dem Verein“.
 */
export function PartyHost({ children }: { children: ReactNode }) {
  const { world, club, simulating } = useStore();
  const [replay, setReplay] = useState(false);
  const [, seenNow] = useState(0);
  const holds = useSyncExternalStore(digestHold.subscribe, digestHold.count);
  useEffect(() => {
    const h = () => setReplay(true);
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  const comp = club ? titleOf(world, club.id) : null;
  const flag = club && comp ? partyFlag(world, club.id, comp) : null;
  const due = !!flag && !loadUiFlag(flag);
  // Eigene Sperre für die Info-Fenster; jede weitere Sperre ist ein laufendes Live-Spiel
  useEffect(() => (due || replay ? digestHold.add() : undefined), [due, replay]);
  const close = () => { if (flag) saveUiFlag(flag, true); setReplay(false); seenNow((n) => n + 1); };
  const show = !!flag && (replay || (due && !simulating && holds === 1));
  return <>{!due && children}{show && <Party onClose={close} />}</>;
}
