# Übergabe – Stand der Entwicklung

Stand: 29.11.2026 · Ligensystem (4 Ligen, Auf-/Abstieg, Klauseln, Geld je Liga) in `main` übernommen; Rücksprungpunkt V0.99 = Branch `release/v0.99`

Dieses Dokument ist der Einstiegspunkt für jede neue Arbeitssitzung. Es fasst zusammen, was gebaut ist, wie der Code aufgebaut ist, was entschieden wurde und was als Nächstes kommt.

## Überblick

- **Repo:** https://github.com/mattment1980/eishockey-manager (Branch `main`)
- **Live:** GitHub Pages, Deploy automatisch bei jedem Push auf `main` (Workflow „Web-App auf GitHub Pages veröffentlichen“)
- **Ziel V1:** Einzelspieler-Testbuild mit vier Ligen (Hockey-Bundesliga, 2. Hockey-Bundesliga, Oberliga Nord/Süd; Fantasienamen), später Multiplayer mit privaten Ligen – Details in `docs/ligensystem.md`
- **Konzept-Dokumente:** im Claude-Projekt „DEL Eishockey Manager“ (feature-entscheidungen, spielerattribute-und-engine, taktik-und-coaching, chemie-und-charakter, wirtschaft-und-verein, markt-und-vertraege, spielerentwicklung, verletzungen-und-medizin, technik-und-datenmodell, mvp-umfang, bilder-liste)

## Meilensteine

| Meilenstein | Inhalt | Status |
|---|---|---|
| 1 | Monorepo, Schemas, Zufallsgenerator, Weltgenerator | ✅ |
| 2 | Match-Engine v0, Kalibrierung | ✅ |
| 3 | Web-Oberfläche: Kader, Reihen, Taktik, Live-Spiel | ✅ |
| 4 | Saison: Spielplan, Tabelle, Pre-Playoffs, Playoffs, Playdowns | ✅ |
| 5a | Kalender, Wirtschaft, Scouting | ✅ |
| 5b | Markt & Verträge, Kaderplaner | ✅ |
| UI-Runde | Staff-Reiter, umschaltbare Kaderansichten, Markt-Filter | ✅ |
| 6a | Taktik je Situation: Special Teams, Torhüter raus, Matchups, Coaching-Regeln | ✅ |
| 6b | Chemie & Moral | ✅ |
| Aufräumrunde | Engine und Wettbewerb in Module, Eingaben während Simulation sicher, Spielstand-Sicherung, Formel an einer Stelle, Oberfläche/CSS/Tests aufgeteilt, Fingerabdruck-Prüfung | ✅ |
| Runde vor M7 | 14 Anpassungen (siehe unten): Spielerprofil überall, Mouseover, Fitness/Form/aktuelle Stärke, Talent, Markt mit Ligenbaum, Vereinskader, Form & Teamstatistik, Tooltips, Drag & Drop, Sommerpause, Taktik-Eingespieltheit | ✅ |
| 7 | Saisonwechsel & Daten: Alterung/Entwicklung, Nachwuchs, CSV-Import/Export, Datenwerkstatt | ✅ |
| 8 | Training: Wochenplan mit 3 Schwerpunkten und Intensität, Co-Trainer, Einzeltraining (siehe `docs/training.md`) | ✅ |
| 8b | Wochenablauf im Reiter Spieltag: Rückblick → „Woche starten“ (Training) → Spieltage der Woche | ✅ |
| 9 | Verletzungen & medizinische Abteilung, Staff-Markt (siehe `docs/verletzungen.md`) | ✅ |
| 10 | Events: Termine (ersetzen Trainingseinheiten) und Zufallsereignisse mit Entscheidung, Fanstimmung, Sponsorenzufriedenheit (siehe `docs/events.md`) | ✅ |
| 11 | Sponsoring: 9 Werbeflächen, 6 Partner-Typen, Verhandlung über 3 Runden mit Pflichtterminen, Geschäftsführer (siehe `docs/sponsoring.md`) | ✅ |
| 12a | Stadionbetrieb & Zuschauer: 3 Platzbereiche mit Preisen, Nachfragemodell, Catering (Eigenbetrieb/Pächter), Fanshop, Spieltagsaktionen, Heimvorteil aus Zuschauern (siehe `docs/stadion.md`) | ✅ |
| UI-Runde | Spieltag-Reiter als Wochencockpit (Kopfleiste mit Aktionen, Wochenstreifen Mo–So, Kacheln) | ✅ |
| Sommer 1 | Sommerpause: Sommerkalender, Aufgabenliste, Saison-Exit-Gespräche (Kaderplanung), echte Testspiele; Phase Transfermarkt entfallen (siehe `docs/sommerpause.md`) | ✅ |
| Sommer 2 | Saisonfinale (Ehrungen, Jahrbuch, Abschiede, Trikotversteigerung), Vorstandssitzung (Pakete, Nachverhandeln, Ultimatum, Entlassung, Urlaub), Medientag (Pressekonferenz, Trikot, Dauerkarten), Trainingslager mit Camp-Wahl und Ereignissen | ✅ |
| Sommer 3 | Sommerpläne, Positionsumschulung, Talenteabend, Combine zum Trainingsauftakt, Saisonvorschau im Magazin „Eiszeit“ | ✅ |
| Aufräumrunde 2 | Positions-Malus, Programmstruktur, Kalibrierung, Falkenstein, Filter, Lücken (Eiszeit-Versprechen, Sperre, KI-Events, Staff-Verträge, Kapitänswahl, Sponsorenzeile) | ✅ |
| Grafik 3 | 120 Stimmungsbilder eingebaut (Kopfbilder, Events, Stadion, Live-Spiel, Sommerpause) | ✅ |
| Grafik 4 | Ecken an den TV-Look angepasst (eckig, Parallelogramme, abgeschnittene Ecke, Tastatur-Fokus) | ✅ |
| Grafik 5 | Bilder Teil 2: Sponsorenlogos und Bildmarken, alle Spieltagsaktionen, Trikot/Bande/Eis mit Sponsoren | ✅ |
| **Spieldarstellung** | **Grundbild mit Zone, Szenen mit Kommentar, Tor-Show, Druckmeter (in `main`, 29.11.2026); Kommentar-Katalog und Soundkulisse Basis (29.11.2026); offen: Sound Paket 2, Vorbericht, Three Stars, Sponsoren (V1.1)** | **in Arbeit** |
| 12b | Stadionausbau (AP 2) | danach |
| Jugend | Jugendarbeit mit Investition (AP 3) | danach |
| nebenbei | offene Kalibrierungspunkte, mehrere Spielstände, Transfermarkt in der Sommerpause, Wirtschaft nach KI-Events beobachten | offen |
| später | Multiplayer (Server, Accounts, private Ligen) – bewusst hinten angestellt (Matthias, 27.11.2026) | später |
| V1.0 | ~~Kommentar-Katalog~~, ~~Soundkulisse (Basis)~~, ~~Hauptmenü~~, ~~Paket „Kleinkram“~~, Ligensystem in `main` (29.11.2026, `docs/ligensystem.md`) – Test durch Matthias; Balancing der Ligen umgesetzt 29.11.2026 (Entwicklungsgrenze je Liga mit Wechselwunsch, starke Ausländer; Oberliga steigt noch leicht – siehe `docs/ligensystem.md`) | ✅ online |
| V1.1 | Vorbericht/Three Stars, Sponsoren im Live-Spiel, Stadionausbau, Jugend, Magazin u. a. – siehe Fahrplan | nach V1.0 |
| später | Trait-Entwicklung, Manager-Karriere u. a. | später |

## Technik

- TypeScript, pnpm-Monorepo; Zod-Schemas mit Standardwerten und Migrationen; React + Vite; Spiel-Simulation im Web Worker; Speicherstand in IndexedDB (alte localStorage-Kopie bleibt für V0.99); Tests mit Vitest; CLI mit tsx (`pnpm sim …`)
- Deterministischer Zufall (`Rng`, sfc32, mit Startwert) – jedes Spiel ist reproduzierbar
- Reine Umbauten werden mit `pnpm fingerprint` geprüft (Hash einer kompletten Saison mit festem Startwert muss gleich bleiben)
- Arbeitsregeln und Kurzbeschreibung des Aufbaus stehen in `CLAUDE.md` (Spiellogik nur in `packages/core`, Datenformat nur über `packages/schema` mit `SCHEMA_VERSION`, Engine-Parameter nur in `constants.ts` + Kalibrierung, vor jedem Commit `pnpm typecheck && pnpm test`, nur Fantasienamen)

### Pakete

| Paket | Inhalt |
|---|---|
| `packages/schema` | Datenmodell in Bereichsdateien (`basics`, `player`, `training`, `sponsors`, `events`, `stadium`, `matchplan`, `club`, `competition`, `market`, `archive`, `offseason`, `world`): Welt, Land, Liga, Verein, Spieler, Staff, Vertrag, Wettbewerb, Scouting, Markt, Matchplan, Coaching-Regeln, Chemie), aktuell **SCHEMA_VERSION 21** (v7: `Club.familiarity`, `World.offseason`, `FixtureResult.team`; v8: `Player.dev`, `Player.youthClub`; v9: `offseason.testDay`; v10: `offseason.reports` = Phasenberichte; v11: `Club.training`; v12: `Player.career`, `World.archive`; v13: `Player.injury`, `Player.injuries`, Staff-Rollen Arzt/Physio/Athletik, `Staff.ratings.medical`; v14: `Club.mood`, `Club.events`; v15: `Club.sponsors`, `Staff.ratings.business`; v16: `Club.stadium`, `Club.rivals`, `Club.arena.seats`; v17: `offseason.talks`, `offseason.tests`, Phase Transfermarkt entfällt; v18: `OffseasonSchema` mit `show`/`board`/`media`/`camp`, `Club.ultimatum`, `Club.ambition`, `stadium.seasonTickets`, `World.fired`, `SeasonArchive.awards`; v19: `offseason.plans`, `offseason.rosters`, `Player.retrain`, `Player.combine`; v20: Standardregel „Torhüter raus“ 2,5 Min.; v21: `Player.suspended`, `offseason.staffLeave`, `offseason.captainSet`) |
| `packages/core` | Spiellogik: `engine/` (`match.ts` = Zustand und Ablauf; Bereiche als Methoden in `lines`, `rules`, `modifiers`, `phases`, `shots`, `penalties`, `shootout`; dazu `state`, `types`, `constants`), `competition.ts` (Spielplan, Serien), `standings.ts` (Tabelle, Form, Teamstatistik), `matchday.ts` (Ablauf eines Spieltags), `economy.ts`, `scouting.ts`, `market/` (Bewertung, Angebote, KI-Markt), `coaching.ts`, `chemistry.ts`, `condition.ts` (Fitness & Form), `familiarity.ts` (Taktik-Eingespieltheit), `offseason.ts` (Phasen, Trainingslager), `board.ts` (Saisonbilanz des Vorstands), `phaseReports.ts` (Kurzberichte der Sommerpause), `training.ts` (Wochenplan, Co-Trainer, Einzeltraining), `history.ts` (Saisonarchiv), `injuries.ts` (Verletzungen), `staff.ts` (Staff-Markt), `events.ts` + `eventCatalog.ts` (Termine, Zufallsereignisse, Stimmung), `sponsors/` (Sponsoring), `stadium/` (Zuschauer, Preise, Catering, Fanshop, Dauerkarten, Spieltagsaktionen, Heimvorteil); gemeinsame Hilfen `positions.ts`, `managers.ts`, `news.ts`, `format.ts`, `exitTalks.ts` (Saison-Exit-Gespräche), `testGames.ts` (Testspiele), `awards.ts` (Ehrungen, Jahrbuch, Abschiede, Versteigerung), `boardMeeting.ts` (Vorstandssitzung, Ultimatum), `mediaDay.ts` (Pressekonferenz, Trikot), `camp.ts` (Trainingslager), `summerPlans.ts` (Sommerpläne, Positionsumschulung), `combine.ts` (Combine, Talenteabend), `preview.ts` (Saisonvorschau), `lineup.ts`, `ratings.ts` (u. a. `effectiveRating`, `talentStars`) |
| `packages/data` | Weltgenerator, Namen, Import/Export + Migration v1→v21 (`io.ts`), CSV mit Spaltenzuordnung (`csv.ts`), Datensatz-Neuaufbau (`rebuild.ts`), Nachwuchsjahrgang (`youth.ts`), Saisonwechsel (`transition.ts`), Sommerpause-Ablauf (`offseason.ts`) |
| `apps/web` | Oberfläche (8 Reiter: Verein, Kader, Reihen, Taktik, Training, Staff, Spieltag, Liga; `views/` mit einem Ordner je Reiter); `store.tsx` = Spielstand mit Aktions-Warteschlange (Eingaben während einer Simulation werden danach erneut angewendet), Aktionen gruppiert in `store/*Actions.ts`, Export/Import als Datei; `ui.tsx` = globale Fenster (`components/PlayerProfile`, `ClubSheet`, `HoverLayer`), `PlayerName`/`ClubName` für klickbare Namen, `data-tip` für Tooltips; Stimmungsbilder über `images.ts` + `components/Scene.tsx`; CSS in `styles/` (base, views mit 9 Bereichsdateien, components, features) |
| `apps/sim-cli` | `pnpm sim generate | match | season | calibrate | seasons` |
| `tests/` | 92 Tests in 13 Dateien (world, engine, season, market, team, training, injuries, events, development, data, stadium, summer, commentary) |

### Ablauf eines Spieltags (`playDay` in `matchday.ts`)

Monate abschließen → Entwicklung → **Training der Woche** (inkl. Überlastungsverletzungen) → Genesene zurück, Ausfälle ersetzen → Termine und Zufallsereignis (offene Entscheidung trifft der Co-Trainer) → **Zuschauerprognose je Heimspiel** (Nachfrage, Stimmung, Heimvorteil für die Engine) → Spiele simulieren → Einnahmen buchen und Heimspiel abrechnen (Catering, Spieltagsaktion) → Moral & Chemie → **Fitness, Form, Taktik-Eingespieltheit** → Verletzungen im Spiel und Rückfälle → Fan- und Sponsorenstimmung → Scouting → Markt-Tick → nächsten Spieltag vorbereiten → **Erholung bis zum nächsten Spieltermin** (Fitness zeigt immer den Stand zum Anpfiff) → am Saisonende Prämien, Monate bis 1. August abschließen, Sommerpause Phase 0.

## Was im Spiel steckt

**Match-Engine:** ereignisbasiert (Bully, Breakout, Zoneneintritt, Angriffszone, Schuss, Rebound, Strafen, Wechsel, Ermüdung), logistische Duelle, Tagesform, Heimvorteil, Spielstandseffekte, Überzahl/Unterzahl, 3-gegen-3-Verlängerung, Penaltyschießen, Playoff-Verlängerung bis zur Entscheidung. Text-Ticker, Live-Statistiken je Spieler, Reihe und Mannschaft, Schusskarte, Reihen-Matrix.

**Taktik & Coaching:** Teamtaktik (Forecheck, Breakout, Eintritt, Angriffszone, Defensivzone, Gap, Tempo, Härte), PP/PK-Formationen und -Einheiten, Torhüter raus, Matchups (Heimteam mit letztem Wechsel), Coaching-Regeln (Bedingung → Aktion) mit 4–10 Regelplätzen je nach Trainerqualität, Coaching-Report.

**Chemie & Moral (6b):**
- Moral je Spieler nach jedem Spiel (Ergebnis, Eiszeit vs. Vertragsrolle, Tribüne, Torhüterleistung, Scorerpunkte, Traits, Trainer)
- Teamklima = gewichtete Moral (Kapitän doppelt) + Trainer-Motivation → verschiebt Tagesform leicht
- Reihenchemie wächst mit gemeinsamen Spielen, verblasst bei Trennung, plus Trait-Kompatibilität (bis ±3 %)
- Situative Traits in der Engine (Leader mit Ticker-Meldung, Big Game, Nervenbündel, Kämpfer, Schönwetter, Heimstark, Freigeist, Egoist, Hitzkopf); Trainer-Disziplin senkt Strafen; Gesamteffekt gedeckelt auf ±8 %
- UI: Kader › Kabine, Kapitänswahl und Chemie-Chips in „Reihen“

**Wirtschaft:** realistische Budgets, Monatsbuch (Ticketing, Catering, Sponsoren, Medien, Playoffs; Gehälter, Perks, Prämien, Staff, Halle, Reisen, Verwaltung), Zuschauer, Gehaltsbudget, Vorstandsziel und -vertrauen, Liquiditätsprognose.

**Scouting:** Kenntnis 0–400 Punkte (4 Stufen), wächst durch Liga-Vertrautheit, Spiele gegeneinander und Scout-Aufträge nach Region; Anzeige grob (sehr stark/stark/…) bis exakt.

**Markt & Verträge:** kaum Ablösen; Wettbieten um auslaufende/ausgelaufene Verträge; Kaderplanung ab November; Vorverträge; Perks (Auto, Wohnung u. a.), Prämien, Klauseln (Ausstieg, Abstieg), Versprechen (Bruch kostet Moral und Glaubwürdigkeit); Etat-Überziehung kostet Vorstandsvertrauen; Wechselfrist 2 Monate vor den Playoffs; KI-Markt wöchentlich; Filter im Markt.

**Runde vor M7 (27.11.2026):**
- Jeder Spielername ist klickbar (Profil) und zeigt beim Überfahren eine Kurzinfo (Position, Alter, Stärke, Talent, aktuelle Stärke, Fitness/Form/Moral, Charakter, Vertrag); alle Fenster haben oben rechts ein ✕ (und Esc)
- Fitness (sinkt mit Eiszeit, erholt sich an freien Tagen, Ausdauer/Assistenztrainer helfen) und Form (folgt den Leistungen, Beständigkeit dämpft) sind jetzt dynamisch; Anzeige der **aktuellen Stärke** mit einer Nachkommastelle in Reihen, Kader und Profil
- Talent = verstecktes Potenzial als 0,5–5 Sterne; je nach Scouting exakt, als Spanne oder unbekannt. (Wirkung auf die Entwicklungsgeschwindigkeit kommt mit M7.)
- Profil fremder Spieler: „Scoute diesen Spieler“ (Scouts reisen auch außerhalb ihrer Region, mit halber Ausbeute) und – falls möglich – Vertragsangebot
- Markt mit Ligenbaum: Schnellzugriff (Verhandelbar, Meine Angebote, Beobachtet), Deutschland › Liga › Vereine, Vereinslos, Ausland nach Region (vorerst nur vereinslose Auslandsspieler – ausländische Ligen folgen); auch gebundene Spieler sichtbar
- Liga: Vereine anklickbar (Kader nach Scouting-Stand), Form-Spalte (letzte 5), Reiter „Teams“ mit Allgemein / Special Teams / Spielkontrolle (sortierbar)
- Tooltips über `data-tip` für Symbole, Tags, Chips und Spaltenköpfe
- Reihen per Drag & Drop (Maus; am Handy über den Griff ⠿), Liste ▾ als Alternative
- Sommerpause in 8 Phasen: Saisonende → Saisonbilanz (Urlaub) → Vertragsgespräche → Transfermarkt → Sommertraining → Saisonwechsel & Trainingsauftakt → Trainingslager → Vorbereitungsspiele → Saisonstart. Trainingsphasen stärken Reihenchemie und Taktik-Eingespieltheit. Platz für Testspiele/Training später.
- Taktik-Eingespieltheit je System („forecheck:1-2-2“, „pp:umbrella“ …): wächst mit Spielen (Tempo abhängig von Trainer-Taktik und „Taktikfuchs“), verblasst ohne Einsatz und im Urlaub; Wirkung ±2,5 % (`FAMILIARITY_EFFECT`), Anzeige als Balken unter jeder Taktik-Option und in der Kabine. Reihen-Eingespieltheit = bisherige Chemie.

**Meilenstein 7 (27.11.2026):**
- **Entwicklung** (`core/development.ts`): monatlich September–April kleine Schritte, im Sommertraining der große Schritt. Wachstum = Lücke zum Potenzial × Jahresrate (`DEV.YEAR_RATE` 0,19) × Faktoren: Talent (0,5★ = 0,6 … 5★ = 1,32), Eiszeit (Tribüne 0,7, viel Eiszeit bis 1,15), Entwicklungstrainer (0,85–1,15, „Ausbilder“ +10 % bis 23), Mentor im Team (+8 % bis 23), Einstellung (Professionalität, „Perfektionist“ +10 %). Physis wächst früh und baut ab 30 ab, Technik ab 32, Mentales ab 36; Torhüter zwei Jahre später. Entwicklungssprünge im Sommer möglich. Ganzzahlige Werte über deterministisches Runden.
- **Anzeige:** Pfeile an den Attributen und an der Gesamtstärke (seit Saisonbeginn), Verlaufslinie, Tempo mit Aufschlüsselung, Kader-Ansicht „Entwicklung“, Sommer-Nachrichten (Sprünge, Abbau).
- **Karriereende:** Vereinslose ab 33 zunehmend, ab 35 sicher; mit Vertrag ab 36 (25 %), ab 38 sicher.
- **Nachwuchsjahrgang** (`core/youth.ts`, `data/youth.ts`): jeder Verein im Sommertraining 4 Talente (16–18 J., +1 bei Entwicklungstrainer ≥ 14), fester Ligamaßstab plus Ausbildungsverein und Trainer. KI übernimmt höchstens 1 (ab Potenzial 11), Manager entscheidet in Kader › Nachwuchs oder in der Sommerpause (Fördervertrag 3 Jahre, 12.000 €). Offene Talente werden beim Saisonwechsel vereinslos.
- **Langzeit-Balance** (`pnpm sim seasons 10`): Ø Spielerstärke 10,2 → 10,4, Top 50 12,2 → 11,9, Ø Alter 26,5–27,3, Vereinsstärke 10–12 über 10 Saisons stabil. Beobachtung: Falkenstein (Profil „corporate“, höchstes Grundniveau) wird in der Simulation fast jedes Jahr Meister – prüfen, ob Etat/Markt die Dominanz zu wenig bremsen.
- **Datenwerkstatt** (Startbildschirm und Verein › Spielstand): Vereine (Name, Kürzel, Farben, Halle, Profil, Etat) und Spieler (alle Werte, Vertrag, Charakter, Potenzial; anlegen/löschen) vor Spielbeginn; im laufenden Spiel nur Namen/Farben. Vorlage im Browser speichern und bei der Vereinswahl laden.
- **Import/Export:** CSV für Spieler und Vereine (Trennzeichen automatisch, Werte 1–20, deutsche/englische Kopfzeilen automatisch erkannt, frei zuordenbar), Prüfung je Zeile, Vorschau, Zusammenführen (über ID oder Name) oder Ersetzen (vor Spielbeginn; Vereine zeilenweise umbenennen). Einfache Listen (Name, Position, Verein, Stärke, Alter) reichen – fehlende Werte werden passend erzeugt. JSON = kompletter Datensatz.

**Sommerpause: Berichte je Phase (27.11.2026):**
- **Saisonbilanz des Vorstands** (`core/board.ts`): Noten von „sehr gut“ bis „mangelhaft“ für Sportlich (erreichte Runde gegen Saisonziel), Finanzen (Saisonergebnis im Verhältnis zum Etat, Gehaltsrahmen), Kaderplanung (Rang Kaderstärke gegen Rang Gehaltskosten), Junge Spieler (Entwicklung bis 23 J.) und Zuschauer (Auslastung gegen Erwartung). Gewichte `BOARD_WEIGHTS` (Sport 7, Finanzen 4, Kader 2, Jugend 1, Zuschauer 1 Punkt je Notenstufe, gedeckelt ±25) ergeben die Veränderung des Vorstandsvertrauens; Gesamturteil in einem Satz („Sportlich stark – aber finanziell zu teuer erkauft.“) und Aussage zur Position des Managers. Ersetzt die frühere pauschale ±12 nach dem letzten Spiel; gilt für alle Vereine der Liga.
- **Kurzberichte** (`core/phaseReports.ts`) für den eigenen Verein: Vertragsgespräche (verlängert / offen / gehen / Neuzugänge), Transfermarkt (Zu- und Abgänge, ohne Anschlussvertrag, Bilanz, größte Wechsel der Liga), Sommertraining (Kaderstärke vorher/nachher, Gewinner/Verlierer, Nachwuchsjahrgang), Saisonwechsel (Kadergröße, Ausländerlizenzen, Gehaltsrahmen, Rang Kaderstärke, neues Ziel, Karriereenden), Trainingslager und Vorbereitung (Reihen-Chemie und Taktik-Eingespieltheit vorher/nachher, Experten-Tipp mit Favoriten).
- Ablage in `world.offseason.reports` (Spieler als IDs, Anzeige über `PlayerName`); Anzeige als Karte unter der Phase, frühere Berichte per Klick auf die Zeitleiste.

**Meilenstein 8 – Training (27.11.2026, Details `docs/training.md`):**
- Reiter **Training**: Wochenplan mit 3 Schwerpunkten (Athletik, Angriff, Defensive, Video, Taktik, Über-/Unterzahl, Reihen, Torhüter), je Schwerpunkt eigene Intensität (hart, mittel, locker, Regeneration); „Co-Trainer plant“ oder „Selbst planen“ (Plan beibehalten oder nur eine Woche); Vorschau Belastung, Fitness, Moral mit Warnungen; Rückblick auf die letzte Woche.
- Wirkung: Entwicklungstempo 0,82–1,15 und Richtung (Schwerpunkte verschieben das Wachstum auf passende Attribute), Eingespieltheit und Reihenchemie, Fitness und Erholungstempo, Moral (zwei/drei harte Einheiten drücken die Stimmung).
- Einzeltraining für bis zu 3 Spieler (bis +22 % Tempo im Schwerpunkt, +Moral); freie Plätze besetzt der Co-Trainer nach Regel (reihum, Formschwache, Talente, junge Spieler).
- KI-Vereine trainieren nach dem Co-Trainer-Plan. Sommerpause: Trainingsauftakt eine Woche, Trainingslager-Wochen zählen anderthalbfach.
- Langzeit-Balance unverändert (`pnpm sim seasons 10`: Ø Spieler 10,2–10,4, Top 50 ≈ 12,0, Ø Alter 26,7–27,9); Kalibrierung unverändert.
- **Wochenablauf** (Wunsch Matthias): Der Reiter Spieltag hat zwei Phasen. Zu Wochenbeginn zeigt er den Rückblick auf die letzte Woche (Ergebnisse, Fitness/Moral/Form Ø vorher → jetzt), die Spiele der neuen Woche und den Trainingsplan (Link „Training anpassen“). „Woche starten“ wertet das Training aller Vereine aus (`startWeek`), danach werden die Spieltage der Woche einzeln gespielt (Live oder sofort). Die Spielknöpfe erscheinen erst nach dem Start, wenn der eigene Verein in der Woche spielt (`weekStatus().needsStart`). „Schnell weiter“ läuft ohne Halt, das Training läuft dabei automatisch mit. Kaderschnitt zu Wochenbeginn steht in `training.week.before`. Der Wochenstart ist der Ort für Verletzungs-Entscheidungen (M9) und Termine unter der Woche (M10).

**Wochenvorschau & Saisonarchiv (27.11.2026):**
- Wochenvorschau im Reiter Spieltag: bei offenen Spielen Tabellenplatz, Kaderstärke (rot/grün im Vergleich zum eigenen Team) und Form der letzten 5 Spiele des Gegners.
- Saisonarchiv (`core/history.ts`, `archiveSeason` am Anfang von `seasonTransition`): Tabelle, Endplatzierung, Meister/Absteiger und Mannschaftsstatistik (Hauptrunde/Nachsaison) je Saison in `world.archive`; Statistik jedes Spielers in `player.career`.
- Spielerprofil: Abschnitt „Statistik“ mit laufender Saison (*), vergangenen Saisons und Gesamt, umschaltbar Hauptrunde/Playoffs (Feldspieler Sp/T/V/P/+−/SM/Sch, Torhüter Sp/S/GT60/Fq/Shutout); auch bei fremden Spielern sichtbar.
- Liga › Teams: Auswahl der Saison (laufend oder archiviert) mit Meister und Absteiger.
- Archiviert wird ab diesem Stand beim nächsten Saisonwechsel; ältere Saisons laufender Spielstände sind nicht nachträglich verfügbar.

**Meilenstein 9 – Verletzungen & medizinische Abteilung (27.11.2026, Details `docs/verletzungen.md`):**
- Entscheidungen Matthias: Ausfälle ersetzt der Co-Trainer automatisch, der Manager bekommt einen Hinweis; Arzt, Physiotherapeut und Athletiktrainer werden eingestellt und bezahlt; im Schnitt 1–2 Verletzte je Team, 4 gleichzeitig ist selten.
- Verletzungen im Spiel (nach der Partie ausgewürfelt: Eiszeit, Anfälligkeit, Fitness, Alter, Härte des Gegners) und durch Überlastung im Training (Wochenbelastung). 9 Arten von Prellung bis schwerer Verletzung. Verletzt → angeschlagen (Manager kann ihn mit Abzug und Rückfallrisiko einsetzen) → fit. KI setzt Angeschlagene nur in den Playoffs ein.
- Medizinische Abteilung: Athletiktrainer senkt das Risiko, Physio verkürzt Ausfälle, Arzt senkt Rückfälle und macht Prognosen genauer. Unbesetzte Stellen kosten deutlich.
- Staff-Markt (Reiter Staff): vereinslose Trainer, Scouts und Mediziner einstellen (1–3 Saisons, Gehaltsforderung nach Qualität), entlassen mit Abfindung (halbes Restgehalt). Höchstzahl je Rolle. Staff-Verträge laufen vorerst automatisch weiter. Alte Spielstände bekommen beim Laden eine medizinische Abteilung.
- Anzeige: rotes/oranges ✚ an jedem Spielernamen, Lazarett-Karte im Wochenablauf (Schonen/Einsetzen, Rückkehrer), Gesundheit und Verletzungshistorie im Profil, Nachrichten bei Verletzung, Ersatz und Rückkehr.
- Langzeit-Balance unverändert (`pnpm sim seasons 10`: Ø Spieler 10,2–10,4, Top 50 ≈ 12,0, Ø Alter 26,6).
- Offen: Verletzung mitten im Spiel mit Ticker-Meldung (derzeit nach dem Spiel ausgewürfelt), Vertragsgespräche mit Staff, Ersatzlizenz bei Langzeitverletzung.

**Meilenstein 10 – Events (27.11.2026, Details `docs/events.md`):**
- Entscheidungen Matthias: Termine ersetzen je eine Trainingseinheit; Zufallsereignisse etwa alle 2–3 Wochen; Bereiche Mannschaft, Wirtschaft, Fans; jedes Event mit Vor- und Nachteilen; leicht erweiterbar.
- Katalog als Daten in `core/eventCatalog.ts` (12 Termine, 15 Zufallsereignisse); Ablauf und Wirkungen (`Effect`) in `core/events.ts`. Neues Event = neuer Eintrag.
- Wochenstart: „Termin planen“ (2 Plätze, bei 3 Spielen 1; Abnutzung bei Wiederholung, Pausen), Zufallsereignis als Karte im Reiter Spieltag mit Antworten; Spielknöpfe erst nach der Entscheidung, „Schnell weiter“ lässt den Co-Trainer entscheiden.
- Neue Werte Fanstimmung (Zuschauer bis ±10 % der Halle) und Sponsorenzufriedenheit (Sponsoreneinnahmen ±8 %), Anzeige im Reiter Verein; „Vereinsleben“ listet die Ergebnisse.
- Langzeit-Balance unverändert (`pnpm sim seasons 10`).

**Meilenstein 11 – Sponsoring (27.11.2026, Details `docs/sponsoring.md`):**
- Entscheidungen Matthias: 7 Bereiche (9 Flächen), Verhandeln über 3 Runden, Geschäftsführer gleich mit, Pflichttermine Teil der Verhandlung.
- Verträge je Fläche mit Grundbetrag, Boni (Playoffs, Halbfinale, Titel, Top 6, Zuschauerschnitt), Pflichtterminen, Laufzeit, Abstiegsklausel; sechs Partner-Typen mit eigenen Wünschen und eigener Zufriedenheit. Daten und Ablauf in `core/sponsors.ts` (`SLOT`, `TYPE`, `SPON`).
- Einnahmen kommen jetzt aus den Verträgen (`sponsorAnnual`) statt aus `finances.sponsorIncome`; Boni in der Saisonbilanz. Pflichttermine über „Sponsorenabend“/„Werbedreh“.
- Sommerpause: Angebote in den Vertragsgesprächen (`sponsorSummer`), Saisonwechsel unterschreibt Offenes (`sponsorKickoff`, Notlösung für leere Flächen). Geschäftsführer (`manager`, `ratings.business`) auf dem Staff-Markt (`MARKET_ROLES`), kann delegiert verhandeln.
- Reiter Verein › Sponsoren. Langzeit-Balance unverändert.

**Meilenstein 12a – Stadionbetrieb & Zuschauer (27.11.2026, Details `docs/stadion.md`):**
- Entscheidungen Matthias: 3 Platzbereiche (Steh, Sitz, Business/VIP); Spieltagsaktionen mit eigenem Platz je Heimspiel, stadionbezogene Termine (Kindertag, Familientag, Business-Spieltag) dorthin verschoben; Catering Eigenbetrieb (Risiko/Ertrag) oder Pächter (sicher); Zuschauer wirken über Menge und Stimmung auf den Heimvorteil; Dauerkarten später mit der Sommerpause.
- Nachfrage je Bereich aus Fanbasis, Tabelle, Form, Gegner, Derby (1 Rivale je Verein), Wettbewerb, Wochentag, Saisonphase, Fanstimmung, Stars/Eigengewächsen, Events, Aktion und Preis (Steh am preisempfindlichsten); Gästeblock; Abgewiesene bei Überhang.
- Heimvorteil der Engine je Spiel (`MatchInput.homeEdge`, `HOME_BASE`/`HOME_CROWD`/`HOME_ATMOS`), Schnitt 0,040 wie bisher; Kalibrierung unverändert.
- Catering je Kopf (Angebot, Preisniveau, Wartezeiten, Sieg/Derby/Playoffs), Fanshop monatlich; neue Buchungskategorien `merch` und `matchday`. Saisonplanung aus den erwarteten Spieltagserlösen.
- 10 Spieltagsaktionen in `core/stadiumActions.ts`; Business-Spieltag zählt als Sponsor-Pflichttermin. Geschäftsführer: Preise nach Leitlinie, Aktionen planen. KI: Preise nach Profil.
- Fanbasis ändert sich beim Saisonwechsel (±3). Reiter Verein › Stadion (Prognose mit Faktoren, Preise mit Vorschau, Catering/Fanshop, Aktionsplan, Heimspiel-Berichte).
- Langzeit-Balance unverändert (`pnpm sim seasons 10`); Wirtschaftsprüfung mit `npx tsx scripts/econ-check.ts 4 2026`.

**Wochencockpit im Reiter Spieltag (28.11.2026, Variante A gewählt von Matthias):**
- Feste Kopfleiste: Woche, Wettbewerbsstand, Ablauf (1 Woche planen → 2 Spiele) und nur die gerade passenden Knöpfe (Woche starten / Live gegen … / Sofort / Spieltag simulieren; bei offenem Zufallsereignis „Entscheidung offen ↓“), „Schnell weiter“ als Ausklappmenü.
- Wochenstreifen Mo–So: Trainingseinheiten und Termine auf den spielfreien Tagen, Spiele mit Gegner und Ergebnis, nächstes Spiel hervorgehoben, Spieltagsaktion direkt am Heimspiel wählbar, Zuschauer nach dem Heimspiel.
- Eine Zeile Rückblick (Vorwoche) bzw. Stand der Woche (Training erledigt, Fitness/Moral/Form vorher → jetzt); Planung (Training | Termine) nebeneinander nur vor dem Wochenstart.
- Kacheln: Nächstes Spiel (Stärke, Form des Gegners, Zuschauerprognose), Tabellenausschnitt bzw. Serien in der Nachsaison, Kabine (Fitness/Moral/Form, Lazarett mit Schonen/Einsetzen). Darunter letzter Spieltag und Nachrichten (6, „alle anzeigen“). Vereinsleben steht in den Nachrichten und unter Verein.
- Code: `views/Matchday.tsx` (Ablauf, Kopfleiste), `views/Week.tsx` (Streifen, Planung, Kacheln), Styles im Block „Spieltag-Cockpit“ in `views.css`. Live-Spiel unverändert.

**Sommer 1 – Sommerpause als Highlight, Kern (28.11.2026, Details `docs/sommerpause.md`):**
- Entscheidungen Matthias: Gespräche mit Geschichte (Antwort → Meldung mit Effekt), selbst entscheiden oder Co-Trainer; Exit-Gespräche wirken auf die Sommerentwicklung und die Moral zum Saisonstart; Transfermarkt als Phase entfällt, Deadline Day vorerst nicht; 4–6 Testspiele.
- Reiter Spieltag in der Sommerpause: Kopfleiste mit „Weiter“ und offenen Aufgaben, Sommerkalender (Phasen als Kacheln mit Testspielen), Aufgabenliste je Phase mit Co-Trainer-Knopf.
- Kaderplanung: Exit-Gespräche mit jedem bleibenden Spieler (8 Themen, je 3–4 Antworten). Vorbereitung: Testspiele planen (Datum, Gegner, Heim/Auswärts), live oder sofort, ohne Statistik.
- Langzeit-Balance unverändert (`pnpm sim seasons 4`).

**Sommer 2 – Show (28.11.2026, Details `docs/sommerpause.md`):**
- Saisonende als Saisonfinale: Ligaehrungen und All-Star-Team (archiviert), Fanwahl, Entdeckung und Spiel der Saison, Jahrbuch mit Tabellenkurve, Abschiede mit Ehrenrunde, Trikotversteigerung (Kasse oder guter Zweck).
- Saisonbilanz mit Vorstandssitzung: Pakete Gehaltsrahmen gegen Ziel (Angriff mit Gesellschafterzuschuss), einmal nachverhandeln, Ultimatum unter 35 % Vertrauen → bei Verfehlen Entlassung (Neues Spiel oder letzte Chance), Urlaub abschalten/Sommerpläne.
- Trainingsauftakt als Medientag: Pressekonferenz (öffentliches Ziel wird nächste Saison abgerechnet), Trikotvorstellung mit Hauptsponsor, Dauerkarten (Rabatt, Kampagne, Erlös vorab, Grundauslastung), Trainingslager buchen (4 Camps, 1–2 Wochen). Im Trainingslager zwei Ereignisse mit Antwortkarten.
- Alles mit Standardentscheidung durch Co-Trainer, Vorstand oder Pressestelle beim Weiterklicken.

**Sommer 3 – Feinschliff (28.11.2026, Details `docs/sommerpause.md`):**
- Kaderplanung: Sommerpläne je Gruppe oder Spieler (Schwerpunkt verteilt das Sommerwachstum um, Regeneration bremst den Abbau), Co-Trainer-Vorschlag; Positionsumschulung (Seitenwechsel ≈ 3, Flügel ↔ Center ≈ 7, Sturm ↔ Abwehr ≈ 11 Monate) auch im Spielerprofil.
- Sommertraining: Talenteabend mit Scouting-Bericht je Talent (Stärken, Baustellen, Bedarf, Zitat, Empfehlung) und „Co-Trainer entscheidet“.
- Trainingsauftakt: Combine mit Sprint, Bankdrücken, Pendellauf, Schusshärte/Reaktionszeit, Bestwerte und Vorjahresvergleich.
- Vorbereitung: Saisonvorschau als Sonderheft des fiktiven Magazins „Eiszeit“ (Power-Ranking, Favoriten, Geheimtipp, Abstiegskandidaten, Kadercheck mit Note). „Eishockey News“ geht wegen der Regel „keine realen Marken“ nicht.
- Wirkt nur auf den Verein des Managers; KI-Entwicklung und Langzeit-Balance unverändert.

**Saisonwechsel (bisher):** Verträge, Klauseln, Karriereende, neue freie Spieler, KI-Kaderauffüllung, Nachwuchs für den menschlichen Verein, neue Aufstellungen, Chemie-Saat, Moral pendelt sich ein. Alterung/Entwicklung siehe Meilenstein 7.

**Grafik Schritt 1 – TV-Look (28.11.2026, Entscheidung Matthias: Sendungslook nach Vorbild TV-Einblendungen):**
- Spielname „Pro Hockey Manager“, Logo von Matthias (`apps/web/src/assets/logo.webp` für die Kopfzeile, `logo-large.webp` für den Startbildschirm). Entwurf im Claude-Design-Canvas „Eishockey-Manager – Kopf- und Fußzeile“.
- Kopfzeile `components/Header.tsx`: Ergebnisleiste (Logo, letzter Spieltag bzw. Vorschau, eigenes Spiel hervorgehoben, „Tabelle ›“), schräger Vereinsblock in Vereinsfarbe mit Wappen, Kennzahlen (Tabelle, Kontostand, Vorstand, nächstes Spiel, Datum; unter 1180 px nur die wichtigsten, unter 880 px als Zeile darunter), „Weiter ▸“ führt zum Spieltag.
- Fußleiste: aktiver Reiter als schräger Balken in Vereinsfarbe, Linie in Vereinsfarbe, neue Symbole.
- Grundstil in `base.css`/`views.css`: Akzent `--ice` = Logo-Türkis #3ee6f2, Schrift „Barlow Condensed“ (`--cond`) und Inter, beide im Paket über `@fontsource` (offline verfügbar, keine Google-Fonts-Verbindung) für Überschriften, Zahlen, Knöpfe, Reiter, Tabellenköpfe; Kartenüberschriften mit schrägem Balken; Kennzahlen mit Kante in Vereinsfarbe; Hauptknöpfe schräg.
- Nächste Grafik-Schritte: wichtigste Seiten einzeln (Vereinsübersicht, Spieltag-Cockpit, Live-Spiel, Tabelle, Spielerprofil), danach Bilder (Texturen, Stadionbild, Wappen-Upload).

**Grafik Schritt 2 – Seiten mit Porträts (29.11.2026, Entwürfe im Design-Canvas, Seite „Paket 2“):**
- **Porträts** (Datenbank von Matthias): 100 Gesichter × 5 Altersstufen (16–20, 21–25, 26–30, 31–35, 36+), 256 × 320 WebP in `apps/web/public/portraits/` (Produktionsübersicht dort als README). Zuordnung in `apps/web/src/portraits.ts`: Gesichter einmal von Hand in Herkunftsgruppen sortiert (`FACES`: nord, eur, asia, black, mixed), Nationalität → gewichtete Gruppe (`BY_NATION`), Gesicht fest über `hash01(Spieler-ID)`; Altersstufe aus dem Alter am Spieldatum. Neue Gesichter (ab face_101) in `FACES` eintragen – mischt die Zuordnung der Gruppe neu.
- **Kurvenbild** `assets/arena.webp` (Fankurve von Matthias, Graustufen), Klasse `.arena` multipliziert es mit der Vereinsfarbe (`background-color`, nie `background:` setzen – das löscht das Bild). Genutzt in Kopfzeile, Vereinsblock, Paarung, Spielerprofil, Spielerkarten.
- **Spielerprofil** (`PlayerSheet`, Fenster jetzt breit): Kopf als Spielervorstellung (Porträt auf Kurve in Vereinsfarbe, Positionsschild, Nachname groß, Gesamt im schrägen Kasten), Zustand als Kacheln mit Balken, Attribute zweispaltig mit schrägen Balken.
- **Vereinsübersicht**: Vereinsblock mit Stimmungsbarometer (Vorstand, Fans, Sponsoren), drei Themenblöcke (Sportlich mit Form, Wirtschaft mit Gehaltsanteil, Kader mit Ausländerplätzen), Schlüsselspieler als Karten mit Porträt, nächstes Spiel, letzte Spiele, Vereinsleben.
- **Spieltag-Cockpit**: Wochenleiste dunkel mit Pfeil-Schritten, Spieltage im Wochenstreifen in Vereinsfarbe, Paarung im TV-Stil (beide Vereine als Farbblöcke, Stärkebalken in Vereinsfarben, Form beider Teams), Kabine mit Balken, Tabelle mit Hervorhebung in Vereinsfarbe. Wochenleiste klebt unter der Kopfzeile (`top: 132px`), am Handy nicht.
- **Übrige Menüs (29.11.2026):** Porträts in Listen über `components/Avatar.tsx` (Kader, Reihen-Slots, Tribüne, Staff mit Porträt der Altersstufe); Positionsschilder schräg, am Handy über dem Porträt. Gewählte Optionen in `.segmented` (Taktik, Filter, Tempo) als schräger Türkis-Balken. Ligatabelle mit Rang/Punkten in Sportschrift, eigener Verein in Vereinsfarbe. Live-Spiel: Anzeigetafel wie eine TV-Bauchbinde (Vereine als Farbblöcke mit Kurvenbild, Spielstand in weißen Kästen, Uhr in Türkis), Ticker mit Schildern (TOR, STRAFE, PARADE, PENALTY, COACH) statt Emojis.
- Offen für später: Markt- und Scoutinglisten mit Porträts, Staff-Markt, Sommerpause-Seiten, Datenwerkstatt.

**Grafik Schritt 3 – Stimmungsbilder (29.11.2026, Liste und ChatGPT-Prompt im Claude-Projekt unter `bilder-liste.md`):**
- 120 Bilder von Matthias (mit ChatGPT erzeugt, 12 Pakete) in `apps/web/public/images/` (ui, events, match, media, stadium, summer, crests, sponsors, jerseys); Übersicht und Verwendung in der README dort, Format/Typ/Prompt je Bild in `docs/bilder-manifest.csv`.
- Zuordnung in `apps/web/src/images.ts` (Liste `FILES`, `*` = Graustufen, wird mit der Vereinsfarbe eingefärbt; Helfer `eventImage`, `actionImage`, `logImage`, `campImage`, `phaseImage`, `arenaImage`). Anzeige über `components/Scene.tsx`: `Scene` (fehlt ein Bild, erscheint ein Platzhalter mit Schraffur in Vereinsfarbe) und `PageBanner` (Kopfbild mit Titel). CSS-Klassen `card-scene` (Bild oben in einer Karte), `thumb`, `pkg-img`, `empty-state`.
- Eingebaut: Kopfbilder in allen Reitern (Kader je Unterreiter, Spieltag mit Derby-Woche und Nachsaison, Stadion nach Hallengröße), Keyvisual auf dem Startbildschirm; Events (Bild im offenen Zufallsereignis, Vorschaubilder in Terminauswahl und Vereinsleben); Stadion (Platzbereiche, Catering/Fanshop, Aktion beim nächsten Heimspiel, Vorschaubild je Aktion); Live-Spiel mit wechselndem Stimmungsbild (Vorbericht bzw. Playoffs, Tor in der Farbe des treffenden Vereins, Verlängerung, Penaltyschießen, Sieg/Niederlage); Sommerpause (Bild je Phase, Trainingslager nach gebuchtem Camp, Meister/Abstieg, Ehrungen, Jahrbuch, Abschiede, Versteigerung, Ultimatum, Urlaub, Exit-Gespräche, Sommerpläne, Talenteabend, Combine, Pressekonferenz, Trikot, Dauerkarten, Camp-Auswahl, Testspiele, Magazin-Cover); Entlassung; leere Zustände (Lazarett, Markt ohne Treffer, Nachrichten).
- Platzhalter für 7 Spieltagsaktionen ohne Bild: Fan-Tag, Studententag, Retro-Spiel, Benefizspiel, Legenden-Ehrung, Lichtshow, Freikarten.
- Noch nicht verwendet: `ui/tab-stadion`, `match/three-stars` (kommt mit den Three Stars), `media/zeitung-hintergrund`, `media/interview-zone`, `stadium/baustelle` (12b), drei Termin-Bilder ohne passenden Termin, Wappen, Sponsorenlogos, Trikots.
- Kein Einfluss auf die Spiellogik; Typecheck, 82 Tests und Build grün, Sichtprüfung per Bildschirmfotos (Desktop und Handy).

**Aufräumrunde 2 (29.11.2026):**
- **Positions-Malus:** Seitenwechsel −3 %, Center → Flügel −4 %, Flügel → Center −8 %, Sturm ↔ Abwehr −15 % (`POS_FIT_*` in `constants.ts`, `positionFit`/`slotRating` in `ratings.ts`); Umschulung baut den Abzug anteilig ab; automatische Aufstellung und `teamStrength` rechnen mit; Reihen-Ansicht zeigt den Abzug. Fällt der Starttorhüter aus und gibt es keinen dritten, rückt der Ersatz ins Tor.
- **Programmstruktur:** gemeinsame Hilfen (Positionen, Manager-Verein, Nachrichten, Formate), Datenmodell in 13 Dateien, `market/`, `sponsors/`, `stadium/` als Ordner, Spielstand-Aktionen gruppiert, Ansichten nach Reitern, CSS in Bereichsdateien, Tests in 12 Dateien. Fingerabdruck auch mit Manager-Verein.
- **Kalibrierung:** Taktiken im Gleichgewicht (48–52 % Siegquote je Spielweise), Torhüter raus 2,5 Min. vor Schluss, Details `docs/kalibrierung.md`.
- **Falkenstein** (Entscheidung Matthias): Etat und Startkader bleiben, ein Lauf darf sich auszahlen; behoben war vor allem die überlegene KI-Taktik; unrealistische Rollenversprechen wirken in Verhandlungen negativ (`market/valuation.ts`). Langzeit: 6 von 8 Titeln statt 7 von 8.
- **Filter in Markt und Scouting** (`components/PlayerFilters.tsx`): Positionsgruppe, Inländer/Import, Positionen, Altersgruppen oder Spanne, Nationalitäten, Stärke, Talent, Vertrag, nur Gesunde, Schusshand, Gehalt, Kenntnisstand, Fähigkeiten; Auswahl je Ansicht gemerkt.
- **Lücken** (Details `docs/events.md`, `docs/sommerpause.md`): Eiszeit-Versprechen wird zum Rollen-Versprechen im Vertrag; „Ein Spiel auf die Tribüne“ sperrt wirklich (`Player.suspended`, Zeichen „S“); KI-Vereine haben Termine, Zufallsereignisse und Spieltagsaktionen (Ausgleich `EVT.FANS_REVERT` 0,05); Staff-Vertragsgespräche und Kapitänswahl in der Kaderplanung; Sponsorenzeile in den Phasenberichten. Freie Stellen der eigenen medizinischen Abteilung werden nicht mehr automatisch besetzt.

**Bugfix „Entscheidung offen“ (29.11.2026):** Der Kopfknopf im Spieltag nennt die offene Entscheidung („Entscheidung: Pyrotechnik im Fanblock ↓“), scrollt zur Karte und lässt sie kurz aufleuchten; daneben „Co-Trainer entscheidet“ als Weg ohne eigene Wahl. Antworten in der Karte sind als Knöpfe erkennbar („Wählen ›“). Ein veraltetes Ereignis (z. B. betroffener Spieler nicht mehr im Verein) blockiert die Woche nicht mehr – Sperre nur noch, wenn `pendingCtx` gültig ist.

**Grafik Schritt 4 – Ecken im TV-Look (29.11.2026, Details `grafik-todo-ecken.md`):** Flächen, Fenster, Knöpfe eckig (`--radius: 0`), Eingabefelder `--radius-sm` (2 px); Schilder/Chips als Parallelogramm; rund nur Wappen, Porträts, Punkte; abgeschnittene Ecke (`--cut-corner`) für Vereinsblock, Paarung, Profilkopf; sichtbarer Tastatur-Fokus.

**Grafik Schritt 5 – Bilder Teil 2 (29.11.2026, Prompt `bilder-paket-2.md`):** alle 10 Spieltagsaktionen mit Bild; Sponsoren mit Logo – Konzerne als fertiges Logo, alle übrigen als Bildmarke je Branche/Namensbaustein mit dem Namen in Sportschrift (`sponsorLogo` in `images.ts`, `components/SponsorLogo.tsx`); Verein › Sponsoren mit „Eure Partner im Blick“ (Trikot in Vereinsfarbe mit Hauptsponsor, Bande, Eis); Trikot-Vorschau bei der Trikotvorstellung.

**Kommentar-Katalog (29.11.2026, AP 1):**
- Neuer Bereich `packages/core/src/commentary/`: `catalog.ts` (rund 400 Sätze als Daten, je Schlüssel viele Varianten mit Bedingungen `if`/`not`, Gewicht `w`, `once`), `say.ts` (`Commentator`: Auswahl nach Gewicht, Wiederholungssperre der letzten 5 Sätze je Schlüssel, eigener Zufall mit Startwert), `context.ts` (`commentaryContext(world, fixture)` bzw. `friendlyContext` für Testspiele: Tabellenplatz, Serie, Derby, Nachsaison/Playdowns, Saisontore/-punkte, Kapitän, Eigengewächs, Alter, Halle, Spitzname), `narrator.ts` (`Narrator`: liest das Ergebnis einmal durch, setzt Kennzeichen und erzeugt den Ticker).
- **Ticker im Live-Spiel** kommt jetzt vom Erzähler statt aus der Engine (Coaching-Zeilen bleiben): Vorbericht-Satz (Derby, Spitzenspiel, Erster gegen Zweiter, Kellerduell, Favorit, Serien von Siegen/Niederlagen, Playoff-Serie mit Stand, Entscheidungsspiel, Matchpuck, Playdowns, Testspiel), Drittelbeginn und -ende (Stand, Schüsse, Druck gegen den Spielstand), Tore (Führung, Ausgleich, Aufholjagd, Anschluss, Vorentscheidung, Überzahl/Unterzahl, leeres Tor, sechster Feldspieler, Siegtor in der Verlängerung, Blitzstart, mit der Sirene, Antwort/Doppelschlag) plus Einordnung (Hattrick, Doppelpack, erstes Saisontor, 10./15./20. Saisontor, Torjäger, Kapitän, Eigengewächs, Rookie, Veteran, drei Tore in Serie) und Vorlagen, Paraden und vergebene Großchancen (Paradenserie, weiße Weste, späte Spielphase), Druckphasen, Strafen (Wiederholungstäter, fünf gegen drei, Strafe im eigenen Powerplay, Kapitän, Vergehen im Genitiv), überstandene Unterzahl, Checks (selten, im Derby öfter), ruhige Phasen, Schlussphase bei engem Spiel, Penaltyschießen Versuch für Versuch (im Ticker nacheinander), Schlusswort (Endstand aus Sicht des Siegers mit n.V./n.P.; knapp, deutlich, Shutout, Aufholjagd, Überraschung, Derby, Serie entschieden/ausgeglichen).
- **Szenen** (`apps/web/src/scenes.ts`) holen ihre Takte aus dem Katalog (`sc.*`); alle Szenen werden einmal gebaut, „Schnell“ filtert auf Tore – gleiches Spiel = gleicher Kommentar, auch beim Tempowechsel. Neue Box-Texte bei Strafe im eigenen Powerplay (vier gegen vier).
- Engine unverändert (`pnpm fingerprint` gleich). Hörprobe: `npx tsx scripts/commentary-check.ts [Spiele] [Startwert]` druckt Ticker und die häufigsten Satzmuster („zu oft gelesen“). Tests in `tests/commentary.test.ts` (deterministisch, jedes Tor kommentiert, keine offenen Platzhalter, genug Varianten).
- Neue Sätze: einfach in `catalog.ts` ergänzen; Fakten nur über Platzhalter. Liste der Kennzeichen und Platzhalter steht oben in der Datei.

**Soundkulisse – Basis (29.11.2026, AP 1, Sounds von Matthias):**
- Dateien in `apps/web/public/sounds/` (ui, match, music; Übersicht in der README dort), beim Einbau auf einheitliche Lautheit gebracht. Gesamt ca. 3,4 MB, davon 2,8 MB Musik.
- `apps/web/src/sound.ts`: zentrale Zuordnung (`SFX`, `AMBIENCE`, `MUSIC`, Pegel `LEVEL`) und `sound`-Objekt über Web Audio. Drei Kanäle Musik, Spiel, Klick mit Schalter und Lautstärke; Ton startet nach dem ersten Klick (`installSoundUnlock` in `main.tsx`).
- **Hintergrundmusik** (Wunsch Matthias): läuft leise, solange das Spiel offen ist; Playlist reihum (weitere Songs nur in `MUSIC` eintragen); im Live-Spiel auf 30 % abgesenkt (`MUSIC_LIVE`).
- **Live-Spiel:** Hallenrauschen als Schleife, Lautstärke folgt dem Druckmeter, bei Pause leise; Heimtor = Torhorn + Jubel, Gästetor = leiser Jubel des Gästeblocks – genau im Moment des Tores in der Szene (auch beim Überspringen); Pfiff bei Strafen (Szene bzw. Ticker), Sirene am Drittelende mit kurzer Drittelpause (Uhr steht bei „Ende“, Normal 3,5 s, Langsam 4,5 s, Schnell 1,5 s – `BREAK_MS` in `LiveMatch.tsx`, Wunsch Matthias); bei „Zum Ergebnis“ still. Knopf „Ton aus/an“ in der Steuerung.
- **Klick** beim Wechsel der Reiter in der Leiste unten.
- **Einstellungen:** Karte „Ton“ im Hauptmenü › Einstellungen (Schalter und Regler je Kanal), gespeichert über `store/persistence.ts` (`loadSoundSettings`/`saveSoundSettings`).
- Offen (Paket 2): Raunen bei Gegentor, Pfiffe/Buhrufe, Fangesänge, Schuss/Pfosten, Check an die Bande, Orgel-Einwürfe, weitere Songs.

**Hauptmenü (29.11.2026, V1.0 Schritt 3, Wunsch Matthias):**
- Erscheint bei jedem Start (Aufruf der Adresse) und im Spiel über das Logo oben links oder den Knopf „Menü“ ganz links in der Reiterleiste. Hintergrund „Im Tunnel zum Eis“ von Matthias (`assets/menu-bg.webp`), Logo groß, Menü links im dunklen Bildteil; am Handy unten über dem Bild.
- Punkte: **Spiel fortsetzen** (nur mit laufendem Spiel; Wappen, Verein, Saison, Wettbewerbsstand bzw. Sommerpause-Phase, Tabellenplatz), **Neues Spiel** (mit Rückfrage, wenn ein Spiel läuft → Vereinswahl), **Spiel laden** (heute Sicherung aus Datei laden/als Datei sichern; Platzhalter für spätere Speicherplätze), **Mehrspieler** (Platzhalter mit Kennzeichen „bald“), **Editor** (Datenwerkstatt; vor Spielbeginn alles, im laufenden Spiel Namen/Farben), **Einstellungen** (Ton: Musik abschaltbar, Spielgeräusche, Klick).
- Code: `views/menu/MainMenu.tsx`, Styles `styles/views/10-menu.css`; `App.tsx` mit Bildschirmen `menu | game | editor`. Vereinswahl hat „‹ Hauptmenü“. Die Karte „Spielstand“ unter Verein und der Reiter-Zugang zur Datenwerkstatt sind entfallen (alles im Menü); `SaveCard.tsx` gelöscht.

**Paket „Kleinkram“ (29.11.2026, Entscheidungen Matthias):**
1. Unterreiter (`.tabs`) ohne sichtbaren Scrollbalken (Windows zeigte Pfeile), wischbar bleibt es.
2. Reiter „Spieltag“ heißt **„Woche“** (Leiste, Kopfbild, Tooltips, „Zur Woche ▸“).
3. Kopfzeile am PC: **Letztes Spiel** mit Ergebnis aus eigener Sicht (grün/rot, n.V./n.P.) und **Trend** der letzten 5 (`FormStrip`); unter 1180 px ausgeblendet.
4. Wochencockpit: Hinweis „Sponsoren: N Pflichttermine offen“ unter dem Titel.
5. **Sponsor wählen** für Werbedreh (Termin) und Business-Spieltag (Spieltagsaktion in Woche und Stadion): `SponsorPick`, Vorschlag vorausgewählt (`openTerminDeals` in `sponsors/season.ts`); `creditSponsorTermin(world, clubId, dealId?)`; neue Felder `events.plan[].sponsor` und `stadium.actionSponsors` (mit Standardwert, ohne neue Schema-Version).
6. **Vorplanen:** Läuft die Woche, zeigt das Cockpit „Vorplanen: Woche ab …“ mit Training (Plan bzw. Co-Trainer) und Terminen für die kommende Woche; greift beim nächsten „Woche starten“.
7. **Liga › Teams › Zuschauer:** Heimspiele, Heim gesamt/Schnitt, Auslastung, Auswärtsspiele, Auswärts gesamt/Schnitt (aus den Heimspiel-Berichten der Gastgeber), sortierbar, Hauptrunde/Nachsaison; `attendanceStats` in `stadium/stats.ts`, im Saisonarchiv als `attendance` (ab dem nächsten Saisonwechsel).
8. Vorlage der Datenwerkstatt über `store/persistence.ts` (`hasStoredTemplate`, `storeTemplate`, `readTemplate`) – kein direkter `localStorage`-Zugriff mehr im Store.
9. **Zuschauer erst am Spieltag:** `homeGameForecast` vorab ohne Tagesschwankung = Erwartung; mit `{ gameDay: true }` (Spiel, Heimvorteil, Abrechnung) kommt die Tagesform des Publikums ±5 % dazu (`ST.DAY_SWING`, ersetzt die frühere feste ±4 %). Anzeige vorab nur als Spanne (Erwartung ±5 %, auf 100 gerundet) und **Vorverkauf** (`attendanceOutlook`: Dauerkarten plus Einzelkarten, 4 Wochen vorher 20 %, am Spieltag 85 %); Stimmung und Heimvorteil erst nach dem Spiel. Ergebnisse ändern sich (Fingerabdruck neu). Prüfung: `econ-check` Auslastung 79,6–80,8 %, Heimvorteil Ø 0,041; `pnpm sim calibrate 10` unverändert.

### Sommerpause – Ausbaustand der Phasen

Festgehalten am 27.11.2026 (Matthias): Die Phasen, die bisher nur Platzhalter sind, werden in der Planung als eigene Aufgabe sauber ausprogrammiert.

| Phase | Was heute passiert | Stand |
|---|---|---|
| Saisonende | Meister, Abstieg, Prämien, Abschluss der Monate | fertig |
| Saisonbilanz | Bewertung durch den Vorstand mit Vertrauen, Urlaub (Fitness, Form, Moral, Eingespieltheit) | fertig |
| Kaderplanung (früher Vertragsgespräche) | Saison-Exit-Gespräche mit Wirkung auf Sommer und Startmoral, Sommerpläne und Umschulungen, Markt läuft weiter, Bericht | fertig (Sommer 1/3) |
| Sommertraining | Entwicklungsschritt nach Sommerplänen, Tag der Leistungstests, Talenteabend | fertig (Sommer 3) |
| Saisonwechsel & Trainingsauftakt | Verträge, Karriereende, Kaderauffüllung, neues Ziel, Combine, Medientag | fertig |
| Trainingslager | Camp-Wahl (Ort, Dauer, Kosten, Risiko) und Ereignisse für den Manager, dazu Wochenplan ×1,5 und pauschaler Zuwachs | fertig (Sommer 2) |
| Vorbereitungsspiele | 4–6 echte Testspiele (ab Trainingsauftakt planbar), Saisonvorschau im Magazin „Eiszeit“, dazu pauschaler Zuwachs | fertig (Sommer 1/3) |

## Kalibrierung (10 Saisons, siehe `docs/kalibrierung.md`)

Stand 29.11.2026: Tore 2,97 je Team, Schüsse 30,0, Fangquote 90,5 % (ohne leeres Tor), leeres Tor 0,28 je Spiel, Überzahlquote 17,6 %, Verlängerung 19,7 %, Heimsiege 54,6 %, Ein-Tor-Spiele 19,0 %, Corsi > 2:1 in 7,1 % der Spiele. Taktiken im Gleichgewicht (48–52 %).

Offene Punkte: Ein-Tor-Spiele und Verlängerungen am unteren Rand, Corsi > 2:1 noch über 5 %.

## Entscheidungen von Matthias (Kurzfassung)

- Fantasienamen + Editor + komfortabler Datenimport
- Multiplayer-fähig angelegt, zuerst private Ligen; übrige Vereine KI; Ligen modular zuschaltbar; Manager können Vereine wechseln
- Hierarchie Welt → Land → Liga → Verein
- Text-Ticker mit Live-Stats (Reihen, Probleme, Breakout usw.)
- Taktik vorher als Regeln festlegen, dann laufen lassen
- Attribute 1–20, grob sichtbar, über Scouting genauer (4 Stufen)
- Zufall moderat: Favorit gewinnt meistens, aber nicht immer
- Traits ändern sich über die Karriere (Trainer, Mitspieler, Mentoren)
- Chemie-System mit Charakteren von Spielern und Staff, kombiniert mit Moral
- Wirtschaft realistisch; Geschäftsführer optional; Hallenausbau später
- V1 Einzelspieler-Test mit DEL2-Modell
- Spielerentwicklung hybrid: monatlich kleine Schritte + großer Schritt im Sommer
- Reihenfolge ab 27.11.2026: Training → Verletzungen & Medizin → Events → Sponsoring → Stadionbetrieb & Zuschauer → Stadionausbau; Multiplayer hinten angestellt
- Falkenstein/Etat (29.11.2026): Etat-Unterschiede bleiben, ein Lauf darf sich auszahlen; Rollenversprechen, die der Kader nicht hergibt, wirken in Verhandlungen negativ
- Live-Spiel (29.11.2026): kein Eingreifen während des Spiels, damit der Online-Modus funktioniert; Fokus Darstellung, Kommentar-Ticker, Vorbericht, Three Stars
- Live-Spiel Darstellung (29.11.2026, nach Prototyp 1): Grundbild nur Drittel in Vereinsfarbe des Teams mit der Scheibe + Puck; Spieler nur in Szenen (große Chancen, Tore, Strafen), langsam, mit Kommentar Takt für Takt unter dem Eis; Tor mit viel „Trara“; Spielerbänke unter der Eisfläche weg, Einheit auf dem Eis oben neben den Strafbänken; Druckmeter unter der Eisfläche. Zeitlupe vor Toren verworfen (verrät das Tor, wirkte komisch)
- Stadion (M12a): 3 Platzbereiche, Spieltagsaktionen je Heimspiel, Catering Eigenbetrieb/Pächter, Zuschauer-Menge und -Stimmung wirken auf den Heimvorteil, Dauerkarten später
- Bilder (29.11.2026): Stimmungsbilder mit ChatGPT nach `bilder-liste.md`; fehlende Bilder vorerst als Platzhalter

## Arbeitsplan

Stand 29.11.2026, Reihenfolge von Matthias. Prio 1 (Positions-Malus), Prio 2 (Aufräumen, Lücken) und Prio 3 (Bilder, soweit ohne neue Funktionen möglich) sind erledigt.

### Fahrplan V1.0 / V1.1 (Entscheidung Matthias, 29.11.2026)

**Ausführlicher Arbeitsplan mit Teilschritten, Recherche zu DEL/Oberliga und offenen Fragen: `docs/arbeitsplan-v1.md` (Projekt: `arbeitsplan-v1.md`).**

**V1.0 – Abschluss in dieser Reihenfolge:**
1. ~~AP 1 – Kommentar-Katalog ausbauen~~ erledigt 29.11.2026
2. ~~AP 1 – Soundkulisse~~ Basis erledigt 29.11.2026 (Paket 2 mit weiteren Geräuschen folgt, sobald Matthias sie liefert)
3. ~~Hauptmenü~~ erledigt 29.11.2026
4. ~~Paket „Kleinkram“~~ erledigt 29.11.2026
5. **Mehrere Ligen** – als allerletzter Punkt der V1.0, zunächst nur 2 zusätzliche Ligen: eine **erste Liga** (nach DEL-Vorbild, über der heutigen Liga) und eine **dritte Liga** (nach Oberliga-Vorbild, **zweigleisig** Nord/Süd). Fantasienamen. Vorher klären: Anzahl Vereine je Liga, Auf-/Abstieg (Plätze, Relegation/Playoffs, Lizenz/Wirtschaftsprüfung wie in der DEL?), Modus der Oberliga (Hauptrunde je Staffel, gemeinsame Playoffs?), Etats und Spielerstärken je Liga, Transfers zwischen den Ligen, Ausländerregeln je Liga, Manager-Wechsel zwischen Ligen. **Technik beachten:** dreimal so viele Vereine/Spieler → Spielstand würde das `localStorage`-Limit (ca. 5 MB; heute schon ca. 2,2 MB) sprengen → Speicher vorher auf IndexedDB umstellen (passt zu den App-Leitplanken) oder fremde Ligen schlanker simulieren/speichern; Simulationszeit je Spieltag prüfen.

Damit ist V1.0 fertig.

**V1.1 – alles Übrige**, u. a.: Vorbericht und Three Stars, Sponsoren auf Bande/Eis im Live-Spiel, Stadionausbau (AP 2), Jugendarbeit (AP 3), Magazin „Eiszeit“, übrige Punkte aus dem Parking Lot. Genaue Reihenfolge der V1.1 vor Start mit Matthias festlegen.

### AP 1 – Spieldarstellung spannender machen (in Arbeit)

- **Ziel:** Das Live-Spiel fühlt sich an wie eine TV-Übertragung, ohne dass der Manager eingreift (der Online-Modus braucht vorab berechnete Spiele).
- **Stand (in `main` übernommen am 29.11.2026, Matthias: „gefällt mir sehr gut“):**
  - Engine zeichnet mit `keepEvents` den Ablauf auf (`result.replay`: Spielzustände je Schritt und Spieler auf dem Eis) – ohne Zufall, ohne Wirkung aufs Spiel, Fingerabdruck gleich, Test in `engine.test.ts`.
  - `apps/web/src/rinkShow.ts`: Zeitachse aus Ablauf und Ereignissen, Formations-Vorlagen, Schussorte, `bigChances` (xG ab `BIG_CHANCE_XG` 0,10 oder Abpraller, nicht geblockt), `unitsAt` (Reihe/Über-/Unterzahl), `pressureSeries` (Druckkurve).
  - `apps/web/src/scenes.ts`: Szenen für große Chancen, alle Tore und Strafen als Takte (Text + Positionen + Scheibe); Textbausteine `TXT` (2–4 Varianten je Takt); Passgeber bei Chancen ohne Tor und Gefoulte mit festem Pseudo-Zufall, bei Toren echte Vorlagengeber.
  - `components/LiveRink.tsx` (Grundbild Zone + Puck, Szenen, Tor-Show mit „TOOOR!“, Torlampe, Blitzen, Ringen), `components/PressureMeter.tsx`; Ablauf und Tempo in `LiveMatch.tsx` (Spieluhr hält während Szenen an; Tempo 20/40/120 Spielsekunden je Sekunde, auf Schnell nur Tor-Szenen; „Szene überspringen“). Normal ≈ 4½ Minuten je Spiel (≈ 12 Chancen, 7 Tore, 7 Strafen als Szenen).
- **Nächste Schritte:**
  1. ~~Feinschliff nach ersten Spielen~~ erledigt 29.11.2026: Torlinien in der Bande, Kommentar als Bauchbinde, am PC (ab 1100 px) Ticker rechts neben der Eisfläche und Statistik-Reiter darunter – alles ohne Scrollen sichtbar (Layout `.live-layout` in `04-match.css`)
  2. ~~Kommentar-Katalog ausbauen~~ erledigt 29.11.2026 (siehe Abschnitt „Kommentar-Katalog“ oben)
  3. Vorbericht vor dem Spiel und Three Stars danach (Bild `match/three-stars` liegt bereit)
  4. Sponsoren auf Bande und Eis im Live-Spiel (Logos und Vorlagen liegen bereit)
  5. **Sound** (Wunsch Matthias, 29.11.2026), nach dem Ticker, damit Töne zu den Ereignissen passen:
     - Klick-Sound beim Wechsel der Reiter (Hauptmenüpunkte), dezent
     - Spiel: Pfiff (Strafe, Abseits, Icing), Fangesänge und Hallenrauschen (lauter mit der Druckkurve), Torsirene, Torjubel, Pfiffe/Buhrufe der Fans, Schuss/Pfosten, Drittelsirene, Orgel-Einwürfe
     - leise Hintergrundmusik in den Menüs (abschaltbar, im Live-Spiel aus)
     - Technik: Dateien im Paket (MP3/OGG, klein, offline), zentrale Zuordnung analog `images.ts`; Ton erst nach erstem Klick (Browser-Regel); Einstellungen Lautstärke je Kanal (Klick, Spiel, Musik) und Stumm – später ins Hauptmenü
     - Quellen: selbst erzeugt (z. B. ElevenLabs Sound Effects, Musik-KI nur mit Nutzungsrechten) oder CC0; keine echten Torhymnen/Vereinslieder. Vorher Soundliste mit Prompts wie bei den Bildern (`bilder-liste.md`)
- **Prüfen:** Engine unverändert → `pnpm fingerprint` gleich; Bildschirmfotos am PC und Handy; Tempo-Stufen durchspielen.

### AP 2 – Meilenstein 12b: Stadionausbau

- **Ziel:** Der Verein kann die Halle ausbauen und so die zu große Nachfrage aus dem Stadionbetrieb (12a) in Einnahmen verwandeln.
- **Umfang:** Plätze je Bereich (Steh, Sitz, Business), Komfort, Logen, Bauzeit (z. B. über den Sommer), Finanzierung (Eigenmittel, Kredit, Zuschuss von Stadt oder Gesellschaftern); Baustellen-Bild liegt bereit.
- **Vorher klären:** Ausbaustufen fest oder frei? Einschränkungen während der Bauzeit? Wer bezahlt was?
- **Prüfen:** `npx tsx scripts/econ-check.ts 4 2026` (Auslastung und Heimvorteil), `pnpm sim seasons 10`.

### AP 3 – Jugendarbeit mit Investition (vorgemerkt 28.11.2026)

- **Ziel:** Mehr Geld in die Nachwuchsarbeit (Akademie, Jugendtrainer) bringt bessere Nachwuchsjahrgänge.
- **Umfang:** Investitionsstufen im Etat, Wirkung auf Anzahl und Potenzial der Talente (`core/youth.ts`, `data/youth.ts`), Anzeige beim Talenteabend.
- **Prüfen:** `pnpm sim seasons 10` (Ligastärke und Alter bleiben stabil).

### Laufend

- Nach jeder Änderung an Wirtschaft oder Events die Wirtschaftsprüfung laufen lassen; nach Engine-Änderungen `pnpm sim calibrate 10`.

## Parking Lot

**Paket „Kleinkram“** – erledigt 29.11.2026 (siehe oben). Neue Kleinigkeiten hier wieder sammeln.

**Grafik**
- Wappen-Upload bzw. Wappen-Platzhalter (10 Wappen in `images/crests/` liegen bereit)
- Trikot-Vorlagen Heim, Auswärts, Sonder (liegen bereit)
- Reserve-Logos aus Paket 12 als zusätzliche Sponsoren (eigene Fantasienamen wie Krümelquell, Voltquell)
- Sponsoren auf Ärmel und Helm
- Texturen

**Spiel**
- ~~Live-Spiel automatisch abschließen~~ erledigt 29.11.2026: `LiveMatch` bucht das Ergebnis selbst (`useBooking`, Prop `book`) – sobald das Spiel zu Ende ist (auch über „Zum Ergebnis“) und spätestens beim Verlassen der Seite (anderer Reiter, Hauptmenü). Die Spielseite bleibt danach offen, der Knopf heißt „Zurück zur Woche“ bzw. „Zurück zur Sommerpause“; gilt auch für Live-Testspiele. Zusammen mit `fix-saisonstart` (Hinweis auf das heutige Datum vor Saisonstart, Druckmeter ohne NaN) gemergt. Nicht abgedeckt: Browser während des Live-Spiels schließen.
- **Monatliche Ausgabe des Magazins „Eiszeit“** (Wunsch Matthias, 29.11.2026; fiktiver Name, „Eishockey News“ geht wegen realer Marke nicht): einmal im Monat in der Saison eine Ausgabe mit Titelgeschichte, Tabellenlage und Formkurven, Spieler und Torhüter des Monats, Top-Scorer, Aufsteiger/Absteiger der Woche, Gerüchte vom Markt, Verletzungen, Zuschauer-Rekorde, ein paar Stories aus den Vereinen (auch aus Events), Interview-Zitat. Baut auf der Saisonvorschau in `preview.ts` auf; Bilder `media/zeitung-hintergrund` und `media/interview-zone` liegen bereit; Ausgaben im Archiv nachlesbar.
- **Hauptmenü** (Wunsch Matthias, 29.11.2026): eigener Einstieg über einen Knopf „Hauptmenü“ in der Reiterleiste unten und/oder Klick auf das Logo oben links. Inhalt: Neues Spiel, Spielstand speichern/herunterladen, Spielstand laden, Datenwerkstatt (Editor), später Einzelspieler/Multiplayer und weitere Einstellungen. Die Punkte ziehen aus Verein › Spielstand dorthin um (passen dort nicht hin).
- Verletzung mitten im Spiel mit Ticker-Meldung und Szene im Live-Spiel (braucht Engine-Änderung, verändert Ergebnisse – vorerst geparkt, Matthias 29.11.2026)
- Zuschauer und Stimmung im Live-Ticker
- Rivalitäten in der Datenwerkstatt
- Sponsoren mit Bedingungen
- Lizenzverfahren für den Aufstieg (wirtschaftliche Prüfung wie in DEL/DEL2) – in V1.0 bewusst weggelassen, Auf-/Abstieg rein sportlich (Matthias, 29.11.2026)
- Testspiele gegen Gäste oder Turniere
- Transfermarkt in der Sommerpause

**Beobachten**
- Kalibrierung: Ein-Tor-Spiele und Verlängerungen am unteren Rand, Corsi > 2:1 noch über 5 %
- Wirtschaft: seit den KI-Events höhere Gewinne der Vereine (490–560 statt 285–350 T€), Auslastung 80–81 % (Ziel 75–80 %); bei Bedarf Sponsorenbeträge leicht senken
- Falkenstein: in einer Testwelt (Startwert 5) auffällig wenige Verletzte, Ursache ungeklärt

**Später**
- **Ganz am Ende:** Spielen ohne Browser – zuerst installierbare Web-App (PWA, offline), danach Desktop-App mit Tauri (Spielstände als Dateien, löst auch das `localStorage`-Limit von ca. 5 MB; Spielstand heute schon ca. 2,2 MB). Bis dahin gelten die Leitplanken in `CLAUDE.md` (Entscheidung Matthias, 29.11.2026). Aufräumpunkt dazu steht im Paket „Kleinkram“.
- mehrere Spielstände
- Manager-Karriere mit Vereinswechsel (auch nach Entlassung)
- Entwicklung der Charakterzüge über die Karriere
- Ligensystem mit mehreren Ligen → vorgezogen in V1.0 (Schritt 5)
- Multiplayer (Server, Accounts, private Ligen)

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf einem eigenen Zweig, danach Merge in `main` (Deploy läuft automatisch).
- Vor jedem Commit `pnpm typecheck && pnpm test`; Regeln und Aufbau in `CLAUDE.md`.
- Am Ende jeder Sitzung dieses Dokument aktualisieren (Projekt `uebergabe-stand.md` und Kopie `docs/uebergabe.md` im Repo).
- Bilder: Listen und ChatGPT-Prompts in `bilder-liste.md` und `bilder-paket-2.md`; neue Bilder über `images.ts` zuordnen.
