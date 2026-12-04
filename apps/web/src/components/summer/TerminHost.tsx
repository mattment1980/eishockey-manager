import { useEffect, useState } from 'react';
import { summerOf, restructureStatus, importSurplus, departures, formatDate } from '@ehm/core';
import { dueTermine, summerTermine, type SummerTermin } from '@ehm/data';
import { useStore } from '../../store.tsx';
import { digestHold } from '../../digest.ts';
import { Sheet } from '../Sheet.tsx';
import { PhaseReportCard } from '../PhaseReportCard.tsx';
import { ExitWindow } from './ExitWindow.tsx';
import { PlanWindow } from './PlanWindow.tsx';
import { ReturnWindow } from './ReturnWindow.tsx';
import { LeagueAwards, ClubAwards, Yearbook, Farewells, Auction } from '../../views/offseason/SeasonFinale.tsx';
import { SeasonSummary } from '../../views/offseason/Offseason.tsx';
import { Planning as YouthPlanning } from '../../views/youth/YouthView.tsx';
import { TerminFrame, type TerminStep } from './TerminFrame.tsx';
import { TalentStep } from './TalentStep.tsx';
import { BoardMeeting } from '../../views/offseason/BoardMeeting.tsx';
import { Restructuring } from '../../views/offseason/Restructuring.tsx';
import { ImportChoice } from '../../views/offseason/ImportChoice.tsx';
import { StaffTalks, CaptainChoice } from '../../views/offseason/StaffTalks.tsx';
import { CampBooking, PressConference, Jersey, SeasonTickets } from '../../views/offseason/MediaDay.tsx';
import { CampEvents } from '../../views/offseason/CampEvents.tsx';
import { Magazine } from '../../views/offseason/Magazine.tsx';

const EVENT = 'ehm-termin';
/** Fenster eines Sommer-Termins öffnen (Klick im Wochenstreifen) */
export const openTermin = (key: string) => window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: key }));

const SCENE: Partial<Record<SummerTermin['id'], string>> = {
  finale: 'summer/abschlussfeier', gala: 'summer/ligagala', board: 'summer/vorstandssitzung', staff: 'summer/staff-gespraech', departure: 'summer/abflug',
  youth: 'summer/talenteabend', camp: 'summer/vorbereitung-planung', press: 'media/pressekonferenz', jersey: 'summer/trikotvorstellung', tickets: 'summer/dauerkarten', magazine: 'summer/saisonvorschau',
};

const KICKER: Record<SummerTermin['id'], string> = {
  finale: 'Saisonausklang', gala: 'Saisonausklang', board: 'Saisonausklang', talks: 'Kaderplanung', plans: 'Kaderplanung', staff: 'Kaderplanung',
  departure: 'Sommerpause', return: 'Vorbereitung', youth: 'Vorbereitung', camp: 'Vorbereitung', press: 'Vorbereitung', jersey: 'Vorbereitung', tickets: 'Vorbereitung', magazine: 'Vorbereitung',
};

/** Ein Termin als Fenster: große Fenster (Gespräche, Pläne, Leistungstest) bringen ihre eigene Bühne mit, die übrigen laufen im Rahmen `TerminFrame` */
function TerminWindow({ t, onClose }: { t: SummerTermin; onClose: () => void }) {
  const { world, club } = useStore();
  if (!club) return null;
  if (t.id === 'talks') return <ExitWindow onClose={onClose} />;
  if (t.id === 'plans') return <PlanWindow onClose={onClose} />;
  if (t.id === 'return') return <ReturnWindow onClose={onClose} />;
  const reports = summerOf(world, club.id).reports ?? {};
  const restructuring = restructureStatus(world, club.id) ? [{ label: 'Sanierungsfall', node: <Restructuring /> }] : [];
  const steps: (TerminStep | false)[] = (() => {
    switch (t.id) {
      case 'finale': return [
        { label: 'Rückblick', node: <><SeasonSummary /><Yearbook /></> },
        { label: 'Vereinsehrungen', node: <ClubAwards /> },
        departures(world, club.id).length > 0 && { label: 'Abschiede', node: <Farewells /> },
        { label: 'Trikotversteigerung', node: <Auction /> },
      ];
      case 'gala': return [{ label: 'Ligaehrungen', node: <LeagueAwards /> }];
      case 'board': return [
        !!reports.review && { label: 'Bewertung', node: <PhaseReportCard title="Der Vorstand bewertet die Saison" report={reports.review} /> },
        { label: 'Pakete für die neue Saison', node: <BoardMeeting /> },
        ...restructuring,
      ];
      case 'staff': return [
        importSurplus(world, club.id).surplus > 0 && { label: 'Ausländerlizenzen', node: <ImportChoice /> },
        { label: 'Staff-Verträge', node: <StaffTalks /> },
        { label: 'Kapitän', node: <CaptainChoice /> },
        ...restructuring,
      ];
      case 'departure': return [{ label: 'Abflug', node: <><p>Die Mannschaft fliegt in den Urlaub. Bis zum 01.08. wird nicht trainiert – der Markt läuft weiter, die Scouts arbeiten.</p>{reports.transfer && <PhaseReportCard title="Bilanz der Kaderplanung: Zu- und Abgänge" report={reports.transfer} />}</> }];
      case 'youth': return [
        { label: 'Der neue Jahrgang', node: <TalentStep /> },
        { label: 'Kader U17/U20', node: <><p className="small muted">Der Nachwuchsleiter schlägt die Kader für die neue Saison vor. Umgesetzt wird am {formatDate(t.due!)}.</p><YouthPlanning compact /></> },
      ];
      case 'camp': return [{ label: 'Trainingslager', node: <><p className="small">Bis zu 14 Tage Trainingslager ab dem 08.08. und bis zu fünf Testspiele bis zum 05.09. Testspiele planst und spielst du in der Wochenansicht.</p><CampBooking /></> }];
      case 'press': return [{ label: 'Pressekonferenz', node: <PressConference /> }];
      case 'jersey': return [{ label: 'Trikot', node: <Jersey /> }];
      case 'tickets': return [{ label: 'Dauerkarten', node: <SeasonTickets /> }];
      case 'magazine': return [{ label: 'Eiszeit', node: <Magazine /> }];
      default: return [];
    }
  })();
  return <TerminFrame t={t} kicker={KICKER[t.id]} scene={SCENE[t.id]} steps={steps.filter((x): x is TerminStep => !!x)} onClose={onClose} />;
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
