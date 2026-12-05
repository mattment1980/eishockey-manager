/**
 * Ausgewählte Stellschrauben für das Entwickler-Labor (X-12), nach Themen. Spanne = sinnvoller Prüfbereich, nicht Grenze der Logik.
 * Neue Stellschraube: Eintrag ergänzen (Pfad wie in `params.ts`); der Test `tests/labor.test.ts` prüft, dass jeder Pfad eine Zahl ist.
 */
export interface LabParam { path: string; label: string; text: string; min: number; max: number; step: number; group: string }

const P = (group: string, path: string, label: string, min: number, max: number, step: number, text: string): LabParam => ({ group, path, label, min, max, step, text });

export const LAB_GROUPS = ['Spiel', 'Fitness & Verletzungen', 'Entwicklung', 'Zuschauer', 'Wirtschaft', 'Auf- und Abstieg', 'Markt'] as const;

export const LAB_PARAMS: LabParam[] = [
  P('Spiel', 'C.K', 'Wirkung der Stärke auf Spielzüge', 0.02, 0.15, 0.01, 'Wie stark ein Stärkeunterschied Spielzüge entscheidet (mehr = Favoriten gewinnen öfter)'),
  P('Spiel', 'C.K_SHOOTER', 'Wirkung des Schützen auf die Torchance', 0, 0.15, 0.01, 'Wie stark der Schütze bei einem Schuss aufs Tor entscheidet'),
  P('Spiel', 'C.K_GOALIE', 'Wirkung des Torhüters auf die Torchance', 0.02, 0.15, 0.01, 'Wie stark der Torhüter bei einem Schuss aufs Tor entscheidet'),
  P('Spiel', 'C.K_DUEL', 'Schärfe der Zweikämpfe in den Spielphasen', 0.06, 0.4, 0.02, 'Wie stark Tempo, Technik, Kraft in Aufbau, Einstieg, Zweikampf und Angriffsdrittel entscheiden'),
  P('Spiel', 'C.DAY_FORM_SD', 'Tagesform (Streuung)', 0, 0.2, 0.01, 'Zufällige Tagesform je Team und Spiel – mehr = mehr Überraschungen'),
  P('Spiel', 'C.GOALIE_FORM_SD', 'Torhüter-Tagesform', 0, 0.25, 0.01, 'Streuung der Torhüterleistung je Spiel'),
  P('Spiel', 'C.SHOT_PER_ACTION', 'Schüsse je Angriffsaktion', 0.2, 0.45, 0.01, 'Mehr = mehr Schüsse und Tore'),
  P('Spiel', 'C.MISS_BASE', 'Fehlschüsse (Grundwert)', 0.2, 0.4, 0.01, 'Anteil der Schüsse am Tor vorbei – mehr = weniger Tore'),
  P('Spiel', 'C.MISS_REL', 'Fehlschüsse: Bezug Gegnerabwehr', 0, 1, 0.1, '0 = Genauigkeit gegen festen Wert (starke Ligen treffen öfter), 1 = gegen die Abwehr des Gegners'),
  P('Spiel', 'C.BLOWOUT_LEAD', 'Kantersieg: Führender nimmt raus', 0, 0.6, 0.05, 'Ab 4 Toren Vorsprung schießt der Führende so viel weniger'),
  P('Spiel', 'C.BLOWOUT_TRAIL', 'Kantersieg: Rückstand resigniert', 0, 0.6, 0.05, 'Ab 4 Toren Rückstand schießt der Zurückliegende so viel weniger'),
  P('Spiel', 'C.HOME_BASE', 'Heimvorteil (Grundwert)', 0, 0.03, 0.001, 'Heimvorteil ohne Zuschauer'),
  P('Spiel', 'C.HOME_CROWD', 'Heimvorteil durch volle Halle', 0, 0.05, 0.001, 'Zusätzlicher Heimvorteil bei voller Halle'),
  P('Spiel', 'C.AUTO_PULL_GA_EARLY', 'Torhüterwechsel ab Gegentoren', 3, 8, 1, 'Ab so vielen Gegentoren (bis Minute 40) wechselt der Trainer den Torhüter'),
  P('Fitness & Verletzungen', 'COND.DRAIN_PER_MIN', 'Fitnessverlust je Einsatzminute', 0.3, 1.2, 0.05, 'Mehr = müdere Spieler, mehr Rotation nötig'),
  P('Fitness & Verletzungen', 'COND.RECOVER_BASE', 'Erholung (Grundwert)', 0.05, 0.3, 0.01, 'Wie schnell sich Spieler zwischen den Spielen erholen'),
  P('Fitness & Verletzungen', 'INJ.GAME_BASE', 'Verletzungsrisiko im Spiel', 0.004, 0.02, 0.0005, 'Grundrisiko je Spieler und Spiel'),
  P('Fitness & Verletzungen', 'INJ.TRAINING_BASE', 'Verletzungsrisiko im Training', 0.001, 0.008, 0.0002, 'Grundrisiko je Spieler und Trainingseinheit'),
  P('Entwicklung', 'DEV.YEAR_RATE', 'Entwicklungstempo junger Spieler', 0.1, 0.3, 0.01, 'Wie schnell Talente ihr Potenzial erreichen'),
  P('Entwicklung', 'DEV.REVIEW_WEIGHT', 'Gewicht der Saisonbewertung', 0.7, 1.4, 0.05, 'Z-3: Anteil der Eishockey-Werte nach der Saison gegenüber dem Leistungstest am 01.08. (1 = natürliche Verteilung, Gesamtentwicklung bleibt gleich)'),
  P('Entwicklung', 'DEV.GRADE_GROWTH', 'Noten: Wirkung auf den Zuwachs', 0, 0.6, 0.05, 'S-23: Wie stark der Notenschnitt den Zuwachs in der Saisonbewertung verändert'),
  P('Entwicklung', 'DEV.GRADE_BONUS', 'Noten: Zusatzzuwachs bei starker Saison', 0, 4, 0.25, 'S-23: Zusätzlicher Zuwachs bei guten Noten, auch nahe am Potenzial'),
  P('Entwicklung', 'DEV.GRADE_DECLINE', 'Noten: Schutz vor Abbau', 0, 0.6, 0.05, 'S-23: Gute Noten bremsen den Abbau der Eishockey-Werte, schlechte verstärken ihn'),
  P('Entwicklung', 'DEV.DRIVE_PER_MORALE', 'Sommer-Motivation je Moralpunkt', 0, 0.03, 0.002, 'Z-3: Wie stark die Moral aus den Exit-Gesprächen das Sommertraining beeinflusst'),
  P('Entwicklung', 'DEV.JUMP_CHANCE', 'Chance auf Entwicklungssprung', 0, 0.3, 0.01, 'Seltene große Sprünge im Sommer'),
  P('Entwicklung', 'DEV.DECLINE_PHYSICAL_FROM', 'Körperlicher Abbau ab Alter', 26, 33, 1, 'Ab diesem Alter lassen Eislaufen und Kraft nach'),
  P('Entwicklung', 'DEV.DECLINE_PHYSICAL', 'Körperlicher Abbau je Jahr', 1, 5, 0.1, 'Wie stark ältere Spieler jährlich nachlassen'),
  P('Zuschauer', 'CATCHMENT.POTENTIAL.A', 'Potenzial Großstadt (A)', 10_000, 20_000, 500, 'Grundnachfrage einer Großstadt bei Fanbasis 100 in Liga 1'),
  P('Zuschauer', 'CATCHMENT.POTENTIAL.C', 'Potenzial mittlere Stadt (C)', 6_000, 12_000, 200, 'Grundnachfrage einer Stadt mit 100–200 Tsd. Einwohnern'),
  P('Zuschauer', 'CATCHMENT.POTENTIAL.E', 'Potenzial Kleinstadt (E)', 3_000, 8_000, 200, 'Grundnachfrage eines kleinen Orts'),
  P('Zuschauer', 'CATCHMENT.DRIFT.A', 'Fanbasis-Abbau Großstadt', -2, 0.5, 0.05, 'Konkurrenz: Punkte Fanbasis je Saison in Großstädten'),
  P('Zuschauer', 'DEMAND.PLAYOFF_STAGE.Finale', 'Zuschlag Finale', 0, 1, 0.05, 'Zusätzliche Nachfrage im Finale'),
  P('Zuschauer', 'DEMAND.DERBY', 'Zuschlag Derby', 0, 0.4, 0.01, 'Zusätzliche Nachfrage im Derby'),
  P('Zuschauer', 'ST.ST_SHOW', 'Dauerkarten: Anwesenheit', 0.7, 1, 0.01, 'Anteil der Dauerkarteninhaber, die kommen'),
  P('Wirtschaft', 'MARKET_VALUE.LEAGUE_BASE.1', 'Sponsoren-Potenzial Liga 1', 2_000_000, 7_000_000, 100_000, 'Marktwert eines durchschnittlichen Vereins in Liga 1 (€/Saison)'),
  P('Wirtschaft', 'MARKET_VALUE.LEAGUE_BASE.2', 'Sponsoren-Potenzial Liga 2', 800_000, 2_500_000, 50_000, 'Marktwert in Liga 2 (€/Saison)'),
  P('Wirtschaft', 'MARKET_VALUE.LEAGUE_BASE.3', 'Sponsoren-Potenzial Liga 3', 200_000, 900_000, 20_000, 'Marktwert in Liga 3 (€/Saison)'),
  P('Wirtschaft', 'MARKET_VALUE.SUCCESS', 'Wirkung des Erfolgs auf Sponsoren', 0, 0.8, 0.05, 'Wie stark gute Platzierungen den Marktwert heben'),
  P('Wirtschaft', 'E.MEDIA_PER_CLUB', 'Medieneinnahmen je Verein', 100_000, 500_000, 10_000, 'Grundbetrag (Liga 2), mit Ligafaktor skaliert'),
  P('Wirtschaft', 'E.ARENA_PER_SEAT', 'Hallenmiete je Platz', 0.8, 3, 0.1, 'Miete je Platz und Heimspiel (€)'),
  P('Wirtschaft', 'E.ARENA_SIZE_EXP', 'Aufschlag große Hallen', 0, 0.8, 0.05, 'Wie stark die Miete je Platz mit der Hallengröße steigt'),
  P('Wirtschaft', 'COSTS.SOCIAL', 'Sozialabgaben', 0.15, 0.35, 0.01, 'Anteil auf alle Gehälter'),
  P('Wirtschaft', 'INVEST.MARKETING_FANBASE.high', 'Marketing hoch: Fanbasis', 0, 2, 0.1, 'Punkte Fanbasis je Saison bei hoher Marketing-Investition'),
  P('Auf- und Abstieg', 'PROMOTION.PHASE.0', 'Aufsteiger: Einnahmen 1. Jahr', 0, 1, 0.05, 'Anteil des Einnahmensprungs im ersten Jahr nach dem Aufstieg'),
  P('Auf- und Abstieg', 'PROMOTION.PHASE.1', 'Aufsteiger: Einnahmen 2. Jahr', 0, 1, 0.05, 'Anteil im zweiten Jahr'),
  P('Auf- und Abstieg', 'STRONG_IMPORTS.1.perSlot', 'Starke Ausländer Liga 1 je Lizenz', 0, 2, 0.1, 'Frische starke Ausländer zum Saisonwechsel je freier Lizenz in Liga 1'),
  P('Auf- und Abstieg', 'STRONG_IMPORTS.1.extra', 'Starke Ausländer Liga 1 extra', 0, 10, 1, 'Zusätzliche starke Ausländer für Liga 1'),
  P('Markt', 'DIRECTOR.AI_BLUR', 'KI: Unschärfe beim Bewerten fremder Spieler', 0, 0.3, 0.01, 'Z-4: Wie stark sich KI-Vereine bei fremden Spielern verschätzen (Anteil der Stärke) – mehr = mehr Fehlkäufe'),
  P('Markt', 'DIRECTOR.AI_BLUR_CUT', 'KI: Sportdirektor verkleinert die Unschärfe', 0, 1, 0.05, 'Z-4: Anteil der Unschärfe, den ein Spitzen-Sportdirektor wegnimmt'),
  P('Markt', 'MARKET_PRICE.REVERT', 'Rückkehr der Marktpreise', 0, 0.6, 0.05, 'Wie stark der Preis-Index je Sommer zum Grundniveau zurückgeht'),
  P('Markt', 'FREE_AGENTS.LEAVE_WEEK', 'Vereinslose wechseln ins Ausland', 0, 0.06, 0.005, 'Wochenchance, dass ein Vereinsloser den Markt verlässt'),
  P('Markt', 'SCARCITY.MAX', 'Knappheitsaufschlag höchstens', 0, 1, 0.05, 'Höchster Preisaufschlag für knappe Spielertypen'),
];
