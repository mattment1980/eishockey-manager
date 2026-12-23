import { useEffect, useState } from 'react';
import { useStore } from './store.tsx';
import { Header } from './components/Header.tsx';
import { ClubSelect } from './views/club/ClubSelect.tsx';
import { Overview } from './views/club/Overview.tsx';
import { Roster } from './views/squad/Roster.tsx';
import { Lineup } from './views/lineup/Lineup.tsx';
import { TacticsView } from './views/lineup/Tactics.tsx';
import { TrainingView } from './views/training/Training.tsx';
import { Matchday } from './views/matchday/Matchday.tsx';
import { League } from './views/league/League.tsx';
import { StaffView } from './views/staff/StaffView.tsx';
import { YouthView } from './views/youth/YouthView.tsx';
import { UiProvider } from './ui.tsx';
import { Workshop } from './views/workshop/Workshop.tsx';
import { Scene } from './components/Scene.tsx';
import { sound } from './sound.ts';
import { MainMenu } from './views/menu/MainMenu.tsx';
import { Tour } from './components/Tour.tsx';
import { HelpSheet } from './components/HelpSheet.tsx';
import { GuideProvider, useGuide } from './guide.tsx';
import { onNavigate, navigate } from './nav.ts';
import { TerminHost } from './components/summer/TerminHost.tsx';
import { PartyHost } from './components/feier/PartyHost.tsx';
import { FirstHints } from './components/FirstHints.tsx';
import { pageGuide } from './tutorial/pages.ts';
import { NewsDigest } from './components/NewsDigest.tsx';
import { loadUiFlag, saveUiFlag } from './store/persistence.ts';

export type Tab = 'overview' | 'roster' | 'youth' | 'lineup' | 'tactics' | 'training' | 'staff' | 'match' | 'league';
/** Hauptmenü bei jedem Start; Vereinswahl für ein neues Spiel; Editor als eigener Bildschirm */
type Screen = 'menu' | 'game' | 'editor';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Verein', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
  { id: 'roster', label: 'Kader', icon: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .6 3.2 2.5 3.5 5.5' },
  { id: 'youth', label: 'Nachwuchs', icon: 'M12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7 23v-6l-2-1 2-6h10l2 6-2 1v6M12 10v13' },
  // Reihen und Taktik als ein Reiter (Entscheidung Matthias 03.12.2026); die Taktik bleibt intern ein eigener Tab (Touren, Links)
  { id: 'lineup', label: 'Reihen', icon: 'M4 6h16M4 12h16M4 18h16' },
  { id: 'training', label: 'Training', icon: 'M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12' },
  { id: 'staff', label: 'Staff', icon: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1M17 4l1.5 1.5L21 3' },
  { id: 'match', label: 'Woche', icon: 'M4 9c0-1.7 3.6-3 8-3s8 1.3 8 3v5c0 1.7-3.6 3-8 3s-8-1.3-8-3zM4 9c0 1.7 3.6 3 8 3s8-1.3 8-3' },
  { id: 'league', label: 'Statistiken', icon: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6M10 17h4' },
];

/** Handy: diese Reiter direkt in der Leiste (links zwei, rechts zwei), der Rest hinter „Mehr“ (UI-041, Matthias 17.12.2026) */
const DIRECT: Tab[] = ['match', 'roster', 'lineup', 'overview'];
const MORE_ICON = 'M5 12h.01M12 12h.01M19 12h.01';
const CLOSE_ICON = 'M6 6l12 12M18 6L6 18';
const MORE_GROUPS: { title: string; items: { label: string; icon: string; tab?: Tab; sub?: string; action?: 'menu' | 'help' }[] }[] = [
  { title: 'Mannschaft', items: [
    { label: 'Training', tab: 'training', icon: TABS_ICON('training') },
    { label: 'Staff', tab: 'staff', icon: TABS_ICON('staff') },
    { label: 'Nachwuchs', tab: 'youth', icon: TABS_ICON('youth') },
  ] },
  { title: 'Liga', items: [
    { label: 'Liga', tab: 'league', icon: TABS_ICON('league') },
    { label: 'Eiszeit', tab: 'league', sub: 'eiszeit', icon: 'M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5' },
  ] },
  { title: 'Spiel', items: [
    { label: 'Hauptmenü', action: 'menu', icon: 'M4 6h16M4 12h16M4 18h16' },
    { label: 'Hilfe & Handbuch', action: 'help', icon: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z' },
  ] },
];
function TABS_ICON(id: Tab): string { return TABS.find((t) => t.id === id)!.icon; }
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

const LIVE_LOCK_TIP = 'Erst nach dem Spiel – oder vorher „Zum Ergebnis“';

export function App() {
  const { club, world, saveError, cmdError, clearCmdError, newGame, lastChance } = useStore();
  const [tab, setTabRaw] = useState<Tab>('overview');
  const [screen, setScreen] = useState<Screen>('menu');
  // B-19: während eines Live-Spiels führt kein Weg aus dem Spiel heraus (Reiter, Menü, Links in Kopf und Fenstern)
  const [liveLock, setLiveLock] = useState(false);
  const setTab = (t: Tab) => { if (!liveLock) setTabRaw(t); };
  const toMenu = () => { if (liveLock) return; sound.play('click'); setScreen('menu'); };
  /** Geführte Tour: Schritt (null = aus); startet beim ersten Spiel von selbst */
  const [tour, setTour] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [more, setMore] = useState(false);
  const inGame = screen === 'game' && !!club;
  useEffect(() => { if (inGame && !loadUiFlag('tourDone')) setTour(0); }, [inGame]);
  // Unterreiter: der aktive Reiter wird in die waagerecht scrollende Leiste gerollt (UI-041)
  useEffect(() => {
    const center = () => document.querySelectorAll<HTMLElement>('.tabs').forEach((bar) => {
      const on = bar.querySelector<HTMLElement>('button.on');
      if (!on || bar.scrollWidth <= bar.clientWidth) return;
      const b = bar.getBoundingClientRect(), o = on.getBoundingClientRect();
      bar.scrollLeft += o.left - b.left - (b.width - o.width) / 2;
    });
    const later = () => requestAnimationFrame(center);
    later();
    document.addEventListener('click', later);
    return () => document.removeEventListener('click', later);
  }, [tab]);
  const endTour = () => { setTour(null); saveUiFlag('tourDone', true); };
  if (screen === 'menu') {
    return <UiProvider><MainMenu onContinue={() => setScreen('game')} onNewGame={() => setScreen('game')} onEditor={() => setScreen('editor')} onTour={() => { setScreen('game'); setTour(0); }} /></UiProvider>;
  }
  if (screen === 'editor') {
    return (
      <UiProvider>
        <div className="app"><main className="content"><Workshop mode={club ? 'game' : 'setup'} onClose={() => setScreen('menu')} /></main></div>
      </UiProvider>
    );
  }
  // Neues Spiel (oder nach Entlassung): erst den Verein wählen
  if (!club) return <UiProvider><ClubSelect onWorkshop={() => setScreen('editor')} onMenu={toMenu} /></UiProvider>;

  return (
    <UiProvider onLiveLock={setLiveLock}>
    <GuideProvider>
    <div className="app" style={{ ['--club' as string]: club.colors.primary }}>
      <Header tab={tab} go={setTab} onMenu={toMenu} onHelp={() => { sound.play('click'); setHelp(true); }} />
      {tour !== null && <Tour step={tour} setStep={setTour} go={setTab} onClose={endTour} />}
      <PageTourHost go={setTab} />
      <NavHost go={setTab} />
      {tour === null && !world.fired && <FirstHints />}
      {help && <HelpSheet screen={TABS.find((t) => t.id === tab)?.label ?? tab} onClose={() => setHelp(false)} onTour={() => { setHelp(false); setTour(0); }} />}
      {saveError && <div className="alert save-alert">{saveError}</div>}
      {cmdError && <div className="alert save-alert cmd-alert" role="status" onClick={clearCmdError}>{cmdError}</div>}
      {tour === null && !world.fired && <TerminUnlessGuide />}
      {tour === null && !world.fired && <DigestUnlessGuide go={setTab} />}
      {world.fired && world.fired.clubId === club.id && (
        <div className="fired-backdrop" role="dialog" aria-label="Entlassung">
          <div className="fired-card card">
            <Scene img="summer/entlassung" className="card-scene" />
            <div className="muted small">Pressemitteilung</div>
            <h2>{world.fired.final ? 'Game Over' : 'Trennung'}</h2>
            <p>{world.fired.text}</p>
            {world.fired.final
              ? <p className="muted small">Mit dem Abstieg aus der Oberliga endet der Profi-Spielbetrieb. Starte ein neues Spiel – oder lade einen älteren Spielstand im Hauptmenü.</p>
              : <p className="muted small">Die Manager-Karriere mit Vereinswechsel kommt später. Bis dahin kannst du ein neues Spiel starten – oder der Vorstand gibt dir eine allerletzte Chance (Vertrauen 25 %).</p>}
            <div className="st-row">
              <button className="btn primary" onClick={newGame}>Neues Spiel</button>
              {!world.fired.final && <button className="btn" onClick={lastChance}>Letzte Chance</button>}
              <button className="btn ghost" onClick={toMenu}>Hauptmenü</button>
            </div>
          </div>
        </div>
      )}
      <main className="content">
        {tab === 'overview' && <Overview go={setTab} />}
        {tab === 'roster' && <Roster />}
        {tab === 'youth' && <YouthView go={setTab} />}
        {(tab === 'lineup' || tab === 'tactics') && (
          (() => {
            // Umschalter Reihen/Taktik unter dem Seitenkopf, wie die Unterreiter anderer Seiten (UI-032)
            const sw = (
              <div className="segmented small-seg lineup-switch" data-tour="lineup-switch">
                <button className={tab === 'lineup' ? 'on' : ''} onClick={() => setTab('lineup')}>Reihen</button>
                <button className={tab === 'tactics' ? 'on' : ''} onClick={() => setTab('tactics')}>Taktik</button>
              </div>
            );
            return tab === 'lineup' ? <Lineup nav={sw} /> : <TacticsView nav={sw} />;
          })()
        )}
        {tab === 'training' && <TrainingView />}
        {tab === 'match' && <Matchday onLeague={() => setTab('league')} onLineup={() => setTab('lineup')} />}
        {tab === 'league' && <League />}
        {tab === 'staff' && <StaffView />}
      </main>
      <nav className={liveLock ? 'tabbar locked' : 'tabbar'}>
        <button className="tab-menu tab-extra" onClick={toMenu} disabled={liveLock} data-tip={liveLock ? LIVE_LOCK_TIP : 'Hauptmenü: Spielstand, Editor, Einstellungen'}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          <span>Menü</span>
        </button>
        {TABS.map((t) => (
          <button key={t.id} data-tour={`tab-${t.id}`} className={`${tab === t.id || (t.id === 'lineup' && tab === 'tactics') ? 'active' : ''} ${DIRECT.includes(t.id) ? `tab-direct d${DIRECT.indexOf(t.id)}` : 'tab-extra'}`} disabled={liveLock && t.id !== tab} data-tip={liveLock && t.id !== tab ? LIVE_LOCK_TIP : undefined} onClick={() => { if (t.id !== tab) sound.play('click'); setTab(t.id); }}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon} />
            </svg>
            <span>{t.label}</span>
          </button>
        ))}
        {/* Handy: runder Knopf in der Mitte klappt die übrigen Seiten auf (UI-041) */}
        <button className={`tab-more${more ? ' open' : ''}${!DIRECT.includes((tab === 'tactics' ? 'lineup' : tab)) ? ' active' : ''}`} data-tour="tab-more" aria-expanded={more} aria-label={more ? 'Schließen' : 'Mehr'} disabled={liveLock} data-tip={liveLock ? LIVE_LOCK_TIP : undefined} onClick={() => { sound.play('click'); setMore(!more); }}>
          <Icon d={more ? CLOSE_ICON : MORE_ICON} />
          <span>{more ? 'Schließen' : 'Mehr'}</span>
        </button>
      </nav>
      {more && !liveLock && (
        <div className="more-backdrop" onClick={() => setMore(false)}>
          <div className="more-panel" role="dialog" aria-label="Weitere Seiten" onClick={(e) => e.stopPropagation()}>
            {MORE_GROUPS.map((g) => (
              <section key={g.title}>
                <h4>{g.title}</h4>
                <div className="more-grid">
                  {g.items.map((it) => {
                    const on = it.tab && tab === it.tab && !it.sub;
                    return (
                      <button key={it.label} className={on ? 'on' : ''} onClick={() => {
                        setMore(false); sound.play('click');
                        if (it.action === 'menu') toMenu();
                        else if (it.action === 'help') setHelp(true);
                        else if (it.sub) navigate(it.tab!, it.sub);
                        else setTab(it.tab!);
                      }}><Icon d={it.icon} /><span>{it.label}</span></button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
    </GuideProvider>
    </UiProvider>
  );
}

/** Seiten-Tour (T-12): öffnet Reiter und Unterseite, zeigt die Schritte aus tutorial/pages.ts */
function PageTourHost({ go }: { go: (t: Tab) => void }) {
  const g = useGuide();
  const guide = g?.page ? pageGuide(g.page.id) : undefined;
  useEffect(() => {
    if (!g || !guide) return;
    go(guide.tab);
    if (guide.sub) g.setSub(guide.tab, guide.sub);
  }, [guide?.id]);
  if (!g?.page || !guide) return null;
  return <Tour key={guide.id} steps={guide.steps} label={guide.title} step={g.page.step} setStep={g.setPageStep} go={go} onClose={g.endPage} />;
}

/** Sprünge aus Ansichten ohne `go` (nav.ts): Reiter und Unterseite setzen */
function NavHost({ go }: { go: (t: Tab) => void }) {
  const g = useGuide();
  useEffect(() => onNavigate(({ tab, sub }) => { go(tab as Tab); if (sub) g?.setSub(tab as Tab, sub); }), [g, go]);
  return null;
}

/** Meisterfeier (P-31) und danach Sommer-Termine (Z-6) als Fenster – nicht während einer Seiten-Tour */
function TerminUnlessGuide() {
  const g = useGuide();
  return g?.page ? null : <PartyHost><TerminHost /></PartyHost>;
}

/** Fenster „Neues aus dem Verein“ wartet, solange eine Seiten-Tour läuft */
function DigestUnlessGuide({ go }: { go: (t: Tab) => void }) {
  const g = useGuide();
  return g?.page ? null : <NewsDigest go={go} />;
}
