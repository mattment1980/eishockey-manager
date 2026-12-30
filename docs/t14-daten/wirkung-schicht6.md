# T-14 Schicht 6 – Wirkungstabelle vor dem Umbau

Stand 28.12.2026, Code `main` 2fc61066. **Kein Code geändert, kein Lauf.** Pfade ab `packages/core/src`. Kennzahlen: `abdeckung-schicht6.md`; „neu“ = noch als Messfühler zu bauen.

## 1 Übersicht

| Umbau | Was sich ändert | Reihenfolge |
|---|---|---|
| S2 | erwarteter Kontostand ohne eingeplante Prämien und Rücklage | 1 |
| S3 | Medizin nach eigenem Physio und eigenen Räumen, Klinik aus den eigenen Büchern | 1 |
| S5 | Zuschauerplan nach Ligawechsel nur aus dem erwarteten Platz | 1 |
| B-59 | Startkapital der Neulinge wird gebucht | 1 |
| E3 + S4 | lohnende Tribüne vor dem Aufteilen des Überschusses | 2 |
| B-60 | Absteiger prüfen im Mai die Auflagen der kommenden Liga | 2 |
| S8 | Endgültiges Ziel folgt in Sparstufe dem echten Kader | 3 |
| E7 (A-146) | `PRICE_PAIN.STEEP` 15 → 4 | 3 |
| B-61 | zwei Texte | 3 |

## 2 Wert → Stelle → Folge → Kennzahl

### S2 – Erwarteter Kontostand (`lead.planEnd`)

Gesetzt wird er in `flow/economy.ts:91` und mitgezogen in `club/clubPlan.ts:242` und `:272`, `club/loadAi.ts:48`, `club/marketAi.ts:256`, `club/requests.ts:17`.

| Stelle, die ihn liest | Folge im Spiel | Kennzahl |
|---|---|---|
| `board/board.ts:101` Finanznote | „gut“ bei 55–60 statt rund 50 % der Vereine; mehr Vertrauen, etwas weniger Trainerwechsel | A10, B24, `lgTrust`, `zCoach` |
| `club/leadEscalation.ts:66` Aufbaujahr | etwas mehr Vereine in Stufe 1 (6 → 7, 15 → 18, 24 → 26 %) | A12 (Liga 3 heute 37, Ziel höchstens 40), A13 |
| `effects/teamBonus.ts:38` Mannschaftsprämie | öfter Gegenangebot statt voller Prämie | A56 |
| `club/loadAi.ts:15` Kurzlager, Diagnostik | **Falle:** Die Rücklage ist genau das Geld dafür. Zöge man sie hier ab, gäbe es keine Lager mehr | A56, Fitness (Regression) |
| `club/campAi.ts:14` Sommerlager | zieht die Rücklage schon selbst ab; nicht doppelt abziehen | A56 |
| `club/troubleRelease.ts:38` Unruhestifter | weniger Spielraum für Auflösungen, wenn abgezogen | A18 |
| `data/lab/money.ts:140` | zieht die Rücklage im Labor ab; muss mitgezogen werden | A10 |

**Bauart:** Prämien je Punkt und Playoff-Prämien gehen direkt in `planEnd` ein. Die Rücklage bleibt darin; ein Helfer rechnet den erwarteten Kontostand ohne den noch nicht ausgegebenen Teil. Ihn nutzen Finanznote, Aufbaujahr und Mannschaftsprämie, die übrigen Stellen lesen weiter das Geld samt Rücklage. Ein bezahlter Antrag verbraucht dann erst die Rücklage und senkt die Erwartung nicht ein zweites Mal.

### S3 – Medizin (`expectedMedical`, `finance/costs.ts:89`)

| Stelle | Folge | Kennzahl |
|---|---|---|
| `finance/forecast.ts:270` übrige Kosten → Finanzplan, Stresstest | Liga 3 rund 10 T€ weniger für Spieler, Liga 1 etwas mehr | A74, A4, A9 |
| `finance/forecast.ts:299` Hochrechnung je Monat | Hochrechnung des Managers genauer | B2 |
| `finance/budget.ts:141` Saisonplan in der Anzeige | Zeile „Medizin“ je Verein verschieden | B2, Test |

**Bauart:** gleiche Faktoren wie `medicalMonth` (Physio, `medicalCostFactor`); die Reha-Klinik aus den eigenen Büchern der letzten Saisons, wie bei `actionShare`. Keine neue Zahl nötig. Überschlag ohne Klinik 26 / 31 / 35 T€ gegen gebucht 17 / 28 / 35. Liga 1 plant also weiter etwas zu vorsichtig (0,06 % vom Umsatz).

### S5 – Zuschauerplan nach Ligawechsel (`learnPlanUplift`, `arena/stadium/planning.ts:56`)

| Stelle | Folge | Kennzahl |
|---|---|---|
| `planning.ts:85` erwartetes Heimspiel → Etat, Spielerbudget, Zuschauerbonus der Sponsoren | Aufsteiger planen niedriger und haben weniger Geld für Spieler; Absteiger umgekehrt | A59 (Klasse gehalten 65,9 %, Ziel 50–80), A60, A9 je Gruppe (neu) |
| `planning.ts:111` Playoff-Heimspiele | niedrigerer Ansatz bei Aufsteigern | A73 |
| `club/stadiumPricing.ts:25` Ticketpreis der KI | Aufsteiger erhöhen seltener, Absteiger öfter die Preise. Das ändert die **echten** Einnahmen, nicht nur den Plan | A37 nach Gruppe (neu) |
| `club/clubPlan.ts:38` Plan im Mai und am 1. August | beide Rechnungen müssen dieselbe Regel nutzen, sonst springt der Etat | Test |

**Bauart:** `PLAN_SPORT_SHARE` gilt nur ohne Ligawechsel, sonst zählt der erwartete Platz ganz. Überschlag: Die Erwartung eines aufgestiegenen Meisters sinkt um rund 11 %, er liegt heute 7–9 % zu hoch. **Er könnte danach leicht zu niedrig liegen.** Die Euphorie steckt in der Fanbasis und der Ligaebene; ob das reicht, zeigt die Prüfgröße ±3 % der Hauptrunde (neu).
**Nicht enthalten:** Sponsorenaktionen. `actionShare` nimmt den Anteil aus den Büchern der alten Liga und rechnet ihn auf die größeren Verträge hoch. Das passt zum Befund (−1,2 % vom Umsatz), Ursache noch nicht belegt.

### B-59 – Startkapital (`flow/economy.ts:138`)

| Stelle | Folge | Kennzahl |
|---|---|---|
| neue Buchungsart in `base/ledger.ts` (Typ, Beschriftung, Hinweis) | erscheint in den Büchern | A64 |
| `bookRevenue` (`ledger.ts:11`) | darf **nicht** als Umsatz zählen, sonst steigen Kreditlinie und Kreditgrenze | A62, A64 |
| `board/board.ts:93–97` Saisonergebnis und Einnahmen | Neuling hätte sonst ein zu gutes Ergebnis | Test |
| `data/lab/money.ts:78`, `:168` | aus Ergebnis und Umsatz herausnehmen, sonst steigt A1 in Liga 3 ohne Grund | A1, A66 |

### E3 + S4 – Tribünen zuerst (`club/surplus.ts`, `club/venueAi.ts`)

| Stelle | Folge | Kennzahl |
|---|---|---|
| `surplus.ts:86–88` Aufteilung | lohnende Tribüne vor der Aufteilung, bei Klassenerhalt und „Win now“; der Rest wird wie bisher verteilt | A20, A21, A4 |
| `surplus.ts:86` Klassenerhalt | Reserve bis zur Untergrenze bleibt zuerst | A12, A15 |
| `venueAi.ts:30–39` Kreditgrenze der KI | **steht heute auf 4 % ohne Akademie, nicht auf 8 %** (W2) | A25, A71 |
| `venueAi.ts:185` Rückzahlung | **rechnet mit voll verkauftem Neubau** (W1) | A21, Ertrag je Tribüne (neu) |
| mehr Plätze | Auslastung sinkt, Tickets und Catering steigen, Unterhalt steigt | A35, A41, A53 |
| mehr Rate im Etat | im Folgejahr weniger Spielerbudget; nach einem Abstieg bleibt die Rate | A17, A60, A71 |
| Spitzenteams nehmen mehr ein | Schere kann aufgehen | A42, A43, Top 4 gegen Bottom 4 |
| weniger Rest | noch weniger Geld für das Vereinsgelände | A31, A33 |

„Dynastie“ hat ebenfalls 0 % für die Halle, ist aber nicht beschlossen (18 Vereinssaisons, ein Fall mit voller Halle): bleibt, wie es ist.

### B-60 – Lizenzauflagen (`club/venueAi.ts:144`)

| Stelle | Folge | Kennzahl |
|---|---|---|
| Ligaebene über `nextLeagueOf`, nur bei Absteigern | keine Kredite mehr für Auflagen der alten Liga (Median 75 T€ im Jahr) | A69, A60 |
| `arena/venue/mothball.ts:98` Räume beim Abstieg | legt überzählige Stufen still; weniger davon da | A27 |
| `lead/prestige.ts:22` Grundausstattung | Prestige sinkt etwas, wenn der Verein wieder aufsteigt | A33 |

### S8 – Ziel in Sparstufe (`lead/goalRank.ts:37`, Ende August)

| Stelle | Folge | Kennzahl |
|---|---|---|
| Endgültiges Ziel: höchstens das, was `strengthForGoal` zur echten Stärke hergibt | niedrigeres Ziel für sparende Vereine | Ziel erreicht je Stufe (neu), `ksGoalDown` (Ziel höchstens 30 %) |
| `goalRank.ts:48–52` Vertrauen | **ein gesenktes Ziel kostet heute 3 Vertrauen je Stufe** (W3) | `lgTrust`, `zCoach` |
| `club/clubPlan.ts:259` Geldplan der KI | weniger Playoff-Geld und Boni eingeplant, Spielerbudget sinkt | A4, A9, A73 |
| `finance/forecast.ts`, `marketing` Sponsorenfaktor | am niedrigeren Ziel gemessen: Erfolg zahlt sich eher aus | A44 |
| `lead/trust.ts`, `board/board.ts` Bewertung | weniger verfehlte Ziele, weniger Trainerwechsel | Ziel erreicht, `zCoach` |
| `club/campAi.ts`, `loadAi.ts` Lager nach Ziel | weniger Lager bei sparenden Vereinen | A56 |
| Zahl der Titelkandidaten je Liga | war bisher fest, sinkt nun um die herabgestuften | neu, nur zählen |

Gilt für KI und Manager gleich.

### E7 – Ticketpreis (`PRICE_PAIN.STEEP` 15 → 4, `arena/stadium/prices.ts:41`)

Bester Aufschlag auf den üblichen Preis, gerechnet mit der Formel des Spiels:

| Interessenten je Platz | 1 | 1,5 | 2 | 3 | 3,75 |
|---|---|---|---|---|---|
| Sitzplatz heute | 10 % | 23 % | 29 % | 35 % | 39 % |
| Sitzplatz neu | 10 % | 27 % | 39 % | 52 % | **59 %** |
| Stehplatz neu | 0 % | 22 % | 32 % | 43 % | 49 % |

Das Leitbild (4.000 Plätze, 15.000 Interessenten) ergibt damit genau 40 statt 25 €. Ohne großen Andrang ändert sich nichts.

| Stelle | Folge | Kennzahl |
|---|---|---|
| `demand.ts:164`, `seasonTickets.ts:29`, `planning.ts:79` | wirkt erst ab 20 % Aufschlag. KI-Preise enden bei 18 %, in der Hauptrunde ändert sich für die KI nichts | A37, A38 |
| `planning.ts:114`, `demand.ts:164` Playoffs | nur Vereine am Preisdeckel von 118 %: Aufschlag effektiv 28 %, Besuch zu diesem Preis Sitz 48 → 65 %, Steh 43 → 56 % | A70, A42 |
| Topspiel-Zuschlag 20 % | effektiv 9 %, keine Änderung | A76 |
| Playoff-Aufschlag 40 % (Manager) | effektiv 22 %, lohnt sich etwas eher | A76 |
| Fanstimmung bei teuren Karten (`UPSET`) | unverändert, bremst weiter | A38 |

### B-61 – Texte

`Stadium.tsx:161` (25 → 15 %) und der Schuldentext in `Finances.tsx:370`. Kein Einfluss auf das Spiel.

## 3 Neu nachgerechnet: Ertrag der Tribünen

32 selbst bezahlte Blöcke mit zwei Folgesaisons in derselben Liga, um den Ligatrend bereinigt: im Median das **3,2-Fache** der Rate (Auswertung 3,6), 7 lohnen sich nicht. **Es hängt am Preis:**

| Baukosten | Fälle | Ertrag je Rate (Median) | lohnt sich nicht |
|---|---|---|---|
| 396 T€ | 4 | 5,5 | 1 |
| 450 T€ | 12 | 7,0 | 0 |
| 634 T€ | 7 | 2,6 | 1 |
| 858 T€ | 9 | **0,9** | 5 |

Ursache: Die Rückzahlung (`venuePayback`) nimmt an, dass jeder neue Platz in jedem Spiel zu 90 % des Preises verkauft ist. Wie viele Fans wirklich vor der Tür standen, zählt nicht.

## 4 Wechselwirkungen

| Zusammen | Achten auf |
|---|---|
| S2 + S8 | beide senken den Druck auf Trainer: Trainerwechsel und Vertrauen gemeinsam lesen |
| S3 + S5 + Raten | alle drei kürzen das Spielerbudget der Aufsteiger: Klasse gehalten (A59) und Schlusslicht Liga 1 |
| E3 + E7 | Tribüne senkt den Andrang und damit den lohnenden Preis |
| E3 + S7 | mehr Plätze senken die Auslastung; deshalb entscheidet erst der Lauf über die Fanbasis |
| S4 + E7 | beide helfen den Starken: Schere (A42), Top 4 gegen Bottom 4 (heute 80 %, Grenze) |

## 5 Entscheidungen (Matthias 28.12.2026)

| # | Frage | Entschieden |
|---|---|---|
| W1 | Rückzahlung einer Tribüne | mit den wirklich abgewiesenen Fans rechnen, nicht mit voll verkauftem Neubau (gilt auch für E3 und S4) |
| W2 | Kreditgrenze der KI für freiwillige Bauten | Halle bleibt bei 4 % vom Umsatz, dazu neu höchstens 8 % für Halle und Akademie zusammen; Manager 8 %, künftig ebenfalls mit Akademie (genauer als E3) |
| W3 | Ziel sinkt wegen der Sparstufe | kein Abzug beim Vertrauen, KI und Manager gleich |

**Von mir festgelegt, wenn du nichts anderes sagst:**
- Abstiegs-Check aus E3 in Liga 3: Darunter gibt es keine gespielte Liga, dort gelten 2 % vom eigenen Umsatz (rund 50 T€ im Jahr, reicht für einen Block).
- A7 wird mit einem geplanten Aufbau von mindestens 1 % vom Umsatz gemessen, alle Ligen zusammen: heute 0,70 (128 Fälle), Ziel mindestens 0,5.

## 6 Abweichungen beim Bau (28.12.2026)

- **S8:** Das Ziel in der Sparstufe richtet sich nach dem **Rang** der Kaderstärke in der Liga (`bestRanks`), nicht nach `strengthForGoal`. Dort zählt das Mittel einer Ranggruppe; jeder zweite Verein der Gruppe wäre sonst grundlos eine Stufe gefallen.
- **W1:** Die Abgewiesenen reichen meist, um einen Block zu füllen. Die teuren Blöcke (858 T€) sind **Stehplätze** im Oberrang; bisher rechnete der Verein sie mit dem Durchschnittspreis aller Plätze. Jetzt zählt der Andrang je Bereich und dessen Preis.
- **Kreditgrenze:** Nahm die KI trotz vollem Konto einen Kredit, wurde die 4-%-Grenze nicht geprüft. Jetzt immer.
- **`nachwuchs-hoch`:** Die Strategie hatte seit K-22 keine Wirkung mehr; sie steckt jetzt den ganzen Überschuss in den Nachwuchs.

## 7 Nicht geprüft

- Sponsorenaktionen der Aufsteiger: Ursache vermutet, nicht belegt.
- Überschläge zu S5 und S3 sind gerechnet, nicht gemessen.
- Wie viele Tribünen mit den neuen Regeln dazukommen, zeigt erst der Lauf.
- Tribünen: kleine Fallzahlen je Preisklasse. Gebaut wird nach vollen Jahren, ein Teil des Ertrags kann Zufall sein.

## 8 Nachtrag S3b: Pauschale 0,8 → 1,0 % (28.12.2026)

| Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| `EVT.PLAN_SHARE` | `finance/forecast.ts` (erwartete übrige Kosten) | Rahmen der Vereinsführung um 0,2 % vom Umsatz kleiner, erwarteter Kontostand etwas niedriger | `kePlanEnd`, Gehälter vom Umsatz |
| | `finance/budget.ts` (Verwaltung im Etat) | Zeile im Finanzplan des Managers höher | keine eigene, nur Anzeige |
| | `lab/economyValues.ts` | Nenner der Messgröße | `keUnplanned` |

## 9 Nachtrag vor Lauf 1 (Matthias 28.12.2026): Sparstufe im August, Kurz-Trainingslager, Punktprämien

**Anlass O-131:** 14 von 40 Absteigern in Liga 3 waren im ersten Jahr in Stufe 2 oder höher (S5-L8). Bei 6 davon war es nur der August, mit der Stufe aus dem Abstiegsjahr; alle 6 standen dort schon in Stufe 2. Ohne sie 8 von 40 = 20 % (Ziel seit A-140 höchstens 25 %). In allen Ligen: 44 von 68 Vereinssaisons mit genau einem Monat Stufe 2+ hatten sie schon im Vorjahr. Die übrigen Absteiger bringen ein leeres Konto mit: Abstiegsjahr im Median −2,5 % vom Umsatz statt geplant +0,2 %, vor allem weil Sponsorenboni ausbleiben.

| Regel oder Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Stufe am 1. August aus dem neuen Plan | `club/leadEscalation.ts` (`reviewStages`), Aufruf `data/transition.ts` | Käufe, Anträge, Investitionen, Nachwuchs, Teamkasse und Lager richten sich schon im August nach der neuen Lage | `ksDownStage`, `ksStage2`, Stufe 1+ |
| | `leadMonth` am 1. August | keine Bewertung mehr mit dem abgelaufenen Plan; Vertrauensabzug für Stufe 2 höchstens einmal | Vertrauen: nur Beobachtung |
| | `shedToFrame` (Notlage) | Auflösungen am Saisonbeginn nach der neuen Stufe | Insolvenzen, Auflösungen |
| | `finalGoals` (S8) | Ziel Ende August mit der Stufe des neuen Plans | Ziel erreicht |
| `shortCampCost` nach Vereinsgröße | `training/camp.ts`, `club/loadAi.ts`, `flow/economy.ts`, `lab/load.ts`, `LoadCard.tsx` | kleine Vereine zahlen weniger und buchen eher ein Lager, große zahlen mehr | „Bezahlte Anträge und Kurz-Trainingslager“, P-25 Geld, Fitness Liga 3 |
| `regularGames` | `finance/moneyPlan.ts` | Auf- und Absteiger des Managers planen im Mai Punktprämien; die KI vereinbart keine | keine (nur Test) |

**Nicht geprüft:** Der Kaderplan vom 1. August entsteht noch mit der alten Stufe; erst der Plan Mitte August kennt die neue. Vereine, deren neuer Plan nicht trägt, stehen einen Monat früher in Stufe 1; in Liga 3 liegt der Anteil schon bei 37 % (Ziel höchstens 40).

## 10 Nachtrag B-62: Dauerkarten in der Hochrechnung (Matthias 28.12.2026)

**Fehler:** Nach dem Verkauf im August stand das Geld auf dem Konto, `seasonCalc` (Rest der Saison) und `liquidityForecast` rechneten dieselben Plätze noch einmal je Heimspiel. Belege aus S5-L8: Hochrechnung minus Plan Anfang September 12,9 / 17,1 / 17,9 % vom Umsatz, berichtigt 0,5 / 1,2 / 0,7 %; am Saisonende liegen die Vereine im Median 0,1–0,3 % über Plan. Der Finanzplan war nie betroffen.

| Stelle | Folge im Spiel | Kennzahl |
|---|---|---|
| `stageOf` (Sparstufen) | Warnung schon im Herbst; Anfang September stünden 2 / 9 / 34 Vereine in Stufe 2 (von 56 / 56 / 104, vier Endwelten), heute 0 / 1 / 1 | `ksStage2`, `ksDownStage`, Stufe 1+ |
| Eintritt in Stufe 2 | früher: 5 Vertrauen, Ruhe, stillgelegte Räume, Bitte an Mäzen | Vertrauen, Ruhe, Krisen (`schicht3.md`) |
| `requestRoom` | weniger Nachverpflichtungen im Herbst (bisher 0,7–0,9 % vom Umsatz) | Bezahlte Anträge |
| Vorplanung im Oktober (`accountAt` Phase 1, `expectedFrameNext`) | vorsichtiger | Etats, Kaderstärke, Marktzeilen der Schicht 5 |
| Finanzen des Managers (Hochrechnung, Liquidität) | richtige Zahl | nur Test |
| Labor: Hochrechnung im Januar | Messgröße war mitverfälscht | Zeile der Januar-Hochrechnung |

**Entschieden:** Die Warnstufen bleiben unverändert. Eine Regel „Krise nur bei Abweichung vom Plan“ wurde verworfen: Von den 34 Vereinen in Liga 3 haben 20 ein Konto im Minus, und 67 % solcher Vereine beenden die Saison auch im Minus. Erwartung für Lauf 1: Stufe 2 in Liga 3 über dem Ziel (10 %), dann an der Ursache arbeiten.

## 11 Tilgungsregel und Nachwuchs in der Krise (A-149)

Gebaut, in S6-L1N gemessen und am 29.12.2026 wieder ausgebaut (Matthias): keine Wirkung auf die Dauerkrise. Einzelheiten `docs/t14-daten/S6-L1N/auswertung.md`.

## 12 Vertrauen in der Finanzkrise (A-152, 29.12.2026)

Eine Krise reicht vom ersten Eintritt in Sparstufe 2, bis der Verein in keiner Sparstufe mehr ist. Sie kostet einmal 5 Punkte Vertrauen und gibt sie am Ende zurück.

| Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Vertrauen (`boardConfidence`) | `reviewStages` | S6-L1: 224 statt 418 Abzüge, 154-mal zurück; mehr Vertrauen bei Vereinen mit langer Krise | Vereine in Jobgefahr |
| Führungslage, Ruhe | `leadershipMood` (Vertrauen zählt 30 %) | weniger Druck auf Moral und Kabine | kippende Vereine, Krisen-Phasen, Moral-Phasen (Schicht 3) |
| Haltung des Vorstands | `stance` | geduldiger und weniger risikofreudig bei mehr Vertrauen | Saisonziele, Untergrenze des Kontos |
| Bietverhalten, Auftrag | `bidderOf`, `leadReview` (Schwelle `TASK_BELOW`) | etwas seltener Panikkäufe und neue Aufträge | Gehälter über Marktpreis |
| Trainerwechsel, Wechsel an der Vereinsspitze | `coachChange`, `trustResetMonth` | etwas seltener | Trainerwechsel je Saison |
| `lead.crisis` | `reviewStages` setzt und löscht; `beginSeasonFinances` übernimmt es in die neue Saison; neue Vereine starten ohne | – | – |
| Meldungen | „Krisensitzung“ nur noch einmal je Krise, „Entwarnung“ beim Austritt auch über Stufe 1; der Manager bekommt sie als Nachricht | – | Test |

**Nicht geprüft:** Liegt zwischen Abzug und Rückgabe ein Sommer, ist der Abzug schon teilweise verblasst (`SUMMER_PULL`); der Verein steht danach leicht besser da als ohne Krise. Die Wirkung auf Schicht 3 misst Lauf 2.

## 13 Tribünen tragen sich selbst (A-150 Schritt 1, 29.12.2026)

Die Rate einer lohnenden Tribüne kommt aus den neuen Plätzen, nicht mehr aus dem Überschuss. Unverändert: Rückzahlung innerhalb der Geduld des Vorstands, Kreditgrenze 4 % (mit Akademie 8 %), Abstiegs-Check, kein Bau in einer Sparstufe oder mit Konto im Minus.

| Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Kosten der Tribüne im Überschuss | `spendClub` | mehr Vereine bauen; höchstens 74 statt 29 von 93 lohnenden Fällen (S6-L1) | gebaute Tribünen, Auslastung, Schulden der Halle |
| Reihenfolge | `spendClub` | Tribüne in jeder Lage vor Räumen und Kadergeld; auf Kredit mindert sie beides im selben Sommer nicht | Verwendung des Überschusses |
| Interesse der kommenden Liga | `missedFans` in `venuePayback` | Absteiger rechnen mit den Fans, die in der neuen Liga kommen; Aufsteiger unverändert | Absteiger in Sparstufe 2 |
| `venuePayback` | Labor (`lab/run.ts`) | Zahl der lohnenden Fälle bei Absteigern kleiner | Zeile der lohnenden Tribünen |
| Größere Halle im Finanzplan | `expectedHomeGame`, `sponsorExtras` | Im ersten Jahr plant der Verein vorsichtiger als nötig: im Schnitt 151 / 12 / 4 T€ weniger Spielerbudget, in Liga 1 vor allem, weil er mit der größeren Halle den Zuschauerbonus der Sponsoren nicht mehr einplant (O-143) | Schere, Spielerbudget |

**Überschlag an 51 Fällen aus vier Endwelten von S6-L1:** Ertrag je Jahr 224 / 171 / 138 T€, Rate 67 / 43 / 43 T€ (Liga 1 / 2 / 3).

**Nicht geprüft:** wie viele Tribünen wirklich dazukommen und was das mit der Schere zwischen großen und kleinen Vereinen macht (Lauf 2).

## 14 Platzart der Tribüne (A-150 Schritt 2, 29.12.2026)

Die KI baut Steh- oder Sitzplätze, je nachdem, was sich schneller bezahlt macht (vorher: Platzart mit den meisten Fans draußen). Je Platzart zählt der günstigste freie Block. Die Business-Ebene bleibt wie bisher: VIP oder Logen, wenn dort der Überhang am größten ist.

| Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Platzart | `aiVenueWishes` | mehr Sitz-, weniger Stehplätze; Rückzahlung im Schnitt 2,7 statt 3,2 Jahre in 68 von 104 Fällen | gebaute Tribünen, Zuschauereinnahmen |
| Zahl der lohnenden Fälle | `aiVenueWishes`, Prüfung in `spendClub` | 114 statt 104 von 155 vollen Hallen (Endwelten S6-L1 und S6-L1N) | gebaute Tribünen |
| Neubau | `aiVenueWishes` | nur, wenn keine Tribüne der gefragten Art frei ist und auch die andere nichts einspielt; etwas seltener | – |
| Stimmung | Stehplatzanteil | weniger neue Stehplätze, etwas weniger Stimmung möglich | nicht geprüft |

**Nicht geprüft:** Stimmung und Verhältnis von Steh- zu Sitzplätzen über viele Saisons. Der Finanzplan im ersten Jahr nach dem Bau bleibt so (O-143, Matthias 29.12.2026).

## 15 Funde der Gegenprüfung (30.12.2026)

Entscheidungen: `docs/t14-schicht6-funde.md`. Spielwirkung hat nur F6; F5 und F19 ändern Texte und einen Knopf, der Rest misst.

| Regel oder Wert | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| F6: keine monatlichen Abzüge, solange `lead.crisis` steht (vorher nur in Sparstufe 2+) | `flow/economy.ts` (`closeMonth`) | Wer sich von Stufe 2 auf 1 erholt und noch im Minus steht, verliert keine 2 Punkte im Monat mehr (Ausbildungsverein, Aufsteiger: 1), unter der Kreditlinie keine weiteren 2 | Vereine in Jobgefahr, Trainerwechsel, „Finanzkrisen: neue / beendet“ |
| Folge: mehr Vertrauen | wie Abschnitt 12 (Führungslage, `stance`, `bidderOf`, `leadReview`, Trainerwechsel, Spitzenwechsel) | etwas geduldiger, etwas weniger Druck auf Moral und Kabine | wie Abschnitt 12 |
| Zinsen, Transfersperre, Saisonbilanz | dieselbe Funktion | unverändert | – |
| F5: Text „Entwarnung“ | `club/leadEscalation.ts` | keine | – |
| F19: „Bauen“ gesperrt mit Grund | `YouthView.tsx` ruft `orderBuild` vorab auf | keine, dieselbe Regel | – |
| Protokoll `release` „Notlage“, Rückzahljahre am Bau | `leadEscalation.ts`, `surplus.ts` | keine, nur Messung | `keRelease`, `keYieldYears` |

**Nicht geprüft:** F6 in einem Welt-Lauf; Ablesen in Schicht 7 (O-147).
