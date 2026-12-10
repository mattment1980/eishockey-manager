# T-10 Stufe A1: Soll-Ist Konzept ↔ Code ↔ Test ↔ Kennzahl

Stand: 2026-12-10 · erzeugt mit `npx tsx scripts/t10-sollist.ts` auf `k18-stufe2`. P-09/T-08 automatisch über Vermerke im Code und in Tests; K-18 von Hand zugeordnet (Dateien geprüft).

## K-18 (Stufe 1 und 2)

| Nr. | Entscheidung | Code | Test | Kennzahl | Dateien da |
|---|---|---|---|---|---|
| 1a–1c | Pflichtplätze je Liga (Liga 1: 3 U23, 1 U24; Liga 2: 3 U23/2 U21; Liga 3 keine) | config/k18.ts SLOTS · leagues.ts rulesOf | u23.test.ts | Regel bindet, Pflichtplätze nach Art | ✓ |
| 1d–1f | nur Feldspieler, Jahrgang (Saisonalter), deutscher Pass | u23.ts youngClass, seasonAge | u23.test.ts | – | ✓ |
| 1g | Hochziehen zählt (nicht unter der Lizenzschwelle) | shortage.ts, u23.ts | u23.test.ts | Pflichtplätze: Hochgezogene | ✓ |
| 1h–1j-2 | Platzhalter der Akademie, Reihenfolge, Pflicht zum Auffüllen | shortage.ts, youthStandard.ts fillStrength | u23.test.ts | Pflichtplätze: Platzhalter, leer; Stärke der Platzhalter | ✓ |
| 1j-3 | Personalnot wie heute (Platzhalter nach U20) | shortage.ts | shortage.test.ts | – | ✓ |
| 1k | Mindeststandard Liga 1/2, Frist, KI-Untergrenze, Strafe je Liga (Stufe 2: 300/100 T€) | youthStandard.ts, data/academy.ts raiseToStandard | k18.test.ts | Vereine unter dem Standard, mit Strafe | ✓ |
| 1l | eine Prüfung an allen Stellen, nie sperren | lineupRules.ts, u23.ts checkPlan | u23.test.ts, scripts/k18-schalter.ts | Dauerprüfung Ausländergrenze (T-10) | ✓ |
| 1m | Abschlag drei Reihen | config/k18.ts LINE_COST, u23.ts threeLinesCost | u23.test.ts | Spiele mit drei Reihen | ✓ |
| 3b | Saisonalter in Markt und Planung | u23.ts marketAge/planAge | k18.test.ts | Gehalt junger Deutscher gegen beste Jahre | ✓ |
| 3d | Fördervertrag 12.000 €, 3 Jahre | config/youth.ts YOUTH | summer.test.ts | – | ✓ |
| 3e | Abgang ab 18 | config/k18.ts LEAVE_AGE, market | k18.test.ts | vereinslose deutsche U21/U23 | ✓ |
| 3f | Erstverhandlungsrecht bis 31.12. | market/offers.ts availability | k18.test.ts | Eigengewächse bleiben beim Ausbildungsverein | ✓ |
| 4a, 4e | Zielbestand, Pflichtwert, Altersklippe | market/youngPlan.ts | k18.test.ts, t10-eigenschaften.test.ts | junge Deutsche im Kader je Verein | ✓ |
| 4c | Aufstellung nach Regel, günstigster Tausch | lineup.ts, planStrength.ts | u23.test.ts | Stärkekosten der Regel | ✓ |
| 4d | Übernahme aus dem Jahrgang nach Wert | youth.ts aiKeepByValue | k18.test.ts | Übernahmen je Verein; Protokoll „keep“ (T-10) | ✓ |
| 4h | Aufsteiger planen nach neuer Liga | leagues.ts nextLeagueOf | k18.test.ts | Aufsteiger hält die Klasse | ✓ |
| 6a | Oberfläche Stufe 1 | web/views (Reihen, Kader, Nachwuchs) | tutorial.test.ts | – | ✓ |
| 6b | Startwelt: Zielbestand, Standard erfüllt | data/generator.ts startYoungTarget, data/academy.ts | k18.test.ts | – | ✓ |
| 6c | Schalter, Strategie `standard`, Kennzahlen | config/k18.ts, data/lab/policy.ts, data/lab/analyse.ts k18Rows | scripts/k18-schalter.ts | Gruppe „K-18 Jugend“ | ✓ |
| S1/S2 | ein Bau, Schalter COOP/FEE/YIELD_UP/YIELD_DOWN | config/k18.ts K18_STAGE2, scripts/check.ts --k18-stufe1 | k18stufe2.test.ts, scripts/k18-schalter.ts | – | ✓ |
| 5a/5b | Ausbildungsentschädigung: unter Vertrag/Jugend, einmalig bis U23, Vereinslose frei, Vorvertrag zählt, Tabelle Alter × Stärke × Liga | market/trainingFee.ts, market/offers.ts sign, market/ai.ts | k18stufe2.test.ts, t10-eigenschaften.test.ts | Entschädigung je Liga | ✓ |
| 5 (Jugend) | Entschädigung auch für Spieler in den Jugendteams | youthPoach.ts trainingFee (vorhanden, S-01b) | youth-Tests (vorhanden) | – | ✓ |
| 2c/2h Zeitpunkt | Abschluss ab Saisonende, Reihenfolge Kooperation → Übernahme → Markt | coop.ts aiCoopRound, data/offseason.ts | k18stufe2.test.ts | Kooperationen je Saison | ✓ |
| 2c Inhalt | Mindestzahl, Mindeststärke; Ende ohne Mindestzahl | coop.ts coopSeasonChange | k18stufe2.test.ts | geschickt gegen zugesagt | ✓ |
| 2c Verhandlung | Partner, Laufzeit, Eiszeit, Spieler; halbes Gehalt; kein Beitrag; ein Partner, max. 4 | coop.ts offerCoop/answerCoop, economy.ts payrollOf | k18stufe2.test.ts | Laufzeit, Abstand der Ligen | ✓ |
| B23 | erste Saison ohne Kooperationen | coop.ts (Abschluss nur für nächste Saison) | k18stufe2.test.ts | – | ✓ |
| 2g | Partner: alle zählen für Pflicht; Stammverein: nicht auf Kadergrenze, Bedarf nur Verfügbare; Saisonziel ohne | update.ts squadOf, market/offers.ts rosterCount, market/ai.ts, lead/goal.ts | k18stufe2.test.ts | Herkunft der Pflichtspieler beim Partner: **fehlt** | ✓ |
| 2e | Rückruf bis Playoff-Beginn, danach nur langer Ausfall; 14 Tage Sperre, 7 Vorlauf; KI-Rückruf a/b/c; Ende zum Saisonwechsel, Insolvenz sofort | coop.ts recallLoan/aiWantsRecall/loanDay/coopSeasonChange | k18stufe2.test.ts | Rückrufe, im September | ✓ |
| 2i | Eiszeit-Zusage nach Einsätzen, ruht bei Verletzung/Sperre, Bruch | coop.ts trackLoans/checkIce | k18stufe2.test.ts | gebrochene Zusagen | ✓ |
| 3a | Entwicklung: Eiszeit beider Vereine, Saisonbewertung beim Verein mit mehr Spielen, Leistungstest Stammverein, Training am Einsatzort | development.ts, loanStats.ts, seasonScore.ts | k18stufe2.test.ts (Training) | – | ✓ |
| Geld | Strafe je Liga; Ausbau nach Ertrag (aus), Abbau (aus); Grundwerte: Gewinnschwelle messen | youthStandard.ts, academyYield.ts, data/academy.ts yieldWants | k18.test.ts, t10-eigenschaften.test.ts | Ertrag gegen Kosten der Akademie | ✓ |
| B21 | Förderlizenz auch für Torhüter | coop.ts loanEligible | k18stufe2.test.ts | – | ✓ |
| B20 | kein Wechselwunsch „höher spielen“ für Förderspieler; Hinweis vor der Grenze | development.ts aboveLeagueCap (Vertragsverein), web/views/youth/Coop.tsx | k18stufe2.test.ts | – | ✓ |
| B27 | Fans zählen nur aufgestellte Eigengewächse | fans.ts | k18stufe2.test.ts | – | ✓ |
| B18 | Helfer Einsatzverein, jede Stelle bewusst | update.ts playClubId/squadOf/contractedTo | einsatzverein.test.ts | – | ✓ |
| E1-Entscheidungen | Versprechen ruhen; Partner kennt Förderspieler | market/ai.ts checkContractPromises, scouting.ts | k18stufe2.test.ts | – | ✓ |

**K-18: ohne Test** – · **ohne Kennzahl** 14 von 36 (meist Regeln ohne Messgröße) · **Kennzahl fehlt, obwohl im Messplan:** Herkunft der Pflichtspieler beim Partner.

## K-14 / P-09 (E1–E50)

- gebaut mit Test: 53 · gebaut ohne Test: 8 · von Hand geprüft: 9 · **kein Vermerk: 0**
- Kennzahlen zu P-09 stehen nicht je Entscheidung im Labor, sondern als Leitplanken (Insolvenzen, Polster, Gehaltsquote, Aufsteiger, Drift, Meistervielfalt) und im Entscheidungsprotokoll T-10 (Stufen, Bauten, Abgaben).

| Nr. | Code (Vermerk) | Test | Stand |
|---|---|---|---|
| E1 | `core/src/lead/squad.ts`, `core/src/market/ai.ts`, `core/src/scouting.ts`, `core/src/update.ts` | `tests/einsatzverein.test.ts`, `tests/k18stufe2.test.ts` (+2) | gebaut, mit Test |
| E2 | `core/src/lead/character.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E3 | `core/src/config/lead.ts`, `core/src/lead/character.ts`, `core/src/lead/stress.ts` | `tests/budget.test.ts`, `tests/p09.test.ts` (+1) | gebaut, mit Test |
| E4 | `core/src/board.ts`, `core/src/config/lead.ts`, `core/src/lead/trust.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E5 | `core/src/config/lead.ts`, `core/src/lead/character.ts`, `core/src/lead/trust.ts` | `tests/budget.test.ts`, `tests/k13-einnahmen.test.ts` (+2) | gebaut, mit Test |
| E6 | `core/src/board.ts`, `core/src/config/lead.ts`, `core/src/lead/trust.ts` | `tests/director.test.ts`, `tests/p09.test.ts` | gebaut, mit Test |
| E7 | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/stress.ts`, `core/src/market/ai.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E8 | `core/src/boardMeeting.ts`, `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/invest.ts` (+1) | `tests/p09.test.ts` | gebaut, mit Test |
| E9 | `core/src/config/economy.ts`, `core/src/stadium/planning.ts` | – | gebaut, ohne Test |
| E10 | `core/src/config/lead.ts`, `core/src/lead/escalation.ts`, `core/src/market/ai.ts`, `core/src/market/release.ts` (+4) | `tests/budget.test.ts`, `tests/market.test.ts` (+2) | gebaut, mit Test |
| E11 | `core/src/backers.ts`, `core/src/config/lead.ts`, `core/src/lead/escalation.ts`, `core/src/lead/invest.ts` (+4) | `tests/p09.test.ts` | gebaut, mit Test |
| E12 | `core/src/economy.ts`, `core/src/lead/squad.ts`, `core/src/market/ai.ts`, `core/src/youth.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E13 | `core/src/lead/squad.ts`, `core/src/lead/value.ts`, `core/src/market/ai.ts`, `core/src/scouting.ts` | `tests/p09.test.ts`, `tests/leagues.test.ts` (+2) | gebaut, mit Test |
| E14 | `core/src/economy.ts`, `core/src/lead/points.ts`, `core/src/lead/squad.ts`, `core/src/market/ai.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E15 | `core/src/config/market.ts`, `core/src/lead/squad.ts`, `core/src/market/valuation.ts` | `tests/leagues.test.ts`, `tests/p09.test.ts` | gebaut, mit Test |
| E16 | `core/src/economy.ts`, `core/src/lead/goal.ts`, `core/src/lead/invest.ts`, `core/src/lead/knowledge.ts` (+1) | `tests/p09.test.ts` | gebaut, mit Test |
| E17 | `core/src/economy.ts`, `core/src/lead/knowledge.ts`, `core/src/lead/view.ts` | `tests/p09.test.ts`, `tests/stellschrauben.test.ts` (+1) | gebaut, mit Test |
| E18 | `core/src/config/business.ts`, `core/src/lead/invest.ts`, `core/src/venue/ai.ts`, `data/src/academy.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E19 | `core/src/business/stages.ts`, `core/src/config/business.ts`, `data/src/lab/catalog.ts` | `tests/p09.test.ts`, `tests/stadium.test.ts` | gebaut, mit Test |
| E20 | `core/src/academyYield.ts`, `core/src/config/k18.ts`, `core/src/youth.ts`, `data/src/academy.ts` | `tests/t10-eigenschaften.test.ts` | gebaut, mit Test |
| E21 | `core/src/academy.ts`, `core/src/config/venue.ts`, `core/src/lead/escalation.ts`, `core/src/venue/ai.ts` (+8) | `tests/p09.test.ts` | gebaut, mit Test |
| E22 | Reihenfolge der Lieferung (K-15, B-07 vor der Investitionswahl) – Vorgehen, keine Regel | – | von Hand geprüft |
| E23 | Vorgehen „durchbauen mit Schaltern“ – P-09-Schalter nach T-08 entfernt | – | von Hand geprüft |
| E24 | `core/src/config/lead.ts`, `core/src/lead/stress.ts`, `core/src/market/ai.ts` | `tests/business.test.ts`, `tests/development.test.ts` (+2) | gebaut, mit Test |
| E25 | `core/src/config/lead.ts`, `core/src/economy.ts` | – | gebaut, ohne Test |
| E26 | `core/src/commands.ts`, `core/src/config/stadium.ts`, `core/src/economy.ts`, `core/src/lead/invest.ts` (+2) | `tests/p09.test.ts`, `tests/k13-einnahmen.test.ts` | gebaut, mit Test |
| E27 | `core/src/lead/invest.ts`, `core/src/lead/points.ts`, `core/src/lead/squad.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E28 | `core/src/lead/squad.ts`, `core/src/lineup.ts` | – | gebaut, ohne Test |
| E29 | `core/src/lead/log.ts`, `core/src/lead/squad.ts` | `tests/business.test.ts`, `tests/director.test.ts` (+1) | gebaut, mit Test |
| E30 | `core/src/lead/stress.ts`, `data/src/transition.ts` | `tests/leagues.test.ts` | gebaut, mit Test |
| E31 | `core/src/config/lead.ts`, `core/src/lead/escalation.ts`, `core/src/lead/trust.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E32 | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/escalation.ts`, `core/src/lead/stress.ts` | `tests/k13-einnahmen.test.ts`, `tests/p09.test.ts` | gebaut, mit Test |
| E33 | `core/src/config/lead.ts`, `core/src/lead/trust.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E34 | `core/src/board.ts`, `core/src/config/lead.ts`, `core/src/lead/trust.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E35 | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/goal.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E36 | `core/src/boardMeeting.ts`, `core/src/economy.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E37 | `core/src/board.ts`, `core/src/config/lead.ts`, `core/src/lead/squad.ts`, `core/src/lead/trust.ts` (+1) | – | gebaut, ohne Test |
| E38 | `core/src/config/market.ts`, `core/src/lead/squad.ts`, `core/src/market/valuation.ts`, `data/src/lab/catalog.ts` | `tests/p09.test.ts`, `tests/leagues.test.ts` | gebaut, mit Test |
| E39 | `core/src/config/stadium.ts`, `core/src/lead/invest.ts`, `core/src/stadium/planning.ts`, `data/src/lab/catalog.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 | `core/src/lead/squad.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E41 | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/escalation.ts`, `core/src/lead/stress.ts` (+2) | `tests/budget.test.ts`, `tests/k13-einnahmen.test.ts` | gebaut, mit Test |
| E42 | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/goal.ts`, `core/src/market/valuation.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E43 | `core/src/lead/trust.ts` | `tests/budget.test.ts`, `tests/business.test.ts` (+1) | gebaut, mit Test |
| E44 | `core/src/board.ts`, `core/src/config/lead.ts`, `core/src/lead/trust.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E45 | Sammelentscheidung – Teile a–e einzeln unten | – | von Hand geprüft |
| E46 | `core/src/config/lead.ts`, `core/src/lead/character.ts`, `core/src/venue/ai.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E47 | `core/src/config/business.ts`, `core/src/config/venue.ts`, `core/src/lead/invest.ts`, `core/src/venue/ai.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E48 | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/stress.ts` | `tests/business.test.ts`, `tests/k13-einnahmen.test.ts` (+2) | gebaut, mit Test |
| E49 | `core/src/lead/goal.ts`, `core/src/lead/log.ts`, `core/src/lead/view.ts`, `web/views/club/Finances.tsx` | `tests/tutorial.test.ts` | gebaut, mit Test |
| E50 | `core/src/config/lead.ts` | – | gebaut, ohne Test |
| E40 a | `core/src/lead/stress.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 b | `core/src/economy.ts`, `core/src/lead/invest.ts`, `core/src/lead/squad.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 c | `core/src/config/lead.ts`, `core/src/lead/character.ts`, `core/src/lead/points.ts`, `core/src/lead/squad.ts` (+1) | `tests/p09.test.ts` | gebaut, mit Test |
| E40 d | `core/src/config/lead.ts`, `core/src/economy.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 e | `core/src/lead/knowledge.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 f | `core/src/lead/escalation.ts`, `core/src/lead/squad.ts`, `core/src/market/ai.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 g | `core/src/lead/stress.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 h | `core/src/lead/escalation.ts`, `core/src/lead/squad.ts`, `core/src/market/ai.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E40 i | Nicht-Regel („Auftrag ändert die Amortisation nicht“) – nichts zu bauen; geprüft: Amortisation in `venue/ai.ts`, `lead/invest.ts` liest keinen Auftrag | `tests/p09.test.ts` | von Hand geprüft |
| E40 j | `core/src/lead/escalation.ts`, `data/src/transition.ts` | `tests/p09.test.ts` | gebaut, mit Test |
| E45 a | `core/src/config/lead.ts`, `core/src/lead/stress.ts` | – | gebaut, ohne Test |
| E45 b | `core/src/board.ts` | – | gebaut, ohne Test |
| E45 c | Manager: Charakter bestimmt Härte des Korridors, „Angriff“ = Ziel + 1 – `boardMeeting.ts` (Vermerk dort E36) | – | von Hand geprüft |
| E45 d | `core/src/config/lead.ts`, `core/src/economy.ts`, `core/src/lead/escalation.ts`, `core/src/lead/stress.ts` | – | gebaut, ohne Test |
| E45 e | B-10 deckt die Übernahme durch den Manager ab – Vermerk B-10 in `academy.ts`/`youth.ts` | – | von Hand geprüft |
| E29 a | `core/src/lead/squad.ts`, `core/src/market/ai.ts` | `tests/business.test.ts`, `tests/director.test.ts` (+1) | gebaut, mit Test |
| E29 b | Lage → Stufe der Leitlinien: `lead/squad.ts` (Guide), Vermerk dort als E12/E40 b | `tests/business.test.ts`, `tests/director.test.ts` (+1) | von Hand geprüft |
| E29 c | Katalog der Aufträge: `lead/trust.ts` (Auftragsarten), Vermerk dort als E6/E34/E44 | `tests/business.test.ts`, `tests/director.test.ts` (+1) | von Hand geprüft |
| E29 d | `core/src/board.ts`, `core/src/lead/log.ts`, `web/components/ClubSheet.tsx` | `tests/business.test.ts`, `tests/director.test.ts` (+1) | gebaut, mit Test |
| E29 e | Starke KI: `config/lead.ts` KNOWLEDGE auf 0 (T-08 Nr. 7) – nur Simulationsumgebung | `tests/business.test.ts`, `tests/director.test.ts` (+1) | von Hand geprüft |

## T-08

| Punkt | Inhalt | Code | Test |
|---|---|---|---|
| F1–F6 | Schalter `config/p09.ts` B0–B7, F1–F6 (Rahmen, Einmalgeld, Tausch, Bonus) – nach T-08 aufgeräumt, Wirkung bleibt im Code | `core/src/config/economy.ts`, `core/src/config/lead.ts`, `core/src/config/market.ts`, `core/src/config/venue.ts` (+5) | `tests/venue.test.ts` |
| F7 | Ertragsbauten nach Saisonkalkulation, Sportbauten nur mit Einmalgeld (`venue/ai.ts venuePays`) | `core/src/config/venue.ts`, `core/src/venue/ai.ts`, `core/src/venue/build.ts` | `tests/venue.test.ts` |
| F8 | Startkader neuer Vereine auf 90 % des Rahmens (`SALARY.NEWCOMER_FIT_SHARE`) | `core/src/config/market.ts`, `data/src/transition.ts` | – |
| A-27 | Würfeltabelle neu geeicht (`packages/sim/calibration.json`) | – | `tests/spiel.test.ts`, `tests/strategie.test.ts` (+1) |
| E50 b | Starke KI: `KNOWLEDGE` nach `config/lead.ts` | `core/src/config/lead.ts`, `core/src/lead/knowledge.ts` | – |
