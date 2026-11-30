# Backlog – offene Arbeitspakete und Parking Lot

Reihenfolge der V1.1 wird vor dem Start mit Matthias festgelegt. Erledigtes wandert ins `CHANGELOG.md`.

## Architektur-Review (vor V1.1, Entscheidung Matthias 29.11.2026)

- ~~A – Doku verschlanken~~ erledigt 29.11.2026
- ~~B – Stellschrauben an einen Ort~~ erledigt 29.11.2026 (`config/`, `check:params`, `check:full`)
- B-Rest (bei Bedarf): Taktik-Feinheiten der Engine (`engine/shots.ts`, `phases.ts`, `modifiers.ts`), Entwicklung (`development.ts`), Spielerpräferenzen (`market/valuation.ts`), Training (`training.ts`) und Weltgenerator (`data/generator.ts`) haben noch Zahlen direkt im Code – herauslösen, wenn dort gedreht werden soll
- ~~Review 2 (Zukunftsfähigkeit)~~ erledigt 30.11.2026: kein Umbau nötig; Doku korrigiert, Leitplanken für Multiplayer und weitere Länder in `CLAUDE.md`. Aufwand je Paket siehe unten „Später“
- ~~Tests beschleunigen~~ erledigt 29.11.2026 (Testwelten, alle Kerne, parallele Prüfschritte)
- C Teil 1 – Events als Daten: erledigt 29.11.2026 (`content/events/`, Anleitung `docs/events-anleitung.md`)
- ~~C Teil 2~~ erledigt 30.11.2026 (Spieltagsaktionen, Trainingslager-Ereignisse, Exit-Gespräche als Daten). Bewusst nicht: alle UI-Texte zentralisieren (erst bei Mehrsprachigkeit). Kandidaten für später im selben Format: Pressekonferenz (`mediaDay.ts`), Sommerpläne (`summerPlans.ts`)
- Details: Claude-Projekt `architektur-review.md`

## V1.1 – Arbeitspakete

**Reihenfolge (Entscheidung Matthias 30.11.2026)**
- ~~Phase 1 – testreif~~ gebaut 30.11.2026 (Vorbericht + Three Stars, Tour + Hilfeseite, Feedback-Datei, Live-Spiel sichern) – nächster Schritt: Test starten
- Vorschlag 30.11.2026 (Analyse und Konzepte im Projekt `analyse-vor-dem-test.md`, `spielernoten.md`, `magazin-eiszeit.md`): Reihenfolge (Matthias 30.11.2026): (1) ~~Live-Bug zweites Tor, „abgefälscht“~~ → (2) **Gehälter nach Stärke** (Startgehälter an der Stärke kalibrieren, Liga 1 oben steiler, Staff nach Liga; danach Verwaltung aufteilen, Marketing/Nachwuchs wählbar erst mit Jugendarbeit) → (3) **Spielernoten** (Skala 1–6) und **Magazin „Eiszeit“** (alle Ligen)
- Phase 2 – während des Tests: Jugendarbeit → Stadionausbau 12b (erst Tester-Feedback zur Wirtschaft) → **ganz am Ende** (Matthias 30.11.2026): Sponsoren auf Bande/Eis, Sound Paket 2

**Wirtschaft vor dem Test (Arbeitsplan im Projekt `arbeitsplan-wirtschaft.md`)**
- ~~Deployment 1~~ online 30.11.2026
- ~~Deployment 2~~ online 30.11.2026
- ~~Deployment 3~~ online 30.11.2026 (Fansegmente, Sponsoren-Loyalität, Geldgeber, Sponsorenmanager, Reiter „Standort“) – offen: **Stadtbilder** für den Standort (Projekt `bilder-standort.md`, bis dahin Platzhalter)


**Lieferung 2 „Gehälter und Wirtschaft“** gebaut auf Zweig `gehaelter` (30.11.2026, nicht online) – offen: **KI nutzt Gehaltsrahmen nur zu ≈ 90 %** (freie Spieler 8–9 bleiben ungenutzt, Kader 23,7 statt 25; Folge Gewinne +4–9 %, Oberliga 8,2), danach **Knappheitsmarkt** (Konzept `docs/wirtschaft.md`), Heimsiege 58,2 % beobachten, Hinweis „Abstiegsgefahr – Ligavertrag empfohlen“ für den Manager, Bildschirmfotos Finanzen, dann Deploy nach Freigabe.

**(erledigt durch Lieferung 2) Gehälter und Verwaltung (Matthias 30.11.2026, vor dem Tester-Test) – analysiert, Vorschlag im Projekt `analyse-vor-dem-test.md`**
- Befund A: Gehälter Liga 1 realistisch; Weltaufbau zahlt nach Liga, Forderung nach Stärke → Stars aus Liga 2/Oberliga fordern das 2–2,4-Fache. Vorschlag: Forderung mit Liga-Anker
- Befund B: Kader kosten nur 41–64 % des Gehaltsrahmens, Verwaltung nimmt den Rest; Medizin-Staff in tieferen Ligen nicht nach Liga bezahlt
- A – Startgehälter Liga 1 zu niedrig: In der ersten Verhandlungsrunde fordern Spieler der ersten Liga fast das Doppelte. Startgehalt (Weltaufbau) gegen Forderung (Verhandlung) je Liga und Stärke auswerten, die falsche Seite finden, eine gemeinsame Gehaltskurve; Bezug echte Richtwerte DEL / DEL2 / Oberliga
- B – „Verwaltung“ zu hoch und nicht nachvollziehbar (Ausgleichsposten, v. a. bei großen Clubs): steilere Gehaltskurve von Liga 1 nach unten und/oder Verwaltung in verständliche Bereiche aufteilen (Geschäftsstelle, Spielbetrieb/Abgaben, Stadion/Energie, Marketing/Fanbetreuung wählbar → Fans/Marktwert, Nachwuchs wählbar → Jugendarbeit, Ausrüstung/Versicherung); danach `wirtschaft-check`, Ziel bleibt knapp im Plus

**Vorgemerkt von Matthias (30.11.2026, Reihenfolge offen – Details im Projekt `uebergabe-stand.md`)**
- Mäzen-Events (Nachteile eines Mäzen-Clubs, baut auf D3 auf): selten Wünsche des Mäzens (Lieblingsspieler in Reihe 1 für X Spiele, Trainer entlassen, Spieler holen/halten, Mindestplatz bis Stichtag, Auftritt bei seiner Firma); nicht erfüllt → Mäzen-Stimmung sinkt (Zuschuss, Absprung). Als Events nach `events-anleitung.md` (Bedingung Vereinstyp Mäzen), Prüfung/Folgen als Sonderfall; Häufigkeit in `config/`
- ~~Bug Live-Spiel zweites Tor, „abgefälscht“ öfter~~ erledigt 30.11.2026
- Spielernoten pro Spiel – Konzept im Projekt `spielernoten.md`
- Zusätzliche Spieler-Events (auch interaktiv) mit Wirkung auf Form und Moral: mehr Eiszeit/Reihe 1, Heimweh (Import), Familienereignis, Zoff in der Kabine, Partynacht in der Zeitung, Interview, Formkrise, vorzeitiges Vertragsgespräch, Jubiläum, Kapitän spricht für die Mannschaft – über bestehende Werte, keine neue Engine-Logik
- Info-Fenster für Ereignisse unter der Woche (nur Darstellung): kleines Fenster statt nur Nachrichtenzeile; vorher Bestandsaufnahme aller Ereignisse (je Ereignis Fenster ja/nein, Text, Bild), danach Bilderliste mit Prompts; bündeln, abschaltbar

**Offene Korrektur (Matthias 30.11.2026)**
- **W-07 Playoff-Einnahmen analysieren:** Oberliga-Ergebnis Ø +2,4 bis +5 %, Überschuss kommt von 4–5 Vereinen mit langen Playoff-Läufen (bis 1,5 M €), die Hälfte liegt leicht im Minus. Analysieren (Höhe je Runde/Liga, Anteil an den Einnahmen), dann korrigieren: Playoff-Einnahmen senken oder Überschuss in den Etat der Folgesaison. Messen mit `wirtschaft-check.ts 6 2026`

**Ideen bald**
- **W-05 Marketing und Nachwuchs ausbauen:** Investitionen sind bisher grobe Platzhalter (niedrig/normal/hoch) – später mit mehr Details (Matthias 30.11.2026)

**Nach Phase 1 offen (klein)**
- Three Stars mit Wirkung: Moral +1 für den 1. Stern, Sterne-Wertung je Saison im Spielerprofil und bei den Ehrungen (Konzept `live-spiel.md` §5; ändert Verhalten → `check:full --save`)
- Vorbericht und gesichertes Live-Ergebnis auch für Testspiele in der Sommerpause
- Tour-Schritte für Sommerpause-Seiten, sobald Tester-Feedback zeigt, wo es hakt

**AP 2 – Stadionausbau (12b)**
- Ziel: Halle ausbauen, zu große Nachfrage aus 12a in Einnahmen verwandeln
- Umfang: Plätze je Bereich (Steh, Sitz, Business), Komfort, Logen, Bauzeit (z. B. über den Sommer), Finanzierung (Eigenmittel, Kredit, Zuschuss von Stadt/Gesellschaftern); Bild `stadium/baustelle` liegt bereit
- Neuer Marktwert-Faktor **„Stadionerlebnis“** (Wunsch Matthias): neue oder frisch renovierte Halle und viele VIP-/Business-Plätze heben den Sponsorenwert (`marketValue.ts` hat dafür den Image-Faktor, derzeit 1)
- Vorher klären: Ausbaustufen fest oder frei? Einschränkungen während der Bauzeit? Wer bezahlt was?
- Prüfen: `npx tsx scripts/econ-check.ts 4 2026`, `pnpm sim seasons 10`

**AP 3 – Jugendarbeit mit Investition**
- Investitionsstufen im Etat, Wirkung auf Anzahl und Potenzial der Talente (`core/youth.ts`, `data/youth.ts`), Anzeige beim Talenteabend
- Prüfen: `pnpm sim seasons 10` (Ligastärke und Alter stabil)

**Magazin „Eiszeit“ monatlich** (Wunsch Matthias; fiktiver Name, keine reale Marke) – Konzept im Projekt `magazin-eiszeit.md`

**Ganz am Ende (Matthias 30.11.2026): Live-Spiel Rest**
- Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit)
- Sound Paket 2: Raunen bei Gegentor, Pfiffe/Buhrufe, Fangesänge, Schuss/Pfosten, Check an die Bande, Orgel-Einwürfe, weitere Songs (Dateien liefert Matthias; Liste im Projekt `sound-liste.md`)

## Parking Lot

**Kleinkram** – hier neue Kleinigkeiten sammeln und gemeinsam abräumen.

**Grafik**
- Wappen-Upload bzw. Wappen-Platzhalter (10 Wappen in `images/crests/` liegen bereit)
- Trikot-Vorlagen Heim, Auswärts, Sonder (liegen bereit)
- Reserve-Logos aus Paket 12 als zusätzliche Sponsoren (Fantasienamen wie Krümelquell, Voltquell)
- Sponsoren auf Ärmel und Helm
- Texturen
- Markt- und Scoutinglisten mit Porträts, Staff-Markt, Sommerpause-Seiten, Datenwerkstatt

**Spiel**
- Verletzung mitten im Spiel mit Ticker-Meldung und Szene (braucht Engine-Änderung, verändert Ergebnisse – geparkt, Matthias 29.11.2026)
- Zuschauer und Stimmung im Live-Ticker
- Rivalitäten in der Datenwerkstatt
- Sponsoren mit Bedingungen
- Lizenzverfahren für den Aufstieg (in V1.0 bewusst weggelassen, Auf-/Abstieg rein sportlich)
- Testspiele gegen Gäste oder Turniere
- Transfermarkt in der Sommerpause
- Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung

**Beobachten**
- Wirtschaft: Personalanteil 40–58 % (Ziel 55–65 %) – Gehälter kommen aus dem Markt; Sanierungsfälle nach D3 0–8 je Sommer
- Wirtschaft: Saison 1 in Liga 2/3 bei +8–9 % (Startwelt ohne Erfolgshistorie, Zuschauer über Erwartung) – beobachten
- Fansegmente: Stärke der Wirkung (Nachfrage ±6 %, Dauerkarten ±25 %) nach Tester-Feedback prüfen; Mäzen-Ausstieg im Spiel beobachten
- Kalibrierung: Ein-Tor-Spiele und Verlängerungen am unteren Rand, Corsi > 2:1 noch über 5 % (`docs/kalibrierung.md`)
- Falkenstein: in Testwelt (Startwert 5) auffällig wenige Verletzte, Ursache ungeklärt
- Ligen: Oberliga steigt noch leicht (`docs/ligensystem.md`)
- Oberliga-Stärke 8,2 (Ziel 8,5–9): so ausgeliefert (Entscheidung Matthias 30.11.2026); Ursache Gehaltskurve unten bzw. Messung (Ø aller Vertragsspieler)
- Knappheitsmarkt: Spitzen-Torhüter fast immer +60 % (kaum Angebot); ausländische Stürmer/Verteidiger meist −15 % (starke Ausländer jeden Sommer) – nach Test bewerten

**Später**
- Spielen ohne Browser (ganz am Ende): erst PWA, dann Desktop-App mit Tauri; bis dahin Leitplanken in `CLAUDE.md`
- V2: Entwickler-Editor für Parameter und Inhalte – eigenes Werkzeug außerhalb des Spiels, nur für Entwickler
- mehrere Spielstände
- Manager-Karriere mit Vereinswechsel (auch nach Entlassung)
- Entwicklung der Charakterzüge über die Karriere
- Multiplayer (Server, Accounts, private Ligen)
