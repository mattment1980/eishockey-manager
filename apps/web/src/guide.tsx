/**
 * Seiten-Touren (T-12): Unterseiten der Reiter und die laufende Seiten-Tour.
 * Die Unterseite eines Reiters (z. B. Verein › Finanzen) liegt hier statt lokal in der Ansicht,
 * damit Handbuch und Tour sie öffnen können. Inhalte: tutorial/pages.ts.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Tab } from './App.tsx';
import { PAGE_GUIDES } from './tutorial/pages.ts';

interface Guide {
  sub: Partial<Record<Tab, string>>;
  setSub: (tab: Tab, sub: string) => void;
  /** laufende Seiten-Tour (Kennung aus PAGE_GUIDES) und Schritt */
  page: { id: string; step: number } | null;
  startPage: (id: string) => void;
  setPageStep: (step: number) => void;
  endPage: () => void;
}

const GuideContext = createContext<Guide | null>(null);

export function GuideProvider({ children }: { children: ReactNode }) {
  const [sub, setSubs] = useState<Partial<Record<Tab, string>>>({});
  const [page, setPage] = useState<Guide['page']>(null);
  const setSub = useCallback((tab: Tab, s: string) => setSubs((m) => (m[tab] === s ? m : { ...m, [tab]: s })), []);
  const startPage = useCallback((id: string) => { if (PAGE_GUIDES.some((g) => g.id === id)) setPage({ id, step: 0 }); }, []);
  const setPageStep = useCallback((step: number) => setPage((p) => (p ? { ...p, step } : p)), []);
  const endPage = useCallback(() => setPage(null), []);
  const value = useMemo(() => ({ sub, setSub, page, startPage, setPageStep, endPage }), [sub, setSub, page, startPage, setPageStep, endPage]);
  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}

export function useGuide(): Guide | null {
  return useContext(GuideContext);
}

/** Unterseite eines Reiters (wie useState, aber für Tour und Handbuch erreichbar) */
export function useSubPage<T extends string>(tab: Tab, initial: T): [T, (v: T) => void] {
  const g = useContext(GuideContext);
  const [local, setLocal] = useState<T>(initial);
  if (!g) return [local, setLocal];
  return [(g.sub[tab] as T | undefined) ?? initial, (v: T) => g.setSub(tab, v)];
}

/** „?“ im Seitenkopf: startet die Seiten-Tour, wenn es für die Seite eine gibt */
export function PageHelp({ id }: { id: string }) {
  const g = useContext(GuideContext);
  if (!g || !PAGE_GUIDES.some((p) => p.id === id)) return null;
  return (
    <button className="pb-help" onClick={() => g.startPage(id)} data-tip="Diese Seite erklären" aria-label="Diese Seite erklären">?</button>
  );
}
