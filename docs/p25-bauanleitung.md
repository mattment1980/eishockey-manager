# P-25 Bauanleitung: Fitness und Belastung

Stand: 15.12.2026, 19:15 · für den Chat, der P-25 baut · Konzept mit allen Entscheidungen: `docs/p25-fitness-belastung.md` (F1–F34, **maßgeblich**; bei Widerspruch gilt die höhere Nummer) · Backlog P-25 (I-48, A-49). Stand des Codes geprüft an `main` nach dem Abbau von `P26.ON` (`SCHEMA_VERSION` 41). **Überarbeitet nach der Nachprüfung von Konzept und Code (F21–F34).**

P-25 ist das letzte Paket mit neuem Gameplay vor R1. Danach folgen nur noch Prüfung (T-12 Phase 5–8), Kalibrierung und Tuning (T-13).

## 0 Einstieg

1. `main` holen, `docs/arbeitsstand.md` und `docs/uebergabe.md` lesen, dann **das Konzept ganz** (`docs/p25-fitness-belastung.md`, vor allem F21–F34).
2. Eintragen (Art „Spiellogik“, Kennung P-25) und sofort nach `main`. Höchstens eine Spiellogik-Zeile; steht dort schon eine, Matthias fragen.
3. Arbeitszweig `p25-fitness-belastung` ab dem aktuellen `main`.
4. Matthias vor jedem Schritt kurz sagen, was du vorhast; er entscheidet je Schritt. Bei Entscheidungen: Situation → Complication → Solution → Recommendation.
5. Simulationen nur nach Rückfrage und auf seinem Laptop (`laptop-rechnen.md` im Claude-Projekt). Mehrere Schritte bauen, dann **einmal** gemeinsam messen (Schritt 8).
6. Kein Code nach `main` ohne sein „Deploy“; vorher Rücksprungzweig `release/vX` auf den Stand davor.
7. **Vor Schritt 4 und 5 die offenen Punkte aus Abschnitt 13 mit Matthias klären.**

## 1 Das Modell in drei Sätzen

- **Kondition** (0–100, Wochen) = Höchstniveau; strebt zu einem Ziel aus Grundniveau (Ausdauer) und Training. **Frische** (0–100 %, Tage) = Erholung; im Kern die heutigen Fitness-Mechaniken. **Fitness = Kondition × Frische / 100**, nur Rechengröße, nicht gespeichert, nicht angezeigt.
- Die **Engine bleibt unverändert**: Sie liest weiter eine Fitness, nur gegen neue Bezugswerte – **als Versuch schwach 62 / normal 72 / top 82** (F32; Rückfall 55 / 75 / 95 aus F12) statt 85 / 95 / 99.
- **Ausdauer:** Zwischen den Spielen wirkt sie nur noch über die Kondition (Verbrauch nach dem Spiel, Erholung, Trainingskosten). **Der Tank im Spiel bleibt an der Ausdauer** (`drainFactor`, F21) – nicht anfassen.

## 2 Rahmen

- **Schalter** `config/p25.ts`: `export const P25 = { ON: false }`, gelesen nur über `p25On()` in `base/` (Muster wie `config/p12.ts` / `p12On()`). **Mit Schalter aus muss der Fingerabdruck nach jedem Schritt gleich bleiben** (`/home/claude/tools/fp.sh` bzw. `pnpm check:full --umbau`). Nicht an `p12On()` hängen.
- **Alle neuen Zahlen** benannt in `config/` (neue Datei `config/load.ts` für Kondition, Frische, Phasen, Rotation, Preise; Verletzung in `config/injuries.ts`; Bezugswerte in `config/playerState.ts`), mit Kommentar (Wirkung, Spanne, Kennung `(P-25 Fx)`), in `docs/parameter.md` und im Lab-Katalog `data/lab/catalog.ts`.
- **Keine Hilfsgrößen.** Alles folgt aus Training, Eiszeit, Erholung, Staff, Geld und Entscheidungen.
- **Architektur:** Regeln in `core` (Bereiche `training`, `lineup`, `people`, `club` …), Import nur nach unten über die `index.ts`; Erzeugung neuer Spieler (`generator.ts`, Saisonwechsel) in `data`. Manager-Eingaben als `core`-Funktion `(world, clubId, …)` in `flow/commandList.ts`, Oberfläche nur über `cmd('name')`. Manager-Zustand je Verein am `Club`, nie an der `World`.
- **Schema:** `SCHEMA_VERSION` 41 → 42 im ersten Schritt, der das Format ändert. Keine Migration (alte Spielstände verfallen).
- **Englische Bezeichner:** Kondition `conditioning`, Frische `freshness`, Belastungsphase `loadPhase`, Saisonplan `loadPlan`, Belastungsstufe `loadLevel` (`full | dosed | rest | protected`), Rotationsregel `rotation`. Nicht `stamina` – das ist die Ausdauer (`skater.stamina`).

## 3 Bestandsaufnahme am Code (wo „Fitness“ heute sitzt)

| Ort | Was | Mit P-25 |
|---|---|---|
| `schema/basics.ts` `ConditionSchema` | `fitness: Percent` | dazu `conditioning`, `freshness`; `fitness` bleibt bis zum Abbau (Pfad „aus“) |
| `base/playerState.ts` | `stateScale(c.fitness, REF_FITNESS)`, Symbole `FLAG_FIT_*` | Fitness über einen Helfer (an: Kondition × Frische) |
| **`base/ratings.ts` Z. 87, `web/components/Badges.tsx` Z. 55** | **reichen `p.condition` als Ganzes weiter** – die Suche nach `fitness` findet sie nicht | über den gemeinsamen Zustands-Helfer (Schritt 1) |
| `config/playerState.ts` | `REF_FITNESS` 85/95/99, `FLAG_FIT_HIGH/LOW` 97/88 | an: 62/72/82 (Versuch); Symbole auf Frische 97 % / 82 % |
| `engine/k08/team.ts` `conditionOf`, `fit0`; `tank.ts` | Tank startet bei `fitness`, Verbrauch nach Ausdauer | liest den Helfer; **Tank-Werte und Ausdauer im Tank unverändert** (F21, F32) |
| `training/condition.ts` Z. 31–43 | Erholung je Tag: Ausdauer `RECOVER_STAMINA`, **Bonus des Co-Trainers (Entwicklungswert)**, „Athlet“ | wirkt auf Frische; Kondition statt Ausdauer; **Co-Trainer-Bonus entfällt, Physio übernimmt** (F27 a) |
| `training/condition.ts` Z. 135 | Verbrauch nach Eiszeit, Ausdauer, Überlastung | auf Frische; Kondition statt Ausdauer |
| `training/condition.ts` Z. 60–77, `COND_TRAITS.partyloewe` | Partylöwe: Fitness −3 | auf Frische |
| `training/condition.ts` Z. 153 `fitnessLabel` | Wortstufen 95 / 88 / 80 | auf Frische, Grenzen passend zu den Symbolen |
| `training/training.ts` Z. 76–78, 150–154, 185–188 | Intensität, Co-Trainer unter 84 tiefer (`COACH_FIT_BELOW`), Trainingskosten nach Ausdauer | Phasen, Frische-Kosten nach Kondition, Kondition-Ziel; **`COACH_FIT_BELOW` wird durch F29 ersetzt** |
| `training/injuries.ts` Z. 64, 297 | Faktor Fitness < 88/80; angeschlagen −15 (`KNOCK_FITNESS`) | Frische und Kondition unter Grundniveau (F30, F31); angeschlagen = Frische ≤ 80 % |
| `training/injuries.ts` `coverInjuries` | KI stellt nur bei Ausfall/Rückkehr neu auf | dazu Rotation an Spieltagen mit Kandidaten (F24) |
| `training/camp.ts` Z. 51, 149–151 | Lager-Arten **als Zahlen im Code**, Untergrenze Fitness 60, Alpen: Ausdauer | Lager-Werte nach `config/`; Alpen → Kondition; Kurzform für die Saison (F25) |
| `effects/events.ts` Z. 42, 280–288 | Wirkung `kind: 'fitness'` | wirkt auf Frische; neue Wirkung `kind: 'conditioning'` |
| `flow/matchday.ts` Z. 140 | Fitnessabzug nach dem Spiel | auf Frische |
| `flow/matchday.ts` Z. 297, 411 | `runTraining` je Woche, `recoverFitness(w, 1)` je Tag | Tagesschritt der Kondition neben der Erholung (F23) |
| `data/summerFlow.ts` Z. 210, 394, 418 | Sommer: Training je Woche, Erholung nur an Sprungstellen | **Tagesschritt der Kondition mit der Zahl der vergangenen Tage aufrufen** (F23) |
| `flow/psychologist.ts` Z. 31 | Mannschaftsschnitt Fitness | Helfer |
| `season/offseason.ts` Z. 64, 79 | Vorbereitung und Urlaub: Fitness 100 | Frische 100 %, Kondition nach Urlaub (F13) |
| `data/generator.ts` Z. 293–295, 369, `lineup/shortage.ts` Z. 65 | Startwerte Fitness; **Torhüter: Feldspielerwerte sind Füllwerte um 55/200** | Kondition aus Ausdauer + Lage, Frische; **Torhüter festes Grundniveau 65** (F27 b) |
| `team/relations.ts` Z. 141–150, `team/morale.ts` | Eiszeit gegen Rolle → Beziehung zum Trainer, Moral-Mitte | **unverändert** – Schonen kostet wie jede fehlende Eiszeit (F28) |
| `config/market.ts` Z. 31 | `physio: 1` je Verein | bleibt 1 (F9) |
| `people/staff.ts` `staffLevel` | Qualität des Staffs | für Physio-Kapazität und -Tempo, Athletiktrainer-Tempo |
| `config/news.ts` `NEWS_TOPIC` | Meldungsarten | neue Arten (Abschnitt 10) |
| Web: `Roster.tsx`, `Training.tsx`, `Lineup.tsx`, `Week.tsx`, `PlayerSheet.tsx`, `HoverLayer.tsx`, `Badges.tsx`, `images.ts` | Anzeige Fitness | Kondition und Frische (Schritt 7) |
| `data/lab/analyse.ts`, `probe.ts`, `run.ts`, **`catalog.ts` Z. 102–104** | Kennzahl Fitness; **Spannen der Bezugswerte auf die alte Skala begrenzt** | Kondition, Frische, Fitness; Spannen im Katalog mitziehen; Zielwerte Abschnitt 11 |

Vor Schritt 1 einmal `grep -rnw fitness packages apps` **und** `grep -rn "\.condition)" packages apps` laufen lassen und die Liste ergänzen; Tests (`zustand.test.ts` u. a.) mitzählen.

## 4 Reihenfolge

| Schritt | Inhalt | Prüfung |
|---|---|---|
| 1 | Modell: Schema, Zustands-Helfer, Bezugswerte, Schwellen, Startwerte | Fingerabdruck aus gleich; Bereichstests |
| 2 | Training: Phasen, Saisonplan, Kondition-Ziel, Athletik, Einzeltraining, Spiele als Training, Urlaub, Bremse des Co-Trainers | wie 1 |
| 3 | Rotation: Teamregel, Stufen je Spieler, Stärkeprüfung | wie 1 |
| 4 | Verletzungen: Risiko, Aufbau mit Physio (kostet Zeit), Kapazität, externe Reha | wie 1 |
| 5 | Geld: Kurz-Trainingslager, Diagnostik, Höhentraining, Ereignis-Vokabular | wie 1 |
| 6 | KI: Saisonplan, Rotation, Geld (Etat und Topf) | wie 1 |
| 7 | Oberfläche, Meldungen, Fenster, Seiten-Touren | Bildschirmfotos |
| 8 | Messen und eichen (Laptop), `check:full`, Doku, Deploy, Abbau | Abschnitt 11 |

Nach jedem Schritt: Matthias berichten, was gebaut ist und was als Nächstes kommt.

## 5 Schritt 1 – Modell (F2, F3, F12, F16, F21, F27, F32)

1. `ConditionSchema` um `conditioning` (0–100) und `freshness` (0–100) erweitern; `SCHEMA_VERSION` 42.
2. **Ein gemeinsamer Helfer in `base/playerState.ts`**, der den Zustand eines Spielers für Engine, Aufstellung und Anzeige zusammenstellt (Fitness aus: `c.fitness`; an: `c.conditioning × c.freshness / 100`; dazu Form und Moral). **Alle Leser** laufen darüber – auch die Stellen, die heute `p.condition` als Ganzes weiterreichen (`base/ratings.ts`, `Badges.tsx`). Reiner Umbau (Fingerabdruck gleich).
3. Bezugswerte: `REF_FITNESS` an = `{ weak: 62, normal: 72, top: 82 }` (eigener benannter Wert, über den Schalter gewählt; im Kommentar „Versuch F32, Rückfall 55/75/95“).
4. **Feste Fitness-Schwellen:**
   - **Tank (`TANK`, `engine/k08/tank.ts`): nichts umrechnen.** Der Abstand normal → schwach bleibt 10 Punkte wie heute. (Nur falls der Versuch F32 zurückgenommen wird: Verbrauch linear auf das doppelte Band umrechnen, Ziel „ein Spieler bei normal ermüdet im Spiel gleich stark wie heute bei 95“.)
   - Torhüter-Bereitschaft (`goalieShift`, `G_READY_SHIFT_*`): rechnet von selbst gegen die neuen Bezugswerte; Werte unverändert.
   - `COND.FITNESS_MIN` 40 → Untergrenze der Frische (40 %) und der Kondition (30).
   - Symbole: Frische 💪 ab 97 %, 🛏️ unter 82 % (F16); `fitnessLabel` auf Frische.
5. **Grundniveau der Kondition** aus der Ausdauer (Anzeige 1–20): 55 + (Anzeige − 1) × 20 / 19 → 55 … 75 (F12). **Torhüter: fest 65** (F27 b). Funktion in `training/` (eine Quelle).
6. **Startwerte** (`data/generator.ts`, `lineup/shortage.ts`): Kondition = Grundniveau + 10 ± kleine Streuung; Frische 95–100 %.
7. Mit Schalter an: Spieler bekommen beim Laden einer neuen Welt beide Werte; ein alter Spielstand verfällt (Schema 42).

**Abnahme:** Fingerabdruck aus gleich; mit Schalter an ein kurzer Rauchtest (eine Liga, 30 Tage) ohne Absturz, Fitness am Spieltag im Bereich 55–85.

## 6 Schritt 2 – Training und Kondition (F6, F8, F13, F14, F22, F23, F27, F29, F33)

### 6.1 Kondition

- **Täglich** (F23): `K += rate × (Ziel − K)`, aufgerufen neben der täglichen Erholung (`flow/matchday.ts`); in der Sommerpause an den vorhandenen Sprungstellen mit der Zahl der vergangenen Tage. **Aufbau** (Ziel > K) `rate` 0,05, **Abbau** (Ziel < K) 0,033. Athletiktrainer (`staffLevel`, Kraftraum verstärkt wie heute): Aufbau 0,035–0,065, **Abbau 0,045–0,020** (F33; Mitte 0,033).
- **Ziel** = Grundniveau + Zuschlag, höchstens Grundniveau + 20 und höchstens 100. **Zuschlag = Punktsumme** aus den Einheiten der laufenden Woche und den Spielen der letzten 7 Tage (F22, Tabelle in `config/load.ts`):

| Einheit | Punkte |
|---|---|
| hart | 7 |
| mittel | 2 |
| locker | 0,5 |
| Regeneration | 0 |
| volles Spiel (anteilig: Minuten / Normal-Eiszeit der Position; Torhüter: Minuten / 60) | 2 |

  Kontrollwerte Stammspieler: Halten 3 / 2 / 1 / 0 Spiele = 8,5 / 13 / 11,5 / 16; Aufbau 2 / 0 Spiele = 18 / 20 (gedeckelt); Zuspitzen 2 Spiele = 6,5.
- **Athletik-Schwerpunkt** (H2): Punkte dieser Einheit × 1,5. **Einzeltraining „Kondition“** (H3): eigenes Ziel +8; ersetzt das Einzeltraining für die Entwicklung (neuer Wert in der bestehenden Einzeltrainings-Wahl).
- **Urlaub** (Sommerpause nach den Exit-Gesprächen): Ziel = Grundniveau + bis 8 nach Professionalität (`professionalism`, P-12).
- **Verletzt:** Ziel = Grundniveau − 10; im Aufbau mit Physio Halten-Ziel (Schritt 4).

### 6.2 Frische (F14, F27 a)

- Bestehende Mechanik in `training/condition.ts` und `training/training.ts` wirkt mit Schalter an auf `freshness` statt `fitness`. Die Trainingskosten bleiben ein Wochenblock wie heute (F23).
- **Ausdauer raus, Kondition rein:** Erholung × (0,75 … 1,25) für Kondition 55 … 95; Verbrauch (Spiel und Training) × (1,1 … 0,9). Linear, begrenzt.
- **Physio statt Co-Trainer:** Der Erholungsbonus des Co-Trainers (Entwicklungswert, `recoverFitness`) entfällt mit Schalter an. Physio: Qualität 20 = +15 %, 10 = normal, 1 = −15 %, **unbesetzt = −20 %** (Medizinbereich verstärkt wie heute).
- Überlastung (`OVERLOAD_*`), Wochenbelastung, Regenerationseinheiten, „Athlet“ bleiben.
- **Raten einstellen** (Rauchtest, kein großer Lauf), sodass am Spieltag herauskommt: Standardplan 2 Spiele/Woche ≈ 92 %, 3 Spiele in 5 Tagen ≈ 85 %, erste Reihe dauerhaft > 25 Min. ≈ 80–82 %, Aufbau ≈ 82–85 %, Zuspitzen ≈ 97–99 %.

### 6.3 Belastungsphase und Saisonplan (F6, F23, F29)

- Vier Phasen `build | hold | peak | recover`. Je Phase eine Intensitäts-Tabelle nach Spielen der Woche (Muster: `COACH_INTENSITIES` in `config/training.ts`). Halten = heutige Tabelle.
  - Aufbau: mehr hart (z. B. 0 Spiele: hart/hart/hart; 2 Spiele: hart/hart/Regeneration).
  - Zuspitzen: wenig Umfang (z. B. 2 Spiele: mittel/locker/Regeneration). Die Kondition hält 2–3 Wochen, weil sie nur langsam abbaut – keine Sonderregel.
  - Erholen: fast nur Regeneration.
- **Wochenraster:** Die Phase einer Woche ist die Phase am Montag; Grenzen im Saisonplan rasten auf Montage.
- **Saisonplan je Verein** am `Club`: Liste `{ from: Montag, phase }`. Der **Co-Trainer schlägt vor** (`coachLoadPlan(world, clubId)`): Sommer-Vorbereitung Aufbau, Saison Halten, längere Pausen kurz Aufbau, zwei Wochen vor den Playoffs Zuspitzen. Qualität: ein guter Co-Trainer legt die Grenzen nach dem echten Spielplan (dichte Wochen, Pausen), ein schwacher nimmt die feste Schablone – beides aus vorhandenen Daten, ohne Zufallsrauschen.
- **Bremse des Co-Trainers (F29, ersetzt `COACH_FIT_BELOW`):** Liegt die mittlere Frische der **aufgestellten** Spieler unter der Schwelle, setzt er die Woche **sichtbar eine Phase sanfter**: Aufbau → Halten unter 78 %, Halten → Zuspitzen unter 80 % (Startwerte in `config/load.ts`). Vermerk an der Woche (für Saisonleiste und Sammelmeldung), vom Manager zurücknehmbar. Kein verstecktes Herunterstufen einzelner Einheiten mehr.
- **Eingaben:** `setLoadPlan(world, clubId, plan)`, `resetLoadPlanToCoach(world, clubId)`, Rücknahme der Bremse für die Woche; einzelne Einheiten bleiben über `setPlan` / `setGroupPlan` änderbar.

**Abnahme:** Rauchtest eine Liga, eine Saison mit Schalter an: Kondition im März mit Standardplan 72–76; Frische-Lagen wie 6.2; die Bremse greift im Aufbau nicht im Normalfall (Frische 82–85 %); ein Team mit drei Reihen bleibt nicht dauerhaft in der sanfteren Phase kleben.

## 7 Schritt 3 – Rotation (F7, F16, F24, A-49)

- **Teamregel** am `Club`: `rotation: { dose: 84, rest: 78 }` (einstellbar 70–95 %). Die Schwellen **benennen nur Kandidaten**: unter `dose` Kandidat für „dosiert“, unter `rest` für „Pause“.
- **Stärkeprüfung (A-49):** Der Co-Trainer schont einen Kandidaten nur, wenn der Ersatz (Pause) bzw. der Tauschpartner eine Reihe tiefer (dosiert) nach der **vorhandenen Schätzung** (`estimatedRating` mit `coachGrid`, Raster 0,5 / 0,3 / 0,2 / 0,1 aus P-22) **fast gleich stark** ist. „Fast gleich“ = ein benannter Abstand in `config/load.ts`; **Startwert mit Matthias festlegen**. Ein schwacher Co-Trainer schätzt grob und liegt öfter falsch – das ist die ganze Wirkung der Trainerqualität, keine neue Zufallsgröße.
- **Neu aufgestellt wird nur an Spieltagen, an denen ein Kandidat unter der Schwelle liegt**; sonst bleibt die Aufstellung stehen (Reihenchemie). Die gemeinsame Prüfung der Ausländer- und Pflichtplätze (K-18, `coverCheck`) gilt auch hier.
- **Stufe je Spieler** (am `Club`, Karte `playerId → loadLevel`), übersteuert Regel und Prüfung: `full | dosed | rest | protected`. `rest` gilt für das nächste Spiel und fällt danach auf `full` zurück. Müde Stars schont der Manager so von Hand.
- **Dosiert** = keine Über-/Unterzahl, eine Reihe tiefer. Umsetzung **nur in der Aufstellung**; die Engine bleibt unverändert.
- Manuelle Aufstellung des Managers: Die Regel schlägt nur vor (markiert), sie überschreibt seine Aufstellung nicht ohne seine Wahl „Co-Trainer stellt auf“.
- **Moral:** nichts ändern. Fehlende Eiszeit durch Schonen wirkt über die vorhandenen Regeln aus P-12 (F28).
- **Eingaben:** `setRotationRule`, `setLoadLevel` in `flow/commands.ts`/`commandList.ts`.

**Abnahme:** Tests: Kandidat mit fast gleich starkem Ersatz pausiert, mit deutlich schwächerem Ersatz spielt er; `protected` wird nie rotiert; `dosed` spielt keine Special Teams; ohne Kandidaten bleibt die Aufstellung unverändert; Fingerabdruck aus gleich.

## 8 Schritt 4 – Verletzungen (F9, F15, F16, F26, F30, F31)

- **Risiko** (`training/injuries.ts`, `config/injuries.ts`), an: statt `FIT_LOW/MID` **zwei** Faktoren – Frische < 85 % ×1,15, < 78 % ×1,45; **Kondition unter dem eigenen Grundniveau ×1,2** (F30). Kein Faktor „zu schnell gesteigert“ und kein automatischer Wiedereinstieg (F31). Grundrate so nachstellen, dass im Schnitt 1–2 Verletzte je Team bleiben (Rauchtest).
- **Angeschlagen** (Status `knock`): an: kein `KNOCK_FITNESS`-Abzug mehr, sondern Frische höchstens **80 %**, **nur wenn er spielt** (`matchReady`).
- **Verletzt:** Kondition-Ziel Grundniveau − 10 (Schritt 2). Die Frische erholt sich normal (er ruht).
- **Drei Wege in der Phase „angeschlagen“ (F26):**
  - **einsetzen:** wie heute, mit Rückfallrisiko.
  - **warten:** wie heute; kommt pünktlich zurück, meist unter dem Grundniveau (dann ×1,2, bis er es wieder erreicht).
  - **Aufbau mit Physio:** spielt nicht; Kondition mit Halten-Ziel und Aufbau-Tempo; **kommt später zurück: +15 % der Ausfallzeit, mindestens 2, höchstens 10 Tage** (Startwerte in `config/injuries.ts`); kein Trainingsrisiko im Aufbau. „Rückfallrisiko sinkt“ gibt es nicht (Rückfall entsteht nur, wenn ein Angeschlagener spielt).
- **Voreinstellung je Verein:** Die medizinische Abteilung entscheidet wie die KI (Hauptrunde aufbauen, Playoffs einsetzen); der Manager übersteuert im Spielerprofil.
- **Kapazität:** ein Physio je Verein (bleibt); Plätze nach Qualität 1–7 → 1, 8–14 → 2, 15–20 → 3. Kein Physio → 0.
- **Externe Reha:** **Form und Preis sind offen (Abschnitt 13) – vor dem Bau mit Matthias klären.** Buchung über `bookExpense` (Kategorie passend wählen, ggf. neue Kategorie über das Schema).
- **Eingaben:** `startRehab(world, clubId, playerId, 'physio' | 'external')`, `stopRehab`.

**Abnahme:** Tests: Aufbau verlängert die Ausfallzeit und hebt die Kondition; kein Trainingsrisiko im Aufbau; Kapazität greift; Faktor Grundniveau endet, sobald die Kondition das Grundniveau erreicht; Rauchtest Verletzte je Team 1–2 (Aufbau-Tage getrennt ausweisen).

## 9 Schritt 5 – Geld und Ereignisse (F11, F14, F17, F25, F34)

- **Trainingslager:** die Lager-Arten in `training/camp.ts` Z. 51 (Zahlen im Code) **zuerst als reinen Umbau nach `config/`** verschieben (Fingerabdruck gleich). Dann an: Höhentraining wirkt auf die Kondition (über die Punkte aus 6.1 mit dem Lagerfaktor 1,5 wie heute `CAMP_HARD`), die Ausdauer-Zunahme bleibt; die Untergrenze „Fitness 60“ wird zur Frische.
- **Kurz-Trainingslager in der Saison (F25):** die vorhandenen Lager-Arten in Kurzform – Höhentraining, Teambuilding, dazu **neu Regeneration** (Frische). 2–4 Tage, nur in Pausen (Tage ohne Spiel in einem Fenster von mindestens 4 Tagen: Länderspielpause, Weihnachten, vor den Playoffs), höchstens 2 je Saison. Stärke nach Dauer über `campStrength`, Wirkung als Anteil der Woche (Muster `campDaysInWeek`); **Preis nach Vereinsgröße über `campCost`**. Wirkung auf Frische, Reihenchemie, Eingespieltheit, Moral; Kondition nur über 6.1. **Keine neuen Lager-Ereignisse.** Buchung nach dem `bookCamp`-Muster, Kosten über `bookExpense`.
- **Leistungsdiagnostik (F34 b)** am `Club`: Stufe 0–3 (Preise: Abschnitt 13). **Wirkung über den Staff:** Mit Diagnostik entscheidet der Co-Trainer nach der **Vorausschau der Frische** (Stufe 1 / 2 / 3 = 1 / 2 / 3 Wochen) statt nach dem Stand von heute – Kandidaten der Rotation (Schritt 3) und die Bremse (6.3) greifen, bevor die Frische unter die Schwelle fällt. Die Vorausschau rechnet aus Spielplan, Saisonplan und Erholung mit **denselben Funktionen** wie das Spiel, einmal je Woche je Verein. Für Mensch und KI gleich. Dazu die Anzeige der Vorausschau und die Warnung „roter Bereich“ (Frische < 78 %).
- **Ereignisse:** `kind: 'fitness'` wirkt an auf die Frische (Beträge in Prozentpunkten; Startwert: heutige Beträge × 1,35, weil die Frische nur mit dem Anteil der Kondition ≈ 0,74 auf die Fitness wirkt und das Band normal → schwach 10 Punkte bleibt – im Rauchtest prüfen). Neues Vokabular `kind: 'conditioning'` in `effects/eventFormat.ts` und `eventCompile.ts` (Anleitung `docs/events-anleitung.md`); erste Einträge: „Urlaub ohne Training“, „Extraschicht im Kraftraum“ – ans Ende der Gruppe bzw. von `zufall.ts`. Prüfen mit `pnpm check:params events`.

**Abnahme:** Fingerabdruck aus gleich; Tests für Kosten, Pausen-Erkennung, Grenze 2 Lager; Test, dass ein Verein mit Diagnostik früher rotiert bzw. bremst als ohne.

## 10 Schritt 6 und 7 – KI, Oberfläche, Meldungen (F18, F19, F24, F26, F29, F34)

### KI (nur über `policyOf`, kein `humanClub(world)` wo eine `clubId` reicht)

- Saisonplan = Vorschlag ihres Co-Trainers; Bremse wie beim Manager (6.3).
- Rotation nach Schritt 3 mit Vorgabe 84/78 %; in den Playoffs Top-6-Stürmer, Top-4-Verteidiger und Torhüter `protected`.
- Athletik-Schwerpunkt in Aufbau-Phasen; Einzeltraining Kondition für Stammspieler > 10 unter dem Teamschnitt.
- Verletzte: Hauptrunde Aufbau, Playoffs einsetzen.
- **Geld:** Planbares (Diagnostik-Stufe, Kurz-Trainingslager) vor der Saison in den **Etat** nach Saisonziel und Polster (Titelkandidat mit Polster: Stufe 3, zwei Lager; knappes Geld: nichts). Externe Reha spontan aus dem **Topf der Vereinsführung** (`TEAM_FUND`, `config/lead.ts`), nur Stammspieler.

### Oberfläche (keine neue Seite; Namen über `PlayerName`/`ClubName`, Tooltips `data-tip`; keine Engine-Zahlen oder Prozentwirkungen in Texten)

| Seite | Inhalt |
|---|---|
| Kader (`Roster.tsx`) | Spalten Kondition (Zahl, Trend ↑↓) und Frische (%, Balken, 💪/🛏️); Filter „müde / gefährdet“; Fitness-Spalte entfällt |
| Training (`Training.tsx`) | Saisonleiste mit Phasen in Wochen (Grenzen ziehen, Playoffs/Pausen/dichte Wochen markiert, **vom Co-Trainer gebremste Wochen markiert und rücknehmbar**), Regler „Rotation ab …“, „Vorschlag übernehmen“; mit Diagnostik Vorausschau; Einzeltraining „Kondition“ |
| Aufstellung (`Lineup.tsx`) | Menü je Spieler voll / dosiert / Pause / geschützt; automatische Rotation markiert, mit einem Klick zurück |
| Spielerprofil (`PlayerSheet.tsx`) | Verlauf 6 Wochen, Zielkondition, **Hinweis „nicht austrainiert“ (Kondition unter Grundniveau)**; bei Verletzung einsetzen / warten / Aufbau (Plätze x / y, „kommt … Tage später“) / externe Reha (Preis) |
| Staff | Wirkung in Worten (Physio: Erholung und Aufbau; Athletiktrainer: Tempo der Kondition, hält die Reserve länger), Kapazität des Physios |
| Sommerpause / Kalender | Höhentraining → Kondition; Kurz-Trainingslager buchbar (Art, Tage, Preis) |

**Bedienbarkeit** ist ausdrücklicher Wunsch von Matthias: Standard ist „Co-Trainer macht alles“, der Manager sieht Ausnahmen. Seiten-Touren in `web/src/tutorial/pages.ts` mitziehen (Test `tutorial.test.ts`). Symbole vorläufig als Emojis; TV-Look-Zeichen gehören zu A-50.

### Meldungen (`config/news.ts`, über `myNews(date, text, topic)`)

| Art | Fenster |
|---|---|
| Rotation und gebremste Woche durch den Co-Trainer (Sammelmeldung je Woche) | nein |
| „Kondition im Keller“ (Stammspieler > 10 unter Teamschnitt) | nein |
| **Physio-Kapazität voll** bei neuem Verletzten (Wahl externe Reha / warten ohne Aufbau / einsetzen) | **ja** (Matthias 15.12.2026) |

Die Meldung „Wiedereinstieg“ entfällt (F31).

## 11 Schritt 8 – Messen, eichen, abschließen

1. Lab: Kennzahlen Kondition, Frische, Fitness am Spieltag in `data/lab/analyse.ts` (Zielwerte nur dort), neue Stellschrauben im Katalog; Spannen der Bezugswerte im Katalog an die neue Skala.
2. **Ein gemeinsamer Lauf** auf dem Laptop nach Rückfrage (Welt 8 × 3, dazu `simlab spiel liga1/2/3`). Zielwerte:

| Kennzahl | Ziel |
|---|---|
| Fitness am Spieltag, Ligaschnitt (KI, Standardplan) | 69–75 |
| Kondition im März | Standardplan 72–76; Vereine mit Top-Athletiktrainer und guter Steuerung 82–88 |
| Verletzte je Team | Ø 1–2 (Aufbau-Tage getrennt); 4 gleichzeitig selten |
| Stärkewirkung +1 Stärkepunkt | wie nach P-26 (72,1 / 68,3 / 70,0 %) nach neuer Würfeltabelle |
| Tore, 10+-Spiele | unverändert (±0,2 Tore, ±1 Punkt) |
| Gesamtwirkung Zustand | im Rahmen von P-22 (Top-Zustand ≈ 1,2–1,3 Stärkepunkte) |
| Geld | großer Verein, der alles nutzt, 250–350 T€; KI Liga 1 Ø ≥ 150 T€ (nach Klärung Abschnitt 13 neu ansetzen) |

3. **Zusätzlich ansehen und Matthias vorlegen (aus der Nachprüfung):**
   - **Versuch F32:** Wirkung der Fitness mit Band 62/72/82 – gut gesteuert gegen Standard (erwartet ≈ +0,10 bei normaler, ≈ +0,26 bei hoher Moral), dichte Woche (≈ −0,08). Entscheidung Matthias: Band behalten oder zurück auf 55/75/95 (dann Tank umrechnen, Deckel für Angeschlagene neu).
   - Längste Pleitenserie je Liga (O-52) – schlecht geführte KI-Vereine verlieren mit dem engen Band mehr.
   - Wert der Ausdauer (F21): Stärke und Marktwert von Spielern mit hoher gegen niedrige Ausdauer.
   - Zahl der Rückfälle (Deckel 80 %) und Anteil der Wege einsetzen / warten / aufbauen bei der KI.
   - Reihenchemie nach Rotation (F28) und wie oft der Co-Trainer rotiert bzw. bremst, nach Qualität des Co-Trainers.
   - Wirkung der Diagnostik: Spiele mit Frische < 78 % und Verletzte mit Stufe 0 gegen Stufe 3.
   - Rest eines Konditionsvorsprungs über die Playoffs nach Qualität des Athletiktrainers (F33).
4. Weicht etwas ab: Matthias vorlegen (Schema), nicht selbst „hinbiegen“.
5. Für den Deploy: `P25.ON` an, `pnpm simlab eichen`, `pnpm check:full --save`; Doku (CHANGELOG mit Kennung P-25, `docs/parameter.md`, Fachdoku `docs/training.md`, `docs/verletzungen.md`, `docs/zustand-im-spiel.md` Abschnitt Fitness, Backlog); Rücksprungzweig; Deploy nur auf „Deploy“.
6. **Danach Abbau des Schalters** (Pflicht): Pfade „aus“, `fitness` im Schema, alte Werte (`REF_FITNESS` alt, `FIT_LOW/MID`, `KNOCK_FITNESS`, `RECOVER_STAMINA`, `COACH_FIT_BELOW`, Erholungsbonus des Co-Trainers …) entfernen; reiner Umbau, Fingerabdruck gleich der neuen Basis.

## 12 Nicht tun

- Keine Änderung der Engine-Logik (`engine/k08`) außer dem Lesen der Fitness über den Helfer. **Der Tank bleibt an der Ausdauer** (F21); „Tank liest die Kondition“ gehört zu T-13 (A-54).
- Die Gewichte des Zustands aus P-22 (`READY_*`, `FORM_*`, `G_*`) nicht anfassen – nur die Bezugswerte der Fitness.
- Nichts an der Moral- und Beziehungsrechnung aus P-12 ändern (F28).
- Kein zweiter Physio, kein neues Gebäude („Regenerationszentrum“), keine Ausbaustufe 4 (P-23/K-19).
- Nicht dazu: Reisen, Taktik im Spiel (I-46, P-11), Ernährung/Schlaf je Spieler, Größe des Topfs der Vereinsführung (P-23), echte Ausdauer für Torhüter.
- Keine Zufallsgröße für die Trainerqualität; die Unterschiede kommen aus der vorhandenen Schätzung.
- Nichts an `p12On()` hängen; `P12.ON` bleibt stehen (A-53).
- Keine Hilfsgröße, um Werte im Korridor zu halten. Liegt eine Kennzahl daneben, Ursache suchen und Matthias vorlegen.

## 13 Offene Punkte – vor Schritt 4 und 5 mit Matthias klären

| Punkt | Frage |
|---|---|
| Externe Reha (F34 a) | **Weg 2:** wie F9 (nur bei voller Kapazität, wirkt wie ein mittlerer Physio), Preis nach Vereinsgröße · **Weg 3:** „Spezialklinik“ – immer buchbar, Aufbau **ohne** die Zeitstrafe aus F26, deutlich teurer (Größenordnung 1,5–2 T€ je Tag bei einem großen Verein) |
| Preise (F17, F34) | Alle Preise aus P-25 nach Vereinsgröße (wie das Kurz-Trainingslager) oder Reha und Diagnostik fest (600 € je Tag; 25 / 60 / 120 T€) |
| Abstand „fast gleich stark“ (F24) | Startwert für die Stärkeprüfung der Rotation |
| Aufbau abgebrochen (F26) | Was gilt, wenn der Manager den Aufbau vorzeitig beendet (Vorschlag: Zeitstrafe anteilig) |
