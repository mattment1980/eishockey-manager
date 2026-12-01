# Backlog – einzige Liste offener Punkte

Stand: 01.12.2026 · Erledigtes steht im `CHANGELOG.md`, Konzepte in den Fachdokumenten bzw. im Claude-Projekt.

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

Noch leer – nächste Triage mit Matthias (Balancing 2 auf Zweig `balancing-2`, wartet auf Freigabe).

## 2 · Offene ToDos / Issues

**Aus Matthias' eigenem Test (2 Saisons, 30.11.2026)**
- **X-04** Feste Zahlen aus Engine (`engine/shots.ts`, `phases.ts`, `modifiers.ts`), Entwicklung (`development.ts`), Spielerpräferenzen (`market/valuation.ts`), Training (`training.ts`), Weltgenerator (`data/generator.ts`) nach `config/` – nur, wenn dort gedreht werden soll · M


## 3 · Balancing-Issues (Prio 2, nach den Offenen ToDos)

- **M-06** Aufsteiger halten die Klasse zu oft: Liga 1 und 2 je 69 % nach Balancing 2 (Ziel 40–60 %; vorher 63/83 %) · M · Stärke wirkt jetzt schwächer, Aufsteiger holen über den Markt auf
- **W-10** Wirtschaft nach Balancing 2: Sanierungsfälle Ø 4,0 je Sommer (max. 10, Ziel ≤ 3); Ergebnis Liga 1 +4,0 %, Liga 2/3 +3,4/+3,2 % (Ziel 0–3); Oberliga Personalanteil 49 % (Ziel 55–65), 27 % im Minus · M · Liga 1 schöpft den Rahmen nur zu 92 % aus (siehe W-13)
- **W-11** Preis-Index Liga 1 nach 10 Saisons 1,23 (Ziel 0,9–1,1; mit Rückkehr zum Grundniveau, vorher 1,32) · S · Ursache W-13
- **W-12** Startwelt: Kader liegen 7–13 % über dem Gehaltsrahmen (Generator passt nur Gehälter ohne Nebenleistungen an, danach neue Planung) · M · Lösung verschiebt die Startstärke aller Ligen – mit Matthias abstimmen; bis dahin zählt für die Aufstiegslizenz in Saison 1 nur der Kontostand
- **W-13** Liga 1: KI kann freien Rahmen nicht ausgeben, weil die Kader voll sind (`ROSTER_CAP` 27) – Idee: schwächsten Spieler gegen Abfindung auflösen und aufrüsten · M
- **S-19** Vertragsauflösung gegen Abfindung (50 % der Restkosten) auch für den Manager (Idee Matthias 01.12.2026; KI nutzt sie seit Balancing 2) · M · neue Funktion → nach der Feature-Pause
- **S-18** Strategien nach Balancing 2: All-in steigt in Liga 2 dreimal auf (Kontrolle 1) – das Skript erhöht den Gehaltsrahmen selbst, die 5 %-Regel greift dort nicht; Endkonto −3,4 Mio. € gegenüber unverändert · S · Messung anpassen (Ausgaben über dem Rahmen statt höherer Rahmen)
- Langzeit-Test: `npx tsx scripts/langzeit-check.ts basis|strategie <seed> [saisons]`, Auswertung `scripts/langzeit-report.ts`; Berichte als Dashboards „Langzeit-Test Stufe 1/2“ (Claude-Artefakte, 01.12.2026)

## 4 · Als Nächstes (beschlossen, Reihenfolge fest)

Reihenfolge Matthias 01.12.2026:

**Nach der Feature-Pause** (ruht, Reihenfolge bleibt):
- **L-02** Lieferung 3: Spielernoten 1–6 und Magazin „Eiszeit“ für alle Ligen · L · Konzepte im Projekt `spielernoten.md`, `magazin-eiszeit.md`
- **S-01** Jugendarbeit mit Investition · M · Investitionsstufen im Etat, Wirkung auf Anzahl und Potenzial der Talente (`core/youth.ts`, `data/youth.ts`), Anzeige beim Talenteabend; prüfen mit `pnpm sim seasons 10` (Ligastärke und Alter stabil); passt mit W-05 zusammen
- **S-02** Stadionausbau 12b · L · Halle ausbauen, zu große Nachfrage in Einnahmen verwandeln: Plätze je Bereich (Steh, Sitz, Business), Komfort, Logen, Bauzeit (Sommer), Finanzierung (Eigenmittel, Kredit, Zuschuss); neuer Marktwert-Faktor „Stadionerlebnis“ (Image-Faktor in `marketValue.ts`, derzeit 1); Bild `stadium/baustelle` liegt bereit. Vorher klären: Ausbaustufen fest oder frei? Einschränkungen in der Bauzeit? Wer bezahlt was? Prüfen: `npx tsx scripts/econ-check.ts 4 2026`, `pnpm sim seasons 10`
- Ganz am Ende: **G-02** Sponsoren auf Bande und Eis · M (Logos und Vorlagen liegen bereit) · **G-03** Sound-Paket 2 · S (Raunen bei Gegentor, Pfiffe, Fangesänge, Schuss/Pfosten, Check an die Bande, Orgel, Songs; Dateien liefert Matthias, Liste im Projekt `sound-liste.md`)

## 5 · Ideen – bald (gewollt, Einplanung offen)

- **T-10** Seitenleisten am Desktop: links/rechts dauerhaft Tabelle der eigenen Liga und die nächsten Spiele (Matthias 01.12.2026: „mehr immersive, als für die Tabelle immer wo hin klicken“) · M · Vorher klären: welche Seite was, kompakte Tabelle (Platz, Team, Spiele, Punkte; eigener Verein hervorgehoben), wie viele nächste Spiele, ab welcher Breite (Handy/Tablet ohne Leisten), einklappbar? Mit **T-09** zusammen denken: Aufstellung braucht Breite → dort Leisten ggf. eingeklappt. Bildschirmfotos aller Reiter
- **W-05** Marketing und Nachwuchs ausbauen: Investitionen (niedrig/normal/hoch) sind bisher grobe Platzhalter · M
- **L-03** Three Stars mit Wirkung: Moral +1 für den 1. Stern, Sterne-Wertung je Saison im Profil und bei den Ehrungen · S · Projekt `live-spiel.md` §5 (ändert Verhalten → `check:full --save`)
- **E-01** Mäzen-Events: seltene Wünsche des Mäzens (Lieblingsspieler in Reihe 1, Trainer entlassen, Spieler holen/halten, Mindestplatz bis Stichtag, Auftritt bei seiner Firma); nicht erfüllt → Mäzen-Stimmung sinkt (`club.backer.mood`). Als Events nach `events-anleitung.md`, Häufigkeit in `config/` · M
- **E-02** Zusätzliche Spieler-Events, auch interaktiv, mit Wirkung auf Form und Moral: mehr Eiszeit/Reihe 1, Heimweh (Import), Familienereignis, Kabinenzoff, Partynacht in der Zeitung, Interview, Formkrise, vorzeitiges Vertragsgespräch, Jubiläum, Kapitän spricht für die Mannschaft – über bestehende Werte · M
- **L-04** Zuschauer und Stimmung im Live-Ticker · M
- **W-06** Sponsoren mit Bedingungen · M
- **S-03** Transfermarkt in der Sommerpause · M
- **S-04** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M
- **T-02** Tour-Schritte für die Sommerpause · S
- **G-04** Grafik: Wappen-Upload/Platzhalter (10 Wappen in `images/crests/`), Trikot-Vorlagen, Reserve-Sponsoren aus Paket 12, Porträts in Markt-/Scouting-/Staff-Listen, Sommerpause-Seiten, Datenwerkstatt · M
- **G-07** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S

## 6 · Ideen – später

- **L-05** Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung, verändert Ergebnisse)
- **S-05** Rivalitäten in der Datenwerkstatt
- **S-06** Lizenzverfahren für den Aufstieg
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

- **W-08** Oberliga-Stärke 8,2 (Ziel 8,5–9) – so ausgeliefert (Matthias 30.11.2026); Ursache Gehaltskurve unten bzw. Messung (Ø aller Vertragsspieler)
- Personalanteil 40–58 % (Ziel 55–65 %) – nach Lieferung 2 neu messen
- Sanierungsfälle 0–6 je Sommer
- Ausreißer-Saisons Liga 1/2 um +6 % (eine je 6 Saisons)
- Knappheitsmarkt: Spitzen-Torhüter fast immer +60 %, ausländische Stürmer/Verteidiger meist −15 %
- Fansegmente: Stärke der Wirkung (Nachfrage ±6 %, Dauerkarten ±25 %); Mäzen-Ausstieg
- Kalibrierung: Ein-Tor-Spiele und Verlängerungen am unteren Rand, Corsi > 2:1 über 5 % (`docs/kalibrierung.md`; Messung verzerrt, siehe X-09; in echten Saisons Verlängerung 19–22 %, Ein-Tor-Spiele inkl. OT 37–43 %)
- Falkenstein: in der Testwelt (Startwert 5) auffällig wenige Verletzte, Ursache ungeklärt
- Oberliga wird langsam stärker (`docs/ligensystem.md`)
- Oberliga-Ergebnis nach W-07 +3,5 bis +5 % (Vorsicht bei Playoff-Einnahmen, Überschuss fließt zur Hälfte in den Folge-Etat) – Ziel 0 bis +2 %; Hebel `BUDGET_PLAN.PLAYOFF_CAUTION` (0,8 brachte bis 11 Sanierungsfälle)
- Marktpreis Liga 1 steigt über 6 Saisons auf ≈ 1,2 (Rahmen dort zu ≈ 90 % genutzt, Ziel 0,95)

## 8 · Wartet auf Matthias

- Sounds Paket 2 erzeugen (`sound-liste.md`)
- Einplanung E-01 und E-02
