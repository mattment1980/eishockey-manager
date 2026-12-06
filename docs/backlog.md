# Backlog – Übersicht

> **Automatisch erzeugt** aus `docs/backlog.csv` mit `node docs/backlog.mjs` (2026-12-06). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: `docs/arbeitsstand.md`.

Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: R-4, P-06, K-09, I-34, B-03, A-18, O-25, T-08.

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
  - **A-13** Kosmetik Trikotvorstellung: je Design (klassisch, modern, retro) 15 Trikotbilder; bei der Wahl in der Sommerpause zeigt jede Option ein Bild, je Saison und Verein fest ausgewählt · S · B ✔ — – *(Claude)*
  - **A-15** Kosmetik Vereinslogos: eigene Logos für die 54 festen Vereine statt des gebauten Wappens; gebautes Wappen bleibt für Aufsteiger aus der Regionalliga und geänderte Namen/Farben · S · B ✔ — – *(Claude)*

### Nach R1

*– leer –*

## Tests & Kalibrierung

Beobachtungen hängen am Test, der sie misst. Reine Parameter-Kalibrierung geht direkt in die Umsetzung; Konzept nur bei Änderungen an Engine oder Oberfläche.

- **T-01** Balancing Block 0–1c: Kennzahl Jahresüberschuss, Spielberechnung (Tore, Kantersiege, Torhüter, Liga 2/3), Taktik-Paarungen · L · A ▶ — K-08 gebaut und im Spiel geeicht (docs/engine-k08.md); nach dem Deploy: Kalibrierung Wirtschaft/Saison mit neuer Engine (simlab eichen, Bestätigung 8×15), dann A-11 *(Claude (Kalibrierung))*
  - **O-06** Liga 1 zu torreich und zu einseitig (6,13 Tore statt 5,78; 10+ Tore 10,6 %) · A ✓ — umgesetzt auf balancing-runde (SCORE_EFFECT_LEAD 0,35, MISS_BASE 0,33, BLOWOUT 0,5/0,3, DAY_FORM_SD 0,11); bestätigt 8×15: Tore 5,64/5,81/5,77, Ein-Tor-Spiele 42 %; mit Block 1c erneut prüfen *(Claude (Kalibrierung))*
  - **O-07** Kennzahl Jahresüberschuss ohne Sommerbuchungen (1–2 Prozentpunkte zu hoch) · A ✓ — umgesetzt auf balancing-runde (Abschlussbilanz); Jahresüberschuss 2,3/1,7/0,9 % – geht mit T-01 online *(Claude (Kalibrierung))*
  - **O-08** Torhüterstärke wirkt über xG hinaus nur schwach · S · A — Fangquote nach Stärke bei gleichem xG messen *(Claude (Kalibrierung))*
  - **O-09** Kantersiege 10+ Tore 8,5–9,3 % (Ziel ≤ 8) · S · A ✓ — bestätigt 8×15: 10+ Tore 6,7/7,6/7,7 % (im Ziel); mit Block 1c erneut prüfen *(Claude (Kalibrierung))*
  - **A-11** Übersicht für Matthias: Haupteinflussfaktoren auf das Spielergebnis und verständliche Erklärung, wie die Spielengine rechnet (Stand nach K-08) · S · A ⏸ K-08 — am Ende von T-01 erstellen, nach K-08 und der Kalibrierung; bestehende Projekt-Dokumente einflussmatrix.md und engine-rechenweg-und-stellhebel.md auf den neuen Stand bringen *(Claude (Kalibrierung))*
  - **O-19** Fähigkeiten wirken kaum: +10 % Tempo, Wendigkeit, Puckführung, Passen, Körperspiel ±1 Punkt Siegchance (nur Schussgenauigkeit +2,4) · A ▶ — mit K-06 (Duellschärfe K_DUEL) beheben, Stärkewirkung ausgleichen *(Claude (Kalibrierung))*
  - **O-20** Taktiken sind feste Zu-/Abschläge (netFront +6, dump −4 Punkte), unabhängig von Spielertyp und Gegner; Stil-Rangfolge statt Stein-Papier-Schere · A ▶ — mit K-06 (Paarungen) beheben; Kreuztabelle als Messung *(Claude (Kalibrierung))*
  - **O-21** Defensive Fähigkeiten (Stellungsspiel, Stockcheck, Blocken, Antizipation) wirken im Standardspiel kaum (±1 Punkt je +10 %): Abwehr verhindert weder Chancen noch mindert sie deren Qualität · A ▶ — mit K-06 Abwehrarbeit (weniger Abschlüsse, Schüsse nach außen, Bedrängnis, Blocken, Passqualität) beheben und messen – Wunsch Matthias 05.12.2026: vor dem großen Lauf *(Claude (Kalibrierung))*
  - **O-23** Liga 1 mit K-08: mehr klare Spiele und weniger Verlängerungen als im Prototyp (Ein-Tor 38 statt 42 %, 3+ 43 statt 38 %, OT 17 statt 20 %); Liga 2/3 im Ziel · S · A — Ursache messen: Kaderstreuung Liga 1 (Weltgenerator/Etat) und Taktikwahl der KI (viel hohes Tempo, kaum Dump); dann Generator oder KI anpassen, nicht die Engine *(Claude (Kalibrierung))*
  - **O-10** Kalibrierung: klarer Favorit 70 %, Überzahlquote 16,4 % knapp unter Richtwert · B — bei eichen mitprüfen *(Claude (Kalibrierung))*
  - **O-22** Liga 3: zu viele Kantersiege (10+ Tore ≈ 12 % statt ≤ 8 %), unempfindlich gegen Spielstandseffekt, Duellschärfe und Kantersieg-Bremse · B — nach dem Bestätigungslauf untersuchen (vermutlich Stärkespreizung der Oberliga-Kader); Matthias: klare Kluft in der Oberliga ist in Ordnung *(Claude (Kalibrierung))*
  - **O-24** K-08 Statistik: Schussversuche (≈ 70 je Team) und Schüsse vorbei (≈ 26) deutlich höher als in echten Ligen; Tore, Schüsse aufs Tor und Blocks im Ziel · S · B? — prüfen, ob nur die Zählung (jeder Abschluss) oder MISS 0,37 zu hoch ist; Wirkung auf Noten/Statistikanzeige messen *(Claude (Kalibrierung))*

- **T-02** Balancing Block 2: Fitness und Verletzungen · M · A ⏸ T-01 — nach T-01 starten; vorher (nach Einbau K-08) Balancing-Plan für T-02 bis T-06 auf die neue Engine umschreiben und Matthias vorlegen: Würfel-Ergebnisse neu eichen, Ausgangsmessung Verletzungen/Ermüdung neu, Zielwerte und Läufe je Block (OK Matthias 06.12.2026) *(Claude (Kalibrierung))*
  - **O-14** Verletzungen je Team +1,8 seit Tagesschritt (Vorbereitungswochen trainiert) · A — ggf. Trainingsbelastung in der Vorbereitung senken *(Claude (Kalibrierung))*
  - **O-18** Testwelt Falkenstein: auffällig wenige Verletzte, Ursache ungeklärt · C — in T-02 kurz prüfen *(Claude (Kalibrierung))*

- **T-03** Balancing Block 3: Wirtschaft (Nachfrage, Überschüsse, Pleiten, Halle, Aufsteiger, Oberliga) · L · A ⏸ T-02 — nach T-02 starten *(Claude (Kalibrierung))*
  - **O-01** Überschüsse wachsen über die Jahre (Liga 2/3 nach 10 Saisons 4–5 % statt ≈ 2 %) · A — in T-03 messen *(Claude (Kalibrierung))*
  - **O-02** Sanierungsfälle und Insolvenzen zu hoch (7,9 je Sommer; Insolvenzen fast nur Liga 3, 4,6 je 10 Saisons, steigend von ≈ 1,8 auf ≈ 7,8) · A — in T-03 messen (Ziel neu: Liga 3 ≤ 3, Liga 1/2 ≤ 1 je 10 Saisons, kein Anstieg – Matthias 04.12.2026) *(Claude (Kalibrierung))*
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

- **K-01** Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) · L · A ⏸ T-03 — klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln; beim Konzept in mehrere Pakete aufteilen (OK Matthias) *(Matthias)*
  - **I-06** Mäzen-Events (seltene Wünsche, Laune des Mäzens) · M · A — mit K-01 konzipieren (Mäzen als Treiber für Ruhe/Unruhe) *(Matthias)*
  - **I-07** Spieler-Beziehungen und Events: versteckte Werte für Konflikte oder Harmonie mit Trainer, Vorstand, Fans, Mitspielern; daraus Zufallsereignisse und planbare Aktivitäten (Heimweh, Kabinenzoff, Formkrise …) · L · A — mit K-01 konzipieren; auf vorhandenen versteckten Werten (Professionalität, Anpassung) und Charakterzügen (Hitzkopf, Diva, Leader …) aufbauen *(Matthias)*
  - **I-21** Entwicklung der Charakterzüge (Züge verändern sich durch Konflikte oder Harmonie) · A — mit K-01 und I-07 konzipieren *(Matthias)*
  - **I-28** Umfeld des Vereins (nervös / entspannt …) als Einflussfaktor auf die Ruhe im Verein: hängt am Vereinstyp plus Zufall; ein hektisches Umfeld kann das Klima im Verein übersteigen (Vorbild: ruhiger Standort vs. Unruhe-Standort) · M · A — als Idee festgehalten; mit K-01 konzipieren *(Matthias)*
  - **I-29** Vertragsentscheidung der Spieler: Strahlkraft des Vereins (Erfolg, Stärke, Komfort, Anlagen, Stadion, Stadt, Finanzen) gegen Unruhe abwägen („toller Verein, aber Haifischbecken“) – ruhige kleine Vereine bekommen bessere Spieler günstiger · M · A — als Idee festgehalten; mit K-01 konzipieren – baut auf offerUtility auf (Sport, Fanbasis, Liga-Prestige, Glaubwürdigkeit sind schon drin, Unruhe fehlt) *(Matthias)*
- **K-02** Simulierte ausländische Ligen (Ausländer unter Vertrag, Wechsel per Ablöse/Klausel) · L · A — klären: Länder/Ligen, Vereinszahl, Stärke, Ablösen, Wechsel deutscher Spieler ins Ausland *(Matthias)*
  - **A-10** 'DE'-Literale auf homeNation umstellen · S · B — erster Schritt von K-02 *(Claude)*
- **K-03** Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe · M–L · A ⏸ T-01 — nach T-01 Block 1c Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket) *(Matthias)*
  - **I-01** Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend · M · A — mit K-03 konzipieren *(Matthias)*
  - **I-02** Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) · S–M · A — mit K-03 konzipieren *(Matthias)*
- **K-06** Taktik-Paarungen unter der Haube (Block 1c): Duellschärfe, Stein-Papier-Schere je Phase, Beherrschung je Einstellung, Taktik-Lernen mit Kapazität (je Gruppe 2 über 65 %), KI-Stilwahl nach Kader · L · A ▶ — umgesetzt auf balancing-runde: Paarungen Aufbau/Einstieg/Angriffsdrittel, Beherrschung je Einstellung inkl. Bonus perfekte Abwehr, Torformel Schütze/Torhüter getrennt, Taktik-Lernen (Übungen, Kapazität je Einstellung); offen: KI-Stilwahl, Wechsel im Spiel *(Claude)*
- **K-08** Spielsimulation neu: alles aus Einzelduellen (Rollen, Mismatches, freie Scheibe, Offensivpunkte mit Schwelle statt fester Schussrate) · L · A ▶ — Bau in TypeScript fertig auf Zweig k08-engine (Engine m10, Schalter C.ENGINE, Coaching-Regeln, Spielertypen im Generator, A-12, I-31, I-32, Eichung TSCALE/OFFSIDE); Matthias prüft im Spiel und gibt Deploy frei – vorher release/v1.25 sichern *(Matthias)*
  - **A-12** Offene Frage K-08: Alles, was Spielereignisse liest, an die neue Engine anbinden – Live-Ticker und Eisfläche, Kommentar, Spielernoten, Three Stars, Statistiken (Schüsse, xG, +/-), Feed und Magazin · L · A ✓ — umgesetzt auf k08-engine (Szenenprotokoll, Ableitung events/replay/Statistik, Vertragstest, Zeitlupe, Kommentar aus kommentar-neu.md); erledigt mit dem Deploy von K-08 *(Claude)*
  - **A-14** Prototyp K-08 für A-12 vorbereiten: jede Szene mit eigener Zeit, Vorlagen nur aus der sichtbaren Kette (Scorer neu prüfen), Gefoulter bei Strafen mitschreiben, Tor in der Verlängerung und Penaltyschießen als Ereignis · S · A ✔ — – *(Claude (Feineinstellung))*
  - **I-31** Momentum im Live-Erlebnis inszenieren: Überlegenheitsanzeige zeigt das Engine-Momentum (Zonen 50/80), Ticker/Kommentar/Sound bei Momentum-Phasen und Auszeiten · S–M · A ✓ — Druckmeter aus Engine-Momentum, Ticker bei Momentum/Auszeit umgesetzt (k08-engine); offen: Sound bei Momentum-Phasen; erledigt mit dem Deploy *(Claude)*
  - **I-32** Rückennummern: Feld am Spieler (eindeutig je Verein, Wunschnummer beim Wechsel), Anzeige auf den Punkten der Eisfläche und im Kader · S–M · A ✓ — umgesetzt (k08-engine): Player.number, Vergabe im Generator und täglich, Anzeige Eisfläche/Kader; offen: Wunschnummer im Vertragsgespräch wählbar; erledigt mit dem Deploy *(Claude)*
  - **B-02** Regionen der 2. Liga: REGION_L2 nutzt noch alte Kürzel (OST, FAL …), daher gelten alle Vereine der 2. Liga als Süd – Kassel, Krefeld, Rostock, Erfurt und Halle steigen in die Oberliga Süd ab · S · A? — mit der Überarbeitung der Kader für K-08 beheben: Schlüssel in REGION_L2 auf die aktuellen Kürzel aus CLUBS_DEL2_MODEL umstellen (Nord: KAS, KRE, ROK, ERF, HAL; übrige Süd), Test auf vollständige Zuordnung *(Claude)*
  - **A-16** Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil · M · B? ⏸ Matthias — Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon *(Claude)*
  - **A-17** K-08 Rest: KI-Trainer wählt Taktik je Sturmreihe nach Spielertypen (Prototyp LINE_TAC auto) und Training mit Über-/Unterzahl-Lerngruppen · M · B? — nach dem Deploy von K-08 mit A-16 (Oberfläche Taktik je Reihe) planen; Engine liest lineTactics schon *(Claude)*
  - **I-33** Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) · S · C? — Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden *(Matthias)*

### Prio B

- **K-04** Deadline Day (31.08.): eigener Bildschirm, Transfer-Ticker, Last-Minute-Anrufe, Panikmeter · M–L · B — Konzept steht (sommerpause-neu.md); Paket nach R1-Kern einplanen *(Matthias)*
- **K-05** Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit) · M · B — Paket vor R1 einplanen (Logos liegen bereit) *(Matthias)*

## Ideen (noch keinem Konzept zugeordnet)

### Prio B

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-04 | Mali relativ zur Liga verschärfen (Raum weit unter Ligaschnitt) | B | S–M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | S-25 |
| I-05 | Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | S-04 |
| I-08 | Zuschauer und Stimmung im Live-Ticker (dabei LiveMatch zerlegen) | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | L-04 |
| I-09 | Sponsoren mit Bedingungen | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | W-06 |
| I-11 | Grafik: Wappen-Upload, Trikot-Vorlagen, Porträts in Listen, Sommerpause-Seiten, Datenwerkstatt | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | G-04 |
| I-30 | Große Strafen im Spiel: 5-Minuten-Strafen, Spieldauer-Disziplinarstrafen (5 + Spieldauer), Sperren für Folgespiele; zusammen mit Verletzungen im Spiel | B |  | neu | bei Gelegenheit mit Verletzungen im Spiel als Konzept angehen (nach K-08) | Matthias |  |  |

### Prio C

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-10 | Seitenleisten am Desktop (Tabelle, nächste Spiele) | C | M | neu | zurückgestellt; erst Woche-Seite neu bewerten (klären: Inhalte, Breite, einklappbar) | Matthias |  | T-10 |
| I-12 | Grundlage Admin-Editor (Events als Zod-Schema, Inhalte als JSON, Verletzungsarten als Katalog) | C | M–L | neu | Triage; Editor-Oberfläche danach (I-23) | Matthias |  | X-13 |
| I-13 | Noten-Liste in Statistiken mit Positionsfilter | C | S | neu | Triage | Matthias |  | L-09 |
| I-14 | Magazin „Eiszeit“ erweitern (Gerüchteküche, Lazarett, Leserbriefe, Interviews …) | C | M | neu | Triage | Matthias |  | L-08 |
| I-15 | Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung) | C | M | neu | Triage | Matthias |  | L-05 |
| I-16 | Vertragsauflösung gegen Abfindung auch für den Manager | C | M | neu | geparkt (Matthias 01.12.2026) | Matthias |  | S-19 |
| I-17 | Rivalitäten in der Datenwerkstatt | C |  | neu | Triage | Matthias |  | S-05 |
| I-18 | Testspiele und Turniere ausbauen | C |  | neu | Triage (Testspiel-Planer im Sommer gibt es schon) | Matthias |  | S-07 |
| I-19 | Mehrere Spielstände | C |  | neu | Triage | Matthias |  | S-08 |
| I-20 | Manager-Karriere mit Vereinswechsel | C |  | neu | Triage | Matthias |  | S-09 |
| I-22 | Sponsoren auf Ärmel und Helm, Texturen | C |  | neu | nach K-05 | Matthias |  | G-05 |
| I-23 | Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels) | C | L | neu | nach I-12; Ziel R-2 | Matthias |  | X-07 |
| I-24 | Pressekonferenz und Sommerpläne als Daten | C |  | neu | Triage | Matthias |  | E-04 |
| I-25 | Multiplayer: fester Takt, Co-Trainer nach Frist, Bereit-Knopf | C | L | neu | Ziel R-3; Vorarbeit: prepareMatchday, coachTalks, lastChance auf clubId umstellen | Matthias |  | X-05 |
| I-26 | App-Version: erst PWA, dann Tauri | C | L | neu | Ziel R-2 | Matthias |  | X-06 |
| I-27 | Mehrsprachigkeit | C | L | neu | Triage | Matthias |  | X-08 |

## Bugs & Anpassungen (noch keinem Paket zugeordnet)

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | C | S | neu | zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da | Claude | Matthias | G-07 |
| A-05 | Sound-Paket 2 | C | S | neu | Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts | Matthias | Matthias | G-03 |
| A-08 | Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach config/ | C | M | neu | nur nebenbei, wenn der Wert ohnehin angefasst wird | Claude |  | X-04 |
| A-09 | Zerlegen von LiveMatch, Matchday, narrator.read; Programm in Teilen laden; Feld investments.marketing streichen | C | M | neu | jeweils mit dem passenden Paket | Claude |  | X-17 |

## Beobachtungen ohne Test

*– keine –*

## Wartet auf Matthias

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-16 | Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil | B? | M | neu | Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon | Claude | Matthias |  |
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | C | S | neu | zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da | Claude | Matthias | G-07 |
| A-05 | Sound-Paket 2 | C | S | neu | Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts | Matthias | Matthias | G-03 |
| I-33 | Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) | C? | S | neu | Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden | Matthias |  |  |

## Erledigt (letzte Pakete, Details im CHANGELOG)

- **P-01** Zeit-Paket: Tagesschritt, Sommerpause in Tagen, Sommer-Transfermarkt (Z-1 bis Z-6) (2026-12-04)
- **P-02** Aufräum-Block nach Architektur-Review 4 (2026-12-04)
- **P-03** Simulationsumgebung (pnpm simlab), Lieferungen 1–6 (2026-12-04)
- **P-04** Kleinigkeiten 1 (2026-12-04)
