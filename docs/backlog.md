# Backlog – einzige Liste offener Punkte

Stand: 02.12.2026 · Erledigtes steht im `CHANGELOG.md`, Konzepte in den Fachdokumenten bzw. im Claude-Projekt.

## Regeln (Entscheidung Matthias 30.11.2026)

- **Eine Liste:** nur diese Datei. Konzeptdokumente enthalten nur Konzept und Entscheidungen; „Offen“-Abschnitte wandern hierher. `docs/uebergabe.md` verweist nur auf Fach 1. Erledigtes → `CHANGELOG.md` (hier streichen).
- **Feature-Pause (Matthias 01.12.2026):** bis auf Weiteres nur Fehlerbehebung und Verbesserungen am Bestehenden; neue Funktionen (L-02, S-01, S-02, G-02, G-03 und die Ideen-Fächer) ruhen.
- **Nur Entwicklung des Spiels:** Tests mit Testspielern (Auswahl, Termin, Ablauf) plant Matthias separat – nicht Teil dieser Liste.
- **Eintrag = eine Zeile:** `Kennung · Titel · Größe (S/M/L) · Verweis`. Kennungen bleiben fest, auch wenn ein Punkt das Fach wechselt; neue Kennung = nächste freie Nummer im Bereich.
- **Bereiche:** W Wirtschaft · L Live-Spiel · E Events · S Spiel/Kader/Markt · M Spielsimulation (Engine, Fitness, Form) · G Grafik/Sound · T Tutorial/UX · X Technik/Doku
- **Fächer und Priorität:** 1 Jetzt → 2 Offene ToDos/Issues (Prio 1) → 3 Balancing-Issues (Prio 2) → 4 Als Nächstes → 5 Ideen bald → 6 Ideen später → 7 Beobachten → 8 Wartet auf Matthias. Balancing-Issue = Spiel funktioniert, wirkt aber unrealistisch; Vorgehen: erst messen (Kennzahl + Zielwert), dann Stellschraube drehen. Balancing und Issues gelten als Verbesserung am Bestehenden (auch während der Feature-Pause).
- **Ablauf:** Ende jeder Sitzung → neue Punkte einsortieren. Start jeder Lieferung → kurze Triage mit Matthias: was rückt von 5 nach 4, von 4 nach 1, was fliegt raus.
- **Parallel arbeiten:** Nur eine Sitzung baut an Spiellogik. Reine Inhaltslieferungen (Bilder, Sounds) dürfen parallel auf eigenem Zweig ab `main` laufen, wenn sie nur eigene Dateien plus Zuordnung (`images.ts`/`sound.ts`) und eine Zeile im `CHANGELOG.md` berühren; Backlog und Übergabe pflegt dann die Haupt-Sitzung.

## 1 · Jetzt (höchstens 3, mit „fertig, wenn …“)

Leer – T-18 + S-21 online 02.12.2026 (siehe CHANGELOG); nächste Triage.

Danach (Triage 02.12.2026): **W-14** Zuschauer/Hallenmiete als eigene Lieferung.

## 2 · Offene ToDos / Issues

**Aus Matthias' eigenem Test (2 Saisons, 30.11.2026)**
- **X-04** Feste Zahlen aus Engine (`engine/shots.ts`, `phases.ts`, `modifiers.ts`), Entwicklung (`development.ts`), Spielerpräferenzen (`market/valuation.ts`), Training (`training.ts`), Weltgenerator (`data/generator.ts`) nach `config/` – nur, wenn dort gedreht werden soll · M

**Aus Matthias' Test (01.12.2026)**
- **W-14** Große Hallen bleiben leer, Playoffs nicht voller als die Hauptrunde (Matthias: Hamburg, Fanbasis 98, 14.100 Plätze, normale Preise → Ø 7.900, Spiel 7 Playoffs < 8.000) · M · Befund (01.12.2026, `core/stadium/demand.ts`): (1) Fanbasis ist auf 100 gedeckelt, der Generator setzt sie aus Kapazität/80 (`data/generator.ts`) → jede Halle ab ≈ 8.000 Plätzen startet bei 100; Grundnachfrage dann höchstens 100 × 76 × 0,9 × 0,91 ≈ 6.200 (Liga 1), mit allen Zuschlägen ≈ 8–9.000 – Stadtgröße/`cityClass` und Hallengröße fließen nicht ein, 14.000 sind praktisch unerreichbar. (2) Playoffs: Nachfrage nur +14–26 % (`DEMAND.PLAYOFFS` 0,1 + 0,04/Runde, seit W-07 gesenkt), gleichzeitig Playoff-Aufschlag +25 % auf die Preise (Akzeptanz nur +15 %) und keine Dauerkarten-Garantie (92 % erscheinen nur in der Hauptrunde) → Playoff-Spiele kaum voller, teils leerer. Vorschlag: Grundnachfrage zusätzlich an Stadtgröße/Einzugsgebiet koppeln (oder Fanbasis-Skala ohne harten Deckel), Playoff-Nachfrage spätester Runden deutlich höher (Spiel 7 / Finale ausverkauft bei ordentlicher Fanbasis), Dauerkarten-Vorkaufsrecht für Playoffs; dabei W-07-Ziel (Playoff-Einnahmen) und Auslastungsziele (Liga 1 ≈ 82 %) halten. **Gegenhebel (Matthias 01.12.2026):** Auslastung hoch + Kosten hoch, Ergebnis ± gleich – große Hallen über höhere Miete je Platz (`ARENA_PER_SEAT`, ggf. gestaffelt nach Kapazität, `core/costs.ts` `arenaPerGame`) gegenrechnen, sodass Vereine weiter nur knapp im Plus sind (< 1 Mio. € Gewinn/Saison). Feinbalancing ohnehin erneut bei S-02 Stadionausbau und S-01 Jugendarbeit · prüfen mit `npx tsx scripts/econ-check.ts`, `wirtschaft-check.ts`, `playoff-check.ts` · Review 3: die 54 festen Zahlen in `stadium/demand.ts` dabei nach `config/stadium.ts` holen


## 3 · Balancing-Issues (Prio 2, nach den Offenen ToDos)

- **S-18** Strategien nach Balancing 2: All-in steigt in Liga 2 dreimal auf (Kontrolle 1) – das Skript erhöht den Gehaltsrahmen selbst, die 5 %-Regel greift dort nicht; Endkonto −3,4 Mio. € gegenüber unverändert · S · Messung anpassen (Ausgaben über dem Rahmen statt höherer Rahmen)
- Langzeit-Test: `npx tsx scripts/langzeit-check.ts basis|strategie <seed> [saisons]`, Auswertung `scripts/langzeit-report.ts`; Berichte als Dashboards „Langzeit-Test Stufe 1/2“ (Claude-Artefakte, 01.12.2026)

## 4 · Als Nächstes (beschlossen, Reihenfolge fest)

Reihenfolge Matthias 01.12.2026:

**Nach der Feature-Pause** (ruht, Reihenfolge bleibt):
- **L-02** Lieferung 3: Spielernoten 1–6 und Magazin „Eiszeit“ für alle Ligen · L · Konzepte im Projekt `spielernoten.md`, `magazin-eiszeit.md`
- **S-01** Jugendarbeit mit Investition · M · Investitionsstufen im Etat, Wirkung auf Anzahl und Potenzial der Talente (`core/youth.ts`, `data/youth.ts`), Anzeige beim Talenteabend; prüfen mit `pnpm sim seasons 10` (Ligastärke und Alter stabil); passt mit W-05 zusammen
- **S-02** Stadionausbau 12b · L · **Mit S-02 die gesamte Wirtschaft rund um Zuschauer und Stadion neu aufsetzen** (Nachfrage, Preise, Dauerkarten, Catering, Hallenmiete, Fanbasis/Einzugsgebiet; Matthias 02.12.2026) – W-14 ist nur eine Zwischenlösung bis dahin; dazu W-15 (alle Quellen steuerbar, „Ruhe im Verein“). Halle ausbauen, zu große Nachfrage in Einnahmen verwandeln: Plätze je Bereich (Steh, Sitz, Business), Komfort, Logen, Bauzeit (Sommer), Finanzierung (Eigenmittel, Kredit, Zuschuss); neuer Marktwert-Faktor „Stadionerlebnis“ (Image-Faktor in `marketValue.ts`, derzeit 1); Bild `stadium/baustelle` liegt bereit. Vorher klären: Ausbaustufen fest oder frei? Einschränkungen in der Bauzeit? Wer bezahlt was? Prüfen: `npx tsx scripts/econ-check.ts 4 2026`, `pnpm sim seasons 10`
- Ganz am Ende: **G-02** Sponsoren auf Bande und Eis · M (Logos und Vorlagen liegen bereit) · **G-03** Sound-Paket 2 · S (Raunen bei Gegentor, Pfiffe, Fangesänge, Schuss/Pfosten, Check an die Bande, Orgel, Songs; Dateien liefert Matthias, Liste im Projekt `sound-liste.md`)

## 5 · Ideen – bald (gewollt, Einplanung offen)

- **X-11** Reiner Umbau (Review 3): Helfer `updateClub(world, id, fn)` / `updatePlayer` statt 39× bzw. 6× derselben Änderungszeile; Import-Kreis aus 12 Dateien in `core` (economy, events, injuries, training, staff, costs, fans, backers, marketValue, sponsors/offers, stadium/actions, content/events/compile) über eine gemeinsame Blattdatei auflösen; kleine Store-Eingaben (Aufstellung, Training, Preise, Flächen, Termine, Schonen) als `core`-Funktionen `(world, clubId, …)` – zugleich Befehlsschicht für Multiplayer · M · `check:full --umbau` (Fingerabdruck gleich)
- **X-12** Parameter-Labor Stufe 1 (Review 3): `langzeit-check --params variante.json` (Überschreibungen über `applyParams`), Vergleichsbericht Basis ↔ Variante mit Ampel · M · Stufe 2 (Entwickler-Seite mit Schiebereglern, Läufe im Browser über mehrere Worker, Parameter-Verzeichnis mit Spannen) 2–3 Sitzungen, gehört zu **X-07**
- **X-13** Grundlage Admin-Editor (Review 3): Inhaltsformat der Events (`content/events/format.ts`) zusätzlich als Zod-Schema (Prüfung zur Laufzeit), Inhaltspakete als JSON einbinden; **Verletzungsarten als Katalog** statt Aufzählung im Schema (`INJURY_KINDS` + Tabelle `INJURY` in `injuries.ts`, Migration) · M–L · sinnvoll vor L-07 (Posts gleich im Editor-Format) und S-21; Editor-Oberfläche danach 2–3 Sitzungen (X-07)
- Bei **T-19/T-10/L-07** die Komponente `Matchday` (305 Zeilen) zerlegen; bei **L-04** `LiveMatch` (353 Zeilen) – Review 3

- **L-07** Social-Media-Feed als Stimmungs-Gimmick (Idee Matthias 02.12.2026) · M · Unter der Woche und gehäuft nach Spielen, Events, Transfers, Verletzungen erscheinen zufällige Posts von Fans, Sponsoren, eigenen Spielern, gegnerischen Teams/Fans (später evtl. Presse, Mäzen) – z. B. „Geiles Spiel gestern! Die Jungs sind super …“ oder „Schon wieder ein mieser Auftritt. Es reicht – Trainer raus!“. Ton folgt der Lage (Ergebnis, Serie, Tabellenplatz, Fanstimmung, Derby, Playoffs). Inhalte als Daten wie die Events (`core/content/…`): einige hundert Posts je Absender-Typ und Stimmung mit Platzhaltern (Verein, Gegner, Spieler, Ergebnis), dazu eine Bild-Datenbank je Kategorie (nicht jeder Post mit Bild; Bilder liefert Matthias, Liste mit Prompts vorab). Rein darstellend, ohne Wirkung auf Werte. Entschieden (Matthias 02.12.2026): **Ort** Wochencockpit (Platz, der durch T-15 frei wurde) – zusammen mit **T-19**/**T-10** als ein Paket planen. **Menge** nach Fanbasis: kleine Vereine 1–2 Posts je Woche, große 10–15, zusätzlich mehr, je mehr passiert (Spiele, Serien, Events, Transfers, Verletzungen). **Handles** zufällig gebaut aus Vereinskürzel, Vornamen, Stadtnamen, Jahreszahlen plus 200–300 freie Elemente ohne Struktur. **Posts passen unbedingt zur echten Lage**: Ergebnisse, Serien, Tabelle, Statistiken (Tore, Punkte, Strafen, Torhüterleistung), Spielereigenschaften, Charakterzüge und Stärken – Platzhalter und Bedingungen dafür im Format der Inhalte
- **T-19** Aufbau der Seite „Woche“ überarbeiten (Wunsch Matthias 01.12.2026, nicht dringend) · M · Stand nach T-15 (Bedienung 4): Kopfleiste mit Ablauf und Knöpfen, Statuszeile, Wochenstreifen Mo–So, Trainingszeile, Vorplanen/Termine, Kacheln „Nächstes Spiel“ + Tabelle/Playoffs, darunter letzter Spieltag und Nachrichten (`views/matchday/Matchday.tsx`, `Week.tsx`, CSS `styles/views/08-matchday.css`). Vorher mit Matthias klären: was gehört nach oben, was ist überflüssig, Reihenfolge und Gewichtung der Blöcke, Handy-Ansicht. Mit **T-10** (Seitenleisten mit Tabelle und nächsten Spielen) zusammen denken. Bildschirmfotos vorher/nachher PC und Handy
- **T-10** Seitenleisten am Desktop: links/rechts dauerhaft Tabelle der eigenen Liga und die nächsten Spiele (Matthias 01.12.2026: „mehr immersive, als für die Tabelle immer wo hin klicken“) · M · Vorher klären: welche Seite was, kompakte Tabelle (Platz, Team, Spiele, Punkte; eigener Verein hervorgehoben), wie viele nächste Spiele, ab welcher Breite (Handy/Tablet ohne Leisten), einklappbar? Mit **T-09** zusammen denken: Aufstellung braucht Breite → dort Leisten ggf. eingeklappt. Bildschirmfotos aller Reiter
- **W-05** Marketing und Nachwuchs ausbauen: Investitionen (niedrig/normal/hoch) sind bisher grobe Platzhalter · M
- **L-03** Three Stars mit Wirkung: Moral +1 für den 1. Stern, Sterne-Wertung je Saison im Profil und bei den Ehrungen · S · Projekt `live-spiel.md` §5 (ändert Verhalten → `check:full --save`)
- **E-01** Mäzen-Events: seltene Wünsche des Mäzens (Lieblingsspieler in Reihe 1, Trainer entlassen, Spieler holen/halten, Mindestplatz bis Stichtag, Auftritt bei seiner Firma); nicht erfüllt → Mäzen-Stimmung sinkt (`club.backer.mood`). Als Events nach `events-anleitung.md`, Häufigkeit in `config/` · M
- **E-02** Zusätzliche Spieler-Events, auch interaktiv, mit Wirkung auf Form und Moral: mehr Eiszeit/Reihe 1, Heimweh (Import), Familienereignis, Kabinenzoff, Partynacht in der Zeitung, Interview, Formkrise, vorzeitiges Vertragsgespräch, Jubiläum, Kapitän spricht für die Mannschaft – über bestehende Werte · M
- **L-04** Zuschauer und Stimmung im Live-Ticker · M
- **W-06** Sponsoren mit Bedingungen · M
- **S-03** Transfermarkt in der Sommerpause · M
- **S-04** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M
- **G-04** Grafik: Wappen-Upload/Platzhalter (10 Wappen in `images/crests/`), Trikot-Vorlagen, Reserve-Sponsoren aus Paket 12, Porträts in Markt-/Scouting-/Staff-Listen, Sommerpause-Seiten, Datenwerkstatt · M
- **G-07** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S

## 6 · Ideen – später

- **W-15** Wirtschaft mit Stellhebeln und „Ruhe im Verein“ (Idee Matthias 02.12.2026, große Sache, zusammen mit S-02) · L · (1) **Alle Ein- und Ausgabequellen beeinflussbar**: für jede Quelle (Tickets, Catering, Fanshop, Sponsoren, Medien, Geschäftsstelle, Marketing, Pressearbeit, Nachwuchs, Medizin, Reisen, Halle …) eine Entscheidung mit Wirkung, Logiken dafür erst gemeinsam ausdenken. (2) Damit Sparen spürbar wird (z. B. unterfinanzierte Geschäftsstelle, schlechte Pressearbeit): neuer Wert **„Ruhe im Verein“ 1–100** (100 = totale Ruhe). Viel Ruhe: Spieler schätzen das, bessere Moral, Spieler kommen gern (Markt). Viel Unruhe: Moral sinkt, mehr Disziplinlosigkeiten (Strafen, Events), Spieler wollen nicht kommen, negative Events häufiger, Fanbasis baut schneller ab usw. Vorher klären: Treiber (Finanzen, Ergebnisse, Vorstand, Mäzen, Presse, Trainerwechsel, Kabinenzoff), Wirkungsstärke, Anzeige ohne Engine-Zahlen, Verhältnis zu Fanstimmung/Vorstandsvertrauen; KI-Vereine gleich behandeln
- **S-22** Simulierte ausländische Ligen (Idee Matthias 02.12.2026) · L · Vereinfachte Simulation ausländischer Ligen (nur Ergebnisse und Spielerwerte, keine volle Engine), in denen die Ausländer tatsächlich unter Vertrag stehen. Folge für den Transfermarkt: kaum noch Vereinslose – Spieler kommen per Wechsel (Ablöse/Ausstiegsklausel, Vertragsende) aus diesen Ligen, nicht aus einem großen Pool vereinsloser Spieler; soll die Wirtschaft entlasten (weniger Billig-Angebote, ersetzt S-17 „Vereinslose wechseln ins Ausland“ und den Pool-Puffer `FREE_AGENTS.POOL_BUFFER`). Dieselbe vereinfachte Simulation später ggf. für Nachwuchsligen nutzen – Reihenfolge (erst Jugend oder erst Ausland) offen. Vorher klären: welche Länder/Ligen, wie viele Vereine, Stärke je Liga, Ablösesummen, Wechsel deutscher Spieler ins Ausland. Passt zu S-03 (Transfermarkt in der Sommerpause), W-10 (Wirtschaft) und S-01 (Jugendarbeit)
- **S-19** Vertragsauflösung gegen Abfindung (50 % der Restkosten) auch für den Manager (Idee Matthias 01.12.2026; KI nutzt sie seit Balancing 2) · M · geparkt (Matthias 01.12.2026)
- **L-05** Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung, verändert Ergebnisse)
- **S-05** Rivalitäten in der Datenwerkstatt
- **S-07** Testspiele gegen Gäste oder Turniere
- **G-05** Sponsoren auf Ärmel und Helm, Texturen
- **E-04** Pressekonferenz (`mediaDay.ts`) und Sommerpläne (`summerPlans.ts`) als Daten
- **S-08** Mehrere Spielstände
- **S-09** Manager-Karriere mit Vereinswechsel (auch nach Entlassung)
- **S-10** Entwicklung der Charakterzüge über die Karriere
- **X-05** Multiplayer (Server, Accounts, private Ligen)
- **X-06** App-Version: erst PWA, dann Tauri (Leitplanken in `CLAUDE.md`)
- **X-07** V2: Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels, nur für Entwickler)
- **X-08** Mehrsprachigkeit (dann UI-Texte zentralisieren)

## 7 · Beobachten

- **M-06** (beobachten, Matthias 01.12.2026) Aufsteiger halten die Klasse zu oft: Liga 1 64 %, Liga 2 76 % (Ziel 40–60 %; Langzeit-Test nach W-12/W-13). Aufsteiger sind fast immer das schwächste Team (Ø Stärke-Rang 13 von 14, ≈ 1 Punkt unter dem Schnitt), werden aber nur in ≈ 31 % (Liga 1) Letzter – nur der Letzte steigt ab, und Stärke wirkt seit M-05 schwächer. Optionen, falls nötig: zwei Absteiger, Aufsteiger-Etat, Ziel anpassen
- **W-10** (beobachten, Matthias 01.12.2026) Wirtschaft, Stand Langzeit-Test nach W-12/W-13 (5 Welten × 10 Saisons): Sanierungsfälle Ø 3,1 je Sommer (max. 9, Ziel ≤ 3; vor Balancing 2: 5,4); Ergebnis Liga 1/2/3 +0,4/+3,1/+3,6 % vom Umsatz (Ziel 0–3); Personalanteil Liga 1/2/3 64/56/48 % (Ziel 55–65, Oberliga zu niedrig); Vereine im Minus 12/10/19 %; Insolvenzen 0,2 je Welt. Frühere Einzelbeobachtungen (Oberliga-Ergebnis nach W-07 +3,5 bis +5 %, Ausreißer-Saisons um +6 %, Sanierungsfälle 0–6) gehen hierin auf; Hebel u. a. `BUDGET_PLAN.PLAYOFF_CAUTION` (0,8 brachte bis 11 Sanierungsfälle), `RESERVE_*`
- **W-08** Oberliga-Stärke: startet seit W-12 bei ≈ 8,1–8,5 und steigt über 10 Saisons auf Ø 8,8 (Stärke-Drift Liga 2/3 +0,8/+0,9, Ziel ±0,5); Ziel 8,5–9 im Mittel erreicht – beobachten, ob der Anstieg nach 10 Saisons weitergeht (`docs/ligensystem.md`)
- Knappheitsmarkt: Spitzen-Torhüter fast immer +60 %, ausländische Stürmer/Verteidiger meist −15 %
- Fansegmente: Stärke der Wirkung (Nachfrage ±6 %, Dauerkarten ±25 %); Mäzen-Ausstieg
- Kalibrierung (`docs/kalibrierung.md`): klarer Favorit 70 %, Überzahlquote 16,4 % knapp unter dem Richtwert; in echten Saisons Verlängerung 22 % (im Ziel)
- Falkenstein: in der Testwelt (Startwert 5) auffällig wenige Verletzte, Ursache ungeklärt

## 8 · Wartet auf Matthias

- Sounds Paket 2 erzeugen (`sound-liste.md`)
- Einplanung E-01 und E-02
