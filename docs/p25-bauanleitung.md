# P-25 Bauanleitung: Fitness und Belastung

Stand: 15.12.2026, 18:00 · für den Chat, der P-25 baut · Konzept mit allen Entscheidungen: `docs/p25-fitness-belastung.md` (F1–F19, **maßgeblich**) · Backlog P-25 (I-48, A-49). Stand des Codes geprüft an `main` nach dem Abbau von `P26.ON` (`SCHEMA_VERSION` 41).

P-25 ist das letzte Paket mit neuem Gameplay vor R1. Danach folgen nur noch Prüfung (T-12 Phase 5–8), Kalibrierung und Tuning (T-13).

## 0 Einstieg

1. `main` holen, `docs/arbeitsstand.md` und `docs/uebergabe.md` lesen, dann **das Konzept ganz** (`docs/p25-fitness-belastung.md`).
2. Eintragen (Art „Spiellogik“, Kennung P-25) und sofort nach `main`. Höchstens eine Spiellogik-Zeile; steht dort schon eine, Matthias fragen. Die Konzept-Zeile („Claude-Chat P-26 übernimmt P-25-Konzept“) dabei austragen.
3. Arbeitszweig `p25-fitness-belastung` ab dem aktuellen `main`.
4. Matthias vor jedem Schritt kurz sagen, was du vorhast; er entscheidet je Schritt. Bei Entscheidungen: Situation → Complication → Solution → Recommendation.
5. Simulationen nur nach Rückfrage und auf seinem Laptop (`laptop-rechnen.md` im Claude-Projekt). Mehrere Schritte bauen, dann **einmal** gemeinsam messen (Schritt 8).
6. Kein Code nach `main` ohne sein „Deploy“; vorher Rücksprungzweig `release/vX` auf den Stand davor.

## 1 Das Modell in drei Sätzen

- **Kondition** (0–100, Wochen) = Höchstniveau; strebt zu einem Ziel aus Grundniveau (Ausdauer) und Training. **Frische** (0–100 %, Tage) = Erholung; im Kern die heutigen Fitness-Mechaniken. **Fitness = Kondition × Frische / 100**, nur Rechengröße, nicht gespeichert, nicht angezeigt.
- Die **Engine bleibt unverändert**: Sie liest weiter eine Fitness, nur gegen neue Bezugswerte (schwach 55 / normal 75 / top 95 statt 85 / 95 / 99).
- **Ausdauer wirkt nur noch über die Kondition**, nicht mehr direkt auf Verbrauch und Erholung (F3).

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
| `base/playerState.ts` | `stateScale(c.fitness, REF_FITNESS)`, Symbole `FLAG_FIT_*` | Fitness über einen Helfer `fitnessOf(p)` (an: Kondition × Frische) |
| `config/playerState.ts` | `REF_FITNESS` 85/95/99, `FLAG_FIT_HIGH/LOW` 97/88 | an: 55/75/95; Symbole auf Frische 97 % / 82 % |
| `engine/k08/team.ts` `conditionOf`, `fit0`; `tank.ts` | Tank startet bei `fitness` | liest `fitnessOf`; Tank-Schwellen („müde Beine“) prüfen, ob sie absolut sind → auf neue Skala |
| `training/condition.ts` Z. 40–43 | Erholung je Tag, Ausdauer `RECOVER_STAMINA` | wirkt auf Frische; Kondition statt Ausdauer; Physio |
| `training/condition.ts` Z. 135 | Verbrauch nach Eiszeit, Ausdauer, Überlastung | auf Frische; Kondition statt Ausdauer |
| `training/training.ts` Z. 76–78, 154, 185–188 | Intensität, Co-Trainer unter 84 tiefer, Trainingskosten | Phasen, Frische-Kosten, Kondition-Ziel |
| `training/injuries.ts` Z. 64, 297 | Faktor Fitness < 88/80; angeschlagen −15 (`KNOCK_FITNESS`) | Frische/Kondition/zu schnell gesteigert; angeschlagen = Frische ≤ 80 % |
| `training/camp.ts` Z. 51, 149–151 | Lager-Arten **als Zahlen im Code**, Fitness ≥ 60, Alpen: Ausdauer | Lager-Werte nach `config/`; Alpen → Kondition |
| `effects/events.ts` Z. 42, 280–288 | Wirkung `kind: 'fitness'` | wirkt auf Frische; neue Wirkung `kind: 'conditioning'` |
| `flow/matchday.ts` Z. 140 | Fitnessabzug nach dem Spiel | auf Frische |
| `flow/psychologist.ts` Z. 31 | Mannschaftsschnitt Fitness | `fitnessOf` |
| `season/offseason.ts` Z. 64, 79 | Saisonwechsel: Fitness 100 | Frische 100 %, Kondition nach Urlaub (F13) |
| `data/generator.ts` Z. 369, `lineup/shortage.ts` Z. 65 | Startwerte Fitness | Kondition aus Ausdauer + Lage, Frische |
| `config/market.ts` Z. 31 | `physio: 1` je Verein | bleibt 1 (F9) |
| `people/staff.ts` `staffLevel` | Qualität des Staffs | für Physio-Kapazität, Athletiktrainer-Tempo |
| `config/news.ts` `NEWS_TOPIC` | Meldungsarten | neue Arten (Abschnitt 10) |
| Web: `Roster.tsx`, `Training.tsx`, `Lineup.tsx`, `Week.tsx`, `PlayerSheet.tsx`, `HoverLayer.tsx`, `Badges.tsx`, `images.ts` | Anzeige Fitness | Kondition und Frische (Schritt 7) |
| `data/lab/analyse.ts`, `probe.ts`, `run.ts` | Kennzahl Fitness | Kondition, Frische, Fitness; Zielwerte Abschnitt 11 |

Vor Schritt 1 einmal `grep -rnw fitness packages apps` laufen lassen und die Liste ergänzen; Tests (`zustand.test.ts` u. a.) mitzählen.

## 4 Reihenfolge

| Schritt | Inhalt | Prüfung |
|---|---|---|
| 1 | Modell: Schema, `fitnessOf`, Bezugswerte, Schwellen, Startwerte | Fingerabdruck aus gleich; Bereichstests |
| 2 | Training: Phasen, Saisonplan, Kondition-Ziel, Athletik, Einzeltraining, Spiele als Training, Urlaub | wie 1 |
| 3 | Rotation: Teamregel, Stufen je Spieler, Trainerschätzung | wie 1 |
| 4 | Verletzungen: Risiko, Aufbau mit Physio, Kapazität, externe Reha, Wiedereinstieg | wie 1 |
| 5 | Geld: Kurz-Trainingslager, Diagnostik, Höhentraining, Ereignis-Vokabular | wie 1 |
| 6 | KI: Saisonplan, Rotation, Geld (Etat und Topf) | wie 1 |
| 7 | Oberfläche, Meldungen, Fenster, Seiten-Touren | Bildschirmfotos |
| 8 | Messen und eichen (Laptop), `check:full`, Doku, Deploy, Abbau | Abschnitt 11 |

Nach jedem Schritt: Matthias berichten, was gebaut ist und was als Nächstes kommt.

## 5 Schritt 1 – Modell (F2, F3, F12, F16)

1. `ConditionSchema` um `conditioning` (0–100) und `freshness` (0–100) erweitern; `SCHEMA_VERSION` 42.
2. Helfer in `base/playerState.ts`: `fitnessOf(c)` = aus: `c.fitness`; an: `c.conditioning × c.freshness / 100`. **Alle Leser** der Fitness (Abschnitt 3) auf den Helfer umstellen – das ist ein reiner Umbau (Fingerabdruck gleich).
3. Bezugswerte: `REF_FITNESS` an = `{ weak: 55, normal: 75, top: 95 }` (eigener benannter Wert, über den Schalter gewählt).
4. **Feste Fitness-Schwellen auf die neue Skala**, jeweils als eigener Wert für „an“:
   - Tank und Kommentar „müde Beine“ (`engine/k08/tank.ts`, `config/k08.ts`/`playerState.ts`): prüfen, welche Werte absolut in Fitnesspunkten sind. Ziel: Ein Spieler bei „normal“ ermüdet im Spiel gleich stark wie heute bei 95. Umrechnung linear über die Bänder (heute normal–schwach 10 Punkte, neu 20).
   - Torhüter-Bereitschaft (`goalieShift`, `G_READY_SHIFT_*`): gegen die neuen Bezugswerte.
   - `COND.FITNESS_MIN` 40 → Untergrenze der Frische (z. B. 40 %) und der Kondition (30).
   - Symbole: Frische 💪 ab 97 %, 🛏️ unter 82 % (F16).
5. **Grundniveau der Kondition** aus der Ausdauer (Anzeige 1–20): 55 + (Anzeige − 1) × 20 / 19 → 55 … 75 (F12). Funktion in `training/` (eine Quelle).
6. **Startwerte** (`data/generator.ts`, `lineup/shortage.ts`): Kondition = Grundniveau + 10 (Halten) ± kleine Streuung; Frische 95–100 %.
7. Mit Schalter an: Spieler bekommen beim Laden einer neuen Welt beide Werte; ein alter Spielstand verfällt (Schema 42).

**Abnahme:** Fingerabdruck aus gleich; mit Schalter an ein kurzer Rauchtest (eine Liga, 30 Tage) ohne Absturz, Fitness am Spieltag im Bereich 55–95.

## 6 Schritt 2 – Training und Kondition (F6, F8, F13, F14)

### 6.1 Kondition

- Täglich: `K += rate × (Ziel − K)`. **Aufbau** (Ziel > K) `rate` 0,05, **Abbau** (Ziel < K) 0,033. Athletiktrainer (`staffLevel`, Kraftraum verstärkt wie heute) skaliert: Aufbau 0,035–0,065, Abbau 0,043–0,023 (F10, F13).
- **Ziel** = Grundniveau + Trainingsanteil der letzten 7 Tage: nur Regeneration 0, Halten +10, Aufbau +20 (gemittelt über die Einheiten der Woche nach Intensität: hart = Aufbau-Anteil, mittel = Halten-Anteil …; die Zuordnung je Intensität als Tabelle in `config/load.ts`). Höchstens 100.
- **Athletik-Schwerpunkt** (H2): Trainingsanteil dieser Einheit × 1,5. **Einzeltraining „Kondition“** (H3): eigenes Ziel +8; ersetzt das Einzeltraining für die Entwicklung (neuer Wert in der bestehenden Einzeltrainings-Wahl).
- **Spiele zählen als Training** nach Eiszeit: ein volles Spiel ≈ eine mittlere Einheit (Anteil = Minuten / Normal-Eiszeit der Position).
- **Urlaub** (Sommerpause nach den Exit-Gesprächen): Ziel = Grundniveau + bis 8 nach Professionalität (Grundeigenschaft `professionalism`, P-12).
- **Verletzt:** Ziel = Grundniveau − 10; im Aufbau mit Physio Halten-Ziel (Schritt 4).

### 6.2 Frische (F14)

- Bestehende Mechanik in `training/condition.ts` und `training/training.ts` wirkt mit Schalter an auf `freshness` statt `fitness`.
- **Ausdauer raus, Kondition rein:** Erholung × (0,75 … 1,25) für Kondition 55 … 95; Verbrauch (Spiel und Training) × (1,1 … 0,9). Linear, begrenzt.
- **Physio:** Erholung ±15 % nach Qualität (Medizinbereich verstärkt wie heute).
- Überlastung (`OVERLOAD_*`), Wochenbelastung, Regenerationseinheiten, „Athlet“ bleiben.
- **Raten einstellen** (Rauchtest, kein großer Lauf), sodass am Spieltag herauskommt: Standardplan 2 Spiele/Woche ≈ 92 %, 3 Spiele in 5 Tagen ≈ 85 %, erste Reihe dauerhaft > 25 Min. ≈ 80–82 %, Aufbau ≈ 82–85 %, Zuspitzen ≈ 97–99 %.

### 6.3 Belastungsphase und Saisonplan (F6)

- Vier Phasen `build | hold | peak | recover`. Je Phase eine Intensitäts-Tabelle nach Spielen der Woche (Muster: heutige Tabelle `config/training.ts` Z. 66). Halten = heutige Tabelle.
  - Aufbau: mehr hart (z. B. 0 Spiele: hart/hart/hart; 2 Spiele: hart/hart/Regeneration).
  - Zuspitzen: wenig Umfang (z. B. 2 Spiele: mittel/locker/Regeneration). Die Kondition hält 2–3 Wochen, weil das Ziel erst über die 7-Tage-Mittelung sinkt – keine Sonderregel.
  - Erholen: fast nur Regeneration.
- **Saisonplan je Verein** am `Club`: Liste `{ from: Datum, phase }`. Der **Co-Trainer schlägt vor** (`coachLoadPlan(world, clubId)`): Sommer-Vorbereitung Aufbau, Saison Halten, längere Pausen kurz Aufbau, zwei Wochen vor den Playoffs Zuspitzen. Qualität: ein guter Co-Trainer legt die Grenzen nach dem echten Spielplan (dichte Wochen, Pausen), ein schwacher nimmt die feste Schablone – beides aus vorhandenen Daten, ohne Zufallsrauschen.
- Die heutige Regel „mittlere Fitness unter 84 → eine Stufe tiefer“ (`COACH_FIT_BELOW`) gilt an: mittlere Frische unter 84 %.
- **Eingaben:** `setLoadPlan(world, clubId, plan)`, `resetLoadPlanToCoach(world, clubId)`; einzelne Einheiten bleiben über `setPlan` / `setGroupPlan` änderbar.

**Abnahme:** Rauchtest eine Liga, eine Saison mit Schalter an: Kondition im März mit Standardplan 72–76; Frische-Lagen wie 6.2.

## 7 Schritt 3 – Rotation (F7, F16, A-49)

- **Teamregel** am `Club`: `rotation: { dose: 84, rest: 78 }` (einstellbar 70–95 %). Vor der Aufstellung des Spieltags: unter `dose` → dosiert, unter `rest` → Pause.
- **Stufe je Spieler** (am `Club`, Karte `playerId → loadLevel`), übersteuert die Regel: `full | dosed | rest | protected`. `rest` gilt für das nächste Spiel und fällt danach auf `full` zurück.
- **Dosiert** = keine Über-/Unterzahl, eine Reihe tiefer. Umsetzung **nur in der Aufstellung** (`autoMatchplan`, `lineup/lineup.ts` Z. 98, bzw. Umbau des Plans vor dem Spiel); die Engine bleibt unverändert.
- **Trainerqualität (A-49):** Ersatz und Reihenumbau nach der Schätzung des Co-Trainers (vorhandenes Raster 0,5 / 0,3 / 0,2 / 0,1 aus P-22, Auto-Aufstellung). Die Abwägung „Stärke heute gegen Frische morgen“ rechnet mit dieser Schätzung. Keine neue Zufallsgröße.
- Manuelle Aufstellung des Managers: Die Regel schlägt nur vor (markiert), sie überschreibt seine Aufstellung nicht ohne seine Wahl „Co-Trainer stellt auf“.
- **Eingaben:** `setRotationRule`, `setLoadLevel` in `flow/commands.ts`/`commandList.ts`.

**Abnahme:** Test, dass ein Spieler unter 78 % pausiert, `protected` nie rotiert wird, `dosed` keine Special Teams spielt; Fingerabdruck aus gleich.

## 8 Schritt 4 – Verletzungen (F9, F15, F16)

- **Risiko** (`training/injuries.ts`, `config/injuries.ts`), an: statt `FIT_LOW/MID` drei Faktoren – Frische < 85 % ×1,15, < 78 % ×1,45; Kondition < 65 ×1,2; **zu schnell gesteigert** (nur Training: Kondition > 15 unter ihrem Ziel) ×1,3. Grundrate so nachstellen, dass im Schnitt 1–2 Verletzte je Team bleiben (Rauchtest).
- **Angeschlagen** (Status `knock`): an: kein `KNOCK_FITNESS`-Abzug mehr, sondern Frische höchstens 80 % **nur, wenn er spielt** (Z. 297).
- **Verletzt:** Kondition-Ziel Grundniveau − 10 (Schritt 2). Die Frische erholt sich normal (er ruht).
- **Aufbau mit Physio** (dritte Wahl neben Einsetzen/Warten im Status `knock`): Kondition mit Halten-Ziel und Physio-Tempo; kein Risiko „zu schnell gesteigert“; Rückfallrisiko gesenkt nach Physio-Qualität (Stufe in `config/injuries.ts`).
- **Kapazität:** ein Physio je Verein (bleibt); Plätze nach Qualität 1–7 → 1, 8–14 → 2, 15–20 → 3. Kein Physio → 0.
- **Externe Reha:** über die Kapazität hinaus, 600 € je Spieler und Tag über `bookExpense` (Kategorie passend wählen, ggf. neue Kategorie über das Schema), Wirkung wie Aufbau mit Physio mittlerer Qualität.
- **Wiedereinstieg:** nach der Rückkehr automatisch eigenes Kondition-Ziel „Halten“ für 7 Tage oder bis die Kondition höchstens 15 unter dem Teamziel liegt; Manager kann übersteuern.
- **Eingaben:** `startRehab(world, clubId, playerId, 'physio' | 'external')`, `stopRehab`, `setReentry` (übersteuern).
- KI: Aufbau in der Hauptrunde, Einsetzen in den Playoffs (Schritt 6).

**Abnahme:** Tests: kein Trainingszuschlag im Aufbau; Kapazität greift; Wiedereinstieg verhindert den Zuschlag; Rauchtest Verletzte je Team 1–2.

## 9 Schritt 5 – Geld und Ereignisse (F11, F17, F14)

- **Trainingslager:** die Lager-Arten in `training/camp.ts` Z. 51 (Zahlen im Code) **zuerst als reinen Umbau nach `config/`** verschieben (Fingerabdruck gleich). Dann an: Höhentraining wirkt auf die Kondition (Ziel +20 wie Aufbau, × Lagerfaktor 1,5 wie heute `CAMP_HARD`), die Ausdauer-Zunahme bleibt.
- **Kurz-Trainingslager** in der Saison: 2–4 Tage, nur in Pausen (Tage ohne Spiel in einem Fenster von mindestens 4 Tagen: Länderspielpause, Weihnachten, vor den Playoffs), höchstens 2 je Saison, 10 T€ je Tag; Wahl Aufbau oder Zuspitzen (Phase für diese Tage). Buchung wie das Sommerlager (`bookCamp`-Muster), Kosten über `bookExpense`.
- **Leistungsdiagnostik** am `Club`: Stufe 0–3, 25 / 60 / 120 T€ je Saison (anteilig je Monat buchen). Wirkung **nur Information:** Vorausschau der Frische 1 / 2 / 3 Wochen je Stufe (Rechnung aus Spielplan, Saisonplan und Erholung – dieselben Funktionen wie die echte Rechnung, nur vorwärts) und Warnung „roter Bereich“ (Frische < 78 % in der Vorausschau).
- **Ereignisse:** `kind: 'fitness'` wirkt an auf die Frische (Betrag in Prozentpunkten, Umrechnung prüfen: heutige Beträge × 1,5 als Startwert, weil das Band doppelt so weit ist und Frische bei Kondition ≈ 75 liegt). Neues Vokabular `kind: 'conditioning'` in `effects/eventFormat.ts` und `eventCompile.ts` (Anleitung `docs/events-anleitung.md`); erste Einträge: „Urlaub ohne Training“, „Extraschicht im Kraftraum“ – ans Ende der Gruppe bzw. von `zufall.ts`. Prüfen mit `pnpm check:params events`.

**Abnahme:** Fingerabdruck aus gleich; Tests für Kosten, Pausen-Erkennung, Grenze 2 Lager.

## 10 Schritt 6 und 7 – KI, Oberfläche, Meldungen (F18, F19)

### KI (nur über `policyOf`, kein `humanClub(world)` wo eine `clubId` reicht)

- Saisonplan = Vorschlag ihres Co-Trainers (Schritt 2).
- Rotation mit Vorgabe 84/78 %; in den Playoffs Top-6-Stürmer, Top-4-Verteidiger und Torhüter `protected`.
- Athletik-Schwerpunkt in Aufbau-Phasen; Einzeltraining Kondition für Stammspieler > 10 unter dem Teamschnitt.
- **Geld:** Planbares (Diagnostik-Stufe, Kurz-Trainingslager) vor der Saison in den **Etat** nach Saisonziel und Polster (Titelkandidat mit Polster: Stufe 3, zwei Lager; knappes Geld: nichts). Externe Reha spontan aus dem **Topf der Vereinsführung** (`TEAM_FUND`, `config/lead.ts`), nur Stammspieler, nur bei voller Physio-Kapazität.

### Oberfläche (keine neue Seite; Namen über `PlayerName`/`ClubName`, Tooltips `data-tip`; keine Engine-Zahlen oder Prozentwirkungen in Texten)

| Seite | Inhalt |
|---|---|
| Kader (`Roster.tsx`) | Spalten Kondition (Zahl, Trend ↑↓) und Frische (%, Balken, 💪/🛏️); Filter „müde / gefährdet“; Fitness-Spalte entfällt |
| Training (`Training.tsx`) | Saisonleiste mit Phasen (Grenzen ziehen, Playoffs/Pausen/dichte Wochen markiert), Regler „Rotation ab …“, „Vorschlag übernehmen“; mit Diagnostik Vorausschau; Einzeltraining „Kondition“ |
| Aufstellung (`Lineup.tsx`) | Menü je Spieler voll / dosiert / Pause / geschützt; automatische Rotation markiert, mit einem Klick zurück |
| Spielerprofil (`PlayerSheet.tsx`) | Verlauf 6 Wochen, Zielkondition; bei Verletzung Aufbau (Plätze x / y) / externe Reha (Preis) / warten |
| Staff | Wirkung in Worten, Kapazität des Physios |
| Sommerpause / Kalender | Höhentraining → Kondition; Kurz-Trainingslager buchbar |

**Bedienbarkeit** ist ausdrücklicher Wunsch von Matthias: Standard ist „Co-Trainer macht alles“, der Manager sieht Ausnahmen. Seiten-Touren in `web/src/tutorial/pages.ts` mitziehen (Test `tutorial.test.ts`). Symbole vorläufig als Emojis; TV-Look-Zeichen gehören zu A-50.

### Meldungen (`config/news.ts`, über `myNews(date, text, topic)`)

| Art | Fenster |
|---|---|
| Rotation durch den Co-Trainer (Sammelmeldung je Woche) | nein |
| Wiedereinstieg; „Kondition im Keller“ (Stammspieler > 10 unter Teamschnitt) | nein |
| **Physio-Kapazität voll** bei neuem Verletzten (Wahl externe Reha / warten) | **ja** (Matthias 15.12.2026) |

## 11 Schritt 8 – Messen, eichen, abschließen

1. Lab: Kennzahlen Kondition, Frische, Fitness am Spieltag in `data/lab/analyse.ts` (Zielwerte nur dort), neue Stellschrauben im Katalog.
2. **Ein gemeinsamer Lauf** auf dem Laptop nach Rückfrage (Welt 8 × 3, dazu `simlab spiel liga1/2/3`). Zielwerte:

| Kennzahl | Ziel |
|---|---|
| Fitness am Spieltag, Ligaschnitt (KI, Standardplan) | 69–75 |
| Kondition im März | Standardplan 72–76; gut gesteuert 82–88 |
| Verletzte je Team | Ø 1–2; 4 gleichzeitig selten |
| Stärkewirkung +1 Stärkepunkt | wie nach P-26 (72,1 / 68,3 / 70,0 %) nach neuer Würfeltabelle |
| Tore, 10+-Spiele | unverändert (±0,2 Tore, ±1 Punkt) |
| Gesamtwirkung Zustand | im Rahmen von P-22 (Top-Zustand ≈ 1,2–1,3 Stärkepunkte) |
| Geld | großer Verein, der alles nutzt, 250–350 T€; KI Liga 1 Ø ≥ 150 T€ |

3. Weicht etwas ab: Matthias vorlegen (Schema), nicht selbst „hinbiegen“.
4. Für den Deploy: `P25.ON` an, `pnpm simlab eichen`, `pnpm check:full --save`; Doku (CHANGELOG mit Kennung P-25, `docs/parameter.md`, Fachdoku `docs/training.md`, `docs/verletzungen.md`, `docs/zustand-im-spiel.md` Abschnitt Fitness, Backlog); Rücksprungzweig; Deploy nur auf „Deploy“.
5. **Danach Abbau des Schalters** (Pflicht): Pfade „aus“, `fitness` im Schema, alte Werte (`REF_FITNESS` alt, `FIT_LOW/MID`, `KNOCK_FITNESS`, `RECOVER_STAMINA`, `COACH_FIT_BELOW` alt …) entfernen; reiner Umbau, Fingerabdruck gleich der neuen Basis.

## 12 Nicht tun

- Keine Änderung der Engine-Logik (`engine/k08`) außer dem Lesen der Fitness über `fitnessOf` und den umgerechneten Schwellen. Kondition direkt im Spiel ist Variante 2 und gehört, wenn überhaupt, zu T-13.
- Kein zweiter Physio, kein neues Gebäude („Regenerationszentrum“), keine Ausbaustufe 4 (P-23/K-19).
- Nicht dazu: Reisen, Taktik im Spiel (I-46, P-11), Ernährung/Schlaf je Spieler, Größe des Topfs der Vereinsführung (P-23).
- Keine Zufallsgröße für die Trainerqualität; die Unterschiede kommen aus der vorhandenen Schätzung.
- Nichts an `p12On()` hängen; `P12.ON` bleibt stehen (A-53).
- Keine Hilfsgröße, um Werte im Korridor zu halten. Liegt eine Kennzahl daneben, Ursache suchen und Matthias vorlegen.
