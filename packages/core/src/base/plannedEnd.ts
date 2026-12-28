/**
 * Erwarteter Kontostand zum Saisonende (O-139). `lead.planEnd` enthält noch die Rücklage der Saison (K-22 L68): Aus ihr werden Anträge und
 * Kurz-Trainingslager bezahlt, wer dafür Geld sucht, liest `planEnd` selbst. Wer wissen will, wo das Konto am Ende steht, zieht hier den Teil
 * ab, der noch nicht ausgegeben ist – was schon ausgegeben wurde (`requests`), fehlt in `planEnd` bereits.
 */
import type { Club } from '@ehm/schema';

/** Rücklage für Anträge und Kurz-Trainingslager im Plan der Saison, zu der die Vorgabe der Vereinsführung gehört */
export const seasonReserve = (club: Club): number => (club.lead && club.plan?.season === club.lead.season ? club.plan.money.inSeason ?? 0 : 0);

/** Kontostand, den die Vereinsführung zum Saisonende erwartet */
export const plannedEnd = (club: Club): number => (club.lead ? club.lead.planEnd - Math.max(0, seasonReserve(club) - club.lead.requests) : 0);
