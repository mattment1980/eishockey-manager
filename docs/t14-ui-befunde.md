# T-14 Schicht 9 – Befundliste Oberfläche

Auftrag: `docs/t14-schicht9-startprompt.md` · Konzept: `docs/t14-testkonzept.md`, Schicht 9 · Zweig `t14-ui`

## Kopf

- **Geprüfter Code-Stand:** `4149883` (main, 16.12.2026)
- **Datum:** Beginn 16.12.2026, erster Prüfdurchgang 17.12.2026 (veröffentlichte Seite, eingebauter Browser, 1004 px und 390 px)
- **Stand der Prüfung:** Durchgang 1 fertig – alle Hauptreiter und Unterseiten in „Saisonmitte“ (groß und Handy), dazu Playoffs, Krise/Liga 3, Sommer Phase 0/2/3/4, Live-Spiel, Spielerprofil, Vereinsblatt, Verhandlung. **Noch offen:** Euphorie, Wechselfrist (Markt), Sommer Phase 1/5/6, Datenwerkstatt, Einstellungen/Hilfe, Seiten-Touren (34), Handy für Fenster und Live-Spiel.
- **Messung je Seite:** neben dem Foto ein Prüfskript im Browser (abgeschnittene Texte, Überlauf, Schrift unter 10 px, Kontrast unter 4,5:1, runde Ecken außerhalb Wappen/Porträts/Punkte).

### Spielstände

Erzeugt mit `npx tsx scripts/t14-spielstaende.ts` (Zweig `t14-ui`, nur Labor, Startwert 1), geladen über Hauptmenü › Spiel laden. Ablage auf dem Laptop: `Documents\phm\t14-ui\spielstaende\`.

| Datei | Zustand | Datum | Verein (Liga) | Ruhe | Serie | Kader |
|---|---|---|---|---|---|---|
| `01-saisonstart-liga1` | neues Spiel, vor dem 1. Spieltag | 01.08.2026 | Stuttgart Hengste (1) | 24 | 0 | 25 |
| `02-saisonmitte-liga1` | Saisonmitte | 13.12.2026 | Stuttgart Hengste (1) | 51 | +3 | 25 |
| `03-wechselfrist-liga3` | Woche vor der Wechselfrist (zugleich Krise) | 10.01.2027 | Wilhelmshaven Seeteufel (3 Nord) | −48 | −24 | 25 |
| `04-playoffs-liga1` | Playoffs, eigene Serie läuft | 24.03.2027 | Stuttgart Hengste (1) | 63 | +5 | 25 |
| `05-sommer-0-end` … `05-sommer-6-preseason` | je eine Sommerphase (Saisonende, Bilanz, Exit-Gespräche, Sommerpause, Saisonwechsel, Trainingslager, Vorbereitung) | 23.05.–26.08.2027 | Stuttgart Hengste (1) | 40–63 | – | 20–25 |
| `06-krise-liga3` | Krise: Pleitenserie, Ruhe tief | 27.12.2026 | Wilhelmshaven Seeteufel (3 Nord) | −46 | −20 | 25 |
| `07-euphorie-liga1` | Euphorie: Siegesserie, Ruhe hoch | 13.11.2026 | Stuttgart Hengste (1) | 52 | +11 | 25 |
| `08-kader-nach-abgaengen` | kleinster Kader im Sommer (gleicher Stand wie Phase 4) | 01.08.2027 | Stuttgart Hengste (1) | 40 | – | 20 |

Ruhe: −100 … +100 (Wortstufen „unruhig“ ab −45, „harmonisch“ ab 50). Serie: + Siege, − Niederlagen in Folge.

### Gesamturteil je Bereich (vorläufig nach Durchgang 1)

- **Stimmigkeit:** Der TV-Look trägt auf allen großen Seiten; Kacheln, Unterreiter und Tabellen sind einheitlich. Ausreißer: runde „?“-Knöpfe, Browser-Dialoge, zwei Umschalter-Stile, Kopf von Taktik und Woche anders gebaut.
- **Hierarchie:** Gut, wo es eine klare Hauptaktion gibt (Woche, Verhandlung). Schwach bei Alarmzuständen (Vorstand 0 % sieht aus wie ein normaler Wert) und bei seltenen harten Aktionen an prominenter Stelle (Suspendieren).
- **Lesbarkeit:** Am großen Bildschirm gut; Kleinschrift 8,5–9,9 px an einzelnen Stellen. Kürzel (HBL, NUE) auch dort, wo Platz für Namen wäre.
- **Zustände:** Leere Zustände haben fast überall einen erklärenden Satz. Nach dem Laden stapeln sich Fenster; Playoffs vor Beginn leer.
- **Rückmeldung:** Eingaben reagieren sichtbar; Ausnahme: Live-Spiel lässt sich ohne Rückfrage verlassen, Ergebnis kommt ohne Bericht (UI-004).
- **Bedienwege:** Aufstellung, Training, Vertrag, Spieltag je 1–2 Klicks. Sackgasse: Agentenanruf „Verhandeln“ (UI-001).
- **Texte:** Deutsch und einheitlich; zwei Verstöße gegen „keine Prozentwirkungen“ (Zuschauer, Medizin). Spieltagszählung in Liga 3 dreifach.
- **Handy:** Der größte Brocken. Kader und Reihen sind auf 390 px kaum bedienbar (Namen gekürzt, Symbole über Text), Kopf ohne Wort „Weiter“, Reiterleiste mit 10 Reitern in 9,6 px.
- **Touren:** noch nicht geprüft.

### Zählung

| Schwere | offen | in Arbeit | behoben | im Backlog | verworfen | gesamt |
|---|---|---|---|---|---|---|
| A | 0 | 0 | 7 | 0 | 0 | 7 |
| B | 14 | 0 | 3 | 0 | 0 | 17 |
| C | 23 | 0 | 7 | 0 | 1 | 31 |
| **gesamt** | **37** | 0 | **17** | 0 | **1** | **55** |

## Befunde

Schwere: A stört das Spiel · B sieht unfertig aus · C Feinschliff. Aufwand S/M/L. Bilder unter `Documents\phm\t14-ui\<Datum>\` (Durchgang 1: `2026-12-17`; Vorher/Nachher von Block 1: `2026-12-17\block1\`, gerechnet mit Chrome in der Cloud, 390 × 844 und 1004 × 906).

**Entscheidung Matthias 17.12.2026:** alle Befunde beheben; Bau auf Zweig `t14-ui-fix` parallel zu H1, Deploy nach H1. Block 1 (alle A-Befunde) und Block 2 (Texte) fertig; Fotos `2026-12-17\block1\`, `\block2\`. Geräte: 1004 = Browserbereich am Laptop (1004 × 906), 390 = Handybreite.

| Nr. | Ansicht | Zustand und Gerät | Befund | Schwere | Vorschlag | Bild | Entscheidung | Status |
|---|---|---|---|---|---|---|---|---|
| UI-001 | Agentenanruf, Probetraining-Ende – `components/Z5Windows.tsx` | jeder Anruf | „Verhandeln“ öffnet kein Verhandlungsfenster (P-24 **B-16**) | A | `useZ5Window` merkt sich den Verhandlungsspieler selbst (Option A in B-16), S | – | Matthias 17.12.: beheben | behoben (Block 1, `t14-ui-fix` 08f97f3; Deploy nach H1) |
| UI-002 | Live-Spiel – `components/LiveRink.tsx`, `rinkShow.ts` | Unterzahl | Zu wenige Spieler auf dem Eis dargestellt (2 gegen 3 bei 4 gegen 5) (P-24 **B-17**) | A | Fehler in der Darstellung suchen, Engine liefert richtig, S | – | Matthias 17.12.: beheben | behoben (Block 1: Mitspieler übereinander 1.525 → 11 von 2.144 Takten) |
| UI-003 | Live-Spiel – `rinkShow.ts`, `choreo/` | Pass und Schuss | Puck fliegt auf einer Kurve (P-24 **B-18**) | A | Glättung nur für den geführten Puck, S | – | Matthias 17.12.: beheben | behoben (Block 1) |
| UI-004 | Live-Spiel – `App.tsx` (Reiterleiste), `components/LiveMatch.tsx` | Saisonmitte, 1004 | Über das Menü verlässt man das laufende Spiel (P-24 **B-19**); bestätigt 17.12.: Klick auf „Verein“ mitten im 1. Drittel, zurück in der Woche ist das Spiel fertig (2:6), ohne Bericht oder Hinweis | A | Reiter und Menü während des Live-Spiels sperren, S | `UI-004-live-verlassen-ueber-reiter-saisonmitte-1004.png`, `UI-004-live-verlassen-ergebnis-saisonmitte-1004.png` | Matthias 17.12.: beheben | behoben (Block 1: 8 Reiter gesperrt, Klick bleibt im Spiel) |
| UI-005 | Live-Spiel – Szenenstart (`choreo/`) | Szenenbeginn | Spieler stehen zu Szenenbeginn im Abseits (P-24 **B-20**) | A | Startpositionen gegen die blaue Linie prüfen, S–M | – | Matthias 17.12.: beheben | behoben (Block 1: Abseits-Takte 34 → 0) |
| UI-006 | Kader › Kader – `views/squad/Roster.tsx` | Browser | Symbole in der Spielerzeile nicht sauber ausgerichtet (P-24 **B-22**) | B | Größe und Grundlinie der Symbole vereinheitlichen, S | – | offen | offen (Backlog B-22) |
| UI-007 | Staff – `views/staff/StaffView.tsx` | eigene Staff-Liste | Sportdirektor steht vor dem Cheftrainer, fehlt in `ORDER` (P-24 **B-24**) | B | in `ORDER` nach dem Cheftrainer aufnehmen, XS | – | offen | offen (Backlog B-24) |
| UI-008 | Staff – `views/staff/StaffView.tsx` | Co-Trainer, Zeugwart | „Disziplin – weniger Strafen“ steht auch dort, wo sie nicht wirkt (P-24 **A-52**) | C | Text anpassen (Entscheidung Matthias), XS | – | offen | offen (Backlog A-52) |
| UI-009 | Symbole Form, Moral, Fitness – mehrere Ansichten | alle | Emojis statt eigener Zeichen im TV-Look (**A-47**) | B | eigene Symbole, S | – | offen | offen (Backlog A-47) |
| UI-010 | `views/offseason/ExitTalks.tsx` | – | Datei wird nirgends eingebunden; Exit-Gespräche laufen über `components/summer/ExitWindow.tsx` | C | toten Rest entfernen, XS | – | offen | offen |
| UI-011 | Kader › Kader – `views/squad/Roster.tsx` | Saisonmitte, Handy 390 | Spielerzeile zerfällt: Vor- und Nachname umbrochen, Zustandssymbole liegen über dem Namen, Infozeile auf „3…“ gekürzt (Alter, Nation, Marken unsichtbar) | A | eigene Handy-Zeile: Name einzeilig, Infos darunter, Symbole hinter die Werte, M | `UI-011-kader-saisonmitte-390.png` | Matthias 17.12.: beheben | behoben (Block 1) |
| UI-012 | Reihen – `views/lineup/Lineup.tsx` | Saisonmitte, Handy 390 | Namen in den Reihen auf 3–5 Zeichen gekürzt („T. Lin“, „M. Ludw“), Symbole überdecken den Namen; Spielerliste steht vollständig über den Reihen (weiter Weg beim Ziehen) | A | Handy: Symbole kleiner/hinter Wert, Nachname vollständig, Spielerliste einklappbar oder als Auswahl beim Tippen auf eine Position, M | `UI-012-reihen-saisonmitte-390.png` | Matthias 17.12.: beheben | behoben (Block 1) |
| UI-013 | Verein › Zuschauer – `views/club/Stadium.tsx` | Saisonmitte, 1004 | Chips mit Prozentwirkungen („Tabellenplatz 2 +8 %“, „Form +1 %“, „Sonntag +4 %“ …) und „schwankt um bis zu ±5 %“ – verstößt gegen „keine Prozentwirkungen“ | B | Wirkung als Pfeil/Wort (stärkt, leicht, bremst) wie auf der Sponsorenseite, S | `UI-013-zuschauer-saisonmitte-1004.png` | Matthias 17.12.: beheben | behoben (Block 2: Worte statt Prozent) |
| UI-014 | Staff – `views/staff/StaffView.tsx` | Saisonmitte, 1004 | Medizinische Abteilung zeigt Prozentwirkungen (Verletzungsrisiko −18 %, Ausfallzeiten −15 %, Rückfälle −22 %) | B | Stufenwort statt Prozent (z. B. „deutlich weniger“), S | `UI-014-staff-saisonmitte-1004.png` | Matthias 17.12.: beheben | behoben (Block 2) |
| UI-015 | Laden / Spielbeginn – `components/Tour.tsx`, `FirstHints.tsx`, `NewsDigest.tsx`, Eiszeit-Fenster | Saisonmitte, 1004 | Nach dem Laden liegen Fenster übereinander: Tour „Willkommen“, dann Eiszeit-Fenster und Co-Trainer-Tipp gleichzeitig, danach weiterer Tipp | B | eine Warteschlange: immer nur ein Fenster, Tipps erst nach Tour und Meldungen, S–M | `UI-015-laden-fenster-saisonmitte-1004.png` | offen | offen |
| UI-016 | Reihen – `views/lineup/Lineup.tsx` | Saisonmitte, 1004 | Spielerliste links bricht um: Stärkewert rutscht in eine zweite Zeile, Frischebalken mal neben, mal unter dem Namen | B | Zeile fester aufbauen (Wert rechts bündig, Balken unter dem Namen), S | `UI-016-reihen-saisonmitte-1004.png` | offen | offen |
| UI-017 | Kopf – `components/Header.tsx` | Saisonmitte, Handy 390 | Hauptknopf „Weiter“ nur als „▸“ ohne Wort; Unterzeile „Hockey-Bundesliga · Saison 202…“ abgeschnitten | B | Wort „Weiter“ behalten (Kontostand kürzen), Unterzeile kürzen statt abschneiden, S | `UI-017-kopf-saisonmitte-390.png` | offen | offen |
| UI-018 | Spielerprofil – `components/PlayerProfile.tsx` | Saisonmitte, Handy 390 | Kennzahlenreihe (Kondition, Frische, Form, Moral) läuft rechts aus dem Bild, Moral halb sichtbar | B | auf dem Handy 2 × 2 Kacheln, S | `UI-018-spielerprofil-saisonmitte-390.png` | offen | offen |
| UI-019 | Kader › Kabine – `components/CabinMap.tsx` | Saisonmitte, Handy 390 | Kabinenkarte winzig, Namen unlesbar | B | auf dem Handy zoombar oder als Liste (Gruppen, Spannungen), M | `UI-019-kabine-saisonmitte-390.png` | offen | offen |
| UI-020 | Kader › Kabine – `components/CabinMap.tsx` | Saisonmitte, 1004 | Namen in der Mitte überlappen; zwei Spieler gleichen Nachnamens nicht unterscheidbar („Halten die Kabine zusammen: Gruber, Gruber, Meinert, Meinert“) | B | Initiale bei gleichem Nachnamen, Beschriftung gegen Überlappung verschieben, S | `UI-020-kabine-saisonmitte-1004.png` | offen | offen |
| UI-021 | Kader › Markt – `views/squad/Market.tsx` | Saisonmitte, 1004 | Linke Vereinsliste schneidet Namen ab (Garmisch-Partenkirchen Lawinen, Tübingen Neckarfüchse); grauer Standard-Scrollbalken; große Leerfläche zwischen den Hinweisen oben | B | Spalte breiter oder Kurzname mit Tooltip, Scrollbalken im TV-Stil, Hinweise zusammenfassen, S | `UI-021-markt-saisonmitte-1004.png` | offen | offen |
| UI-022 | Nachwuchs › Kader – `views/youth/YouthView.tsx` | Saisonmitte, 1004 | Kopf ohne Stimmungsbild (nur Verlauf); Spieler M. Schröder ohne Gesicht (leerer Kreis) | B | Bild zuordnen (`images.ts`), fehlendes Gesicht prüfen (`FACES`), S | `UI-022-nachwuchs-kader-saisonmitte-1004.png` | offen | offen |
| UI-024 | Verein › Übersicht – `views/club/Overview.tsx` | Krise Liga 3, 1004 | Vorstand 0 % steht orange wie ein normaler Wert; kein Warnhinweis, kein „was tun“ | B | Alarmstufe (rot, Hinweiszeile mit Ursache und Weg), S | `UI-024-verein-uebersicht-krise-1004.png` | offen | offen |
| UI-025 | Kopf, Woche, Laufband – `Header.tsx`, `views/matchday/Week.tsx` | Krise Liga 3 (zwei Staffeln), 1004 | Drei Spieltagszählungen nebeneinander: Kopf „Spieltag 26 von 44“, Woche „Spieltag 31“/„Spieltag 30“, Laufband „25. Spieltag“ | B | eine Zählung für den Manager (eigene Spiele), Ligaspieltag nur in der Liga-Ansicht, S | `UI-025-woche-krise-liga3-1004.png` | Matthias 17.12.: beheben | behoben (Block 2: eine Zählung aus Sicht des Vereins) |
| UI-027 | Verein › Sponsoren – `components/SponsorLogo.tsx` | Krise Liga 3, 1004 | Name eines Sponsorlogos („Wilhelmshavener Versicherungsverein“) Kontrast 1,2:1 – unlesbar | B | Schriftfarbe aus Logo-Hintergrund ableiten, XS | `UI-027-sponsoren-krise-liga3-1004.png` | offen | offen |
| UI-028 | Stadion & Gelände › Vereinsgelände – `views/club/Grounds.tsx` | Saisonmitte, 1004 | Rechte Spalte „Ausgewählt: Geschäftsstelle“ sieht aus wie eine dritte Baukarte (doppelt); „Geschäftsstelle“ heißt auch der Reiter mit den Abteilungen | B | Auswahl als Seitenfeld deutlich absetzen; Gebäude umbenennen (z. B. „Verwaltungsgebäude“), S | `UI-028-gelaende-saisonmitte-1004.png` | offen | offen |
| UI-023 | Nachwuchs › Kooperation – `views/youth/Coop.tsx` | Saisonmitte, 1004 | Dasselbe Akademie-Bild zweimal untereinander (Kopf und Bildband) | C | Bildband weglassen oder anderes Motiv, XS | `UI-023-kooperation-saisonmitte-1004.png` | offen | offen |
| UI-026 | Live-Spiel – `components/LiveMatch.tsx` (Druckkurve) | Saisonmitte, 1004 | Beschriftung „STR“ der Druckkurve Kontrast 1,2:1 | C | Vereinsfarbe aufhellen oder Schild hinterlegen, XS | `UI-026-live-szene-saisonmitte-1004.png` | offen | offen |
| UI-029 | „?“-Knöpfe – `bc-help` (Kopf, Seitenkopf) | alle | Knöpfe rund (50 %) – TV-Look: rund nur Wappen, Porträts, Punkte | C | eckig wie die übrigen Knöpfe, XS | `UI-030-kopf-saisonmitte-1004.png` | offen | offen |
| UI-030 | Kopf/Laufband – `components/Header.tsx` | Saisonmitte, 1004 | Laufband „26. Spieltag“ (Ergebnisse), Kopf „Spieltag 27 von 52“ | C | Laufband „Ergebnisse 26. Spieltag“, XS | `UI-030-kopf-saisonmitte-1004.png` | Matthias 17.12.: beheben | behoben (Block 2: „Ergebnisse 26. Spieltag“) |
| UI-031 | Alle Seiten – `styles/base.css` | 1004 | Seiten ohne Scrollbalken (Special Teams, Matchups) sind breiter; Kopf und Inhalt springen beim Wechsel | C | `scrollbar-gutter: stable`, XS | `UI-031-taktik-special-saisonmitte-1004.png` | offen | offen |
| UI-032 | Reihen/Taktik – `App.tsx`, `views/lineup/Tactics.tsx` | 1004 | Umschalter Reihen/Taktik über dem Seitenkopf (sonst Unterreiter darunter); Taktik-Kopf: Titel immer „Taktik“, Unterseite als Kicker | C | Umschalter in die Unterreiterzeile, Kopf wie andere Seiten, S | `UI-032-taktik-saisonmitte-1004.png` | offen | offen |
| UI-033 | Taktik › Regeln – `views/lineup/Rules.tsx` | 1004 | „Löschen“ gleich gewichtet wie „Bearbeiten“ | C | Löschen als leiser Knopf, Rückfrage im Spiel-Stil, XS | `UI-033-taktik-regeln-saisonmitte-1004.png` | offen | offen |
| UI-034 | Training – `views/training/Training.tsx` | 1004 | Kurz-Trainingslager: Knopf „Buchen · 30.000 €“ sieht aus wie ein Schild, nicht wie ein Knopf | C | als Knopf gestalten, XS | `UI-034-training-saisonmitte-1004.png` | offen | offen |
| UI-035 | Woche – `components/Header.tsx`, `views/matchday/Matchday.tsx` | 1004 | Kopfzeile verliert auf der Wochenseite „Weiter“, „?“ springt nach rechts | C | Platz im Kopf gleich halten, XS | `UI-035-woche-saisonmitte-1004.png` | offen | offen |
| UI-036 | Liga, Scouting – `views/league/League.tsx`, `views/squad/Scouting.tsx` | 1004 | Ligen als Kürzel (HBL, HBL2, OL Nord), Vereine in Tabellen nur als Kürzel, obwohl Platz ist; Reiter „Statistiken“ zeigt die Liga | C | ab Desktopbreite Kurzname statt Kürzel; Reitername „Liga“ prüfen, S | `UI-036-liga-tabelle-saisonmitte-1004.png` | offen | offen |
| UI-037 | Liga › Playoffs – `views/league/League.tsx` | Saisonmitte und Playoffs, 1004 | Vor Beginn nur ein Satz; danach Serien als lange Liste, kein Baum, rechte Hälfte leer | C | Vorschau nach aktuellem Stand; Baum mit zwei Spalten, M | `UI-037-liga-playoffs-saisonmitte-1004.png` | offen | offen |
| UI-038 | Liga › Eiszeit – `views/league/League.tsx` | 1004 | Ausgabe 2 und 3 mit gleichem Titelbild | C | Titelbild je Ausgabe wechseln, XS | `UI-038-eiszeit-saisonmitte-1004.png` | offen | offen |
| UI-039 | Nachwuchs › Übersicht/Tabellen – `views/youth/YouthView.tsx` | 1004 | Teamzeilen uneinheitlich („Stufe 1, Platz 12/12“ / „2. Deutsche Nachwuchsliga U15, Platz 12/13“ / „U13 · Region Süd 3“); Tabellen: großes Bild schiebt Tabelle unter den Rand, Team-Spalte weit vom Rang | C | eine Zeilenform; Bild kleiner, Spalten enger, S | `UI-039-nachwuchs-tabellen-saisonmitte-1004.png` | offen | offen |
| UI-040 | Hauptmenü – `views/menu/MainMenu.tsx` | 390 und 1004 | Einträge sind keine Knöpfe (Tastatur, Screenreader); „Mehrspieler · bald“ so laut wie echte Einträge | C | `button` statt `div`; gesperrter Eintrag gedämpft, XS | `UI-040-hauptmenue-saisonmitte-390.png` | offen | offen |
| UI-041 | Reiterleiste, Unterreiter – `App.tsx`, `guide.tsx` | Handy 390 | 10 Reiter mit 9,6 px Beschriftung; Unterreiter scrollen waagerecht, aktiver wird nicht ins Bild gerollt („Stadion & Gelä…“) | C | aktiven Unterreiter einrollen, Verlauf am Rand als Hinweis; Reiter bündeln prüfen, S | `UI-041-unterreiter-saisonmitte-390.png` | offen | offen |
| UI-042 | Finanzen, Markt, Woche | Handy 390 | Plantabelle: Spalten Plan/Vorjahr erst nach Wischen sichtbar; Markt: Infozeile abgeschnitten („läuft aus…“, Angebote fehlen); Woche: senkrechte „Feed“-Laschen liegen über den Tageskarten | C | Hinweis/Verlauf bei Wisch-Tabellen, Infozeile umbrechen, Laschen außerhalb der Karten, S | `UI-042-woche-saisonmitte-390.png` | offen | offen |
| UI-043 | Spielerprofil – `components/PlayerProfile.tsx` | 1004 | „Suspendieren …“ gleich unter dem Kopf; Kleinschrift 8,5 px („Ziel 84“, „müde“); Entwicklung „seit Saisonbeginn“ nur leere Linie; Spalte „Sterne 5 · 1 · 5“ unklar; am Fensterende scrollt die Seite dahinter weiter | C | harte Aktionen nach unten, Mindestschrift 10 px, leere Kurve mit Satz, Spaltenkopf erklären, `overscroll-behavior: contain`, S | `UI-043-spielerprofil-saisonmitte-1004.png` | offen | offen |
| UI-044 | Spielerprofil fremder Spieler – `components/PlayerProfile.tsx` | 1004 | Einschätzung als Zeichen „~“ in der Wertungsplakette | C | Wort oder Spanne statt Tilde, XS | `UI-044-spielerprofil-fremd-saisonmitte-1004.png` | offen | offen |
| UI-045 | Liga › Tabelle – `views/league/League.tsx` | 1004 | Vereinsblatt öffnet nur über das kleine Kürzel, nicht über die Zeile | C | ganze Zeile klickbar, XS | – | offen | offen |
| UI-046 | Hauptmenü › Spiel laden – `views/menu/MainMenu.tsx` | 1004 | Rückfrage beim Überschreiben als Browser-Dialog (Windows-Stil); wird er weggeklickt, passiert nichts ohne Meldung | C | Rückfrage im Spiel-Stil, S | – | offen | offen |
| UI-047 | Live-Vorbericht – `components/MatchInfo.tsx` | Saisonmitte, 1004 | „Duelle der Saison 1:4 · 0:5 (aus Sicht LAN)“ – Sicht des Gegners statt des eigenen Vereins | C | immer aus Sicht des Managers, XS | `UI-047-live-vorbericht-saisonmitte-1004.png` | Matthias 17.12.: beheben | behoben (Block 2) |
| UI-048 | Saisonabschlussfeier – `views/offseason/SeasonFinale.tsx` | Sommer Phase 0, 1004 | Beschriftung „Linien: Platz 1, 6, 10“, Linien nicht sichtbar; Geld als „+5.632 T€“ (sonst volle Euro) | C | Linien zeichnen oder Satz streichen; Geldformat einheitlich, XS | `UI-048-saisonabschlussfeier-sommer0-1004.png` | Matthias 17.12.: beheben | behoben (Block 2: Linien sichtbar, Euro) |
| UI-049 | Exit-Gespräch – `components/summer/ExitWindow.tsx` | Sommer Phase 2, 1004 | „12,8 → 12,8 −0,1“ (Rundung widersprüchlich), Note „3,59“ ohne Beschriftung; Fenster wächst beim Einblenden sprunghaft | C | Differenz aus gerundeten Werten, Note beschriften, Höhe vorab reservieren, S | `UI-049-exitgespraech-sommer2-1004.png` | Matthias 17.12.: beheben | teilweise behoben (Block 2: Differenz und Note); das Wachsen des Fensters ist der gewollte Ablauf (Antworten erscheinen nach der Bewertung) |
| UI-050 | Saisonabschlussfeier – `components/summer/TerminHost.tsx` | Sommer Phase 2 und 3, 1004 | Feier öffnet in späteren Phasen erneut als erstes Fenster, obwohl „Entscheidungen bis 1. Juni“ vorbei; dort „Zuschauerschnitt 13.124 (101 %)“ (Phase 0: 99 %). Spielstände vom Skript, Termine nie beantwortet – prüfen, ob „danach übernimmt der Standard“ greift | C | Ursache prüfen (evtl. Logik → Backlog), S | `UI-050-saisonabschlussfeier-sommer2-1004.png` | Matthias 17.12.: beheben | teilweise behoben (Block 2: Zuschauerschnitt ohne falsche Auslastung); erneutes Öffnen der Feier kommt aus den Skript-Spielständen ohne Antworten – Prüfung im zweiten Durchgang mit echt gespieltem Sommer |
| UI-051 | Kader › Kabine – `components/CabinMap.tsx` | Krise Liga 3, 1004 | „Kabine angespannt“, die Karte sagt aber „noch keine Spannungen bekannt – die Mannschaft lernt sich gerade kennen“ (im Dezember) | C | Text an den Kenntnisstand anpassen („Spannungen spürbar, Ursachen noch unklar“), XS | `UI-051-kabine-krise-liga3-1004.png` | Matthias 17.12.: beheben | behoben (Block 2) |
| UI-052 | Sommerpläne – `components/summer/PlanWindow.tsx` | Sommer Phase 3, 1004 | Spalte „Saison +0,1“ ohne Erklärung | C | Spaltenkopf mit Tooltip, XS | `UI-052-sommerplaene-sommer3-1004.png` | Matthias 17.12.: beheben | behoben (Block 2) |
| UI-053 | Kader, Reihen – Verletzungsmarke `inj-badge` | 1004 | Verletzt-Symbol ✚ 9,3 px, Kontrast 3,8:1 | C | mit A-47 (eigene Symbole) lösen, XS | `UI-053-kader-saisonmitte-1004.png` | offen | offen |
| UI-054 | Woche im Sommer – `views/matchday/SummerWeek.tsx` | Kader nach Abgängen (01.08.), 1004 | Tageskarten Mo–Sa leer und groß | C | leere Tage schmal oder mit Hinweis („Urlaub“), XS | – | offen | offen |
| UI-055 | Kader, Reihen – Frischebalken `components/Load.tsx` (`FitnessBar`) | alle | Tooltip beginnt mit „$Frische zum nächsten Spiel …“ (Dollarzeichen aus der Vorlage) | C | `$` streichen, XS | – | – | verworfen – kein Fehler: im Code steht `${…}`, Fehllesung bei der Durchsicht |
