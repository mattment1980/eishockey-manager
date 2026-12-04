# Backlog – einzige Liste offener Punkte

Stand: 04.12.2026, nach Z-6 · Erledigtes steht im `CHANGELOG.md`, Konzepte in den Fachdokumenten bzw. im Claude-Projekt.

| Fach | Inhalt | Stand |
|---|---|---|
| 1 Jetzt | in Arbeit (höchstens 3) | Z-5 fertig auf Zweig (Deploy auf Zuruf) |
| 2 Offene ToDos/Issues | Prio 1 | Paket „Kleinigkeiten“ voll (10 Punkte) |
| 3 Balancing-Issues | Prio 2, Mängelliste für die große Balancing-Runde | 6 Themen, 1 Entscheidung offen |
| 4 Als Nächstes | beschlossen, Reihenfolge fest | Zeit-Paket → W-15 → S-22 → Balancing-Runde |
| 5 Ideen – bald | gewollt, Einplanung offen | |
| 6 Ideen – später | | |
| 7 Beobachten | | |
| 8 Wartet auf Matthias | Bilder, Sounds, Entscheidungen | |

## Regeln (Matthias 30.11.2026)

- **Eine Liste:** nur diese Datei. Konzeptdokumente enthalten nur Konzept und Entscheidungen. `docs/uebergabe.md` verweist nur auf Fach 1. Erledigtes kommt ins `CHANGELOG.md` und wird hier gestrichen.
- **Nur Entwicklung des Spiels:** Tests mit Testspielern plant Matthias separat.
- **Eintrag:** `Kennung · Titel · Größe (S/M/L) · Verweis`, Details höchstens ein bis zwei Sätze. Kennungen bleiben fest, auch wenn ein Punkt das Fach wechselt. Neue Kennung = nächste freie Nummer im Bereich (zuletzt vergeben: E-05, G-10, L-09, M-08, S-29, T-22, W-16, X-14).
- **Bereiche:** W Wirtschaft · L Live-Spiel · E Events · S Spiel/Kader/Markt · M Spielsimulation · G Grafik/Sound · T Tutorial/UX · X Technik/Doku
- **Priorität:** Fach 1 → 2 → 3 → 4. Balancing-Issue = Spiel funktioniert, wirkt aber unrealistisch: erst messen (Kennzahl + Zielwert), dann Stellschraube drehen.
- **Ablauf:** Am Sitzungsende neue Punkte einsortieren. Zu Beginn jeder Lieferung kurze Triage mit Matthias (was rückt von 5 nach 4, von 4 nach 1, was fliegt raus).
- **Paket „Kleinigkeiten“:** kleine Punkte (S, höchstens S–M) in Fach 2 sammeln; ab 5–6 Themen in einem Rutsch (ein Zweig, ein Deploy).
- **Parallel arbeiten:** Nur eine Sitzung baut an Spiellogik. Reine Inhaltslieferungen (Bilder, Sounds) dürfen parallel auf eigenem Zweig ab `main` laufen, wenn sie nur eigene Dateien, die Zuordnung (`images.ts`/`sound.ts`) und eine Zeile im `CHANGELOG.md` berühren. Backlog und Übergabe pflegt dann die Haupt-Sitzung.

## 1 · Jetzt

**Z-1** Tageskern (T-20) – online 04.12.2026 (Rücksprungpunkt `release/v1.05`).

**Z-2** Sommerpause in Tagen – online 04.12.2026 (Rücksprungpunkt `release/v1.07`).

**Z-2b** Sommer je Verein, Trainingslager in Tagen, Testspiele bis 05.09., Urlaubspost – online 04.12.2026 (Rücksprungpunkt `release/v1.08`).

**Z-3** Entwicklung in zwei Schritten (Saisonbewertung bei den Exit-Gesprächen mit Notenschnitt S-23, Leistungstest am 01.08. mit Combine, Sommer-Motivation aus dem Gespräch, Nachwuchs 01.08./Frist 10.08.) – online 04.12.2026 (Rücksprungpunkt `release/v1.09`).

**Z-4** Sportdirektor + Suchaufträge, KI-Unschärfe, Scouting im Sommer – online 04.12.2026 (Rücksprungpunkt `release/v1.10`).

**Z-6** Sommerpause im normalen Kalender – online 04.12.2026 (Rücksprungpunkt `release/v1.11`; Durchlauf von Matthias als Playtesting in der Balancing-Runde): Termine mit Datum und eigenen Fenstern (Exit-Gespräche mit Aufdecken, Sommerpläne, Rückkehr mit Kommentar Athletiktrainer → Combine → Aufwertung, Talenteabend, übrige Termine im Rahmen `TerminFrame`), Echo in Feed und Meldungen. Wirkungshinweise bei Pressekonferenz, Trikot und Camp-Ereignissen entfernt (Matthias 04.12.2026).

**Z-5** Baustellen und Berater-Anrufe (S-03/S-26) – fertig auf Zweig `z5-baustellen-berater` (04.12.2026), Deploy auf Zuruf (Rücksprungpunkt dann `release/v1.12`); Deadline Day herausgelöst als S-29 (Fach 5).

*Beobachten (Balancing-Runde):* Z-4 Kennzahlen Liga 1 Saisonergebnis Ø 753 → 500 T€ (eine Welt; Labor nur −0,2 Prozentpunkte).

*Davor:* Zuletzt online (03.12.2026): S-01 Jugendarbeit (a + b), S-02a Halle & Ausbau, S-02b Betrieb & Geschäftsstelle (Rücksprungpunkt `release/v1.04`). Offen sind dort nur noch Bilder (Fach 8).

## 2 · Offene ToDos / Issues

**Paket „Kleinigkeiten“** (10 Punkte, bereit für einen Rutsch):

- **W-16** Weniger Sponsorentermine · S–M · `core/sponsors/`, `config/sponsors.ts`, `content/events/termine.ts`, `docs/sponsoring.md` — 16–20 Pflichttermine je Saison nerven; deutlich weniger Termine mit mehr Gewicht je Termin (Wert beim Verhandeln, Abzug bei Fehlen), Sponsoreinnahmen gesamt etwa gleich.
- **L-03** Three Stars mit Wirkung · S · Projekt `live-spiel.md` §5 — Moral +1 für den 1. Stern, Sterne-Wertung je Saison im Profil und bei den Ehrungen. Ändert Verhalten → `check:full --save`.
- **G-08** Keine doppelten Gesichter im selben Kader · S · `core/faces.ts`, `data/generator.ts` — beim Erzeugen der Welt und neuer Spieler ein im Kader schon vergebenes Gesicht neu ziehen.
- **S-27** Personalnot mit echten U20-Spielern · S–M · `shortage.ts` (S-16) — bei zu dünnem Kader statt anonymer Platzhalter die besten passenden U20-Spieler nachziehen (wie Hochziehen, ohne Kader-/Ausländerregeln). Klären: KI-Vereine haben nur Teamstärken – Platzhalter behalten oder Spieler aus der Teamstärke erzeugen.
- **S-28** Eigener Nachwuchs vollständig gescoutet (Wunsch Matthias 03.12.2026) · S · `core/scouting.ts` (`playerView`, `initScouting`, `updateScouting`) — U17/U20-Spieler des eigenen Vereins wie eigene Profis zeigen (Stufe 4, Werte genau). Ursache: Jugendspieler haben keinen Vertrag (`contract` null, Verein in `youthClub`), deshalb greift die Regel „eigener Verein = 400 Punkte“ nicht. *Klären:* gilt das auch für Kandidaten aus dem Pool im Sommer (`team: 'cand'`) und für temporär hochgezogene Spieler?
- **T-21** Reiter im Verein neu ordnen · S — „Stadion“ → **„Zuschauer“** (Preise, Dauerkarten, Catering, Aktionen, Sicherheit, Heimspiele), „Halle“ → **„Ausbau“**, „Standort“ → **„Geschäftsstelle“** (Abteilungen, Medienteam, Fanshops, Reisen & Ausrüstung). Umzüge: Ansehen bei Sponsoren → Sponsoren, Fansegmente → Zuschauer, Geldgeber → Finanzen. Tutorial und Handbuch mitziehen.
- **G-09** Kosmetik: „Simuliere …“ beim Weiterschalten der Tage · S · `components/Header.tsx` (`sim-badge`), ggf. `views/matchday/Matchday.tsx` — der Schriftzug erscheint unter den Knöpfen und lässt den Rest der Seite springen. Wunsch Matthias 04.12.2026: am liebsten ganz weglassen, sonst neben die Knöpfe (ohne Layoutsprung).
- **T-22** Kosmetik: Nachwuchs-Untermenü „Teams“ → **„Tabellen“** · S · `views/youth/YouthView.tsx` (Reiterliste, Überschrift), `tutorial/pages.ts` (`yo-teams`), Handbuch — Wunsch Matthias 04.12.2026; zeigt die Stände von U17/U20 in ihren Ligen, „Teams“ ist neben „Kader“ missverständlich.
- **G-10** Vorschaubilder zu klein (Wunsch Matthias 04.12.2026) · S · `views/youth/YouthView.tsx` (Akademie: `.thumb` 64 × 40 px), gleiches Muster in `views/club/Venue.tsx` (Komfort und Räume) — Bilder deutlich größer zeigen, z. B. als eigenes Bild je Zeile (≈ 160–200 px breit) oder Karte mit Bild oben; am Handy darunter statt daneben.
- **G-07** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S — *wartet auf Bilder von Matthias*, sonst ohne G-07 liefern.

## 3 · Balancing-Issues

Mängelliste für die große Balancing-Runde (Fach 4, Schritt 4). Abweichungen aus Grobprüfungen werden hier notiert, nicht sofort gedreht.

**Werkzeuge:** `scripts/geldfluss.ts` (zwei Stände, gleicher Startwert, 4 Saisons ≈ 5 Min.) · Langzeit `npx tsx scripts/langzeit-check.ts basis|strategie <seed> [saisons]` (3 Welten × 10 Saisons ≈ 11 Min.), Auswertung `langzeit-report.ts`, `betrieb-report.ts`, `stadion-report.ts` · Dashboards „Langzeit-Test Stufe 1/2“ und „Langzeit-Test Stadion“ (Claude-Artefakte)

**Aktueller Stand Wirtschaft** (nach S-02b-Maßnahmenpaket, 3 Welten × 10 Saisons):

| Kennzahl | Liga 1 / 2 / 3 | Ziel | Vorher |
|---|---|---|---|
| Ergebnis vom Umsatz | 3,4 / 5,2 / 3,7 % | 0–3 % | 5,9 / 4,4 / 3,5 % (S-02b vor Paket) |
| Personalanteil | 58 % / – / – | 55–65 % | 59 % |
| Sanierungsfälle je Sommer | 4,3 | ≤ 3 | S-02a 3,7 |
| Insolvenzen je Welt | 2,3 (Läufe streuen 1,3–3,0) | ≤ 1 | S-02a 1,0 |
| Auslastung Liga 1 | 86,2 % | bis 86 % | |

**B-1 Überschüsse wachsen über die Jahre** — Liga 2/3 nach 4 Saisons ≈ 0–2 %, nach 10 Saisons ≈ 4–5 % vom Umsatz. Mit Stadionausbau Liga 1/2 3,7/3,2 % (S-02a-Wirkungen allein: Liga 1 4,2 %) – Mehreinnahmen aus Plätzen, Presse, Komfort, VIP werden nicht voll ausgegeben. Erkenntnis aus dem Maßnahmenpaket: geplante neue Kosten senken nur den Gehaltsrahmen, wirksam ist nur die Planung (`CALC.PLAN_TICKETS`). Abfluss im Winter (`business/surplus.ts`) gebaut, aber aus – kippt Liga 2/3 ins Minus.

**B-2 Sanierungsfälle und Insolvenzen zu hoch** — siehe Tabelle; über 15 Saisons Ø ≈ 6 Sanierungsfälle je Sommer und 1–2 Insolvenzen je Welt, unabhängig vom Stadion, erst ab Saison 10+ sichtbar → Langzeit-Tests künftig über 15 Saisons. Ausbildungs-/Aufsteigervereine in Liga 3 in ≈ 20 % der Saisons tief im Minus (S-02a ≈ 9 %).

**B-3 Nachfrage-Drift** — Fanbasis/Nachfrage wachsen zu stark: ohne Ausbau in Saison 15 66–68 % der Heimspiele ausverkauft (Start 6–14 %), Auslastung 93–95 % (Ziel 82/78/72 %); mit KI-Ausbau 27–42 % ausverkauft, Auslastung 82–91 %. Ursache suchen (Fanbasis-Zuwachs bei voller Halle, Marketing, Komfort).

**B-4 Stadion und KI-Bauverhalten** — Liga 1 wächst nur über Betreiber-Ausbau (seit S-02b möglich; vorher Ø 8.200 Plätze trotz 42 % ausverkauft – nachmessen). KI übernimmt nie eine Halle und baut nie neu (rechnet sich mit heutigen Werten nicht, Bedingungen `AI_VENUE` zu streng). Unterhalt steigt bis Saison 15 auf 2,4/3,8/3,6 % des Etats – prüfen, ob gewollt (`VENUE.UPKEEP_SHARE`).

**B-5 Spielerstärke nach S-01/S-02** — Liga 2 Ø Stärke −0,20 durch Unterhalt (≈ 1,5 % des Etats; ggf. Start-Ausstattung Liga 2 oder Satz senken). Liga 3 Ø Stärke −0,18 und Saisonergebnis −19 T€ (KI-Übernahmen ohne Ligabonus, Akademie-Mindestkosten über altem Nachwuchsbetrag kleiner Vereine). Liga 1 (S-02a) Ø Stärke −0,15, Heimsiege −0,9 Punkte.

**Entscheidung offen (Matthias):** Nachwuchs-Mindestbetrag der KI (`COSTS.AI_YOUTH_FLOOR`, vorerst an) behalten oder Überschuss in den Ausbau der Akademie lenken? Ohne beides fließt das Geld in Gehälter (Personalanteil Liga 1 66 %, Sanierungsfälle 6,0).

## 4 · Als Nächstes (Reihenfolge fest)

Fahrplan Matthias 03.12.2026, Zeit-Paket vorgezogen 04.12.2026. Schritte 1–3 je mit **Grobprüfung** (`check:full`, Labor `schnell`, kurzer Langzeit-Lauf: nichts kippt – keine Insolvenzwelle, Ligastärke stabil, Zuschauer plausibel); Abweichungen in Fach 3 notieren.

1. **Zeit-Paket** · L — **T-20** Tagesschritt (Variante B) + **Sommerpause in Tagen statt Phasen** (Phasen werden Termine, gleiche Uhr ohne Spiele; Matthias: Phasen sind ein Bruch im Spiel) + **S-03** Sommer-Transfermarkt (Berater-Anrufe, Deadline Day, neue Staff-Rolle Sportdirektor mit Suchaufträgen) mit **S-26** und **S-23**. Konzept vollständig entschieden 04.12.2026 (Inhalte, Timing, Tagesschritte/Multiplayer): Projekt `sommerpause-neu.md`, Grundsätze in `docs/entscheidungen.md`; Lieferungen: Z-1, Z-2, Z-2b, Z-3, Z-4 online; Z-6 online; offen Z-5 (Baustellen, Berater-Anrufe S-03/S-26; Deadline Day → S-29). Vorgezogen vor W-15/S-22 (Matthias 04.12.2026)
2. **W-15** Ruhe im Verein · L
3. **S-22** Simulierte ausländische Ligen · L
4. **Große Balancing-Runde** · L — Mängelliste = Fach 3; dazu **Playtesting** durch Matthias (u. a. kompletter Sommer nach Z-6, Rückmeldungen hier einsortieren)
5. Danach kleinere Sachen, Bugs, Kosmetik, Feinjustierung Balancing
6. Ganz am Ende: **G-02** Sponsoren auf Bande und Eis · M (Logos und Vorlagen liegen bereit) · **G-03** Sound-Paket 2 · S (Projekt `sound-liste.md`)

**W-15 Ruhe im Verein** (Idee Matthias 02.12.2026): neuer Wert 1–100 (100 = totale Ruhe), damit Sparen spürbar wird. Viel Ruhe: bessere Moral, Spieler kommen gern. Unruhe: Moral sinkt, mehr Disziplinlosigkeiten und negative Events, Spieler wollen nicht kommen, Fanbasis baut schneller ab. Kommt nach S-02, weil die Ruhe an Wirtschaftsentscheidungen hängt (z. B. wenig Öffentlichkeitsarbeit → Unruhe); „alle Ein-/Ausgabequellen steuerbar“ ist in S-02 aufgegangen. *Vorher klären:* Treiber (Finanzen, Ergebnisse, Vorstand, Mäzen, Presse, Trainerwechsel, Kabinenzoff), Wirkungsstärke, Anzeige ohne Engine-Zahlen, Verhältnis zu Fanstimmung und Vorstandsvertrauen, KI-Vereine gleich behandeln.

**S-22 Ausländische Ligen** (Idee Matthias 02.12.2026): vereinfachte Simulation (nur Ergebnisse und Spielerwerte), in der die Ausländer unter Vertrag stehen → kaum noch Vereinslose, Spieler kommen per Wechsel (Ablöse, Ausstiegsklausel, Vertragsende); entlastet die Wirtschaft, ersetzt S-17 und `FREE_AGENTS.POOL_BUFFER`. Später ggf. auch für Nachwuchsligen. *Vorher klären:* Länder/Ligen, Vereinszahl, Stärke je Liga, Ablösesummen, Wechsel deutscher Spieler ins Ausland.

**T-20 Tagesschritt** (Idee Matthias 03.12.2026): Knopf „Weiter bis zum nächsten Spiel/Ereignis“, Wochenstreifen füllt sich Tag für Tag, Halt mitten in der Woche bei Entscheidungen. Variante B: `beforeKickoff` (`core/matchday.ts`) in Tagesschritte zerlegen – Heilung, Termine (`TerminPlanSchema.day`), Zufallsereignis mit festem Wochentag, Monatsabschluss am Monatsende; Training bleibt wochenweise; bereitet den Multiplayer-Zeitplan vor. (A nur Anzeige · S; C alles täglich · L.) *Vorher klären:* Haltepunkte, sichtbares Ticken oder Durchlauf.

**Große Balancing-Runde – Aufgaben:**
- Zielwerte um Jugend, Stadion, Ruhe im Verein und Auslandsmarkt ergänzen
- **Schnelle Simulationsinstrumente zuerst** (Matthias 03.12.2026): Werkzeuge, die nur einen Aspekt prüfen und in Minuten laufen – Wirtschaft ohne Spielengine (Ergebnisse aus Stärke gewürfelt), Geldfluss-Vergleich (`geldfluss.ts` als Anfang), Plan gegen Ist je Posten, Fanbasis-/Nachfrage-Drift, Sanierungs-/Insolvenzrisiko je Vereinstyp. Ziel: Varianten in < 5 Min. vergleichen, Langzeit-Läufe nur zur Bestätigung
- **Strategie-Vergleich Infrastruktur** (Matthias 03.12.2026): gleicher Verein, gleicher Zufallsschlüssel, 15 Saisons, nur die Strategie unterscheidet sich – (a) nur Pflicht/Lizenz, jeder Euro in Spieler, (b) alle Upgrades ohne Platzausbau, (c) voller Ausbau inkl. Plätze. Vergleich in Saison 10–15: Cashflow, Kaderstärke, Kaderalter, Platzierungen. Als Strategie-Modus im Labor (`lab/run.ts`, `langzeit-check.ts strategie`); S-18 dabei miterledigen

## 5 · Ideen – bald (gewollt, Einplanung offen)

*Markt und Kader*
- **S-29** Deadline Day (31.08.) · M–L · Projekt `sommerpause-neu.md` (Abschnitt „Deadline Day“) — eigener Bildschirm im Stundentakt mit Transfer-Ticker, 3–5 Last-Minute-Anrufen, Panikmeter, Gewinner/Verlierer im Feed; danach gehen Vereinslose meist ins Ausland. Aus Z-5 herausgelöst (Matthias 04.12.2026)
- **S-26** „Geheimtipp“ ausländischer Spielerberater · M — ein paar Anrufe je Sommer mit „Hidden Gem“ und Video; Einschätzung nur über eigene Scouts (treffsicher nach Qualität); Schnäppchen oder Flop; Probetraining (teurer, Risiko: guter Spieler geht danach woanders hin) oder voller Vertrag (Risiko Flop). Passt zu S-03/S-22. *Klären:* Häufigkeit, Verteilung, Kosten, Wechselchance, Meldungsart
- **S-24** Spielertypen · M — Typ aus Attributen (Defensivstürmer, Sniper, Spielmacher, Powerforward, Offensivverteidiger, Abwehrturm, Allrounder; Torhüter nach Stil), höchstens ein Haupttyp, rein darstellend; Profil, Kaderlisten, Filter in Markt/Scouting; Katalog und Schwellen in `config/`
- **S-25** Mali relativ zur Liga verschärfen · S–M · `venue/effects.ts` — liegt ein Raum weit unter dem Ligaschnitt, wird der Malus größer (zusätzlich zur absoluten Messung)
- **S-04** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M

*Events und Live-Spiel*
- **E-01** Mäzen-Events · M — seltene Wünsche (Lieblingsspieler in Reihe 1, Trainer entlassen, Spieler holen/halten, Mindestplatz, Firmenauftritt); nicht erfüllt → `club.backer.mood` sinkt; als Events nach `events-anleitung.md`
- **E-02** Zusätzliche Spieler-Events, auch interaktiv · M — Eiszeit/Reihe 1, Heimweh, Familie, Kabinenzoff, Partynacht, Interview, Formkrise, vorzeitiges Vertragsgespräch, Jubiläum, Kapitän spricht; über bestehende Werte
- **L-04** Zuschauer und Stimmung im Live-Ticker · M — dabei `LiveMatch` (353 Zeilen) zerlegen
- **W-06** Sponsoren mit Bedingungen · M

*Oberfläche und Grafik*
- **T-10** Seitenleisten am Desktop (Tabelle der eigenen Liga, nächste Spiele) · M — zurückgestellt (Matthias 02.12.2026: erst Woche-Seite neu bewerten); mit T-09 zusammen denken. *Klären:* Inhalte je Seite, ab welcher Breite, einklappbar
- **G-04** Grafik · M — Wappen-Upload/Platzhalter (10 Wappen in `images/crests/`), Trikot-Vorlagen, Reserve-Sponsoren aus Paket 12, Porträts in Markt-/Scouting-/Staff-Listen, Sommerpause-Seiten, Datenwerkstatt

*Technik*
- **X-13** Grundlage Admin-Editor · M–L — Event-Format (`content/events/format.ts`) als Zod-Schema, Inhaltspakete als JSON, Verletzungsarten als Katalog (`INJURY_KINDS` + Tabelle in `injuries.ts`, Migration); vor L-07 und S-21, Editor-Oberfläche danach (X-07)
- **X-12b** Entwickler-Labor ausbauen (nach Bedarf) · M — weitere Stellschrauben, Ergebnisse speichern/vergleichen, Strategie-Läufe im Browser; gehört zu X-07

## 6 · Ideen – später

- **L-09** Noten-Liste in Statistiken mit Positionsfilter · S
- **L-08** Magazin „Eiszeit“ erweitern (Gerüchteküche, Lazarett, Zuschauer-Ecke, andere Ligen, Leserbriefe, Interviews mit Auswahl) · M · Projekt `magazin-eiszeit.md`
- **L-05** Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung)
- **S-19** Vertragsauflösung gegen Abfindung auch für den Manager · M · geparkt (Matthias 01.12.2026)
- **S-05** Rivalitäten in der Datenwerkstatt · **S-07** Testspiele/Turniere · **S-08** Mehrere Spielstände · **S-09** Manager-Karriere mit Vereinswechsel · **S-10** Entwicklung der Charakterzüge
- **G-05** Sponsoren auf Ärmel und Helm, Texturen
- **E-04** Pressekonferenz (`mediaDay.ts`) und Sommerpläne (`summerPlans.ts`) als Daten
- **X-05** Multiplayer (Server, Accounts, private Ligen) — Server schaltet nach festem Takt weiter, nach der Frist entscheidet der Co-Trainer; Bereit-Knopf: haben alle Manager eingegeben, geht es früher weiter
- **X-06** App-Version: erst PWA, dann Tauri (Leitplanken in `CLAUDE.md`)
- **X-07** V2: Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels)
- **X-08** Mehrsprachigkeit

## 7 · Beobachten

*Engine*
- **M-08** Torhüterstärke wirkt über xG hinaus nur schwach (Noten-Zusammenhang ≈ 0,3–0,45; Feldspieler deutlich stärker) · S — erst messen (Fangquote nach Stärke bei gleichem xG), dann ggf. Engine · `scripts/noten-check.ts`
- **M-07** Kantersiege 10+ Tore 8,5–9,3 % (Ziel ≤ 8) · S — falls nötig Torhüter-Tagesform oder Leistungsspanne der Oberliga; Liga 1 hat ≈ 7 % mehr Schussversuche · `docs/kalibrierung.md`
- Kalibrierung: klarer Favorit 70 %, Überzahlquote 16,4 % knapp unter Richtwert, Verlängerung 22 % (im Ziel)

*Liga und Wirtschaft*
- **M-06** Aufsteiger hält Liga 1 73 %, Liga 2 69 % — Ziel nach echter Bilanz Liga 1 60–80 %, Liga 2 70–90 %; Liga 2 knapp darunter
- **W-08** Oberliga-Stärke startet bei ≈ 8,1–8,5, steigt über 10 Saisons auf Ø 8,8 (Ziel 8,5–9, Drift ±0,5) — weiter steigend? (`docs/ligensystem.md`)
- **Z-1** (beobachten, 04.12.2026) Verletzungen je Team +1,8 nach Tagesschritt (jede Vorbereitungswoche wird trainiert) – in der Balancing-Runde prüfen, ggf. Trainingsbelastung in der Vorbereitung
- **W-14 / W-10** Ältere Wirtschaftsstände (02.12.2026) durch Fach 3 abgelöst; offen nur: verschiedene Meister Liga 1 in 10 Saisons 5,2 → 4,2 (Großstädte stärker?), Personalanteil Oberliga zu niedrig (48 %); Hebel `BUDGET_PLAN.PLAYOFF_CAUTION`, `RESERVE_*`
- Knappheitsmarkt: Spitzen-Torhüter fast immer +60 %, ausländische Stürmer/Verteidiger meist −15 %
- Fansegmente: Wirkungsstärke (Nachfrage ±6 %, Dauerkarten ±25 %); Mäzen-Ausstieg
- Falkenstein (Testwelt, Startwert 5): auffällig wenige Verletzte, Ursache ungeklärt

*Technik*
- **X-04** (nur nebenbei, wenn der Wert ohnehin angefasst wird) Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach `config/` · M
- **S-18** (beim nächsten Strategie-Lauf) Prüfskript: All-in erhöht den Gehaltsrahmen selbst, 5 %-Regel greift nicht – Messung anpassen · S

## 8 · Wartet auf Matthias

*Entscheidungen*
- Nachwuchs-Mindestbetrag der KI (Fach 3)
- Einplanung E-01 und E-02
- Entwickler-Labor im Hauptmenü vor der Freigabe für Testspieler ausblenden (`views/menu/MainMenu.tsx`)

*Bilder und Sounds* (Einbau jeweils vorbereitet, bis dahin Ersatzbilder)
- **Baustelle & Berater Paket 37** Spatenstich, Ereignisse, Anruf/Video/Tryout, Feed-Fotos — Projekt `bilder-baustelle-berater.md` (bis dahin vorhandene Hallen-/Medienbilder)
- **Sommer-Termine Pakete 35–36** Kopfbilder der Termin-Fenster und Feed-Fotos zu den Sommer-Terminen — Projekt `bilder-sommer-termine.md` (Feed-Schlüssel `feed/sommer-*` sind schon eingetragen, Kopfbilder werden bei Lieferung zugeordnet)
- **Halle & Stadion Paket 32** Fotoansichten innen/außen (5 Größen × 5 Komfortstufen = 50 Farbfotos) — Projekt `bilder-stadion-fotos.md`, `arenaPhoto` in `web/src/images.ts` (Pakete 24–31, 33–34 eingebaut 04.12.2026)
- **Oberliga-Städte** für G-07
- **Sounds Paket 2** — Projekt `sound-liste.md`
