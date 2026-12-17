import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { UiCtx } from './uiContext.ts';
import { PlayerProfile } from './components/PlayerProfile.tsx';
import { ClubSheet } from './components/ClubSheet.tsx';
import { GameReport } from './components/GameReport.tsx';
import { HoverLayer } from './components/HoverLayer.tsx';

export { useUi } from './uiContext.ts';
export { PlayerName, PlayerNameId, ClubName } from './components/Names.tsx';

/** Stellt die globalen Fenster (Spielerprofil, Vereinskader, Spielbericht) und die Mouseover-Ebene bereit */
export function UiProvider({ children, onLiveLock }: { children: ReactNode; onLiveLock?: (on: boolean) => void }) {
  const [player, setPlayer] = useState<string | null>(null);
  const [club, setClub] = useState<string | null>(null);
  const openPlayer = useCallback((id: string) => setPlayer(id), []);
  const [report, setReport] = useState<string | null>(null);
  const openClub = useCallback((id: string) => setClub(id), []);
  const openReport = useCallback((id: string) => setReport(id), []);
  const setLiveLock = useCallback((on: boolean) => onLiveLock?.(on), [onLiveLock]);
  const ui = useMemo(() => ({ openPlayer, openClub, openReport, setLiveLock }), [openPlayer, openClub, openReport, setLiveLock]);
  return (
    <UiCtx.Provider value={ui}>
      {children}
      {report && <GameReport fixtureId={report} onClose={() => setReport(null)} />}
      {club && <ClubSheet clubId={club} onClose={() => setClub(null)} />}
      {player && <PlayerProfile id={player} onClose={() => setPlayer(null)} />}
      <HoverLayer />
    </UiCtx.Provider>
  );
}
