/**
 * Stellschrauben: Spielstil der KI nach Kader (K-06, Matthias 05.12.2026).
 * Genutzt in: aiStyle.ts (Weltaufbau und Saisonstart).
 * Prüfen nach Änderung: pnpm check:params engine; Wirkung im Spiel-Labor (Kreuztabelle) und Welt-Lauf.
 */
import type { SkaterAttribute, Tactics } from '@ehm/schema';

export type AiStyleId = 'standard' | 'technik' | 'tempo' | 'grind' | 'zerstoerer' | 'linie';

type Fit = { F?: Partial<Record<SkaterAttribute, number>>; D?: Partial<Record<SkaterAttribute, number>> };

export const AI_STYLE = {
  /** Spielstile: Abweichungen von der Standardtaktik */
  STYLES: {
    standard: {},
    technik: { entry: 'controlled', offensiveZone: 'slot', breakout: 'd2d' },
    tempo: { tempo: 'high', breakout: 'stretch', entry: 'controlled', offensiveZone: 'slot', forecheckIntensity: 'aggressive' },
    grind: { entry: 'dump', offensiveZone: 'netFront', physicality: 'hard', forecheck: '2-1-2', forecheckIntensity: 'aggressive' },
    zerstoerer: { forecheck: '1-3-1', forecheckIntensity: 'passive', gap: 'tight', defensiveZone: 'swarm', breakout: 'boards', entry: 'dump', offensiveZone: 'netFront', tempo: 'slow' },
    linie: { offensiveZone: 'point', defensiveZone: 'swarm', breakout: 'stretch' },
  } as Record<AiStyleId, Partial<Tactics>>,
  /** Welche Fähigkeiten einen Stil tragen (Stürmer F, Verteidiger D); gezählt wird der Abstand zum eigenen Schnitt aller Fähigkeiten */
  FIT: {
    standard: {},
    technik: { F: { skating: 1, agility: 1, puckHandling: 1, passing: 1 } },
    tempo: { F: { skating: 1.2, agility: 0.8, stamina: 1, passing: 0.6 } },
    grind: { F: { strength: 1, bodyChecking: 1, workRate: 1, shotPower: 0.5 } },
    zerstoerer: { F: { defPositioning: 1, anticipation: 1, workRate: 1, stickChecking: 0.6 }, D: { strength: 0.8, defPositioning: 1, shotBlocking: 1 } },
    linie: { D: { shotPower: 1, passing: 0.8, puckHandling: 0.6 } },
  } as Record<AiStyleId, Fit>,
  /** Mindestvorsprung (Punkte interne Skala) gegenüber dem Standard, damit ein Profil-Stil gewählt wird */
  MIN_FIT: 1,
  /** Außenseiter (Kaderstärke so viele Anzeigepunkte unter dem Ligaschnitt) bekommen einen Zuschlag für die Zerstörer-Taktik */
  UNDERDOG_GAP: 0.8,
  UNDERDOG_BONUS: 2,
  /** Stilwechsel zum Saisonstart nur bei so viel besserer Passung (alte Systeme sind eingespielt) */
  SWITCH_MARGIN: 3,
  /** Weltaufbau: unter Stilen mit höchstens so viel Abstand zum besten wird gelost (Vielfalt) */
  TIE_RANGE: 1.5,
};
