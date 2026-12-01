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

Noch leer – als Nächstes E-05 + E-03 (Fach 4).

## 2 · Offene ToDos / Issues

**Aus Matthias' eigenem Test (2 Saisons, 30.11.2026)**
- **E-05** Pop-up bei Ereignissen unter der Woche (z. B. Verletzung) statt nur Nachrichtenzeile · M · Teil von E-03 (Info-Fenster), gemeinsam planen
- **X-04** Feste Zahlen aus Engine (`engine/shots.ts`, `phases.ts`, `modifiers.ts`), Entwicklung (`development.ts`), Spielerpräferenzen (`market/valuation.ts`), Training (`training.ts`), Weltgenerator (`data/generator.ts`) nach `config/` – nur, wenn dort gedreht werden soll · M

**Matthias 01.12.2026**
- **S-16** Zu wenige einsatzfähige Spieler (Entscheidungen Matthias 01.12.2026) · M · **Regel:** Das Team spielt mit weniger Spielern (weniger Reihen, Eiszeit auf die Übrigen, mehr Ermüdung; KI und Manager gleich). Mindestens 2 Reihen = 10 Feldspieler (Torhüter zählen nicht mit); darunter automatische Spielwertung 0:5 gegen das Team (Ergebnis ohne Simulation, Tabelle, Statistik, Meldung). **Kein Torhüter einsatzfähig:** automatisch ein Torhüter aus der Jugend – darf ein vorübergehender Platzhalter sein, Stärke höchstens 5. **Zwischenschritt (vor der Reihen-Logik):** fehlende Feldspieler ebenso mit Jugend-Platzhaltern (Stärke höchstens 5) auffüllen statt Verletzte aufs Eis zu schicken. Stand heute (Zweig `info-fenster`): Ausfälle ohne Ersatz sperren den Spieltag nicht, der Spieler muss trotzdem ran (`lineupStuck`, `coverPlan` in `injuries.ts`). **Strafe bei 0:5-Wertung:** 15.000 € Strafzahlung plus Vertrauensverlust beim Vorstand (Wert in `config/`). **Platzhalter:** je Spiel neu bestimmt und aufgefüllt, tauchen nie im Kader auf (nur in Aufstellung/Spielbericht dieses Spiels). Prüfen: `pnpm check:full --save`, `pnpm sim calibrate 10`

## 3 · Balancing-Issues (Prio 2, nach den Offenen ToDos)

- **M-01** Fitness sinkt zu wenig, Belastungssteuerung spielt keine Rolle (Matthias 01.12.2026) · M · Befund: Feldspieler verlieren 0,5 je Eiszeitminute (≈ −8 bis −10 je Spiel), erholen sich 20 % des Rückstands je Tag (`COND` in `config/condition.ts`) → nach 2 freien Tagen fast wieder voll; Wirkung nur 0,3 % Leistung je Prozentpunkt (`FITNESS_EFFECT` in `config/engine.ts`) → selbst müde Spieler ≈ −3 %. Vorher Ziel festlegen (z. B. nach 3 Spielen in 5 Tagen bzw. mit viel Eiszeit spürbar müde, Rotation lohnt sich); Hebel `DRAIN_PER_MIN`, `RECOVER_BASE`, `FITNESS_EFFECT`, Trainingsbelastung. Prüfen: `pnpm check:params condition`, `pnpm sim calibrate 10`, Saisonverlauf mit `pnpm sim season`
- **M-02** Zu viele sehr hohe Ergebnisse (8:7, 13:2 …) (Matthias 01.12.2026) · M · Vermutung Matthias: Torhüter-Tagesform zu gewichtig (`GOALIE_FORM_SD` 0,22, zusammen mit Team-Tagesform `DAY_FORM_SD` 0,2, beide Logit, `config/engine.ts`). Weitere Kandidaten: Torhüterwechsel nach vielen Gegentoren greift zu spät oder nie (`coaching.ts`, `engine/rules.ts`), Stärkeunterschiede innerhalb einer Liga. Erst messen: Anteil Spiele mit ≥ 10 Toren und mit ≥ 6 Toren Differenz über eine Saison je Liga, Richtwert DEL/DEL2 recherchieren; dann drehen. Hängt mit „Kalibrierung“ unter Beobachten zusammen. Prüfen: `pnpm sim calibrate 10` (Ergebnis in `docs/kalibrierung.md`)
- **M-03** Starke Spieler im besten Alter wechseln zu leicht in eine tiefere Liga (Matthias 01.12.2026: „eine 14 mit 23 Jahren will nicht in Liga 2 oder 3 – es sei denn, es wird so absurd viel bezahlt, dass der Club sich ruinieren würde“) · M · Heute: Liga-Prestige im Nutzen `fit()` (`market/valuation.ts`) = −(0,12 + 0,1 × Ehrgeiz) je Stufe unter der passenden Liga (passend nach Gehaltsfaktor: ≥ 1,5 → Liga 1, ≥ 0,8 → Liga 2); Geld gleicht das zu leicht aus. Vorschlag: Abschlag stärker und abhängig von Alter (jung/bestes Alter hoch, ab etwa 32 schwächer) und Abstand zur Liga; Geld wirkt dagegen erst, wenn das Angebot weit über dem liegt, was der Verein sich leisten kann (Schwelle in `config/market.ts`). Erst messen: Wechsel je Saison nach unten, aufgeteilt nach Stärke und Alter (KI und Manager), Zielwert mit Matthias festlegen. Prüfen: `pnpm check:params market`, `npx tsx scripts/wirtschaft-check.ts 6 2026`, Ligastärke stabil

## 4 · Als Nächstes (beschlossen, Reihenfolge fest)

Reihenfolge Matthias 01.12.2026:
1. **E-05 + E-03** Pop-up / Info-Fenster bei Ereignissen unter der Woche – erst Bestandsaufnahme der Ereignisse (Fenster ja/nein, Bild), dann bauen
2. **M-02 + M-01 + M-03** Balancing: hohe Ergebnisse, Fitness, Ligawechsel nach unten (Fach 3) – erst messen, dann drehen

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
- **E-03** Info-Fenster für Ereignisse unter der Woche (nur Darstellung): Bestandsaufnahme aller Ereignisse (Fenster ja/nein, Text, Bild), Bilderliste mit Prompts; bündeln, abschaltbar · M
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
- Kalibrierung: Ein-Tor-Spiele und Verlängerungen am unteren Rand, Corsi > 2:1 über 5 % (`docs/kalibrierung.md`)
- Falkenstein: in der Testwelt (Startwert 5) auffällig wenige Verletzte, Ursache ungeklärt
- Oberliga wird langsam stärker (`docs/ligensystem.md`)
- Oberliga-Ergebnis nach W-07 +3,5 bis +5 % (Vorsicht bei Playoff-Einnahmen, Überschuss fließt zur Hälfte in den Folge-Etat) – Ziel 0 bis +2 %; Hebel `BUDGET_PLAN.PLAYOFF_CAUTION` (0,8 brachte bis 11 Sanierungsfälle)
- Marktpreis Liga 1 steigt über 6 Saisons auf ≈ 1,2 (Rahmen dort zu ≈ 90 % genutzt, Ziel 0,95)

## 8 · Wartet auf Matthias

- Sounds Paket 2 erzeugen (`sound-liste.md`)
- Einplanung E-01 bis E-03
