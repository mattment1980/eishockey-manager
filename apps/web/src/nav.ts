/**
 * Sprung zu Reiter und Unterseite aus Ansichten ohne eigenes `go` (z. B. Chip „Suchaufträge aktiv“ in der Wochenleiste).
 * Reine Darstellung: ein Ereignis im Browser, `App.tsx` hört darauf (NavHost).
 */
export type NavTarget = { tab: string; sub?: string };
const EVENT = 'ehm-nav';

export function navigate(tab: string, sub?: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<NavTarget>(EVENT, { detail: { tab, sub } }));
}

export function onNavigate(f: (t: NavTarget) => void): () => void {
  const h = (e: Event) => f((e as CustomEvent<NavTarget>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
