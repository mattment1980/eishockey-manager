# Backlog – einzige Liste offener Punkte

Stand: 02.12.2026 · Erledigtes steht im `CHANGELOG.md`, Konzepte in den Fachdokumenten bzw. im Claude-Projekt.

## Regeln (Entscheidung Matthias 30.11.2026)

- **Eine Liste:** nur diese Datei. Konzeptdokumente enthalten nur Konzept und Entscheidungen; „Offen“-Abschnitte wandern hierher. `docs/uebergabe.md` verweist nur auf Fach 1. Erledigtes → `CHANGELOG.md` (hier streichen).
- **Feature-Pause (Matthias 01.12.2026) – aufgehoben 02.12.2026.** Nächstes Paket „Woche & Feed“, danach L-02 → S-01 → S-02.
- **Nur Entwicklung des Spiels:** Tests mit Testspielern (Auswahl, Termin, Ablauf) plant Matthias separat – nicht Teil dieser Liste.
- **Eintrag = eine Zeile:** `Kennung · Titel · Größe (S/M/L) · Verweis`. Kennungen bleiben fest, auch wenn ein Punkt das Fach wechselt; neue Kennung = nächste freie Nummer im Bereich.
- **Bereiche:** W Wirtschaft · L Live-Spiel · E Events · S Spiel/Kader/Markt · M Spielsimulation (Engine, Fitness, Form) · G Grafik/Sound · T Tutorial/UX · X Technik/Doku
- **Fächer und Priorität:** 1 Jetzt → 2 Offene ToDos/Issues (Prio 1) → 3 Balancing-Issues (Prio 2) → 4 Als Nächstes → 5 Ideen bald → 6 Ideen später → 7 Beobachten → 8 Wartet auf Matthias. Balancing-Issue = Spiel funktioniert, wirkt aber unrealistisch; Vorgehen: erst messen (Kennzahl + Zielwert), dann Stellschraube drehen. Balancing und Issues gelten als Verbesserung am Bestehenden (auch während der Feature-Pause).
- **Ablauf:** Ende jeder Sitzung → neue Punkte einsortieren. Start jeder Lieferung → kurze Triage mit Matthias: was rückt von 5 nach 4, von 4 nach 1, was fliegt raus.
- **Parallel arbeiten:** Nur eine Sitzung baut an Spiellogik. Reine Inhaltslieferungen (Bilder, Sounds) dürfen parallel auf eigenem Zweig ab `main` laufen, wenn sie nur eigene Dateien plus Zuordnung (`images.ts`/`sound.ts`) und eine Zeile im `CHANGELOG.md` berühren; Backlog und Übergabe pflegt dann die Haupt-Sitzung.

## 1 · Jetzt (höchstens 3, mit „fertig, wenn …“)

**Paket „Woche & Feed“** (Matthias 02.12.2026, vor L-02; größtenteils Oberfläche) – fertig, wenn die Seite „Woche“ nach Matthias' Entwurf (Bild folgt) steht, der Feed dort läuft und Handy-Ansicht + Bildschirmfotos vorher/nachher abgenommen sind. Handy: Zusatzblöcke als einschiebbare Leisten. T-10 (dauerhafte Seitenleisten in allen Reitern) vorerst nicht.
- **T-19** Aufbau der Seite „Woche“ überarbeiten (Wunsch Matthias 01.12.2026, nicht dringend) · M · Stand nach T-15 (Bedienung 4): Kopfleiste mit Ablauf und Knöpfen, Statuszeile, Wochenstreifen Mo–So, Trainingszeile, Vorplanen/Termine, Kacheln „Nächstes Spiel“ + Tabelle/Playoffs, darunter letzter Spieltag und Nachrichten (`views/matchday/Matchday.tsx`, `Week.tsx`, CSS `styles/views/08-matchday.css`). Vorher mit Matthias klären: was gehört nach oben, was ist überflüssig, Reihenfolge und Gewichtung der Blöcke, Handy-Ansicht. Mit **T-10** (Seitenleisten mit Tabelle und nächsten Spielen) zusammen denken. Bildschirmfotos vorher/nachher PC und Handy
- **L-07** Social-Media-Feed als Stimmungs-Gimmick (Idee Matthias 02.12.2026) · M · Unter der Woche und gehäuft nach Spielen, Events, Transfers, Verletzungen erscheinen zufällige Posts von Fans, Sponsoren, eigenen Spielern, gegnerischen Teams/Fans (später evtl. Presse, Mäzen) – z. B. „Geiles Spiel gestern! Die Jungs sind super …“ oder „Schon wieder ein mieser Auftritt. Es reicht – Trainer raus!“. Ton folgt der Lage (Ergebnis, Serie, Tabellenplatz, Fanstimmung, Derby, Playoffs). Inhalte als Daten wie die Events (`core/content/…`): einige hundert Posts je Absender-Typ und Stimmung mit Platzhaltern (Verein, Gegner, Spieler, Ergebnis), dazu eine Bild-Datenbank je Kategorie (nicht jeder Post mit Bild; Bilder liefert Matthias, Liste mit Prompts vorab). Rein darstellend, ohne Wirkung auf Werte. Entschieden (Matthias 02.12.2026): **Ort** Wochencockpit (Platz, der durch T-15 frei wurde) – zusammen mit **T-19**/**T-10** als ein Paket planen. **Menge** nach Fanbasis: kleine Vereine 1–2 Posts je Woche, große 10–15, zusätzlich mehr, je mehr passiert (Spiele, Serien, Events, Transfers, Verletzungen). **Handles** zufällig gebaut aus Vereinskürzel, Vornamen, Stadtnamen, Jahreszahlen plus 200–300 freie Elemente ohne Struktur. **Posts passen unbedingt zur echten Lage**: Ergebnisse, Serien, Tabelle, Statistiken (Tore, Punkte, Strafen, Torhüterleistung), Spielereigenschaften, Charakterzüge und Stärken – Platzhalter und Bedingungen dafür im Format der Inhalte

Leer – X-12 Parameter-Labor online 02.12.2026 (Skript, Entwickler-Labor im Hauptmenü mit Langzeit-Test und Spielserie; siehe CHANGELOG); nächste Triage.


## 2 · Offene ToDos / Issues

**Paket „Kleinigkeiten“** (Matthias 02.12.2026): kleine Punkte (Größe S, höchstens S–M) hier sammeln; sobald 5–6 Themen drin sind, in einem Rutsch erledigen (ein Zweig, ein Deploy).
- **W-16** Weniger Sponsorentermine (Wunsch Matthias 02.12.2026): 16–20 Pflichttermine pro Saison sind spielerisch eher nervig – deutlich weniger Termine, dafür je Termin mehr Gewicht (Wert beim Verhandeln, Abzug bei Fehlen), Sponsoreinnahmen gesamt etwa gleich halten · S–M · `core/sponsors/`, `config/sponsors.ts`, Termine `content/events/termine.ts`, `docs/sponsoring.md`
- **L-03** (Freigabe Feature-Pause Matthias 02.12.2026) Three Stars mit Wirkung: Moral +1 für den 1. Stern, Sterne-Wertung je Saison im Profil und bei den Ehrungen · S · Projekt `live-spiel.md` §5 (ändert Verhalten → `check:full --save`)
- **G-07** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S · Bilder liefert Matthias

**Aus Matthias' eigenem Test (2 Saisons, 30.11.2026)**

**Aus Matthias' Test (01.12.2026)**


## 3 · Balancing-Issues (Prio 2, nach den Offenen ToDos)

- Langzeit-Test: `npx tsx scripts/langzeit-check.ts basis|strategie <seed> [saisons]`, Auswertung `scripts/langzeit-report.ts`; Berichte als Dashboards „Langzeit-Test Stufe 1/2“ (Claude-Artefakte, 01.12.2026)

## 4 · Als Nächstes (beschlossen, Reihenfolge fest)

Reihenfolge Matthias 01.12.2026:

**Nach der Feature-Pause** (ruht, Reihenfolge bleibt):
- **L-02** Lieferung 3: Spielernoten 1–6 und Magazin „Eiszeit“ für alle Ligen · L · Konzepte im Projekt `spielernoten.md`, `magazin-eiszeit.md`
- **S-01** Jugendarbeit mit Investition · M · Investitionsstufen im Etat, Wirkung auf Anzahl und Potenzial der Talente (`core/youth.ts`, `data/youth.ts`), Anzeige beim Talenteabend; prüfen mit `pnpm sim seasons 10` (Ligastärke und Alter stabil); passt mit W-05 zusammen
- **S-02** Stadionausbau 12b · L · **Mit S-02 die gesamte Wirtschaft rund um Zuschauer und Stadion neu aufsetzen** (Nachfrage, Preise, Dauerkarten, Catering, Hallenmiete, Fanbasis/Einzugsgebiet; Matthias 02.12.2026) – W-14 ist nur eine Zwischenlösung bis dahin; dazu W-15 (alle Quellen steuerbar, „Ruhe im Verein“). Halle ausbauen, zu große Nachfrage in Einnahmen verwandeln: Plätze je Bereich (Steh, Sitz, Business), Komfort, Logen, Bauzeit (Sommer), Finanzierung (Eigenmittel, Kredit, Zuschuss); neuer Marktwert-Faktor „Stadionerlebnis“ (Image-Faktor in `marketValue.ts`, derzeit 1); Bild `stadium/baustelle` liegt bereit. Vorher klären: Ausbaustufen fest oder frei? Einschränkungen in der Bauzeit? Wer bezahlt was? Prüfen: `npx tsx scripts/econ-check.ts 4 2026`, `pnpm sim seasons 10`
- Ganz am Ende: **G-02** Sponsoren auf Bande und Eis · M (Logos und Vorlagen liegen bereit) · **G-03** Sound-Paket 2 · S (Raunen bei Gegentor, Pfiffe, Fangesänge, Schuss/Pfosten, Check an die Bande, Orgel, Songs; Dateien liefert Matthias, Liste im Projekt `sound-liste.md`)

## 5 · Ideen – bald (gewollt, Einplanung offen)

- **X-12b** Entwickler-Labor ausbauen (nach Bedarf): weitere Stellschrauben in den Katalog, Ergebnisse speichern und Szenarien vergleichen, Strategie-Läufe (Stufe 2) im Browser · M · gehört zu **X-07**
- **X-13** Grundlage Admin-Editor (Review 3): Inhaltsformat der Events (`content/events/format.ts`) zusätzlich als Zod-Schema (Prüfung zur Laufzeit), Inhaltspakete als JSON einbinden; **Verletzungsarten als Katalog** statt Aufzählung im Schema (`INJURY_KINDS` + Tabelle `INJURY` in `injuries.ts`, Migration) · M–L · sinnvoll vor L-07 (Posts gleich im Editor-Format) und S-21; Editor-Oberfläche danach 2–3 Sitzungen (X-07)
- Bei **T-19/T-10/L-07** die Komponente `Matchday` (305 Zeilen) zerlegen; bei **L-04** `LiveMatch` (353 Zeilen) – Review 3

- **T-10** Seitenleisten am Desktop: links/rechts dauerhaft Tabelle der eigenen Liga und die nächsten Spiele (Matthias 01.12.2026: „mehr immersive, als für die Tabelle immer wo hin klicken“) · M · Vorher klären: welche Seite was, kompakte Tabelle (Platz, Team, Spiele, Punkte; eigener Verein hervorgehoben), wie viele nächste Spiele, ab welcher Breite (Handy/Tablet ohne Leisten), einklappbar? Mit **T-09** zusammen denken: Aufstellung braucht Breite → dort Leisten ggf. eingeklappt. Bildschirmfotos aller Reiter · zurückgestellt (Matthias 02.12.2026: erst Woche-Seite nach Entwurf, dann neu bewerten)
- **W-05** Marketing und Nachwuchs ausbauen: Investitionen (niedrig/normal/hoch) sind bisher grobe Platzhalter · M
- **E-01** Mäzen-Events: seltene Wünsche des Mäzens (Lieblingsspieler in Reihe 1, Trainer entlassen, Spieler holen/halten, Mindestplatz bis Stichtag, Auftritt bei seiner Firma); nicht erfüllt → Mäzen-Stimmung sinkt (`club.backer.mood`). Als Events nach `events-anleitung.md`, Häufigkeit in `config/` · M
- **E-02** Zusätzliche Spieler-Events, auch interaktiv, mit Wirkung auf Form und Moral: mehr Eiszeit/Reihe 1, Heimweh (Import), Familienereignis, Kabinenzoff, Partynacht in der Zeitung, Interview, Formkrise, vorzeitiges Vertragsgespräch, Jubiläum, Kapitän spricht für die Mannschaft – über bestehende Werte · M
- **L-04** Zuschauer und Stimmung im Live-Ticker · M
- **W-06** Sponsoren mit Bedingungen · M
- **S-03** Transfermarkt in der Sommerpause · M
- **S-04** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M
- **G-04** Grafik: Wappen-Upload/Platzhalter (10 Wappen in `images/crests/`), Trikot-Vorlagen, Reserve-Sponsoren aus Paket 12, Porträts in Markt-/Scouting-/Staff-Listen, Sommerpause-Seiten, Datenwerkstatt · M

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

- Sounds Paket 2 erzeugen (`sound-liste.md`)
- Einplanung E-01 und E-02
