import { useEffect, useState, type ReactNode } from 'react';
import { summerOf } from '@ehm/core';
import { dueTermine, summerTermine, type SummerTermin } from '@ehm/data';
import { useStore } from '../../store.tsx';
import { digestHold } from '../../digest.ts';
import { Sheet } from '../Sheet.tsx';
import { Scene } from '../Scene.tsx';
import { PhaseReportCard } from '../PhaseReportCard.tsx';
import { ExitWindow } from './ExitWindow.tsx';
import { PlanWindow } from './PlanWindow.tsx';
import { TestDayShow } from '../testday/TestDayShow.tsx';
import { ClubFinale, LeagueAwards } from '../../views/offseason/SeasonFinale.tsx';
import { SeasonSummary, YouthPlanningCard } from '../../views/offseason/Offseason.tsx';
import { BoardMeeting } from '../../views/offseason/BoardMeeting.tsx';
import { Restructuring } from '../../views/offseason/Restructuring.tsx';
import { ImportChoice } from '../../views/offseason/ImportChoice.tsx';
import { StaffTalks, CaptainChoice } from '../../views/offseason/StaffTalks.tsx';
import { CampBooking, PressConference, Jersey, SeasonTickets } from '../../views/offseason/MediaDay.tsx';
import { CampEvents } from '../../views/offseason/CampEvents.tsx';
import { Magazine } from '../../views/offseason/Magazine.tsx';
import { Combine } from '../../views/offseason/Combine.tsx';

const EVENT = 'ehm-termin';
/** Fenster eines Sommer-Termins öffnen (Klick im Wochenstreifen) */
export const openTermin = (key: string) => window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: key }));

const SCENE: Partial<Record<SummerTermin['id'], string>> = {
  finale: 'summer/saisonfinale', gala: 'summer/ehrung', board: 'summer/vorstandssitzung', staff: 'summer/kaderplanung', departure: 'summer/urlaub',
  youth: 'summer/talenteabend', camp: 'summer/camp-zuhause', press: 'summer/trainingsauftakt', jersey: 'summer/trikotvorstellung', tickets: 'summer/dauerkarten', magazine: 'summer/saisonstart',
};

/** Ein Termin als Fenster (Sheet); große Fenster (Gespräche, Pläne, Leistungstest) bringen ihre eigene Bühne mit */
function TerminWindow({ t, onClose }: { t: SummerTermin; onClose: () => void }) {
  const { world, club } = useStore();
  const reports = summerOf(world, club?.id).reports ?? {};
  if (t.id === 'talks') return <ExitWindow onClose={onClose} />;
  if (t.id === 'plans') return <PlanWindow onClose={onClose} />;
  if (t.id === 'return') return <TestDayShow kind="athletic" onClose={onClose} />;
  const head = (sub?: string): ReactNode => (
    <>
      {SCENE[t.id] && <Scene img={SCENE[t.id]!} className="card-scene" />}
      <div className="td-kicker">{sub ?? 'Termin'}</div>
      <h2>{t.title}</h2>
    </>
  );
  let body: ReactNode = null;
  switch (t.id) {
    case 'finale': body = <>{head('Saisonausklang')}<SeasonSummary /><ClubFinale /></>; break;
    case 'gala': body = <>{head('Saisonausklang')}<p className="small">Die Liga ehrt die Besten der Saison. Die Auszeichnungen stehen auch im Saisonarchiv.</p><LeagueAwards /></>; break;
    case 'board': body = <>{head('Saisonausklang')}{reports.review && <PhaseReportCard title="Der Vorstand bewertet die Saison" report={reports.review} />}<BoardMeeting /><Restructuring /></>; break;
    case 'staff': body = <>{head('Kaderplanung')}<ImportChoice /><StaffTalks /><CaptainChoice /><Restructuring /></>; break;
    case 'departure': body = <>{head('Sommerpause')}<p className="small">Die Mannschaft fliegt in den Urlaub. Bis zum 01.08. wird nicht trainiert – der Markt läuft weiter, die Scouts arbeiten.</p>{reports.transfer && <PhaseReportCard title="Bilanz der Kaderplanung: Zu- und Abgänge" report={reports.transfer} />}</>; break;
    case 'youth': body = <>{head('Vorbereitung')}<YouthPlanningCard deadline={t.due!} /></>; break;
    case 'camp': body = <>{head('Vorbereitung')}<p className="small">Bis zu 14 Tage Trainingslager ab dem 08.08. und bis zu fünf Testspiele bis zum 05.09. Testspiele planst und spielst du in der Wochenansicht.</p><CampBooking /><Combine /></>; break;
    case 'press': body = <>{head('Vorbereitung')}<PressConference /></>; break;
    case 'jersey': body = <>{head('Vorbereitung')}<Jersey /></>; break;
    case 'tickets': body = <>{head('Vorbereitung')}<SeasonTickets /></>; break;
    case 'magazine': body = <>{head('Vorbereitung')}<Magazine /></>; break;
  }
  return (
    <Sheet onClose={onClose} label={t.title} wide>
      <div className="termin-window">{body}</div>
      <div className="st-row"><button className="btn primary" onClick={onClose}>Fertig</button></div>
    </Sheet>
  );
}

/**
 * Sommer-Termine als Fenster (Z-6): Jeder fällige, noch nicht gesehene Termin öffnet sich der Reihe nach an seinem Tag;
 * im Wochenstreifen lässt sich jeder Termin erneut öffnen. Solange ein Fenster offen ist, wartet „Neues aus dem Verein“.
 */
export function TerminHost() {
  const { world, club, simulating, markTerminSeen } = useStore();
  const [manual, setManual] = useState<string | null>(null);
  useEffect(() => {
    const h = (e: Event) => setManual((e as CustomEvent<string>).detail);
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  const due = club && !simulating ? dueTermine(world, club.id) : [];
  const all = club ? summerTermine(world, club.id) : [];
  const t = (manual ? all.find((x) => x.key === manual) : null) ?? due[0] ?? null;
  // Trainingslager: offene Ereignisse am ersten Camp-Tag als eigenes Fenster
  const campOpen = !t && club && !simulating && summerOf(world, club.id).camp.events.some((e) => !e.result);
  const open = !!t || !!campOpen;
  useEffect(() => (open ? digestHold.add() : undefined), [open]);
  if (t) return <TerminWindow key={t.key} t={t} onClose={() => { markTerminSeen(t.key); setManual(null); }} />;
  if (campOpen) return <Sheet onClose={() => {}} label="Trainingslager" wide><CampEvents /></Sheet>;
  return null;
}
