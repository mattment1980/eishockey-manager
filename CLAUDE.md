# Hinweise für Claude

**Einstieg:** zuerst `docs/arbeitsstand.md` (wer arbeitet gerade woran – vor jedem Arbeitsschritt eintragen, danach austragen), dann `docs/uebergabe.md` (kurz: Stand, nächste Schritte, Wegweiser). Weitere Doku nur lesen, wenn die Aufgabe sie braucht. Für Zahlen/Balancing direkt `docs/parameter.md`.

## Regeln

- Sprache im Spiel und in Doku: Deutsch. Code-Bezeichner: Englisch. Keine realen Vereins-, Spieler- oder Ligamarken. **Städte sind echt** (Entscheidung Matthias 30.11.2026), Spitznamen Fantasie und ohne Präfix (EHC, ERC …); keine Kombination Stadt + Spitzname, die es real gibt (Sperrliste `REAL_COMBOS` in `data/leagueSystem.ts`).
- **Keine Hilfsgrößen** (Matthias 07.12.2026): Ergebnisse hängen an Fähigkeiten, Werten und Entscheidungen der Beteiligten; keine Korrektur-/Ausgleichsgrößen, die Werte künstlich in einem Korridor halten. Eine Hilfsgröße nur nach ausdrücklicher Rücksprache – gilt für alle Design- und Kalibrierungsentscheidungen.
- Spiellogik gehört nach `packages/core` und bleibt frei von UI/DB-Abhängigkeiten (reine Funktionen, Zufall nur über `Rng` mit Startwert). Ausnahme: Was neue Spieler oder Staff erzeugt (Weltgenerator, Saisonwechsel, Ablauf der Sommerpause), liegt in `packages/data`; die Regeln selbst bleiben in `core`, `data` ruft sie nur auf.
- Datenformat ändert sich nur über `packages/schema` (eine Datei je Bereich, `index.ts` sammelt); bei Brüchen `SCHEMA_VERSION` erhöhen. **Während der Entwicklung keine Migrationen** (Matthias 04.12.2026): Alte Spielstände und Vorlagen (Kader & Teams) dürfen verfallen – beim Laden erscheint „Veralteter Spielstand, bitte neues Spiel starten“. Gilt bis zur Freigabe für Tester; danach wieder Migration in `packages/data/src/io.ts`.
- **Stellschrauben** liegen in `packages/core/src/config/` (je Bereich eine Datei, jeder Wert mit Kommentar: Wirkung, Spanne); Übersicht `docs/parameter.md`. Neue Balancing-Zahlen nie mitten in die Logik schreiben, sondern benannt in die passende `config/`-Datei. Die alten Fundorte leiten nur weiter – Werte dort nicht neu anlegen.
- **Prüfen – drei Routinen** (`docs/tests.md`):
  - Reine Parameteränderung: `pnpm check:params <bereich>` (Typecheck, Tests des Bereichs, Kennzahlen vorher/nachher). Gewollte Wirkung → mit `--save` als neue Basis speichern.
  - Funktionen und Umbauten: beim Bauen nach jedem Schritt `pnpm check:nah` (alle schnellen Tests, langsame nur aus den geänderten Bereichen; mit Angabe z. B. `pnpm check:nah market`); `pnpm check:full` **einmal vor dem Merge**; reine Umbauten mit `pnpm check:full --umbau` (Fingerabdruck muss gleich `scripts/fingerprint-basis.txt` bleiben). Gewollte Verhaltensänderung: `pnpm check:full --save`. Unveränderter Stand kommt aus dem Zwischenspeicher, `--frisch` rechnet neu.
  - Engine-Änderungen zusätzlich `pnpm simlab spiel liga1` (`liga2`, `liga3`) und danach `pnpm simlab eichen`. Reine CSS-Umbauten: Bildschirmfotos vorher/nachher.
- **Wirkungsprüfung vor jedem Lauf** (Matthias 21.12.2026):
  1. Für jeden geänderten Wert und jede geänderte Regel im Code alle Stellen suchen, die ihn lesen oder setzen; als Tabelle vorlegen: Wert → Stelle → Folge im Spiel → Kennzahl im Bericht.
  2. Jede Folge hat eine Kennzahl oder steht unter „Nicht geprüft“ mit Grund.
  3. Jeder Variantenlauf legt den Vollvergleich aller Zielzeilen ab (`bericht.md`); Pflichtlektüre sind `bericht.md`, die Excel-Datei `testergebnisse-<name>.xlsx` und `regression.md`, Einzelberichte liegen unter `details/` (A-141) – lesen, bevor ein Ergebnis genannt wird.
  4. Vergleich mit dem direkten Vorgängerstand auf denselben Welten, nicht mit einer älteren Messung.
  5. Neue Felder: prüfen, welche anderen Stellen den Wert direkt setzen und ob das Neue dort mitgezogen werden muss.
  6. **Regressionsprüfung** (Matthias 25.12.2026): vor jeder Freigabe einer T-14-Schicht und vor jedem Paket mit Spielwirkung gegen die eingefrorenen Kennzahlen-Basen aller darunterliegenden Schichten vergleichen (`docs/t14-daten/basen/`, gleiche Welten). Ampel schlechter oder Wert außerhalb der Messungenauigkeit = verschoben → Matthias entscheidet: neue Basis oder zurück.
- Gemeinsame Hilfen nutzen statt neu schreiben: in `base/`: `positions.ts`, `managers.ts` (`isHuman`, `humanClub`), `news.ts` (`addNews`, `myNews`), `format.ts` (`fmtNum`, `fmtK`, `seasonLabel`), `clamp` aus `rng.ts`, Liga-Helfer aus `leagues.ts`, `updateClub`/`updatePlayer` aus `update.ts` (einen Verein/Spieler ändern), `clubOf(world, id)`/`rosterOf(world, clubId)`/`playerIndex(world)`/`staffOfClub(world, clubId)` aus `update.ts` (nachschlagen statt `clubs.find`/`players.filter`), Buchen über `ledger.ts` (`bookExpense`), Woche über `week.ts` (`mondayOf`, `gamesInWeek`).
- **Schalter für neue Pakete:** ein Schalterobjekt je Paket in `config/`, im Code nur über einen Helfer gelesen; nach dem Deploy ist der Abbau Pflichtschritt (Schalter, Pfade für „aus“, Prüfmodi, Basen).
- **Kommentare** sagen, was gilt und warum; Herkunft höchstens als eine Kennung am Ende (`(K-18 1k)`), Verlauf steht im CHANGELOG.
- **Bereiche in `core`** (P-10 C, Karte `docs/aufbau.md`): 21 Bereiche = oberste Ordner unter `core/src` (`base` < `competition` < `people` < `business` < `academy` < `team` < `lineup` < `engine` < `effects` < `training` < `market` < `marketing` < `arena` < `lead` < `finance` < `board` < `youth` < `season` < `media` < `club` < `flow`). Neue Dateien nur in einen Bereich; Import nur nach unten, zwischen Bereichen nur über die `index.ts` des Zielbereichs (benannter Export), innerhalb direkt; nie den eigenen Bereichs-Index. Auf Modulebene nur Deklarationen. Außerhalb von `core` nur `@ehm/core`; öffentlich ist, was außerhalb genutzt wird. Test `tests/struktur/architektur.test.ts` (keine Ausnahmeliste, dazu kein Import-Kreis). Braucht etwas einen höheren Bereich: Funktion an den richtigen Ort, keine Ausnahme.

## Doku pflegen

- **Reine Parameteränderung:** eine Zeile im `CHANGELOG.md` (alter → neuer Wert, Anlass, wichtigste Kennzahl) und ggf. Kommentar am Wert. `docs/uebergabe.md` nicht anfassen; Fachdokument nur, wenn eine Kennzahl ihren Zielbereich verlässt.
- **Neue Funktion/Umbau:** kurzer Abschnitt oben im `CHANGELOG.md`; Fachdokument (`docs/*.md`) bei neuen Regeln; `docs/uebergabe.md` nur, wenn sich Stand oder nächste Schritte ändern (bleibt ≤ 3 KB); offene Punkte nach `docs/backlog.csv` (siehe „Backlog und Release-Management“); neue Grundsatzentscheidungen nach `docs/entscheidungen.md`; neue Stellschrauben in `docs/parameter.md`.
- Im Claude-Projekt nur die Kurzfassung `uebergabe-stand.md` aktuell halten; maßgeblich ist das Repo.

## Backlog und Release-Management (Matthias 05.12.2026)

- **Eine Quelle:** `docs/backlog.csv`, eine Zeile je Eintrag. `docs/backlog.md` wird daraus erzeugt (`node docs/backlog.mjs`, nie von Hand ändern). Alte Kennungen: Spalte `alt`, Texte in `docs/backlog-alt.md`.
- **Kennungen:** R Release · P Paket · K Konzept · I Idee · B Bug · A Anpassung · O Beobachtung · T Test/Kalibrierung; nächste freie Nummer oben in der Übersicht; Thema über `bereich`. **Hierarchie** (`gehoert_zu`): I/B/A/O → K, T oder P; K → P; T und P → R.
- **Wege:** Idee → Konzept (nur wenn Matthias „will ich“ sagt) → Paket (Next / Nach R1; erst wenn alle Entscheidungen getroffen und die Größe geschätzt ist) → Now → Erledigt (erst nach bestandener Prüfung, Deploy und CHANGELOG-Eintrag mit Paket-Kennung). Bug/Anpassung Größe S direkt ins Sammelpaket „Kleinigkeiten“; Beobachtung → Test → Kalibrierung.
- **Pflichtfelder** offener Einträge: Status (neu / in Bearbeitung / Phase erledigt / erledigt / verworfen), Prio (A für R1 nötig, B schön, C später; „?“ = Vorschlag), nächster Schritt, verantwortlich; Blockaden in `blockiert_durch`. **Höchstens ein Paket in „Now“**; erledigte Pakete bleiben in der CSV (keine Obergrenze, Matthias 25.12.2026).
- Nur Entwicklung des Spiels (Testspieler plant Matthias). Am Sitzungsende neue Punkte in die CSV; vor jedem Paket kurze Triage mit Matthias.
- **Arbeitsstand** `docs/arbeitsstand.md`: zu Beginn eines Arbeitsschritts eintragen und sofort nach `main`, am Ende austragen; höchstens eine Zeile „Spiellogik“; Einträge älter als 24 h nicht überschreiben, sondern Matthias fragen.
- Backlog, Arbeitsstand und Doku (`docs/**`, `*.md`) darf Claude ohne Deploy-Befehl nach `main` bringen. **Jeder andere Push nach `main` veröffentlicht das Spiel** (`.github/workflows/pages.yml`) – Code also nur nach Matthias' „Deploy“; vorher Rücksprungzweig `release/vX` auf den Stand davor.

## Wegweiser (Einzelheiten: `docs/aufbau.md`, Abschnitt „Wegweiser im Detail“; Architekturkonzept im Zusammenhang: `docs/architektur.md`)

- **Engine K-08** `core/src/engine/k08/`, Einstieg `simulateMatch`, Stellschrauben `config/k08.ts`, Doku `docs/engine-k08.md`.
- **Ligen** über die Helfer in `core/base/leagues.ts` (`compOf`, `rulesOf` …) – nie `world.competitions[0]` annehmen; Ligen/Vorlagen `data/leagueSystem.ts`, Auf-/Abstieg `data/transition.ts`.
- **Inhalte als Daten** `core/content/` (Events, Feed, Kommentar): keine Logik in Einträge; fehlt Vokabular, `effects/eventFormat.ts` + `effects/eventCompile.ts` erweitern; Neues ans Ende der Gruppe bzw. von `zufall.ts`. Prüfen `pnpm check:params events`, Anleitung `docs/events-anleitung.md`.
- **Meldungen:** jede Meldung an den Manager mit Art (`myNews(date, text, topic)`), Katalog `NEWS_TOPIC` in `config/news.ts`; neue Art → Matthias fragen, ob ein Fenster kommt.
- **Store** `web/src/store.tsx`: jede Eingabe über `act`, nie direkt `setSave`; Manager-Eingaben nur über `cmd('name')` → `core/flow/commandList.ts` (Test `eingaben.test.ts`); Speichern/Laden nur `store/persistence.ts`.
- **Oberfläche:** Namen über `PlayerName`/`ClubName`, Tooltips über `data-tip`; neue Seite → Seiten-Tour in `web/src/tutorial/pages.ts` (Test `tutorial.test.ts`); keine Engine-Zahlen oder Prozentwirkungen in Texten.
- **Bilder** nur über `components/Scene.tsx` (Zuordnung `web/src/images.ts`); **Gesichter** nur an `FACES` anhängen, `LEGACY_FACES` nie ändern; **Sounds** nur in `web/src/sound.ts`.
- **CSS:** bestehende Regel ändern statt zweite mit gleichem Selektor; TV-Look eckig (Einzelheiten in `aufbau.md`).
- **Tests:** Ordner je Bereich wie in `core` (dazu `data`, `lab`, `web`, `struktur`), Dateiname nach Thema, nie nach Paket; Tests ab rund 2 s heißen `langsam` statt `it` (`tests/langsam.ts`), teure Vorbereitung nur in `einmal(…)`, nie direkt beim Laden der Datei; gespielte Saisons nicht je Test neu simulieren, sondern `tests/fixtures.ts` (`aiSeason`, `human60`, `humanSeason`, `startWorld`); Tests hinterlassen keinen geteilten Zustand (Stellschrauben per `undo` zurück).
- **Balancing messen:** `pnpm simlab` (`docs/simlab.md`); Zielwerte nur in `data/lab/analyse.ts`, neue Stellschraube auch in den Katalog `data/lab/catalog.ts`; KI-Strategie nur über `policyOf`; in `core` keine Config-Werte auf Modulebene kopieren (Test `sim.test.ts`).

## Leitplanken: später App (PWA, Tauri), Multiplayer, weitere Länder

Nichts bauen, was das verhindert (Matthias 29.11.2026, Review 2 vom 30.11.2026); bestehende Stellen erst im jeweiligen Paket umbauen:
- Einzelspieler läuft komplett im Gerät; keine externen Quellen zur Laufzeit (CDN, Fonts, Bild-URLs, Analyse); Pfade relativ bzw. über `BASE_PATH`; `packages/core` ohne `window`, `document`, `localStorage`.
- Spielstand und Vorlage nur über `store/persistence.ts` (kein neuer direkter `localStorage`-Zugriff außer kleinen Ansichts-Einstellungen); Herunterladen/Hochladen nur über `download.ts` bzw. Import im Store.
- **Manager-Zustand je Verein** am `Club` oder nach `clubId` – nie als Einzelwert auf `World` (Altlasten: `World.offseason`, `World.fired`, Nachrichten mit `mine`).
- **Eingaben als `core`-Funktion** `(world, clubId, …) => World` bzw. `{ world, error }`, eingetragen in `core/flow/commandList.ts`; kleine Eingaben in `core/flow/commands.ts`.
- In `core` kein neues `humanClub(world)`, wo eine `clubId` übergeben werden kann; kein neues `'DE'`-Literal für die Heimatnation, sondern `homeNation(world, clubId)`.
