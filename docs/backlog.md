# Backlog – Übersicht

> **Automatisch erzeugt** aus `docs/backlog.csv` mit `node docs/backlog.mjs` (2026-12-05). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: `docs/arbeitsstand.md`.

Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: R-4, P-06, K-06, I-28, B-02, A-11, O-19, T-08.

## Releases

- **R-1** Tester-Version: Einzelspieler komplett, ausbalanciert, Spielstände wieder migriert · A ▶ — Balancing-Runde abschließen, dann Umfang R1 festlegen *(Matthias)*
- **R-2** App / Offline-Version (PWA, dann Tauri) · C — nach R1 planen *(Matthias)*
- **R-3** Multiplayer (Server, Accounts, private Ligen) · C — nach R2 planen *(Matthias)*

## Aktivitäten (Pakete)

### Now

*– leer –*

### Next

- **P-05** Kleinigkeiten 2 (Sammelpaket, ab 5–6 Themen ein Zweig, ein Deploy) · M · A — weiter sammeln; nach T-01 Triage mit Matthias *(Claude)*
  - **B-01** Saisonwechsel: Meldung „Neu dabei: … steigt aus der Regionalliga auf“ geht verloren · S · A — in P-05 beheben (applyLeagueMoves in data/transition.ts) *(Claude)*
  - **A-01** exitTalks.ts hält eigene Kopie der erwarteten Eiszeiten – auf MORALE.EXPECTED_TOI umstellen · S · A — in P-05 *(Claude)*
  - **A-02** Fehlermeldungen der Eingaben (runCommand) in der Oberfläche anzeigen statt still verwerfen · S · A — in P-05 *(Claude)*
  - **A-03** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S · B ⏸ Matthias — Einbau, sobald Bilder da (sonst P-05 ohne A-03) *(Claude)*

### Nach R1

*– leer –*

## Tests & Kalibrierung

Beobachtungen hängen am Test, der sie misst. Reine Parameter-Kalibrierung geht direkt in die Umsetzung; Konzept nur bei Änderungen an Engine oder Oberfläche.

- **T-01** Balancing Block 0–1c: Kennzahl Jahresüberschuss, Spielberechnung (Tore, Kantersiege, Torhüter, Liga 2/3), Taktik-Paarungen · L · A ▶ — Messrunde 2 Block 1c auswerten, Ergebnis an Matthias *(Claude (Kalibrierung))*
  - **O-06** Liga 1 zu torreich und zu einseitig (6,13 Tore statt 5,78; 10+ Tore 10,6 %) · A ▶ — Kandidat C.SCORE_EFFECT_LEAD 0,2 → 0,35; Liga 2/3 gegenprüfen *(Claude (Kalibrierung))*
  - **O-07** Kennzahl Jahresüberschuss ohne Sommerbuchungen (1–2 Prozentpunkte zu hoch) · A ▶ — auf Abschlussbilanz (finances.history) umstellen (OK Matthias) *(Claude (Kalibrierung))*
  - **O-08** Torhüterstärke wirkt über xG hinaus nur schwach · S · A — Fangquote nach Stärke bei gleichem xG messen *(Claude (Kalibrierung))*
  - **O-09** Kantersiege 10+ Tore 8,5–9,3 % (Ziel ≤ 8) · S · A — zusammen mit O-06 *(Claude (Kalibrierung))*
  - **O-10** Kalibrierung: klarer Favorit 70 %, Überzahlquote 16,4 % knapp unter Richtwert · B — bei eichen mitprüfen *(Claude (Kalibrierung))*

- **T-02** Balancing Block 2: Fitness und Verletzungen · M · A ⏸ T-01 — nach T-01 starten *(Claude (Kalibrierung))*
  - **O-14** Verletzungen je Team +1,8 seit Tagesschritt (Vorbereitungswochen trainiert) · A — ggf. Trainingsbelastung in der Vorbereitung senken *(Claude (Kalibrierung))*
  - **O-18** Testwelt Falkenstein: auffällig wenige Verletzte, Ursache ungeklärt · C — in T-02 kurz prüfen *(Claude (Kalibrierung))*

- **T-03** Balancing Block 3: Wirtschaft (Nachfrage, Überschüsse, Pleiten, Halle, Aufsteiger, Oberliga) · L · A ⏸ T-02 — nach T-02 starten *(Claude (Kalibrierung))*
  - **O-01** Überschüsse wachsen über die Jahre (Liga 2/3 nach 10 Saisons 4–5 % statt ≈ 2 %) · A — in T-03 messen *(Claude (Kalibrierung))*
  - **O-02** Sanierungsfälle und Insolvenzen zu hoch (4,3 je Sommer, 2,3 je Welt) · A — in T-03 messen, Läufe über 15 Saisons *(Claude (Kalibrierung))*
  - **O-03** Nachfrage-Drift: Fanbasis wächst zu stark, Auslastung 93–95 % statt 82/78/72 % · A — Ursache suchen (Fanbasis bei voller Halle, Marketing, Komfort) *(Claude (Kalibrierung))*
  - **O-04** Stadion und KI-Bauverhalten: KI übernimmt nie eine Halle, baut nie neu; Unterhalt steigt · A — AI_VENUE und VENUE.UPKEEP_SHARE prüfen *(Claude (Kalibrierung))*
  - **O-05** Spielerstärke sinkt nach S-01/S-02 (Liga 1/2/3 −0,15/−0,20/−0,18) · A — Start-Ausstattung bzw. Unterhaltssatz prüfen *(Claude (Kalibrierung))*
  - **O-11** Aufsteiger hält Liga 2 nur 69 % (Ziel 70–90 %), Liga 1 73 % im Ziel · A — in T-03 (Block 3d) *(Claude (Kalibrierung))*
  - **O-12** Oberliga-Stärke steigt über 10 Saisons auf Ø 8,8 (Ziel 8,5–9, Drift ±0,5) · B — in T-03 (Block 3d) weiter beobachten *(Claude (Kalibrierung))*
  - **O-13** Liga 1 Saisonergebnis Ø 753 → 500 T€ nach Zeit-Paket · B — in T-03 nachmessen *(Claude (Kalibrierung))*
  - **O-15** Meistervielfalt Liga 1 sinkt (5,2 → 4,2 in 10 Saisons), Personalanteil Oberliga zu niedrig (48 %) · B — Hebel BUDGET_PLAN.PLAYOFF_CAUTION, RESERVE_* *(Claude (Kalibrierung))*
  - **O-16** Knappheitsmarkt: Spitzen-Torhüter fast immer +60 %, ausländische Feldspieler meist −15 % · B — in T-03 mitprüfen *(Claude (Kalibrierung))*
  - **O-17** Fansegmente: Wirkungsstärke (Nachfrage ±6 %, Dauerkarten ±25 %), Mäzen-Ausstieg · B — in T-03 mitprüfen *(Claude (Kalibrierung))*

- **T-04** Balancing Block 4: Investitionen, Strategie-Vergleich arm/mittel/reich · M · A ⏸ T-03 — Lauf über Nacht; danach Entscheidung Nachwuchs-Mindestbetrag der KI (COSTS.AI_YOUTH_FLOOR, bis dahin an) *(Claude (Kalibrierung))*
  - **A-06** Simulationsumgebung, Reste: Prüfung „nur Gehälter“, Strategie-Hebel Ticketpreise/Kaderpolitik, Knoten im Vereins-Rechner, data/lab nach packages/sim · M · A — in T-04 (Block 4) *(Claude (Kalibrierung))*
  - **A-07** Prüfskript Strategie: All-in erhöht Gehaltsrahmen selbst, 5 %-Regel greift nicht · S · A — beim nächsten Strategie-Lauf anpassen *(Claude (Kalibrierung))*

- **T-05** Balancing Block 5: Playtesting Saison + Sommer · M · A ⏸ T-04 — Matthias spielt; Eindrücke als O-Einträge *(Matthias)*

- **T-06** Balancing Block 6: Gesamtlauf aller Zielwerte (8 × 15), Deploy · M · A ⏸ T-05 — nach T-05 *(Claude (Kalibrierung))*

- **T-07** Zielwerte ergänzen: Jugend, Stadion, Ruhe im Verein, Auslandsmarkt · S · A — Zielwerte für Jugend und Stadion vor T-06; Ruhe/Ausland mit K-01/K-02 *(Claude)*

## Konzepte

### Prio A

- **K-01** Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) · L · A? ⏸ T-03 — klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln *(Matthias)*
- **K-02** Simulierte ausländische Ligen (Ausländer unter Vertrag, Wechsel per Ablöse/Klausel) · L · A? — klären: Länder/Ligen, Vereinszahl, Stärke, Ablösen, Wechsel deutscher Spieler ins Ausland *(Matthias)*
  - **A-10** 'DE'-Literale auf homeNation umstellen · S · B — erster Schritt von K-02 *(Claude)*
- **K-03** Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe · M–L · A? ⏸ T-01 — nach T-01 Block 1c Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket) *(Matthias)*

### Prio B

- **K-04** Deadline Day (31.08.): eigener Bildschirm, Transfer-Ticker, Last-Minute-Anrufe, Panikmeter · M–L · B? — Konzept steht (sommerpause-neu.md); Prio und Paket festlegen *(Matthias)*
- **K-05** Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit) · M · B? — Prio festlegen (bisher: ganz am Ende vor R1) *(Matthias)*

## Ideen (noch keinem Konzept zugeordnet)

### Prio A

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-01 | Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend | A? | M | neu | Vorschlag: mit K-03 bündeln (Taktik passt zum Kader) | Matthias |  | S-24 |
| I-02 | Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) | A? | S–M | neu | Vorschlag: mit K-03 bündeln | Matthias |  | L-10 |

### Prio B

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-03 | Geheimtipp ausländischer Spielerberater (Hidden Gem, Probetraining oder Vertrag) | B? | M | neu | Triage; passt zu K-02 (klären: Häufigkeit, Kosten, Wechselchance) | Matthias |  | S-26 |
| I-04 | Mali relativ zur Liga verschärfen (Raum weit unter Ligaschnitt) | B? | S–M | neu | Triage | Matthias |  | S-25 |
| I-05 | Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung | B? | M | neu | Triage | Matthias |  | S-04 |
| I-06 | Mäzen-Events (seltene Wünsche, Laune des Mäzens) | B? | M | neu | Einplanung entscheiden | Matthias | Matthias | E-01 |
| I-07 | Zusätzliche Spieler-Events, auch interaktiv (Heimweh, Kabinenzoff, Formkrise …) | B? | M | neu | Einplanung entscheiden | Matthias | Matthias | E-02 |
| I-08 | Zuschauer und Stimmung im Live-Ticker (dabei LiveMatch zerlegen) | B? | M | neu | Triage | Matthias |  | L-04 |
| I-09 | Sponsoren mit Bedingungen | B? | M | neu | Triage | Matthias |  | W-06 |
| I-10 | Seitenleisten am Desktop (Tabelle, nächste Spiele) | B? | M | neu | zurückgestellt; erst Woche-Seite neu bewerten (klären: Inhalte, Breite, einklappbar) | Matthias |  | T-10 |
| I-11 | Grafik: Wappen-Upload, Trikot-Vorlagen, Porträts in Listen, Sommerpause-Seiten, Datenwerkstatt | B? | M | neu | Triage | Matthias |  | G-04 |
| I-12 | Grundlage Admin-Editor (Events als Zod-Schema, Inhalte als JSON, Verletzungsarten als Katalog) | B? | M–L | neu | Triage; Editor-Oberfläche danach (I-23) | Matthias |  | X-13 |

### Prio C

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-13 | Noten-Liste in Statistiken mit Positionsfilter | C | S | neu | Triage | Matthias |  | L-09 |
| I-14 | Magazin „Eiszeit“ erweitern (Gerüchteküche, Lazarett, Leserbriefe, Interviews …) | C | M | neu | Triage | Matthias |  | L-08 |
| I-15 | Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung) | C | M | neu | Triage | Matthias |  | L-05 |
| I-16 | Vertragsauflösung gegen Abfindung auch für den Manager | C | M | neu | geparkt (Matthias 01.12.2026) | Matthias |  | S-19 |
| I-17 | Rivalitäten in der Datenwerkstatt | C |  | neu | Triage | Matthias |  | S-05 |
| I-18 | Testspiele und Turniere ausbauen | C |  | neu | Triage (Testspiel-Planer im Sommer gibt es schon) | Matthias |  | S-07 |
| I-19 | Mehrere Spielstände | C |  | neu | Triage | Matthias |  | S-08 |
| I-20 | Manager-Karriere mit Vereinswechsel | C |  | neu | Triage | Matthias |  | S-09 |
| I-21 | Entwicklung der Charakterzüge | C |  | neu | Triage | Matthias |  | S-10 |
| I-22 | Sponsoren auf Ärmel und Helm, Texturen | C |  | neu | nach K-05 | Matthias |  | G-05 |
| I-23 | Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels) | C | L | neu | nach I-12; Ziel R-2 | Matthias |  | X-07 |
| I-24 | Pressekonferenz und Sommerpläne als Daten | C |  | neu | Triage | Matthias |  | E-04 |
| I-25 | Multiplayer: fester Takt, Co-Trainer nach Frist, Bereit-Knopf | C | L | neu | Ziel R-3; Vorarbeit: prepareMatchday, coachTalks, lastChance auf clubId umstellen | Matthias |  | X-05 |
| I-26 | App-Version: erst PWA, dann Tauri | C | L | neu | Ziel R-2 | Matthias |  | X-06 |
| I-27 | Mehrsprachigkeit | C | L | neu | Triage | Matthias |  | X-08 |

## Bugs & Anpassungen (noch keinem Paket zugeordnet)

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-04 | Bilder Paket 37 Baustelle & Berater (Spatenstich, Anruf/Video/Tryout, Feed-Fotos) | B | S | neu | Bilder erzeugen; Einbau vorbereitet | Matthias | Matthias |  |
| A-05 | Sound-Paket 2 | B | S | neu | Sounds erzeugen; Einbau vorbereitet | Matthias | Matthias | G-03 |
| A-08 | Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach config/ | C | M | neu | nur nebenbei, wenn der Wert ohnehin angefasst wird | Claude |  | X-04 |
| A-09 | Zerlegen von LiveMatch, Matchday, narrator.read; Programm in Teilen laden; Feld investments.marketing streichen | C | M | neu | jeweils mit dem passenden Paket | Claude |  | X-17 |

## Beobachtungen ohne Test

*– keine –*

## Wartet auf Matthias

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| K-01 | Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) | A? | L | neu | klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln | Matthias | T-03 | W-15 |
| I-01 | Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend | A? | M | neu | Vorschlag: mit K-03 bündeln (Taktik passt zum Kader) | Matthias |  | S-24 |
| K-02 | Simulierte ausländische Ligen (Ausländer unter Vertrag, Wechsel per Ablöse/Klausel) | A? | L | neu | klären: Länder/Ligen, Vereinszahl, Stärke, Ablösen, Wechsel deutscher Spieler ins Ausland | Matthias |  | S-22 |
| I-02 | Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) | A? | S–M | neu | Vorschlag: mit K-03 bündeln | Matthias |  | L-10 |
| K-03 | Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe | A? | M–L | neu | nach T-01 Block 1c Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket) | Matthias | T-01 | L-11 |
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | B | S | neu | Einbau, sobald Bilder da (sonst P-05 ohne A-03) | Claude | Matthias | G-07 |
| A-04 | Bilder Paket 37 Baustelle & Berater (Spatenstich, Anruf/Video/Tryout, Feed-Fotos) | B | S | neu | Bilder erzeugen; Einbau vorbereitet | Matthias | Matthias |  |
| A-05 | Sound-Paket 2 | B | S | neu | Sounds erzeugen; Einbau vorbereitet | Matthias | Matthias | G-03 |
| I-03 | Geheimtipp ausländischer Spielerberater (Hidden Gem, Probetraining oder Vertrag) | B? | M | neu | Triage; passt zu K-02 (klären: Häufigkeit, Kosten, Wechselchance) | Matthias |  | S-26 |
| K-04 | Deadline Day (31.08.): eigener Bildschirm, Transfer-Ticker, Last-Minute-Anrufe, Panikmeter | B? | M–L | neu | Konzept steht (sommerpause-neu.md); Prio und Paket festlegen | Matthias |  | S-29 |
| I-04 | Mali relativ zur Liga verschärfen (Raum weit unter Ligaschnitt) | B? | S–M | neu | Triage | Matthias |  | S-25 |
| K-05 | Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit) | B? | M | neu | Prio festlegen (bisher: ganz am Ende vor R1) | Matthias |  | G-02 |
| I-05 | Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung | B? | M | neu | Triage | Matthias |  | S-04 |
| I-06 | Mäzen-Events (seltene Wünsche, Laune des Mäzens) | B? | M | neu | Einplanung entscheiden | Matthias | Matthias | E-01 |
| I-07 | Zusätzliche Spieler-Events, auch interaktiv (Heimweh, Kabinenzoff, Formkrise …) | B? | M | neu | Einplanung entscheiden | Matthias | Matthias | E-02 |
| I-08 | Zuschauer und Stimmung im Live-Ticker (dabei LiveMatch zerlegen) | B? | M | neu | Triage | Matthias |  | L-04 |
| I-09 | Sponsoren mit Bedingungen | B? | M | neu | Triage | Matthias |  | W-06 |
| I-10 | Seitenleisten am Desktop (Tabelle, nächste Spiele) | B? | M | neu | zurückgestellt; erst Woche-Seite neu bewerten (klären: Inhalte, Breite, einklappbar) | Matthias |  | T-10 |
| I-11 | Grafik: Wappen-Upload, Trikot-Vorlagen, Porträts in Listen, Sommerpause-Seiten, Datenwerkstatt | B? | M | neu | Triage | Matthias |  | G-04 |
| I-12 | Grundlage Admin-Editor (Events als Zod-Schema, Inhalte als JSON, Verletzungsarten als Katalog) | B? | M–L | neu | Triage; Editor-Oberfläche danach (I-23) | Matthias |  | X-13 |

## Erledigt (letzte Pakete, Details im CHANGELOG)

- **P-01** Zeit-Paket: Tagesschritt, Sommerpause in Tagen, Sommer-Transfermarkt (Z-1 bis Z-6) (2026-12-04)
- **P-02** Aufräum-Block nach Architektur-Review 4 (2026-12-04)
- **P-03** Simulationsumgebung (pnpm simlab), Lieferungen 1–6 (2026-12-04)
- **P-04** Kleinigkeiten 1 (2026-12-04)
