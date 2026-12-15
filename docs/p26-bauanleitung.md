# P-26 Bauanleitung: Engine-Korrekturen aus T-12

Stand: 14.12.2026, 23:00 (nach dem Merge von P-12, Abschnitt 0a) · für den Chat, der P-26 baut · Grundlage: Engine-Vollprüfung T-12. Die Unterlagen:

- Befunde und Messungen: `docs/engine-vollpruefung.md`;
- Entscheidungen von Matthias je Befund: `docs/engine-vollpruefung-aktionen.md`, Spalte „Entscheidung“ – **maßgeblich**;
- B21-Prototyp: `docs/b21-prototyp.md`, Bauanleitung in `claude/b21-rueckmeldung.md` Abschnitt 2;
- Daten: `docs/engine-vollpruefung-daten/phase-1` bis `phase-4`.

Backlog: P-26 mit O-50 und O-51.

## 0 Einstieg

1. **P-12 ist seit 14.12.2026 online** (`release/v1.42` = Stand davor) – P-26 kann starten. `main` holen und lesen:
   - `docs/arbeitsstand.md`, `docs/uebergabe.md`;
   - die Aktionsliste ganz;
   - die Befundtabelle in `docs/engine-vollpruefung.md`.
2. Eintragen (Art „Spiellogik“, Kennung P-26) und sofort nach `main`. Es gibt höchstens eine Spiellogik-Zeile: Steht dort schon eine, Matthias fragen.
3. Arbeitszweig `p26-engine-korrekturen` ab dem dann aktuellen `main`.
4. Matthias kurz sagen, womit du beginnst. Er entscheidet je Schritt, erst nach seinem OK geht es weiter. Bei Problemen gilt sein Schema: Situation → Complication → Solution → Recommendation.
5. **P-12 hat dieselben Dateien geändert** (`engine/k08/play.ts` in `shot()`, `traitBonus`, Blocker; `config/k08.ts`; `config/index.ts`; `lab/catalog.ts`). Zeilenangaben aus T-12 und aus der B21-Rückmeldung beziehen sich auf den Stand vor P-12. Stellen über den Inhalt suchen, nicht über die Zeile.

## 0a Stand nach dem Merge von P-12 (am Code geprüft, 14.12.2026 abends)

**Reihenfolge (Matthias 14.12.2026 abends):** P-26 → P-25 → T-12 Phase 5–8 → volle Kalibrierung. Das ändert drei Dinge gegenüber dem Text unten:

- **Schritt 7 (Nachprüfung)** läuft nicht direkt nach dem Deploy, sondern in T-12 Phase 5–8 nach P-25.
- **Schritt 2 (B8)** wird nach der Herleitung gebaut; die Messung aus Phase 5 kommt später. **B24** bleibt unberührt.
- **Vor Schritt 6 Matthias fragen:** eigener Deploy für P-26 oder gemeinsam mit P-25; und ob P-26 im Backlog nach dem Deploy auf „Phase erledigt“ geht (P-25 ist dort durch P-26 blockiert).

**Zwei Schalter gleichzeitig:**

- `P12.ON` (`config/p12.ts`, gelesen über `p12On()`) bleibt bis nach T-12 Phase 7 stehen. Der Pfad „P-12 aus“ muss weiter laufen; nichts aus P-26 an `p12On()` hängen.
- Die Basis in `scripts/fingerprint-basis.txt` ist der Stand **mit P-12 an**. „`P26_SWITCH` aus = bitgleich“ heißt: gleich dieser Basis.

**Geprüfte Stellen auf `main` (Zeilen ungefähr):**

| Nr. | Befund am Code | Folge |
|---|---|---|
| B2 | `flow/matchday.ts` (Z. 153) übergibt noch `climate: teamClimate(…)`; die Engine liest es nicht. Der Satz „Das Klima verschiebt …“ steht noch in `apps/web/src/views/squad/Locker.tsx` (Z. 84). | beides noch zu tun |
| B3 | `K08.DISZ_ASSIST` gibt es (Startwert 0, im Kommentar Ziel 0,5); `engine/k08/game.ts` (Z. 214) rechnet Cheftrainer über `DISZ_COACH`, sonst den Stab anteilig. `PEN_AWAY` 1,08 steht schon in `config/k08.ts`; 0,016 und 0,88 habe ich in `flow/matchday.ts` nicht mehr gefunden. | „Zug nur einmal“ ist im Aufbau da – nur den Wert mit Matthias klären; die drei Zahlen suchen, nicht neu anlegen |
| B8 | Die Befehlsliste führt `setMatchplan` jetzt auf `setMatchplanP12` (`flow/personnel.ts`, Kapitänswechsel mit Folgen), Rückgabe `World`. Das alte `setMatchplan` in `flow/commands.ts` gibt es weiter und ist exportiert. | Prüfung an **einem** Ort, vor den Folgen des Kapitänswechsels; Rückgabe `{ world, error }` für beide klären |
| B4, B7, B12, B17, O-50 | In `config/k08.ts` noch vorhanden: `AST_FILL`, `CHECK_BONUS`, `OT_STYLE`, `OT_STYLE_OPP`, `OT_MIN`, `SHIFTS`, `HOME_K`, `MISM_CAP`, `FAM_DZ_MAX`, `TRAP_MAX`, `MISFIT_MIN`. | wie beschrieben |
| B18 | `engine/k08/play.ts`: `Math.max(0.3, …)` bei Schusskraft, Nervenstärke, Beweglichkeit/Blocken; `Math.min(0.6, …)` an mehreren Stellen (Z. 149, 222, 229). | alle Stellen erfassen, nicht nur die erste |
| Züge | P-12 hat in der Engine neue Züge ergänzt (Provokateur in der Strafwahl; `TB_FREI`, `TB_DIVA` mit Startwert 0). | beim Umbau von `traitBonus` und Strafen mitnehmen |
| Werte | `K08.THR` 0,7 · `K08.K_G` 0,07 · `K08.TSCALE` 0,9. | Ausgang für das Raster in 6.3 |

Zweige `engine-vollpruefung` und `b21-bedraengnis` liegen auf GitHub. Im Arbeitsstand steht keine Spiellogik-Zeile.

**Ausgangswerte neu messen:** Die Spalte „heute“ in 6.3 stammt vom Stand vor P-12. Vor dem Raster die vier Kennzahlen einmal auf dem aktuellen `main` messen (Rückfrage bei Matthias, Laptop). Nach P-12 gemessen: Würfeltabelle +1 Stärkepunkt 68,9 / 66,1 / 67,2 % (Liga 1/2/3); Heimsiege 53,0 % und Verlängerung 17,5 % unter Ziel (O-56). **O-56 nicht in P-26 wegkalibrieren** – das klärt T-12 Phase 7 mit dem Vergleich `P12.ON` an/aus.

**Nicht im Paket:** B-21 aus dem Backlog (Strafe für einen Spieler, der auf der Strafbank sitzt; liegt in P-24). Fällt die Stelle beim Umbau der Strafwahl auf: melden, nicht mitbauen.

## 1 Rahmen

- **Umfang** – „rein“ laut Aktionsliste:
  - B1–B13, B15, B17, B18 (mit O-50), B19, B20, B21 (mit O-51).
  - **Nicht dazu:** B14 (raus), B16, B22, B23 und I-52 (gehen zu P-11/K-03), B24 (wartet auf T-12 Phase 5).
- **Schalter:** ein Schalterobjekt `P26_SWITCH` in `config/`, gelesen nur über einen Helfer.
  - Es deckt alle Schritte mit Spielwirkung ab (Abschnitt 4).
  - Aus = heutiges Verhalten, bitgleich.
  - Der Prototyp nannte seinen Schalter `B21_SWITCH`; im Paket gibt es nur `P26_SWITCH`.
  - Nach dem Deploy ist der Abbau Pflicht: Schalter, Pfade für „aus“, Prüfmodi.
- **Keine Hilfsgrößen.** B18 entfernt gerade welche. Wer einen Korridor oder Ausgleich braucht: nicht bauen, Matthias fragen.
- **Zahlen nur benannt** in `config/`, in `docs/parameter.md` und im Lab-Katalog.
- **Architektur:** Import nur nach unten über `index.ts`, Architekturtest ohne Ausnahme. Vor jeder Änderung den Selbsttest aus den Projektanweisungen (Abschnitt C).
- **Simulationen nur nach Rückfrage.** Rechnen auf Matthias' Laptop nach `claude/laptop-rechnen.md`. Messwerkzeug ist `scripts/t12/` vom Zweig `engine-vollpruefung`, nur Labor:

  ```
  git checkout origin/engine-vollpruefung -- scripts/t12
  ```

  Den B21-Teil (Phase `b21`, `varianten-b21.ts`, `auswertung-b21.py`) liefert der Zweig `b21-bedraengnis`.
- **Deploy nur auf Matthias' „Deploy“.** Vorher den Rücksprungzweig `release/vX` auf den Stand davor setzen.

## 2 Reihenfolge

| Schritt | Inhalt | Spiel ändert sich? | Prüfen |
|---|---|---|---|
| 0 | Hotfix B-23: Psychologe auf der Staff-Seite (Wunsch Matthias 14.12.2026) | nur Oberfläche | Bildschirmfoto Staffmarkt vorher/nachher |
| 1 | Reine Umbauten und Aufräumen | nein | `check:full --umbau`, Fingerabdruck gleich |
| 2 | Eingaben absichern | nein (gültige Pläne) | Bereichstests, `eingaben.test.ts`, Fingerabdruck gleich |
| 3 | Regelfehler beheben (hinter Schalter) | ja | Schalter aus: Fingerabdruck gleich; an: Kennzahlen |
| 4 | „Abwehr wirkt“: Bedrängnis, Deckel, Kalibrierung (hinter Schalter) | ja | Abnahmetest, Stärkekurve, Torniveau, 3 Ligen |
| 5 | Anzeige-Gewichte (B19, B20) | ja (Anzeige, Markt, KI) | Preise je Spielwert neu messen |
| 6 | Doku, Eichen, Deploy, Schalter-Abbau | – | `check:full` einmal vor dem Merge |
| 7 | Nachprüfung durch T-12 | – | Prüf-Chat |

## 2a Schritt 0 – Hotfix B-23 (zuerst)

Der Psychologe (Rolle `psychologist`, seit P-12) fehlt in den Listen `ORDER` (eigener Staff) und `MARKET` (Staffmarkt) in `apps/web/src/views/staff/StaffView.tsx`. Beide um `psychologist` ergänzen (bei `ORDER` nach `athleticsCoach`, bei `MARKET` ebenso). Spiellogik unverändert, Fingerabdruck gleich. Prüfen: Bildschirmfoto Staffmarkt mit Psychologen-Kandidaten und eingestelltem Psychologen in der Staff-Liste. Prüfen, ob die Rolle `sportsDirector` bewusst fehlt (nur nennen, nicht ändern).

**Dazu:** Zweig `p12-icons-v2` (60 kräftigere Charakter-Icons, nur Bilder, Matthias 15.12.2026) in den P-26-Zweig mergen; Bildschirmfotos Kader und Charakterprofil.

## 3 Schritt 1 – Reine Umbauten (Fingerabdruck muss gleich bleiben)

| Nr. | Was | Wo |
|---|---|---|
| B2 | Übergabe `climate` streichen; den falschen Satz „Das Klima verschiebt die Tagesform …“ entfernen. Den Klima-Balken hat P-12 durch die Kabinenstimmung ersetzt – prüfen, ob noch etwas übrig ist. | `flow/matchday.ts`, `apps/web/.../Locker.tsx` |
| B4 | `AST_FILL`, `CHECK_BONUS`, `OT_STYLE` (vorsichtig/offensiv), `OT_STYLE_OPP` samt totem Code streichen (I-52 bleibt Idee) | `config/k08.ts`, `engine/k08` |
| B7 | Engine liest Dauer der Verlängerung, Spielerzahl und Penaltyschießen aus dem Ligaformat; `K08.OT_MIN` entfällt. Bitgleich, solange das Format den heutigen Werten entspricht. | `engine/k08/game.ts`, `config/k08.ts` |
| B9 | Fitness-Untergrenze 40 benannt nach `config/condition.ts`; Tank nie unter 0 | `training/condition.ts`, `engine/k08/tank.ts` |
| B10 | Stempel `engineStand` der Würfeltabelle aus dem Spielverhalten (Einzelspiel-Fingerabdruck aus `check:full`) statt Prüfsumme über Dateien | `packages/sim`, `scripts/` |
| B11 | Inventur erweitern: Tabellen mit Zahlen zählen als eine Stellschraube, Schalter als eigene Art; danach die Doku-Lücken in `parameter.md` und die Spannen in den Kommentaren nachziehen | `scripts/`, `docs/parameter.md` |
| B12 | Schalter `K08.SHIFTS` und den Prototyp-Pfad „je Spielzug neu auslosen“ streichen; `SHIFT_F`, `SHIFT_D`, `SHIFT_PP` bleiben | `engine/k08/game.ts`, `config/k08.ts` |
| B13 | Test für die Grenzen: Teiler und Zeitwerte > 0 (`K08.QUIET`, `K08.TSCALE`, `K08.TEMPO.*`, …), `C.POS_FIT_*` ≤ 1; erlaubte Spanne in den Kommentaren | `tests/` (Bereich engine), `config/` |
| B15 | `K08.THR`, `K08.TSCALE`, `K08.T_CLEAR` in Kommentar und `parameter.md` als **heikel** kennzeichnen (Text siehe unten) | `config/k08.ts`, `docs/parameter.md` |
| B17 | `K08.HOME_K` in die Heimvorteil-Formel ziehen (ein Regler); den Rückfall `C.HOME` prüfen und klar als Rückfall benennen (genutzt auch in `season`) | `engine/k08`, `config/` |
| B18 Teil 1 | Feste Zahlen aus `play.ts` benannt nach `config/k08.ts`: Deckel 0,6 je Schuss, Untergrenzen 0,3, Fang-/Stockhand 0,2/0,8, Bezugswert 140 | `engine/k08/play.ts` |

**Kommentartext B15:** „heikel: wirkt schief (×0,75 → +1,8 bis +2,3 Tore und +20–25 Punkte 10+-Spiele; ×1,25 → nur −1,0 bis −1,5); `THR` und `TSCALE` verstärken sich; −0,01 bei `THR` ≈ +0,11 Tore und +1 Punkt 10+-Spiele. Nur in kleinen Schritten, immer mit `simlab` über alle drei Ligen (T-12 B15).“

**Am Ende von Schritt 1:**

- `pnpm check:full --umbau` mit gleichem Fingerabdruck.
- Ändert er sich: **stoppen**, die Ursache suchen, Matthias fragen. Keine neue Basis speichern.

## 4 Schritt 2 – Eingaben absichern (B8)

- `setMatchplan` wird zu `(world, clubId, plan) => { world, error }`. Es prüft gegen `MatchplanSchema` und weist mit einer Meldung zurück. Eintrag in `flow/commandList.ts`, Test `eingaben.test.ts`.
- Dazu, aus der Herleitung von T-12 Phase 5 (Messung folgt in Phase 5):
  - jeder Spieler nur einmal in Reihen und Paaren;
  - Eiszeitanteile ≥ 0, Summe > 0, keine NaN;
  - Torhüter nicht auf Feldspielerplätzen;
  - nur Spieler des eigenen Vereins.
- Wichtig für App und Mehrspieler: Die Prüfung gehört nach `core`, nicht in die Oberfläche.
- Engine: eine klare Meldung statt `TypeError` bei einem Plan außerhalb des Formats.
- Gültige Pläne ändern sich nicht: Der Fingerabdruck bleibt gleich.

## 5 Schritt 3 – Regelfehler beheben (hinter `P26_SWITCH`)

| Nr. | Was | Nachmessen |
|---|---|---|
| B1 | Schuss aufs Tor bei gezogenem Torhüter = Tor; vorbei und geblockt bleiben möglich | ≈ +0,4 Tore je Spiel ohne Gegenmaßnahme; `PULL1`, `PULL2`, `EN_*` und das Torniveau neu messen |
| B6 | Mit B1: Ein Tor ins leere Tor zählt als Schuss aufs Tor (Schütze und Mannschaft); Paraden = Schüsse aufs Tor − Tore | Schüsse je Spiel +einige Hundertstel |
| B5 | Szene endet mit der Uhr: Zeit am Drittelende kappen, nach 20:00 zählt nichts mehr. Vorher zählen, wie viele Tore heute nach Ablauf fallen (T-12 Phase 1: Uhr in ≈ 51 % der Spiele über dem Ende, Median +3 s, max. +33 s) | mit B1 gemeinsam: Schlussphase, Tore ins leere Tor, Tank |
| B3 | Disziplin des Cheftrainers → Strafwahrscheinlichkeit. Zug „Disziplinfanatiker“ nur einmal: der Cheftrainer wie heute über `K08.DISZ_COACH`, der übrige Stab über einen eigenen kleineren Wert. **P-12 hat `K08.DISZ_ASSIST` eingeführt – prüfen, ob das schon passt.** Matchup-Stärke als Zuschlag auf `K08.MU_HOME`/`MU_AWAY`. Zahlen 1,08 / 0,016 / 0,88 aus `flow/matchday.ts` nach `config/`. | Strafniveau je Liga |

## 6 Schritt 4 – „Abwehr wirkt“ (B21, B18 Teil 2, O-50, O-51)

### 6.1 Bedrängnis (B21)

Bauen nach `claude/b21-rueckmeldung.md`, Abschnitt 2.1–2.5, mit diesen Änderungen:

- Statt `B21_SWITCH` gilt `P26_SWITCH`.
- Stellen in `play.ts` über den Inhalt suchen (P-12 hat die Datei geändert).
- Kurz die Formel: Faktor `exp(−PRESS.K × (w(Deckender, DEF_W) − w(Schütze, ATT_W)) / 20)` auf die Torchance in `chance()` und `missXg()`.
  - Deckender = `ud[K08_COVER[shooter.pos]]`.
  - `DEF_W` = defPositioning 0,4 / stickChecking 0,3 / anticipation 0,3; `ATT_W` = puckHandling 0,5 / agility 0,5.
  - Startwert `PRESS.K` 0,14.

### 6.2 Untergrenzen und Deckel (B18 Teil 2, O-50)

- Die Faktoren mit `Math.max(0.3, 1 + k × (x − 140) / 100)` (Schusskraft, Nervenstärke, Beweglichkeit, Blocken) in Exponentialform umschreiben: `exp(k × (x − 140) / 100)`. Sie können dann nicht negativ werden, die Untergrenze entfällt. Bei Werten nahe 140 ist das nahezu gleich (Kalibrierung prüft das).
- Deckel 0,6 je Schuss: im Labor zählen, wie oft er im normalen Spiel greift (alle drei Ligen). Greift er bei weniger als etwa 0,1 % der Schüsse: streichen. Sonst Matthias mit Zahlen fragen.
- O-50 (`K08.MISM_CAP`, `FAM_DZ_MAX`, `TRAP_MAX`, `MISFIT_MIN`) genauso: messen, bei seltenem Greifen streichen. `FAM_DZ_MAX` greift ab Eingespieltheit 88 – hängt mit B24 zusammen (Eingespieltheit 100 < 90); nur messen und berichten, B24 entscheidet T-12 Phase 5.
- Fang-/Stockhand 0,2/0,8 ist eine Wahrscheinlichkeit für eine Seite, kein Korridor des Ergebnisses: benannt lassen.

### 6.3 Kalibrierung (Entscheidung Matthias 14.12.2026)

**Ziele** (Liga 1, Spieltag 39, gepaart, je 20.000 Spiele, Werkzeug `scripts/t12`):

| Kennzahl | heute | Ziel |
|---|---|---|
| Abnahmetest B21: Abwehr ×1,25 / Sturm ×0,75 gegen umgekehrt, gleiche Gesamtstärke | 40,4 % | **≈ 50 % (±1)** |
| Tore je Spiel | 6,61 | ≈ 6,6 |
| Spiele mit 10+ Toren | 14,8 % | ≈ 15 % |
| Favorit +1 (Logit) | 68,4 % | **≈ 68 %** über `K08.K_G` (O-51 nennt 64–66 % als Zielband – Matthias fragt, ob weiter in diese Richtung) |

**Weg:**

1. `PRESS.K` × `K08.K_G` × `K08.THR` als kleines Raster (≈ 15–20 min Laptop), zum Beispiel:
   - `PRESS.K` 0,12 / 0,14 / 0,16;
   - `K_G` ×1 / ×0,9 / ×0,8 / ×0,7;
   - `THR` 0,67–0,69.
   - In T-12 Phase 2 senkte `K_G` ×0,75 die Kurve um ≈ 2 Punkte und hob den Abnahmetest leicht. B1/B5 (mehr Tore ins leere Tor) gleichzeitig eingeschaltet lassen, damit das Torniveau stimmt.
2. Paar wählen, Matthias vorlegen.
3. Danach über alle Ligen: `pnpm simlab spiel liga1`, `liga2`, `liga3`, dann `pnpm simlab eichen` (die Würfeltabelle passt danach nicht mehr). Auch den Saisonstart prüfen.

**Rückfall (ursprüngliche Empfehlung des Prototyps):**

- `PRESS.K` 0,14 und `THR` 0,68, ohne `K_G`-Ausgleich;
- die Kurve wird steiler (Favorit +1 71,5 %);
- gemessen: Abnahmetest 50,0 %, 6,59 Tore, 14,8 % 10+-Spiele.

Zu diesem Rückfall zurückkehren, wenn der `K_G`-Ausgleich den Abnahmetest oder das Torniveau verdirbt.

**Abbruch und Rückfrage bei Matthias:**

- Abnahmetest nicht ≥ 48 % ohne Torniveau-Verschiebung über ±0,3;
- `K_G` drückt den Wert der Torhüter unter die Hälfte von heute;
- 10+-Spiele über 18 % in einer Liga.

## 7 Schritt 5 – Anzeige-Gewichte (B19, B20)

1. **Erst nach Schritt 4.** Mit Bedrängnis wirken `defPositioning`, `stickChecking` und `anticipation` stärker; die Preise aus T-12 Phase 3 gelten nicht mehr.
2. **Preise je Spielwert neu messen:** `scripts/t12/varianten3p.ts`, Gruppe A (29 Spielwerte × fein/grob) mit `kette.ts phase3`, etwa 1 Stunde Laptop. Vergleich mit der Anzeige wie in `docs/engine-vollpruefung-daten/phase-3/auswertung.md` Abschnitt 1. Heute **unterbewertet**:
   - `shotAccuracy` 1,9×, `workRate` 2,5×;
   - unsichtbar: `agility`, `discipline`, Torhüter-`puckPlaying` und `reboundControl`.

   **Überbewertet** (0,2–0,5×): `passing`, `defPositioning`, Torhüter-`positioning`, `puckHandling`, `shotPower`, `anticipation`, `strength`, `reflexes`, `hockeyIQ`.
3. **Je Wert entscheidet Matthias** (Entscheidung B19 (c)): Anzeige angleichen (`overall`-Gewichte je Position in `base/ratings.ts`) oder Engine-Gewicht ändern. Vorschlag mit Tabelle vorlegen, nicht selbst entscheiden.
4. **B20:** Torhüteranteil der Mannschaftsstärke (Feldspieler : Torhüter = 3 : 1 in `lineup/lineup.ts` `lineupStrength`) aus der Messung neu setzen. Heute: Torhüter ×1,25 bringt +9,3 statt +14,8 Punkte; Ersatztorhüter −2,0 statt −8,5.
5. **Folgen:** Angezeigte Stärke, Marktwerte (`market/valuation.ts`), KI-Kader und Auto-Aufstellung (`slotRating`) ändern sich. Mit `simlab` (Markt, KI-Kader, Ligen) nachmessen; Ziele aus `data/lab/analyse.ts`. Der Fingerabdruck ändert sich gewollt: am Ende `check:full --save` nach Matthias' OK.

## 8 Schritt 6 – Doku, Merge, Deploy

- `CHANGELOG.md`: ein Abschnitt mit der Paket-Kennung P-26 und je Befund eine Zeile.
- `docs/parameter.md`: neue und geänderte Stellschrauben (`PRESS.*`, `P26_SWITCH`, B3-Werte, B9, B18-Zahlen, `THR`, `K_G`).
- `docs/engine-k08.md`: Abschnitt Schuss (Bedrängnis, Exponentialform, kein Deckel), leeres Tor, Uhr am Drittelende.
- `docs/engine-vollpruefung-aktionen.md`: je Befund „umgesetzt in P-26 (Commit)“.
- Backlog: P-26 → erledigt erst nach bestandener Prüfung, Deploy und CHANGELOG-Eintrag. O-50 und O-51 mit Ergebnis schließen oder fortführen.
- `pnpm check:full` einmal vor dem Merge; Engine-Änderungen zusätzlich `pnpm simlab spiel liga1|liga2|liga3` und `pnpm simlab eichen`.
- **Deploy nur auf „Deploy“**, vorher Rücksprungzweig. Danach Schalter `P26_SWITCH`, die Pfade für „aus“ und die Prüfmodi abbauen (Pflichtschritt).

## 9 Schritt 7 – Nachprüfung durch T-12

In T-12 Phase 5–8, nach P-25 (Abschnitt 0a), misst der Prüf-Chat (Zweig `engine-vollpruefung`):

- Abnahmetest B21;
- Stärkekurve und Torniveau in drei Ligen;
- Preise je Spielwert (Phase 3 A);
- Abwehrtaktiken und Checking-Reihe (Phase 4 C/D);
- leeres Tor und Uhr (Phase 1 Buchhaltung).

Erst danach P-26 im Backlog auf „erledigt“.

## 10 Nicht tun

- Nichts an der Taktik (B16, B22, B23, I-52 → P-11).
- B24 nicht vorwegnehmen (T-12 Phase 5).
- B14 nicht anfassen.
- Keine neue Basis für den Fingerabdruck in Schritt 1 und 2.
- Keine Hilfsgrößen, keine Ausnahme im Architekturtest.
- Kein Code nach `main` ohne „Deploy“.
