# Hinweise für Claude

**Einstieg:** zuerst `docs/uebergabe.md` (kurz: Stand, nächste Schritte, Wegweiser). Weitere Doku nur lesen, wenn die Aufgabe sie braucht. Für Zahlen/Balancing direkt `docs/parameter.md`.

## Regeln

- Sprache im Spiel und in Doku: Deutsch. Code-Bezeichner: Englisch. Keine realen Vereins-, Spieler- oder Ligamarken. **Städte sind echt** (Entscheidung Matthias 30.11.2026), Spitznamen Fantasie und ohne Präfix (EHC, ERC …); keine Kombination Stadt + Spitzname, die es real gibt (Sperrliste `REAL_COMBOS` in `data/leagueSystem.ts`).
- Spiellogik gehört nach `packages/core` und bleibt frei von UI/DB-Abhängigkeiten (reine Funktionen, Zufall nur über `Rng` mit Startwert). Ausnahme: Was neue Spieler oder Staff erzeugt (Weltgenerator, Saisonwechsel, Ablauf der Sommerpause), liegt in `packages/data`; die Regeln selbst bleiben in `core`, `data` ruft sie nur auf.
- Datenformat ändert sich nur über `packages/schema` (eine Datei je Bereich, `index.ts` sammelt); bei Brüchen `SCHEMA_VERSION` erhöhen und Migration in `packages/data/src/io.ts` ergänzen.
- **Stellschrauben** liegen in `packages/core/src/config/` (je Bereich eine Datei, jeder Wert mit Kommentar: Wirkung, Spanne); Übersicht `docs/parameter.md`. Neue Balancing-Zahlen nie mitten in die Logik schreiben, sondern benannt in die passende `config/`-Datei. Die alten Fundorte leiten nur weiter – Werte dort nicht neu anlegen.
- **Prüfen – zwei Routinen:**
  - Reine Parameteränderung: `pnpm check:params <bereich>` (Typecheck, Tests des Bereichs, Kennzahlen vorher/nachher). Gewollte Wirkung → mit `--save` als neue Basis speichern.
  - Funktionen und Umbauten: `pnpm check:full` vor dem Merge; reine Umbauten mit `pnpm check:full --umbau` (Fingerabdruck muss gleich `scripts/fingerprint-basis.txt` bleiben). Hat sich das Verhalten gewollt geändert: `pnpm check:full --save`.
  - Engine-Änderungen zusätzlich `pnpm sim calibrate 10` (Ergebnis in `docs/kalibrierung.md`). Reine CSS-Umbauten: Bildschirmfotos vorher/nachher.
- Gemeinsame Hilfen nutzen statt neu schreiben: `positions.ts`, `managers.ts` (`isHuman`, `humanClub`), `news.ts` (`addNews`, `myNews`), `format.ts` (`fmtNum`, `fmtK`), `clamp` aus `rng.ts`, `seasonLabel` aus `history.ts`, Liga-Helfer aus `leagues.ts`.

## Doku pflegen

- **Reine Parameteränderung:** eine Zeile im `CHANGELOG.md` (alter → neuer Wert, Anlass, wichtigste Kennzahl) und ggf. Kommentar am Wert. `docs/uebergabe.md` nicht anfassen; Fachdokument nur, wenn eine Kennzahl ihren Zielbereich verlässt.
- **Neue Funktion/Umbau:** kurzer Abschnitt oben im `CHANGELOG.md`; Fachdokument (`docs/*.md`) bei neuen Regeln; `docs/uebergabe.md` nur, wenn sich Stand oder nächste Schritte ändern (bleibt ≤ 3 KB); offene Punkte nach `docs/backlog.md`; neue Grundsatzentscheidungen nach `docs/entscheidungen.md`; neue Stellschrauben in `docs/parameter.md`.
- Im Claude-Projekt nur die Kurzfassung `uebergabe-stand.md` aktuell halten; maßgeblich ist das Repo.

## Aufbau (Wegweiser)

- **Engine** `core/src/engine/`: `match.ts` hält Zustand und Ablauf; Bereiche als Methoden in `lines`, `rules`, `modifiers`, `phases`, `shots`, `penalties`, `shootout` (per `Object.assign` an die Klasse). Neue Methode = Funktion mit `this: MatchSim` in der passenden Datei.
- **Ligen** `core/src/leagues.ts` (`compOf`, `humanComp`, `rulesOf`, `leagueMoves` …; nie `world.competitions[0]` annehmen), Ligen/Vorlagen in `data/src/leagueSystem.ts`, Auf-/Abstieg in `data/transition.ts` (`leagueAssignment`); `docs/ligensystem.md`.
- **Saison** `core/src/`: `competition.ts` (Spielplan, Serien, Staffeln), `standings.ts`, `matchday.ts` (Ablauf eines Spieltags), je Teilsystem eine Datei (economy, budget (Saisonkalkulation), restructuring (Sanierungsfall), scouting, chemistry, condition, familiarity, offseason, development, youth, training, injuries, staff …); große Teilsysteme als Ordner: `market/`, `sponsors/`, `stadium/`. Formeln für Engine und Anzeige (`effectiveRating`, `formMoraleMod`) in `ratings.ts`.
- **Daten** `data/src/`: Generator, Saisonwechsel, Sommerpause-Ablauf, Nachwuchs (`youth.ts`), Import/Export (`io.ts` JSON, `csv.ts`), `rebuild.ts`.
- **Inhalte als Daten** in `core/content/events/`: Termine `termine.ts`, Zufallsereignisse `zufall.ts`, Spieltagsaktionen `aktionen.ts`, Trainingslager-Ereignisse `camp.ts`, Exit-Gespräche `gespraeche.ts`; Format/Vokabular `format.ts`, Übersetzer `compile.ts` (wird in `eventCatalog.ts`, `stadium/actions.ts`, `camp.ts`, `exitTalks.ts` angewendet), Sonderfälle `hooks.ts`; Anleitung `docs/events-anleitung.md`. Keine Logik in die Einträge schreiben – fehlt Vokabular, `format.ts` + `compile.ts` erweitern; neue Zufallsereignisse ans Ende von `zufall.ts`. Ein neues/geändertes Event ist Inhalt: `pnpm check:params events` (statische Prüfung `tests/eventKatalog.test.ts`, Bilanz `scripts/event-check.ts`). Ablauf `events.ts` gilt für alle Vereine; Nachrichten nur für den Manager-Verein; Sperren über `Player.suspended`.
- **Meldungen und Info-Fenster:** Jede Meldung an den Manager braucht eine Art (`myNews(date, text, topic)`, Feld `topic`; Liste `NEWS_TOPICS` in `schema/market.ts`). Ob sie im Fenster „Neues aus dem Verein“ erscheint, steht im Katalog `NEWS_TOPIC` (`core/config/news.ts`, Gruppe + `popup`). Neue Meldung → passende Art wählen oder neue Art anlegen und dort einsortieren; Matthias bei neuen Arten fragen, ob ein Fenster kommt. Entscheidungen (Zufallsereignisse mit Auswahl) öffnen immer ein eigenes Fenster. Fenster: `web/components/NewsDigest.tsx`; Test `tests/news.test.ts` fängt Meldungen ohne Art.
- **Weitere Kataloge:** Trainingslager-Camps `camp.ts` (`CAMPS`), Themenwahl der Exit-Gespräche `exitTalks.ts` (`talkTopic`), Pressekonferenz `mediaDay.ts` (`PRESS`), Sommerpläne `summerPlans.ts`, Kommentar `commentary/catalog.ts` (Auswahl `say.ts`, Kontext `context.ts`, Ablauf `narrator.ts`; das Live-Spiel zeigt den Erzähler, Engine-Ticker bleibt für Protokolle).
- **Sommerpause:** Phasen `core/offseason.ts`, Ablauf `data/offseason.ts`, dazu `testGames`, `awards`, `boardMeeting`, `combine`, `preview` (Magazin „Eiszeit“), `stadium/seasonTickets`, Kapitänswahl `chemistry.ts` (`chooseCaptain`); neue Felder in `OffseasonSchema`; `docs/sommerpause.md`.
- **Store** `web/src/store.tsx`: jede Eingabe als Aktion über `act` (während `simulate` gemerkt und erneut angewendet) – nie direkt `setSave`; Gruppen `store/teamActions.ts`, `businessActions.ts`, `summerActions.ts`; Speichern/Laden nur `store/persistence.ts`.
- **Oberfläche** `web/src/views/`: ein Ordner je Reiter (`club`, `squad`, `lineup`, `training`, `staff`, `matchday`, `offseason`, `league`, `workshop`, `menu`); `App.tsx` startet im Hauptmenü (`menu | game | editor`). Datenwerkstatt: vor Spielbeginn alles editierbar, im laufenden Spiel nur Namen und Farben. Globale Fenster in `ui.tsx`; Namen immer über `PlayerName` / `ClubName`, Tooltips über `data-tip`. **Tutorial:** Unterseiten eines Reiters über `useSubPage` (`guide.tsx`), Seiten-Tour je Unterseite in `web/src/tutorial/pages.ts` (Ziele über `data-tour`, „?“ über `PageBanner help=…`), gleiche Texte im Handbuch; neue Seite oder neuer Bereich → Eintrag dort (Sommerpause: `match.<phase>`, „?“ auf der Phasenkarte), `tests/tutorial.test.ts` prüft die Ziele. Hinweise beim ersten Auftreten in `tutorial/hints.ts` (Bedingung + Text + Seiten-Tour). Texte locker, ohne Engine-Zahlen – auch sonst keine Prozentwirkungen der Spielberechnung in der Oberfläche.
- **Bilder:** Dateien `web/public/images/`, Zuordnung `web/src/images.ts` (`FILES`, `*` = Graustufen → Vereinsfarbe), Anzeige nur über `components/Scene.tsx` (`Scene`, `PageBanner`; fehlt ein Bild → Platzhalter); Sponsorenlogos `sponsorLogo` + `components/SponsorLogo.tsx`. Porträts `web/src/portraits.ts`.
- **Sounds:** Dateien `web/public/sounds/`, Zuordnung und Pegel nur in `web/src/sound.ts`; Einstellungen über `store/persistence.ts`.
- **CSS** `web/src/styles/`: `base.css`, `views.css` (sammelt `views/01-…10-*.css`, Reihenfolge = Kaskade), `components.css`, `features.css`. Bestehende Regel ändern statt zweite mit gleichem Selektor. TV-Look: Flächen/Knöpfe eckig (`--radius: 0`, Eingabefelder `--radius-sm`), Schilder/Chips als Parallelogramm, rund nur Wappen/Porträts/Punkte, `--cut-corner` nur für Vereinsblock, Paarung, Profilkopf.
- **Tests** `tests/`: je Bereich eine Datei, gemeinsame Testwelt in `helpers.ts`. **Gespielte Saisons nicht in jedem Test neu simulieren**, sondern die vorgerechneten Welten aus `tests/fixtures.ts` nehmen (`aiSeason`, `human60`, `humanSeason`; erzeugt einmal je Lauf in `tests/globalSetup.ts` → `scripts/test-fixtures.ts`). Eigene Simulation nur bei besonderem Ausgangszustand. Vitest nutzt alle Kerne (`vitest.config.ts`). Prüfskripte in `scripts/` (`check`, `kennzahlen`, `fingerprint`, `econ-check`, `wirtschaft-check` (mehrere Saisons: Ergebnis, Personal, Sanierungsfälle), `league-check`, `commentary-check`, `lineup-check` (Auto-Aufstellung), `perf-check` (Rechenzeit, Spielstandgröße), `langzeit-check` + `langzeit-report` (Welten × Saisons gegen Zielwerte)). Architektur-Reviews mit Messwerten: Projekt `architektur-review.md`.
- **Konfiguration** `core/src/config/` (`engine`, `development`, `condition`, `training`, `chemistry`, `injuries`, `market`, `scouting`, `stadium`, `events`, `sponsors`, `economy`, `board`, `season`; `index.ts` sammelt). Prüfskripte `scripts/check.ts` (Zuordnung Bereich → Tests in `AREAS`), `scripts/kennzahlen.ts` (Zielbereiche).
- Pakete und Ablauf eines Spieltags ausführlich: `docs/aufbau.md`.

## Leitplanken: später auch als App (PWA, Tauri)

Entscheidung Matthias (29.11.2026), Umsetzung ganz am Ende; bis dahin nichts bauen, was das verhindert:
- Einzelspieler läuft komplett im Gerät, ohne Server und Internet; Online-Funktionen später als Zusatz über eigene Schnittstelle.
- Keine externen Quellen zur Laufzeit (CDN, Google Fonts, Bild-URLs, Analyse-Dienste); Pfade relativ bzw. über `BASE_PATH`.
- Spielstand und Vorlage nur über `store/persistence.ts`; kein neuer direkter `localStorage`-Zugriff (kleine Ansichts-Einstellungen sind ok).
- Herunterladen/Hochladen nur über `download.ts` bzw. Import im Store.
- `packages/core` bleibt plattformneutral (kein `window`, `document`, `localStorage`).

## Leitplanken: später Multiplayer und weitere Länder

Vorbeugend aus dem Architektur-Review 2 (30.11.2026, Projekt `architektur-review.md`); bestehende Stellen erst im jeweiligen Paket umbauen, aber nichts Neues dazu bauen:
- **Manager-Zustand je Verein:** Neue Entscheidungen, Fortschritte oder Ergebnisse eines Managers am `Club` oder nach `clubId` geschlüsselt ablegen – nie als Einzelwert auf `World` (bekannte Altlasten: `World.offseason` mit Vorstand/Presse/Camp/Urlaub/Importfreigabe, `World.fired`, Nachrichten mit `mine`).
- **Eingaben als `core`-Funktion** `(world, clubId, …) => World`; die Store-Aktion ruft sie nur auf, keine Spiellogik inline im Store (später werden daraus übertragbare Befehle).
- In `core` kein neues `humanClub(world)`, wo eine `clubId` übergeben werden kann.
- **Kein neues `'DE'`-Literal** für die Heimatnation (Ausländerlizenzen, Chemie, Markt, Aufstellung): Helfer `homeNation(world, clubId)` aus `leagues.ts` nutzen (liefert vorerst immer `'DE'`); die vorhandenen Stellen werden erst beim Paket „Ligen anderer Länder“ umgestellt.
