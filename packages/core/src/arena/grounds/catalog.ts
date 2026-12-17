/**
 * Katalog des Vereinsgeländes (P-23 V14, Konzept `docs/p23-vereinsprestige.md`, Abschnitt „Katalog“): Bauflächen, Stufen mit Namen
 * und Prestige-Punkten, Voraussetzungen. Nur Daten, keine Logik; Preise und Bauzeit aus der Stufe über `config/grounds.ts`.
 * Kein Bild, keine Lage: Die Darstellung gehört der Oberfläche (V28).
 */
import type { PlotId } from '@ehm/schema';

export interface GroundsStep { name: string; points: number }
export interface GroundsPlotDef {
  id: PlotId;
  name: string;
  steps: GroundsStep[];
  /** Voraussetzung: andere Baufläche ab einer Stufe (Stufe als Name der Stellschraube in `GROUNDS`) */
  needs?: { plot: PlotId; level: 'ART_NEEDS_OFFICE' };
}

/** Bauflächen in der Reihenfolge der Anzeige (Statuenallee getrennt, siehe `STATUE_ALLEY`) */
export const GROUNDS_PLOTS: GroundsPlotDef[] = [
  {
    id: 'office', name: 'Verwaltungsgebäude',
    steps: [
      { name: 'Empfang', points: 1 }, { name: 'Besprechungsräume', points: 2 }, { name: 'Fassade mit Wappen', points: 2 },
      { name: 'Vorstandsetage', points: 3 }, { name: 'Anbau mit Atrium', points: 3 }, { name: 'Repräsentativer Neubau', points: 4 },
    ],
  },
  {
    id: 'museum', name: 'Vereinsmuseum und Ruhmeshalle',
    steps: [
      { name: 'Vitrine im Foyer', points: 1 }, { name: 'Pokalraum', points: 1 }, { name: 'Trikotgalerie', points: 2 },
      { name: 'Statistikwand', points: 2 }, { name: 'Multimedia-Rundgang', points: 3 }, { name: 'Erlebniswelt mit Kino', points: 3 },
    ],
  },
  {
    id: 'lounge', name: 'Präsidentenlounge',
    steps: [
      { name: 'Ehrenplätze', points: 1 }, { name: 'Ehrenloge', points: 2 }, { name: 'Kaminzimmer', points: 2 },
      { name: 'Lounge mit Bar', points: 3 }, { name: 'Dachterrasse', points: 3 },
    ],
  },
  {
    id: 'forecourt', name: 'Vorplatz und Eingangsportal',
    steps: [
      { name: 'Gepflasterter Vorplatz', points: 1 }, { name: 'Fahnenallee', points: 1 }, { name: 'Eingangsportal', points: 2 },
      { name: 'Brunnen und Beleuchtung', points: 2 }, { name: 'Fanmeile mit LED-Wand', points: 3 },
    ],
  },
  {
    id: 'players', name: 'Players Lounge',
    steps: [
      { name: 'Aufenthaltsraum', points: 1 }, { name: 'Küche mit Koch', points: 1 }, { name: 'Kino und Spielzimmer', points: 2 },
      { name: 'Wellnessbereich', points: 2 }, { name: 'Familienbereich', points: 2 },
    ],
  },
  {
    id: 'art', name: 'Kunstsammlung',
    needs: { plot: 'office', level: 'ART_NEEDS_OFFICE' },
    steps: [
      { name: 'Vereinsfotos', points: 1 }, { name: 'Gemälde aus der Region', points: 1 }, { name: 'Skulptur im Foyer', points: 1 },
      { name: 'Wechselausstellung', points: 2 }, { name: 'Sammlung mit Leihgaben', points: 2 },
    ],
  },
  {
    id: 'bus', name: 'Busdepot',
    steps: [{ name: 'Bus im Vereinsdesign', points: 1 }, { name: 'Luxusbus', points: 1 }, { name: 'Fuhrpark im Vereinsdesign', points: 1 }],
  },
];

/** Statuenallee: Sockel, Punkte und Preise aus `GROUNDS.STATUE_*`; Voraussetzung Museum ab `GROUNDS.STATUE_NEEDS_MUSEUM` und eine Legende ohne Statue */
export const STATUE_ALLEY = { name: 'Statuenallee', step: 'Statue' } as const;
