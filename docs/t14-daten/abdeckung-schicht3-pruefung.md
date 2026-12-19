# T-14 Schicht 3 – Gegenprüfung der Abdeckungsliste („Was fehlt?“)

Stand 19.12.2026, Prüf-Chat (hat nicht mitkalibriert). Geprüft: `abdeckung-schicht3.md` (Stand `main` b387d30, E3.1–E3.6) gegen
alle `config/`-Gruppen aus dem Auftrag und weitere, die den Zustand verändern (`camp.ts`, `business.ts`, `season.ts`, `development.ts`,
`young.ts`, `lead.ts`), die Code-Stellen, an denen Form, Moral, Frische, Chemie oder Eingespieltheit geschrieben werden
(`core/src/**`, `data/src/summerFlow.ts`), die Oberfläche (`apps/web/src`), das Schema (`player.ts`, `club.ts`, `basics.ts`),
`simlab` (`analyse.ts`, `lab/load.ts`), die Messfühler `scripts/p12-rauchtest.ts`, die T-12-Parameterliste
(`engine-vollpruefung-daten/phase-1/stellschrauben.csv`, Phasen 6 und 7) und die Fachdokumente P-22, P-25, P-12 (R21/R23).
Keine Bewertung der Ziele, keine Läufe, kein Code.

## 1 Fehlende Zeilen

| # | Fundstelle | Warum sie zählt | Vorschlag |
|---|---|---|---|
| F1 | **Sommerpause:** `season/offseason.ts` `vacation` (Form × 0,4 zur Mitte, Moral (2·m + 60)/3, Eingespieltheit über 50 × 0,7, Frische 100) und `trainingCamp` (Chemie Richtung 88 mit 0,18 × Intensität, Form × 0,5 ± 5, Eingespieltheit); Intensitäten 0,3 / 1 / 0,6 in `data/summerFlow.ts`; `BOARD.REST_MORALE`/`PLANS_MORALE` (nur Manager) | Setzt den Startzustand **jeder** Saison. Schicht 3 rechnet 6 Saisons; Abbruchregel „7: Moral oder Form driften über Jahre“ braucht eine Grundlinie. Alle Zahlen stehen in der Logik, **keine `config/`-Gruppe** → heute nicht kalibrierbar | Neue Zeile A-II „Zustand über den Sommer“: Form, Moral, Chemie, Eingespieltheit zum 1. Spieltag je Liga; Abstand Saison 6 gegen Saison 1. **Ohne Ziel – Matthias entscheidet.** Vorher Zahlen nach `config/` (reiner Umbau, Fingerabdruck gleich; Backlog) |
| F2 | **Trainingslager:** `config/camp.ts` `CAMP`, `CAMP_VALUES` (Sommer) und `config/load.ts` `SHORT_CAMP_VALUES` (Kurzlager) | Verändern Chemie, Eingespieltheit, Fitness, Moral und Verletzungsrisiko. A25 nennt `SHORT_CAMP` nur als Kosten; Sommerlager stehen nirgends. KI wählt Lager (`LOAD.AI_CAMPS`, `AI_CAMP_*`) | A4, A9, A19, A21 als Eingang nennen; Kennzahl „Lager je Verein und Saison (Art), Verletzungen im Lager“ – ohne Ziel – Matthias entscheidet |
| F3 | **Eingespieltheit im Saisonverlauf:** `Club.familiarity`, `TRAIN.FAM`, `FAM_DEFAULT/NEUTRAL/FLOOR`, `trainFamiliarity`, Abbau im Sommer (F1) | Wirkung im Spiel steht in Schicht 2 (A15), der **Verlauf** nirgends. P-22 zählt „Chemie / Eingespieltheit“ gemeinsam zum Budget 0,24. Sichtbar: Taktik „Eingespieltheit x/100“, Kabine „Reihen-Eingespieltheit (Chemie)“ | A4 um Eingespieltheit erweitern; Verlauf ohne Ziel (wie E3.6 für Chemie); B-Zeile ergänzen (siehe B-a) |
| F4 | **Wirkungen der Charakterzüge auf den Zustand:** `MOOD.PSYCHO_INTIMIDATE` (Kommentar „Ziel 10, Startwert 0“), `INJURY.OPFER_PER_BLOCK` („Ziel 0,08, Startwert 0“); dazu `COND_TRAITS`, `TRAIN_TRAITS`, `MOOD.TRAIT_SHIFT`, `SHIFT_LEADER`, `SHIFT_MOTIVATOR` („Startwerte für die Kalibrierung T-07“) | T-07 ist in T-14 aufgegangen; diese Kalibrierung hat keinen Ort. A15 misst nur die Verteilung der Züge. Mit Startwert 0 bleiben Psycho und Opferbereit **ohne Wirkung**, solange niemand entscheidet (Schicht 2 hat die Zugwirkungen im Spiel mit E-A4 „ohne Ziel“ belassen) | Zeile „Wirkung der Züge auf Zustand“: je Zug Wirkung im Labor bzw. Welt. **Matthias entscheidet:** Zielwert aus `config/` übernehmen (Startwert → Ziel) oder ohne Ziel (Zug bleibt wirkungslos) |
| F5 | **Weitere Moralquellen:** `CAPTAIN_PICK` (Kapitänswahl ±), `THREE_STARS.MORALE_FIRST`, Auszeichnungen `season/awards.ts` (+4 / +5 **fest im Code**, Oberfläche zeigt „Moral +5“), `COACH_CHANGE.BOOST` (Neuer-Besen-Effekt, `flow/personnel.ts`) | Verändern die Moral, stehen nicht in A9 (A9 nennt nur `MORALE.*`, `MORALE_MIDDLE.*`). `COACH_CHANGE` steht nur in A17/A18 | A9-Stellschrauben ergänzen; Award-Zahlen nach `config/` (Backlog) |
| F6 | **Betrieb:** `config/business.ts` `TRAVEL.FATIGUE_*` (Busfahrt kostet Frische), `DEGRESSIVE.TRAVEL_MORALE`, `EQUIPMENT_MORALE`, `EQUIPMENT_INJURY`, `EQUIPMENT.KEEPER_*` (Zeugwart) | Wirken je Spieltag auf Frische, Moral und Verletzungsrisiko (`flow/matchday.ts`, `training/injuries.ts`); in keiner Zeile | A19, A9, A21 als Eingang nennen; Kennzahl „Frischeverlust durch Reisen je Liga“ (Liga 3 mit zwei Staffeln) ohne Ziel; Ausbau und Kosten → Schicht 6 |
| F7 | **Training → Moral:** `TRAIN.HARD2/HARD3`, `CRAMMED_MORALE`, `INDIV_MORALE`, `INTENSITY.*.morale`, `TRAIN_TRAITS.schleifer`, `COACH_INTENSITIES` (KI-Co-Trainer) | B11 zeigt „Ø Veränderung der Moral durch das Training“ und verweist auf A9, A9 nennt diese Gruppen nicht. `COACH_INTENSITIES` (T-12 Phase 6) steht in keiner Zeile | A9 und A19 ergänzen; Kennzahl „Ø Moraländerung durch Training je Woche“ ohne Ziel – Matthias entscheidet |
| F8 | **Personalmangel:** `config/season.ts` `SHORTAGE`, `lineup/shortage.ts` (Platzhalter aus dem Nachwuchs bei Ausfällen) | Folge von A21; Platzhalter senken die Stärke am Spieltag und machen Serien (A20) | Kennzahl „Spiele mit Platzhaltern je Team und Saison“ – ohne Ziel (Plausibilität: selten) – Matthias entscheidet |
| F9 | **Schätzung des Trainerteams:** `STATE.GRID_STEPS/GRID_FROM/GRID_HEAD_SHARE` | P-22 **E7** legt das Raster fest (0,5 / 0,3 / 0,2 / 0,1 Stärkepunkte). Die Schätzung steuert Aufstellung, Rotation (P-25 F24/F35) und die Anzeige B4 | Zeile mit Kennzahl „Anteil Vereine je Rasterstufe je Liga“ (Startwelt, ohne Lauf); Designziel P-22 E7. Anzeige allein → Schicht 8 |
| F10 | **Unruhestifter und ihre Auflösung:** `TROUBLE` (Unruhestifter: 3 Feindschaften + Bindung < 40), `config/board.ts` `TROUBLE_RELEASE` (KI löst Vertrag auf) | O-54 (Schicht 3) meldet: Unruhestifter kommen nie vor. A10 misst nur Lager, A17 nennt `TROUBLE_RELEASE` nicht | A10: „Unruhestifter je Vereins-Saison“, A17: „Auflösungen durch die KI“ – ohne Ziel – Matthias entscheidet |
| F11 | **Moral → Wechselwunsch** (`TROUBLE`, `team/relations.ts`) | A16 schiebt Wechselwünsche nach Schicht 5. O-65 (Crimmitschau: > 20 Wechselwünsche, Ruhe −91) ist aber Schicht 3 zugeordnet, und die Abbruchregel „5: Wechselwünsche explodieren über die Moral“ braucht eine Grundlinie aus Schicht 3 | In Schicht 3 als Information messen („Wechselwünsche je Verein und Saison“, ohne Ziel); Band in Schicht 5 |
| F12 | **Ausgewertete P-25-Zahlen ohne Zeile** (`lab/load.ts`, P-25-Messlauf): Playoff-Reserve je Athletiktrainer (`condPo`, F33), Ausdauer hoch gegen niedrig (`fitStamina`, 4–6 Punkte), dosierte Einsätze und Pausen je 100 Spiele, Wege der Verletzten (Aufbau/einsetzen/Klinik/warten), Frische der Vielspieler (Bauanleitung 80–82 %, O-59: 84–86 %) | Werden berechnet und gemeldet, stehen in keiner Zeile | A19, A22, A24 zuordnen; Frische der Vielspieler mit Designziel aus der P-25-Bauanleitung, Rest ohne Ziel – Matthias entscheidet |
| F13 | **Kabinenstimmung „meist leicht positiv“** (R21; `relations.ts` Kommentar „Ziel T-07“) | A11 prüft nur die Extreme | A11: Kennzahl „Median der Kabinenstimmung > 0“, Designziel R21 |
| F14 | **Zielbild P-22:** „Außenseiter mit Top-Zustand gewinnt eine Playoff-Serie“ | Einziger Satz im Zielbild P-22 ohne Kennzahl | „Serien gewonnen von Außenseiter mit besserem Zustand“ – ohne Ziel – Matthias entscheidet (oder Schicht 4) |

**Fehlende Anzeigen (Abschnitt B)**
- **B-a** Taktik: Eingespieltheit der Systeme (x/100); Kabine: Reihen-Eingespieltheit (Chemie) → A4/F3.
- **B-b** Training, Belastungskarte: Wochenbelastung (Summe der Intensitäten), Phase, „gebremst“, müde Spieler laut Vorausschau → A19.
- **B-c** Saisonfinale: „Moral +5 für den Sieger“; Aufstellung und Staff-Gespräche: Kapitänswahl → F5.
- **B-d** Staff-Seite: Wirkung von Arzt und Physio (Rückfall, Prognose) → A21/A24.

## 2 Lücken in vorhandenen Zeilen

**Ziele und Quellen**
- **L1 A15 Charakter „ohne Ziel“ (E3.6)** gegen R21/R10: Zughäufigkeiten haben Ziele (`TRAIT_RULES` 0–0,5, geeicht mit `p12-eichung-zuege.ts` ohne Simulation). Vermerken: Häufigkeit bei der Erzeugung = Designziel, Messweg Eichskript; Verlauf ohne Ziel.
- **L2 A9 Verteilung der Moral „ohne Ziel“ (E3.6)** gegen R21 („Moral-Verteilung passend zur Nacheichung von P-22“): Dass E3.6 R21 hier ersetzt, steht nicht in der Liste.
- **L3 A21 Verletzungen 12–30:** `analyse.ts` sagt „Richtwert, nicht abgestimmt“; die Liste nennt „Design“. Ebenso `loadFresh`, `loadLow`, `loadFour` nur „Richtwert“. Quelle (Entscheidung) fehlt → Matthias bestätigt.
- **L4 „ohne Ziel (E3.2)“** bei A3 (Streuung der Fangquote) und A21 (Ausfalltage): E3.2 heißt „keine DEL-Recherche“, nicht „ohne Ziel“. Die Entscheidung „ohne Ziel“ fehlt formal.
- **L5 A19:** P-25 F20 „Kondition im März, gut gesteuert 82–88“ fehlt (Bezug A23).
- **L6 A1:** P-22 „Fitness nach unten ≈ 0,45“ (schwach gegen normal je Größe) fehlt; K3.2 prüft nur die Summe.
- **L7 A5 Tank:** In `TANK` und P-22 steht ein Richtwert (Vielspieler −5 bis −8, vierte Reihe −1 bis −2). E3.4 gilt; den Richtwert als Maß der Plausibilität vermerken.
- **L8 B5 Vorschau** (K3.17 „Bänder hier festlegen“): weder Band noch „ohne Ziel“ – offen wie A24.

**Liga 1, 2 und 3**
- **L9 A19:** Kondition im März (72–76) und Frische (88–93 %) gelten für alle Ligen, die Fitness ist aber je Liga gesetzt (F40, Begründung Ausdauer). Heute März 76,9 / 73,7 / 71,5 – Ziel je Liga fehlt oder die Entscheidung „ein Band für alle“.
- **L10 A21, A22, A23:** ein Ziel für alle Ligen; ob Liga 3 (schwächerer Staff, O-61) abweichen darf, ist nicht entschieden.
- **L11 A20, A22 und Zählgrößen je Saison:** Liga 3 hat zwei Staffeln mit anderer Spielzahl → Normierung fehlt (wie Schicht 2, L9).

**Definitionen und Messweg**
- **L12 A12 „Kippen“:** R21 = „Ruhe ≥ 6 Wochen tief im Minus“, Schwelle nicht beziffert; der Rauchtest misst „< −40“ und „binnen 8 Wochen zurück“, R21 will „bis zur nächsten Saison im Normalbereich“. „Gut gebaut“ (Gruppierung nach Struktur, R21) hat keine Definition. Beides in Abschnitt E festlegen.
- **L13 A13 Euphorie:** keine messbare Definition (Schwelle, Dauer) und kein Messfühler im Rauchtest.
- **L14 A17 Gegenmittel:** Abschnitt E nennt keinen Messfühler; `p12-rauchtest` zählt Psychologe, Suspendierung und Presse schon → in E aufnehmen.
- **L15 A6 Spielmoral:** Messung „–“, Art „–“. Ohne Ziel passt, aber eine Plausibilitätsprüfung fehlt (siehe auch F4 `PSYCHO_INTIMIDATE`).
- **L16 A24 Staff-Skala:** nennt Physio, Athletik, Co-Trainer; es fehlen Arzt (`INJ.MED`: Rückfall, Prognose), Zeugwart (`EQUIPMENT`) und Psychologe (`PSYCH_STAFF`).

**Querbezüge**
- **L17 Keine Ketten benannt.** Das Testkonzept verlangt eine Ergebnistabelle je Kette; die Liste gruppiert nur nach Mechanismus. Vorschlag:
  - **Größe:** A1–A4, A7, A26, A28, F9.
  - **Kopplung Erfolg ↔ Zustand:** A8, A9, A12, A13, A20, A29, F1 (mit O-52, O-60; Zielkonflikt „Größe gegen Abstand“ aus dem Testkonzept).
  - **Kabine:** A10, A11, A14, A16, A17, F10, F11, F13.
  - **Belastung:** A19, A21–A25, F2, F6, F8, F12; dazu „Reihenchemie nach Rotation“ (laut P-25-Messlauf nicht gemessen).
  - **Sommer:** F1, F2, F3.

**Verweise und Rahmen**
- **L18 Einsortiert im Testkonzept, ohne Verweis in der Liste:** O-53 (→ A12), O-65 (→ F11), A-49 (→ A22), T-12 Phasen 6 und 7. Abgleich mit `stellschrauben.csv` (229 Einträge): offen nur `COACH_INTENSITIES` (F7), `CAPTAIN_PICK` und `THREE_STARS` (F5) sowie `CHARACTER` (`lead.ts`, KI-Vereinsführung; Zuordnung zu Phase 7 vermutlich falsch → Abschnitt 3).
- **L19 Laufbudget** (Projektanweisung D) steht nicht in der Liste und nicht im Testkonzept für Schicht 3 – vor dem ersten Lauf festlegen.

## 3 Andere Schicht

| Fundstelle | Ziel-Schicht |
|---|---|
| `PSYCHE_VIEW`, `STATE.FLAG_*` (Symbole), Anzeige der Trainerschätzung | 8 |
| `DEV.FRUST_*` (niedrige Moral bremst die Entwicklung), Charakter über die Jahre | 7 |
| `UTILITY.LOYALTY*`, `CALM_OFFER`, `BEST_FRIEND_OFFER`, `OFFER_TALK`, `YOUNG.COOP_BREAK_MORALE`, `SQUAD.YOUNG_BONUS`, Exit-Gespräche (Moral) | 5 |
| `AI_MONEY.WAIVER_MORALE` (Gehaltsverzicht kostet Moral), Ausbau Ausrüstung und Reisekomfort, Kosten der Lager | 6 |
| `BOARD_WEIGHTS`, `BOARD` (Vertrauen des Vorstands, B13), `CHARACTER` (`lead.ts`) | 4 |
| `SOCIAL.CALM_VOLUME/CALM_TONE` (rein darstellend), Magazin-Prognose | 9 bzw. 8 |

Abschnitt C der Liste um diese Zeilen ergänzen.

## 4 Nebenbefund (keine Abdeckung, aber vor dem ersten Lauf wichtig)

Balancing-Zahlen stehen in der Logik statt in `config/` (Regel B4): `season/offseason.ts` (F1), `data/summerFlow.ts` (Intensitäten 0,3 / 1 / 0,6),
`season/awards.ts` (+4 / +5), Untergrenzen `Math.max(5, …)` in `club/rescue.ts`, `training/summerPlans.ts`, `season/exitTalks.ts`
und `Math.max(10, …)` in `training/injuries.ts`. Ohne Umzug lassen sich F1 und F5 nicht kalibrieren. Vorschlag: ein Backlog-Eintrag
(reiner Umbau, `check:full --umbau`).

## 5 Fazit

**Nicht vollständig:** 14 fehlende Zeilen (am schwersten F1 Sommerpause, F4 Zugwirkungen mit Startwert 0, F2/F3 Lager und Eingespieltheit),
19 Lücken (vor allem Definitionen für Kippen und Euphorie, Ziele je Liga in A19, fehlende Ketten) und 4 fehlende Anzeigen.
