# Backlog – einzige Liste offener Punkte

Stand: 03.12.2026 (S-02a) · Erledigtes steht im `CHANGELOG.md`, Konzepte in den Fachdokumenten bzw. im Claude-Projekt.

## Regeln (Entscheidung Matthias 30.11.2026)

- **Eine Liste:** nur diese Datei. Konzeptdokumente enthalten nur Konzept und Entscheidungen; „Offen“-Abschnitte wandern hierher. `docs/uebergabe.md` verweist nur auf Fach 1. Erledigtes → `CHANGELOG.md` (hier streichen).
- **Feature-Pause (Matthias 01.12.2026) – aufgehoben 02.12.2026.** Paket „Woche & Feed“ online 02.12.2026; L-02 online 03.12.2026; danach S-01 → S-02.
- **Nur Entwicklung des Spiels:** Tests mit Testspielern (Auswahl, Termin, Ablauf) plant Matthias separat – nicht Teil dieser Liste.
- **Eintrag = eine Zeile:** `Kennung · Titel · Größe (S/M/L) · Verweis`. Kennungen bleiben fest, auch wenn ein Punkt das Fach wechselt; neue Kennung = nächste freie Nummer im Bereich.
- **Bereiche:** W Wirtschaft · L Live-Spiel · E Events · S Spiel/Kader/Markt · M Spielsimulation (Engine, Fitness, Form) · G Grafik/Sound · T Tutorial/UX · X Technik/Doku
- **Fächer und Priorität:** 1 Jetzt → 2 Offene ToDos/Issues (Prio 1) → 3 Balancing-Issues (Prio 2) → 4 Als Nächstes → 5 Ideen bald → 6 Ideen später → 7 Beobachten → 8 Wartet auf Matthias. Balancing-Issue = Spiel funktioniert, wirkt aber unrealistisch; Vorgehen: erst messen (Kennzahl + Zielwert), dann Stellschraube drehen. Balancing und Issues gelten als Verbesserung am Bestehenden (auch während der Feature-Pause).
- **Ablauf:** Ende jeder Sitzung → neue Punkte einsortieren. Start jeder Lieferung → kurze Triage mit Matthias: was rückt von 5 nach 4, von 4 nach 1, was fliegt raus.
- **Parallel arbeiten:** Nur eine Sitzung baut an Spiellogik. Reine Inhaltslieferungen (Bilder, Sounds) dürfen parallel auf eigenem Zweig ab `main` laufen, wenn sie nur eigene Dateien plus Zuordnung (`images.ts`/`sound.ts`) und eine Zeile im `CHANGELOG.md` berühren; Backlog und Übergabe pflegt dann die Haupt-Sitzung.

## 1 · Jetzt (höchstens 3, mit „fertig, wenn …“)

**S-02a** Halle & Ausbau (Fach 4, Schritt 2; Projekt `stadionausbau.md`) – gebaut auf Zweig `s02a-halle` inkl. Wirkungen der Räume (Entscheidungen 03.12.2026) und Rückmeldungen in Feed und Magazin, wartet auf „Deploy“. Fertig, wenn online.

**S-01b** Jugendarbeit Tiefe (Fach 4, Schritt 1; Projekt `jugendarbeit.md`; S-01a online 03.12.2026) – Design entschieden (Projekt Entscheidungen 14–17). Teil 1 (Basis U9–U15 + Ligen, Philosophie, Charakterzüge, Eigengewächs-Treue) online 03.12.2026; Teil 2 (Abwerbung beide Richtungen + Ausbildungsentschädigung, Top-Talente, 9 Events, Feed, Magazin-Rubrik) online 03.12.2026; offen: Bilder Pakete 24–28 einbauen, sobald geliefert.

## 2 · Offene ToDos / Issues

**Paket „Kleinigkeiten“** (Matthias 02.12.2026): kleine Punkte (Größe S, höchstens S–M) hier sammeln; sobald 5–6 Themen drin sind, in einem Rutsch erledigen (ein Zweig, ein Deploy).
- **W-16** Weniger Sponsorentermine (Wunsch Matthias 02.12.2026): 16–20 Pflichttermine pro Saison sind spielerisch eher nervig – deutlich weniger Termine, dafür je Termin mehr Gewicht (Wert beim Verhandeln, Abzug bei Fehlen), Sponsoreinnahmen gesamt etwa gleich halten · S–M · `core/sponsors/`, `config/sponsors.ts`, Termine `content/events/termine.ts`, `docs/sponsoring.md`
- **L-03** (Freigabe Feature-Pause Matthias 02.12.2026) Three Stars mit Wirkung: Moral +1 für den 1. Stern, Sterne-Wertung je Saison im Profil und bei den Ehrungen · S · Projekt `live-spiel.md` §5 (ändert Verhalten → `check:full --save`)
- **G-07** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S · Bilder liefert Matthias
- **G-08** Keine doppelten Gesichter im selben Kader (aufgefallen bei Porträts 400, 03.12.2026): beim Erzeugen der Welt und neuer Spieler ein im Kader schon vergebenes Gesicht neu ziehen · S · `core/faces.ts`, `data/generator.ts`

**Aus Matthias' eigenem Test (2 Saisons, 30.11.2026)**

**Aus Matthias' Test (01.12.2026)**


## 3 · Balancing-Issues (Prio 2, nach den Offenen ToDos)

- Langzeit-Test: `npx tsx scripts/langzeit-check.ts basis|strategie <seed> [saisons]`, Auswertung `scripts/langzeit-report.ts`; Berichte als Dashboards „Langzeit-Test Stufe 1/2“ (Claude-Artefakte, 01.12.2026)
- **Langzeit Stadion (03.12.2026, 3 Welten × 15 Saisons, Dashboard „Langzeit-Test Stadion“):** (1) **Nachfrage driftet nach oben** – ohne Ausbau sind in Saison 15 66–68 % der Heimspiele ausverkauft (Start 6–14 %), Auslastung 93–95 % statt Ziel 82/78/72; mit KI-Ausbau 27–42 %, Auslastung 82–91 % → Fanbasis-/Nachfrage-Drift prüfen. (2) **Liga 1 kann kaum wachsen:** Betreiberhallen (ab 8.000 Plätzen) dürfen keine Tribünen bauen → Ø Plätze Liga 1 bleibt ≈ 8.200 trotz 42 % ausverkauft; Vorschlag für S-02b: Betreiber baut selbst aus und erhöht die Miete. (3) KI baut nie Logen, übernimmt keine Halle, baut nie neu (Bedingungen zu streng). (4) Mit Ausbau Ergebnis Liga 1/2 3,7/3,2 % vom Umsatz (Ziel 0–3; ohne 2,9/1,3). (5) Unterhalt steigt bis Saison 15 auf 2,4/3,8/3,6 % des Etats (Liga 1/2/3). (6) Sanierungsfälle Ø 5,8–6,2 je Sommer und Insolvenzen 1,1–1,8 je Welt liegen über 15 Saisons in beiden Varianten über dem Ziel – unabhängig vom Stadion, erst ab Saison 10+ sichtbar
- **S-02a Wirkungen (03.12.2026):** Langzeit (1 Welt × 5 Saisons) Liga 1 Ergebnis 4,2 % vom Umsatz (vorher 2,5 %; Ziel 0–3) – Mehreinnahmen aus Presse/Komfort/VIP der gut ausgestatteten Liga-1-Hallen werden noch nicht voll ausgegeben; Kennzahlen Saison 1: Liga 1 Ø Stärke −0,15, Heimsiege −0,9 Punkte. In der großen Balancing-Runde prüfen
- **S-02a Grobprüfung (03.12.2026):** Unterhalt der Anlagen (`VENUE.UPKEEP_SHARE` 0,06 ≈ 1,5 % des Etats) senkt die Ø Spielerstärke in Liga 2 um 0,20 (ohne Unterhalt ±0), Liga 1/3 unverändert – gewollter Geldabfluss, Stärke in der großen Balancing-Runde prüfen (ggf. Start-Ausstattung Liga 2 oder Satz senken)
- **S-01a Grobprüfung (03.12.2026):** Liga 3 Ø Spielerstärke −0,18 und Saisonergebnis −19 T€ (KI-Übernahmen ohne Ligabonus, Mindestkosten der Akademie über dem bisherigen Nachwuchsbetrag kleiner Vereine) – in der großen Balancing-Runde prüfen

## 4 · Als Nächstes (beschlossen, Reihenfolge fest)

Fahrplan Matthias 03.12.2026 (Rücksprungpunkt davor: `release/v1.02`). Schritte 1–4 je mit **Grobprüfung** (`check:full`, Labor `schnell`, kurzer Langzeit-Lauf: nur „nichts kippt“ – keine Insolvenzwelle, Ligastärke stabil, Zuschauer plausibel); Abweichungen nicht sofort drehen, sondern in Fach 3 notieren.

1. **S-01** Jugendarbeit (mit **W-05** Nachwuchs) · L · Konzept entschieden 03.12.2026: Projekt `jugendarbeit.md`. Zwei Lieferungen: **S-01a Kern** (Zulauf/Talent/Entwicklung mit Hebeln Wohnraum, Jugendscouts, Nachwuchstrainer, Eiszeit/zweite Eisfläche, Leistungszentrum, Ausrüstung; U17/U20 mit echten Spielern nur bei Manager-Vereinen, leichte Ligen mit Auf-/Abstieg, Hochziehen temporär (max. 3, außerhalb der Kaderregeln) oder per Vertrag, Abbrecher, Meldungen, Oberfläche „Nachwuchs“) → **S-01b Tiefe** (Basis U9–U15, Ausbildungsphilosophie, Charakterzüge, Abwerbung beide Richtungen + Ausbildungsentschädigung, Events, Feed, Magazin). Prüfen: `pnpm sim seasons 10` (Ligastärke, Alter stabil), `perf-check`
2. **S-02** Stadion und gesamte Wirtschaft · L · Konzept Projekt `stadionausbau.md` (Matthias 03.12.2026: jede Einnahme/Ausgabe an eine Entscheidung knüpfen). **S-02a** Halle & Ausbau – siehe Fach 1. **S-02b** Betrieb & Geschäftsstelle (Oberfläche: Matthias 03.12.2026 – Reiter Verein › Standort umbauen und die Geschäftsstelle dort unterbringen, nicht im Stadion, das ist sonst zu voll): Abteilungen in Stufen (Vertrieb/Ticketing, Marketing/Medien, Fanbetreuung, Verwaltung) statt `OFFICE_SHARE`/`MARKETING_SHARE`, Sicherheitsdienst (Spieltagsbetrieb), Reisen (Bus/Übernachtung/Flug), eigenes Medienteam (Presseraum verstärkt die Medienabteilung), S-25 (Mali relativ zur Liga; KI-Ausbau ist seit 03.12.2026 in S-02a); **Fanshop als Verkaufsstellen** (Halle, Innenstadt, Online statt nur Größe); übrige „Prozent vom Etat“-Posten abbauen (Nachwuchs-Mindestbetrag KI, Verwaltung, Ausrüstung). Prüfen: `npx tsx scripts/econ-check.ts 4 2026`, `pnpm sim seasons 10`
3. **W-15** Ruhe im Verein · L · nach S-02, weil die Ruhe an Wirtschaftsentscheidungen hängt (z. B. wenig Öffentlichkeitsarbeit → Unruhe); Teil (1) „alle Ein-/Ausgabequellen steuerbar“ ist in S-02 aufgegangen (Matthias 03.12.2026)
4. **S-22** Simulierte ausländische Ligen · L · Details siehe Eintrag unten (Fach 6 → hierher verschoben)
5. **Zeit-Paket:** **T-20** Tagesschritt (Variante B) + **Sommerpause in Wochen statt Phasen** (Phasen werden Termine in bestimmten Wochen, gleiche Uhr ohne Spiele; Matthias: Phasen sind ein Bruch im Spiel) + **S-03** Transfermarkt in der Sommerpause · L
6. **Große Balancing-Runde** · L · vorher Zielwerte um Jugend, Stadion, Ruhe im Verein und Auslandsmarkt ergänzen; Mängelliste aus Fach 3. Aus dem Langzeit-Test Stadion (03.12.2026, 3 Welten × 15 Saisons, Matthias: für die Balancing-Runde festhalten):
   - **Nachfrage-Drift:** Fanbasis/Nachfrage wachsen über die Jahre zu stark – ohne Ausbau in Saison 15 zwei Drittel der Heimspiele ausverkauft, Auslastung 93–95 % (Ziel 82/78/72 %); auch mit Ausbau darüber. Ursache suchen (Fanbasis-Zuwachs bei voller Halle, Marketing, Komfort), Ziel: Auslastung bleibt langfristig im Zielband
   - **Liga 1 ohne Wachstum:** Betreiberhallen dürfen keine Tribünen bauen → Liga 1 bleibt bei Ø 8.200 Plätzen trotz 42 % ausverkauft. Lösung in S-02b (Betreiber baut aus, Miete steigt) oder Regel lockern
   - **Ergebnis zu hoch mit Ausbau:** Liga 1/2 3,7/3,2 % vom Umsatz (Ziel 0–3) – Mehreinnahmen aus Plätzen und Räumen in die Etatplanung bzw. Ausgaben lenken
   - **Unterhalt steigt** auf 2,4/3,8/3,6 % des Etats (Liga 1/2/3) – prüfen, ob gewollt (`VENUE.UPKEEP_SHARE`), Personalanteil Liga 2/3 liegt ohnehin unter dem Ziel
   - **KI-Bauverhalten:** viele Räume, keine Logen, keine Übernahme, kein Neubau – Bedingungen (`AI_VENUE`) und Höchststufen je Liga justieren
   - **Langer Zeitraum:** Sanierungsfälle Ø ≈ 6 je Sommer und 1–2 Insolvenzen je Welt über 15 Saisons (Ziel ≤ 3 bzw. ≤ 1), unabhängig vom Stadion – Langzeit-Tests künftig über 15 Saisons fahren
   - Daten und Diagramme: Dashboard „Langzeit-Test Stadion“ (Claude-Artefakt), Auswertung `npx tsx scripts/stadion-report.ts`
7. Danach kleinere Sachen, Bugs, Kosmetik, Feinjustierung Balancing

Details der verschobenen Einträge:
- **W-15** Wirtschaft mit Stellhebeln und „Ruhe im Verein“ (Idee Matthias 02.12.2026, große Sache, zusammen mit S-02) · L · (1) **Alle Ein- und Ausgabequellen beeinflussbar**: für jede Quelle (Tickets, Catering, Fanshop, Sponsoren, Medien, Geschäftsstelle, Marketing, Pressearbeit, Nachwuchs, Medizin, Reisen, Halle …) eine Entscheidung mit Wirkung, Logiken dafür erst gemeinsam ausdenken. (2) Damit Sparen spürbar wird (z. B. unterfinanzierte Geschäftsstelle, schlechte Pressearbeit): neuer Wert **„Ruhe im Verein“ 1–100** (100 = totale Ruhe). Viel Ruhe: Spieler schätzen das, bessere Moral, Spieler kommen gern (Markt). Viel Unruhe: Moral sinkt, mehr Disziplinlosigkeiten (Strafen, Events), Spieler wollen nicht kommen, negative Events häufiger, Fanbasis baut schneller ab usw. Vorher klären: Treiber (Finanzen, Ergebnisse, Vorstand, Mäzen, Presse, Trainerwechsel, Kabinenzoff), Wirkungsstärke, Anzeige ohne Engine-Zahlen, Verhältnis zu Fanstimmung/Vorstandsvertrauen; KI-Vereine gleich behandeln
- **S-22** Simulierte ausländische Ligen (Idee Matthias 02.12.2026) · L · Vereinfachte Simulation ausländischer Ligen (nur Ergebnisse und Spielerwerte, keine volle Engine), in denen die Ausländer tatsächlich unter Vertrag stehen. Folge für den Transfermarkt: kaum noch Vereinslose – Spieler kommen per Wechsel (Ablöse/Ausstiegsklausel, Vertragsende) aus diesen Ligen, nicht aus einem großen Pool vereinsloser Spieler; soll die Wirtschaft entlasten (weniger Billig-Angebote, ersetzt S-17 „Vereinslose wechseln ins Ausland“ und den Pool-Puffer `FREE_AGENTS.POOL_BUFFER`). Dieselbe vereinfachte Simulation später ggf. für Nachwuchsligen nutzen – Reihenfolge (erst Jugend oder erst Ausland) offen. Vorher klären: welche Länder/Ligen, wie viele Vereine, Stärke je Liga, Ablösesummen, Wechsel deutscher Spieler ins Ausland. Passt zu S-03 (Transfermarkt in der Sommerpause), W-10 (Wirtschaft) und S-01 (Jugendarbeit)
- **T-20** Zeitablauf in Tagesschritten (Idee Matthias 03.12.2026, noch in Überlegung): Knopf „Weiter bis zum nächsten Spiel/Ereignis“, Tag für Tag, Wochenstreifen füllt sich Kästchen für Kästchen, Halt mitten in der Woche bei Entscheidungen. Stufen: A nur Anzeige (S) · **B echter Tagesschritt, Training bleibt wochenweise (M–L, Empfehlung)** – `beforeKickoff` (`core/matchday.ts`) in Tagesschritt zerlegen: Heilung am Tag, Termine am Tag (`TerminPlanSchema.day`), Zufallsereignis mit festem Wochentag, Monatsabschluss am Monatsende; Langzeit-Test, `perf-check`; bereitet Multiplayer-Zeitplan vor · C alles täglich inkl. Training/Frische/Markt (L, Balancing-Runde). Vorher klären: Haltepunkte (nur Spiel + Entscheidung oder auch Angebote/Verletzungen/Rückkehrer), sichtbares Ticken oder Durchlauf · M–L

Ganz am Ende: **G-02** Sponsoren auf Bande und Eis · M (Logos und Vorlagen liegen bereit) · **G-03** Sound-Paket 2 · S (Dateien liefert Matthias, Liste im Projekt `sound-liste.md`)

## 5 · Ideen – bald (gewollt, Einplanung offen)

- **S-26** „Geheimtipp“ von ausländischen Spielerberatern (Idee Matthias 03.12.2026, für den Umbau der Sommerpause-Transfers, passt zu S-03/S-22): ein paar Mal je Sommer Anrufe von Beratern mit einem „Hidden Gem“ und Video. Selbst scouten geht nicht – nur die Einschätzung der eigenen Scouts, je nach Scout-Qualität mehr oder weniger treffsicher. Der Spieler ist Schnäppchen oder Flop. Angebot: **Probetraining/Try-out** (teurer; Risiko: ist er wirklich gut, geht er danach zu einem anderen Verein in Europa) oder **voller Vertrag** (Risiko Flop). Geringe, aber echte Chance auf einen echten Glücksgriff · M · Vorher klären: Häufigkeit, Verteilung Schnäppchen/Flop, Kosten Probetraining, Wechselchance nach gutem Probetraining, Meldungsart/Fenster
- **S-25** Mali relativ zur Liga verschärfen (Idee Matthias 03.12.2026): Liegt ein Raum weit unter dem Ligaschnitt (z. B. Kabine, Kioske, Komfort), wird der Malus größer – zusätzlich zur absoluten Messung · S–M · `venue/effects.ts`; sinnvoll zusammen mit KI-Ausbau (S-02b), sonst gibt es keinen Ligaschnitt, der sich bewegt

- **S-23** Leistung wirkt auf die Entwicklung (Wunsch Matthias 03.12.2026): am Saisonende auf Basis des Notenschnitts auf-/abwerten („hat seine Leistung nicht gebracht“ / „hat sein Limit verschoben“, Potenzial) · M · nach L-02; erst im Labor messen (Balancing)
- **S-24** Spielertypen (Idee Matthias 03.12.2026): jedem Spieler aus seinen Attributen einen Typ zuweisen, damit der Manager passende Spieler schneller findet – z. B. Stürmer mit hohem Positionsspiel und Defensivwerten = „Defensivstürmer“, starker Schuss bei sonst normalen Werten = „Sniper“, dazu etwa Spielmacher, Powerforward, Offensivverteidiger, Abwehrturm, Allrounder; Torhüter nach Stil. Anzeige im Profil und in den Kaderlisten, Filter in Markt/Scouting · M · Vorher klären: Typen-Katalog und Schwellen (als Daten, `config/`), höchstens ein Haupttyp je Spieler, rein darstellend
- **X-12b** Entwickler-Labor ausbauen (nach Bedarf): weitere Stellschrauben in den Katalog, Ergebnisse speichern und Szenarien vergleichen, Strategie-Läufe (Stufe 2) im Browser · M · gehört zu **X-07**
- **X-13** Grundlage Admin-Editor (Review 3): Inhaltsformat der Events (`content/events/format.ts`) zusätzlich als Zod-Schema (Prüfung zur Laufzeit), Inhaltspakete als JSON einbinden; **Verletzungsarten als Katalog** statt Aufzählung im Schema (`INJURY_KINDS` + Tabelle `INJURY` in `injuries.ts`, Migration) · M–L · sinnvoll vor L-07 (Posts gleich im Editor-Format) und S-21; Editor-Oberfläche danach 2–3 Sitzungen (X-07)
- Bei **L-04** `LiveMatch` (353 Zeilen) zerlegen – Review 3 (`Matchday` mit T-19 zerlegt)

- **T-10** Seitenleisten am Desktop: links/rechts dauerhaft Tabelle der eigenen Liga und die nächsten Spiele (Matthias 01.12.2026: „mehr immersive, als für die Tabelle immer wo hin klicken“) · M · Vorher klären: welche Seite was, kompakte Tabelle (Platz, Team, Spiele, Punkte; eigener Verein hervorgehoben), wie viele nächste Spiele, ab welcher Breite (Handy/Tablet ohne Leisten), einklappbar? Mit **T-09** zusammen denken: Aufstellung braucht Breite → dort Leisten ggf. eingeklappt. Bildschirmfotos aller Reiter · zurückgestellt (Matthias 02.12.2026: erst Woche-Seite nach Entwurf, dann neu bewerten)
- **E-01** Mäzen-Events: seltene Wünsche des Mäzens (Lieblingsspieler in Reihe 1, Trainer entlassen, Spieler holen/halten, Mindestplatz bis Stichtag, Auftritt bei seiner Firma); nicht erfüllt → Mäzen-Stimmung sinkt (`club.backer.mood`). Als Events nach `events-anleitung.md`, Häufigkeit in `config/` · M
- **E-02** Zusätzliche Spieler-Events, auch interaktiv, mit Wirkung auf Form und Moral: mehr Eiszeit/Reihe 1, Heimweh (Import), Familienereignis, Kabinenzoff, Partynacht in der Zeitung, Interview, Formkrise, vorzeitiges Vertragsgespräch, Jubiläum, Kapitän spricht für die Mannschaft – über bestehende Werte · M
- **L-04** Zuschauer und Stimmung im Live-Ticker · M
- **W-06** Sponsoren mit Bedingungen · M
- **S-04** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M
- **G-04** Grafik: Wappen-Upload/Platzhalter (10 Wappen in `images/crests/`), Trikot-Vorlagen, Reserve-Sponsoren aus Paket 12, Porträts in Markt-/Scouting-/Staff-Listen, Sommerpause-Seiten, Datenwerkstatt · M

## 6 · Ideen – später

- **L-09** Noten-Liste in Statistiken mit Positionsfilter (Stürmer/Verteidiger/Torhüter): Stürmer mit vielen Punkten dominieren die Saisonschnitte · S
- **L-08** Magazin „Eiszeit“ erweitern: Gerüchteküche, Lazarett, Zuschauer-Ecke, Blick in die anderen Ligen, Leserbriefe, Interviews mit Auswahl, Wirkung auf Fanstimmung · M · Projekt `magazin-eiszeit.md`
- **S-19** Vertragsauflösung gegen Abfindung (50 % der Restkosten) auch für den Manager (Idee Matthias 01.12.2026; KI nutzt sie seit Balancing 2) · M · geparkt (Matthias 01.12.2026)
- **L-05** Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung, verändert Ergebnisse)
- **S-05** Rivalitäten in der Datenwerkstatt
- **S-07** Testspiele gegen Gäste oder Turniere
- **G-05** Sponsoren auf Ärmel und Helm, Texturen
- **E-04** Pressekonferenz (`mediaDay.ts`) und Sommerpläne (`summerPlans.ts`) als Daten
- **S-08** Mehrere Spielstände
- **S-09** Manager-Karriere mit Vereinswechsel (auch nach Entlassung)
- **S-10** Entwicklung der Charakterzüge über die Karriere
- **X-05** Multiplayer (Server, Accounts, private Ligen) · Zeitablauf (Matthias 03.12.2026): Server schaltet nach festem Takt weiter, offene Entscheidungen übernimmt nach der Frist der Co-Trainer; **Bereit-Knopf** – haben alle Manager ihre Eingaben gemacht, geht es vor der Frist weiter
- **X-06** App-Version: erst PWA, dann Tauri (Leitplanken in `CLAUDE.md`)
- **X-07** V2: Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels, nur für Entwickler)
- **X-08** Mehrsprachigkeit (dann UI-Texte zentralisieren)

## 7 · Beobachten

- **M-08** (neu 03.12.2026, aus L-02) Torhüterstärke wirkt in der Engine über xG hinaus nur schwach: Noten der Torhüter hängen kaum an ihrer Stärke (Zusammenhang ≈ 0,3–0,45, Ø Note Viertel schwach → stark 3,5 → 3,3), bei Feldspielern deutlich (3,8 → 2,8). Erst messen (Fangquote nach Torhüterstärke bei gleichem xG), dann ggf. Engine · S · `scripts/noten-check.ts`
- **M-07** (beobachten, Matthias 02.12.2026) Kantersiege: Spielstandseffekt ab 4 Toren eingebaut (02.12.2026), 10+ Tore jetzt 8,5–9,3 % (Ziel ≤ 8) – beobachten; falls nötig Torhüter-Tagesform oder Leistungsspanne der Oberliga prüfen. Liga 1 hat weiter ≈ 7 % mehr Schussversuche, Bezug Kaderdurchschnitt für Disziplin/Ausdauer/Abpraller brachte nichts · S · Labor, `docs/kalibrierung.md`
- **X-04** (opportunistisch, Matthias 02.12.2026: nur mit erledigen, wenn wir den Wert ohnehin anfassen; zuletzt `MISS_ACC`, `BLOWOUT_*`) Feste Zahlen aus Engine (`engine/shots.ts`, `phases.ts`, `modifiers.ts`), Entwicklung (`development.ts`), Spielerpräferenzen (`market/valuation.ts`), Training (`training.ts`), Weltgenerator (`data/generator.ts`) nach `config/` – nur, wenn dort gedreht werden soll · M
- **S-18** (geparkt, Matthias 02.12.2026: beim nächsten Strategie-Lauf mit erledigen, betrifft nur das Prüfskript, nicht das Spiel) Strategien nach Balancing 2: All-in steigt in Liga 2 dreimal auf (Kontrolle 1) – das Skript erhöht den Gehaltsrahmen selbst, die 5 %-Regel greift dort nicht; Endkonto −3,4 Mio. € gegenüber unverändert · S · Messung anpassen (Ausgaben über dem Rahmen statt höherer Rahmen)
- **M-06** (beobachten) Aufsteiger hält Liga 1 73 %, Liga 2 69 % (Langzeit-Test 02.12.2026). **Ziel angepasst nach echter Bilanz** (Matthias 02.12.2026): Liga 1 60–80 %, Liga 2 70–90 % – DEL seit 2021: 2 von 3 Aufsteigern im 1. Jahr gehalten (Bietigheim, Frankfurt; Dresden abgestiegen), DEL2 seit 2017 ≈ 85–90 % (nur Deggendorf 2019 direkt wieder runter). Liga 2 liegt knapp darunter – beobachten
- **W-14** (beobachten) Langzeit-Test 02.12.2026 (5 Welten × 10 Saisons, vorher → jetzt): Ergebnis vom Umsatz Liga 1/2/3 0,6/3,6/3,2 → 1,9/1,4/1,4 % (alle im Ziel), Personalanteil Liga 1 64 → 60 %, Sanierungsfälle Ø 2,8 → 3,0 (max 8 → 9), Insolvenzen gleich (0,4 je Welt), Vereine im Minus Liga 3 20 → 24 % (Grenze 25). Auffällig: verschiedene Meister Liga 1 in 10 Saisons 5,2 → 4,2 (Großstädte stärker?) und Aufsteiger hält Liga 1 76 → 84 % (M-06). Erste Saison Liga 1: Etat −5 %, Ergebnis +4,7 %
- **W-10** (beobachten, Matthias 01.12.2026) Wirtschaft, Stand Langzeit-Test nach W-12/W-13 (5 Welten × 10 Saisons): Sanierungsfälle Ø 3,1 je Sommer (max. 9, Ziel ≤ 3; vor Balancing 2: 5,4); Ergebnis Liga 1/2/3 +0,4/+3,1/+3,6 % vom Umsatz (Ziel 0–3); Personalanteil Liga 1/2/3 64/56/48 % (Ziel 55–65, Oberliga zu niedrig); Vereine im Minus 12/10/19 %; Insolvenzen 0,2 je Welt. Frühere Einzelbeobachtungen (Oberliga-Ergebnis nach W-07 +3,5 bis +5 %, Ausreißer-Saisons um +6 %, Sanierungsfälle 0–6) gehen hierin auf; Hebel u. a. `BUDGET_PLAN.PLAYOFF_CAUTION` (0,8 brachte bis 11 Sanierungsfälle), `RESERVE_*`
- **W-08** Oberliga-Stärke: startet seit W-12 bei ≈ 8,1–8,5 und steigt über 10 Saisons auf Ø 8,8 (Stärke-Drift Liga 2/3 +0,8/+0,9, Ziel ±0,5); Ziel 8,5–9 im Mittel erreicht – beobachten, ob der Anstieg nach 10 Saisons weitergeht (`docs/ligensystem.md`)
- Knappheitsmarkt: Spitzen-Torhüter fast immer +60 %, ausländische Stürmer/Verteidiger meist −15 %
- Fansegmente: Stärke der Wirkung (Nachfrage ±6 %, Dauerkarten ±25 %); Mäzen-Ausstieg
- Kalibrierung (`docs/kalibrierung.md`): klarer Favorit 70 %, Überzahlquote 16,4 % knapp unter dem Richtwert; in echten Saisons Verlängerung 22 % (im Ziel)
- Falkenstein: in der Testwelt (Startwert 5) auffällig wenige Verletzte, Ursache ungeklärt

## 8 · Wartet auf Matthias

- Entwickler-Labor im Hauptmenü vor der Freigabe für Testspieler ausblenden (`views/menu/MainMenu.tsx`, Matthias 02.12.2026)

- **Bilder Nachwuchs erzeugen** (ChatGPT, Matthias 03.12.2026 – gerade Nutzungslimit): Pakete 24–27 nach Projekt `bilder-nachwuchs.md` (Seitenköpfe, Bauten, Teams, Meldungen); dazu **Paket 28** (Nachwuchs-Events, Feed, Magazin-Rubrik) – Prompt steht im selben Projektdokument
- **Bilder Halle & Stadion erzeugen** (Wunsch Matthias 03.12.2026): Pakete 29–31 nach Projekt `bilder-stadion.md` (Reiter Halle, Besitz/Baustellen, Räume und Komfort je Stufe, Feed-Fotos, Meldungen, Magazin-Rubrik „Rund ums Stadion“); dazu **Paket 32 Fotoansichten der Halle innen und außen** (je 5 Größen × 5 Komfortstufen = 50 Farbfotos ohne Einfärbung, Projekt `bilder-stadion-fotos.md`; Einbau vorbereitet: `arenaPhoto` in `web/src/images.ts`, in FILES ohne „*“ eintragen; fehlende Fotos → bisheriges Hallenbild)
- Sounds Paket 2 erzeugen (`sound-liste.md`)
- Einplanung E-01 und E-02
