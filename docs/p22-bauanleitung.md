# P-22 Bauanleitung: Zustand im Spiel

Stand: 12.12.2026 · für den Chat, der P-22 baut · Konzept: `docs/zustand-im-spiel.md` (maßgeblich, zuerst lesen) · Test danach: `docs/p22-testprotokoll.md`

## 0 Einstieg

1. `main` holen, `docs/arbeitsstand.md` und `docs/uebergabe.md` lesen, dann `docs/zustand-im-spiel.md`.
2. In `docs/arbeitsstand.md` eintragen (Art „Spiellogik“, Kennung P-22) und sofort nach `main`.
3. Arbeitszweig: `p22-engine-feinschliff` (existiert, Stand = `main` vom 12.12.2026). Vor dem Start auf `main` aufsetzen.
4. Matthias kurz sagen, womit du beginnst. Er entscheidet je Schritt.

## 1 Rahmen

- **Umfang:** nur das Konzept. Nichts aus anderen Paketen dazunehmen. Taktik ist ein anderes Thema.
- **Keine Simulationsläufe ohne Rückfrage.** Beim Bauen nur Bereichstests. Alle Messungen laufen gesammelt nach dem Testprotokoll auf Matthias' Laptop.
- **Alle Zahlen sind Startwerte.** Sie müssen als benannte, kommentierte Stellschrauben in `packages/core/src/config/` stehen und im Labor-Katalog (`packages/data/src/lab/catalog.ts`), damit das Testprotokoll sie variieren kann.
- **Keine Hilfsgrößen.** Kein Deckel, kein Ausgleich, der Werte in einem Korridor hält. Wenn du einen brauchst: nicht bauen, Matthias nach Schema fragen.
- **Architektur:** Bereiche von `core` und Importrichtung einhalten, Architekturtest ohne Ausnahme. Selbsttest aus den Projektanweisungen (Abschnitt C) vor jeder Änderung.
- **Schema:** Die Werte im Spielverlauf (Tank, Spielmoral) leben nur in der Engine. Der Spielstand ändert sich nicht, `SCHEMA_VERSION` bleibt.
- **Schalter:** Nach `CLAUDE.md` ein Schalterobjekt für das Paket in `config/`, gelesen über einen Helfer. Der Pfad „aus“ hält das heutige Verhalten, damit das Labor vorher/nachher gepaart vergleichen kann. Abbau nach dem Deploy ist Pflicht.
- **Deploy** nur auf Matthias' „Deploy“. Reine Doku darf nach `main`.

## 2 Heutiger Stand im Code (Ausgangspunkt)

| Thema | Ort | Heute |
|---|---|---|
| Werte je Spieler zu Spielbeginn | `engine/k08/team.ts`, `mk()` | Faktor aus Form (`K08.FORM_K`), `fitnessFactor`, `positionFit` auf die 15 Spielwerte `K08_ATTR`; fest für das ganze Spiel |
| Mannschaftsdruck je Szene | `engine/k08/game.ts`, Schleife mit `Ti.push` (um Zeile 300–320) | Summe aus Aufholen (`PUSH`), Überzahl, Müdigkeit (`FATIGUE`, Ausdauerschnitt), Heimvorteil, Moral (`MORALE_K`, `MOR_UD`), Leader (`LEAD_K`), Motivator (`MOTIV`), Momentum (`momBonus`) |
| Duell | `game.ts` `duel()`, `play.ts` Zeile ~70 | `K·(Angreifer − Verteidiger)/20 + Zufall − Risiko + form + push − … + Chemie` |
| Chemie | `play.ts` Zeile ~68 | nur Pass-Szenen, `K08.CHEM_K` |
| Eingespieltheit | `team.ts` (`mo`, `md`, `mfc`, `pickRole`), `play.ts`, `game.ts` (Trap) | Fehlbesetzung, Risiko, Trap |
| Momentum | `game.ts` `momentum()`, `momBonus()` | ein Wert je Spiel, Zuschlag ab 50 / 80 |
| Auszeit | `game.ts` `maybeTimeout()`, `rules.ts` (Regel `timeout`) | dämpft nur das Momentum |
| Torhüter | `team.ts` (`this.g`), `play.ts` Zeile ~171 | reine Fähigkeiten, Zufall `GFORM_SD`; Fitness, Form, Moral wirken nicht |
| Eiszeit | `record.ts` `account()` | je Spieler gezählt, im Spiel ohne Folgen |
| Alte Zustandsformel | `base/ratings.ts` (`effectiveRating`, `formMoraleMod`, `capMod`, `goalieFormFactor`), `config/engine.ts` (`FORM_EFFECT`, `MORALE_EFFECT`, `CHARACTER_CAP`) | genutzt von Auto-Aufstellung und Oberfläche |
| Auto-Aufstellung | `lineup/lineup.ts` (`conditionPick`, `slotPick`, `autoMatchplan`), `LINEUP.CONDITION_WEIGHT` 0,5 | Zustand zählt fest zur Hälfte |
| Teamstärke | `lineup/lineup.ts` `teamStrength` | reine Fähigkeiten, ohne Zustand |
| Spiel-Labor | `packages/sim/src/match/teams.ts` (`TeamMods`, `modTeam`), `scripts/simlab-spiel.ts` | Änderungen nur an Mannschaft A (Spiegel) bzw. an allen (Liga) |

Umrechnung für Startwerte (aus T-10): Fitness 80 statt 97 kostet etwa 9 % auf alle Feldspielerwerte und 13 Prozentpunkte Siegchance. Also grob: **10 % auf alle Feldspielerwerte ≈ 1 Stärkepunkt.**

## 3 Bauschritte

Jeder Schritt endet mit grünen Bereichstests und einer kurzen Rückmeldung an Matthias. Erst nach seinem OK weiter.

### Schritt 1: Eine Quelle für den Zustand zu Spielbeginn

- Neue Stellschrauben-Datei in `config/` für den Zustand (Bezugswerte, Gewichte, Mischung schwächstes Glied, Größen nach oben und unten, Form, Torhüter, Schwellen).
- In `base/` eine Funktion, die aus Fitness, Moral und Form eines Spielers den Zustandsfaktor liefert:
  - Jeder Wert wird über die Bezugswerte (schwach, normal, top) auf eine Skala −1 … 0 … +1 gelegt.
  - Bereitschaft = Mischung aus gewichtetem Schnitt (Moral, Fitness) und dem kleineren der beiden. Mischung als Stellschraube, Start 0,5.
  - Größe nach oben und nach unten getrennt einstellbar.
  - Form kommt additiv dazu.
  - Torhüter: gleiche Bausteine, eigene Gewichte (Form führt).
- `engine/k08/team.ts` nutzt diese Funktion statt `FORM_K` und `fitnessFactor`. `positionFit` bleibt.
- `effectiveRating` bekommt denselben Inhalt (Name bleibt, weil die Oberfläche ihn nutzt). `formMoraleMod`, `capMod`, `goalieFormFactor`, `FORM_EFFECT`, `MORALE_EFFECT`, `CHARACTER_CAP` entfallen, wenn nichts anderes sie braucht (`CLIMATE_FORM` prüfen: wirkte nur in der alten Engine).
- Tests: steigend in jedem Wert; schwächstes Glied (topfit + Moral schwach ist schlechter als beide normal); alle top = Maximum; Torhüter reagiert auf Form.

### Schritt 2: Schätzung des Trainers für Aufstellung und Anzeige

- Eine `core`-Funktion liefert das **Raster** eines Vereins in Stärkepunkten: Schnitt aus Taktik und Motivation, Cheftrainer zwei Drittel, Co-Trainer ein Drittel (`staffOfClub`), ohne Trainer die gröbste Stufe. Vier Stufen 0,5 / 0,3 / 0,2 / 0,1; die Grenzen der Trainerwerte (Skala 1–200) als Stellschrauben. Vorher die Verteilung der Trainerwerte in einer erzeugten Welt ansehen, damit alle vier Stufen vorkommen.
- Eine Funktion liefert die **geschätzte aktuelle Stärke** eines Spielers: nominelle Stärke + Abweichung durch den Zustand (aus Schritt 1), die Abweichung auf das Raster gerundet. Gerundet wird nur die Abweichung, nie die Gesamtzahl. Kein Zufall.
- **Aufstellung:** `LineupOptions` bekommt das Raster; `lineupOptions(world, clubId)` füllt es. `conditionPick` nutzt die geschätzte Stärke. `LINEUP.CONDITION_WEIGHT` entfällt. Aufrufer von `autoMatchplan` ohne Verein (Generator, `rebuild`) nehmen die gröbste Stufe oder reichen den Verein durch. Gilt für KI und Manager gleich, keine Vorausschau auf den Spielverlauf.
- **Anzeige:** Alle Stellen, die heute `effectiveRating` zeigen („aktuell“ bzw. angepasste Stärke in `Badges.tsx`, `PlayerSheet.tsx`, `views/lineup/Lineup.tsx`, `views/squad/Roster.tsx`, auch Sortierung und Reihenschnitt), zeigen die geschätzte Stärke des eigenen Trainerteams. Für fremde Spieler (Gegner, Markt) prüfen, was heute gezeigt wird, und Matthias fragen, falls dort eine Entscheidung nötig ist.
- **Engine und Würfeltabelle** rechnen immer mit dem echten Zustand, nie mit der Schätzung.
- Tests: Raster 0,5 lässt eine Abweichung von −0,2 verschwinden und macht aus −0,3 eine −0,5; Raster 0,1 zeigt −0,3; die Schätzung hat nie das falsche Vorzeichen; grobes Raster stellt den leicht müden Spieler weiter auf, feines setzt ihn hinter den gleich starken frischen.

### Schritt 3: Tank

- Je Spieler im Spiel ein Tankstand, Start = Fitness vor dem Spiel.
- Verbrauch je Sekunde auf dem Eis, abhängig von der Ausdauer. Erholung auf der Bank, aber nur teilweise (ein Teil des Verbrauchs bleibt bis Spielende). Erholung in der Drittelpause. Auszeit: Erholung für die Spieler auf dem Eis (beide Wege: `maybeTimeout` und Regel `timeout`).
- Anknüpfen an die vorhandene Zeitbuchung (`tick` / `account`), keine zweite Uhr.
- Der Zustandsfaktor des Spielers wird aus dem aktuellen Tankstand neu berechnet. Rechenzeit im Blick behalten (`tests/tempo.test.ts`, O-49); wenn nötig nur je Schichtwechsel aktualisieren.
- `K08.FATIGUE` und der Ausdauerschnitt der Mannschaft (`TK.stamina`) entfallen.
- Torhüter: Verbrauch je Schuss aufs Tor.
- Zielgröße zum Einstellen (an einem berechneten Spiel im Test, kein Lauf): Vielspieler −5 bis −8 bis Spielende, vierte Reihe −1 bis −2.
- Tests: mehr Eiszeit leert stärker; Bank füllt; Auszeit füllt; gleiches Spiel bei gleichem Startwert identisch.

### Schritt 4: Spielmoral

- Empfohlen **ohne eigenen Speicher**: Die Spielmoral eines Spielers ist seine Ausgangsmoral plus Reaktion auf die aktuelle Lage. Das Gedächtnis trägt das Momentum, das schon abklingt.
  - Rückenwind = eigenes Momentum (0–1): hebt bei allen.
  - Gegenwind (0–1) = das Stärkste aus: Momentum des Gegners, Rückstand 1–3 Tore, Unterzahl, klar stärkerer Gegner (nominelle Teamstärke, wie heute `strength`).
  - Reaktion auf Gegenwind: positiv ab der oberen Schwelle (Start 70), negativ unter der unteren (Start 50), dazwischen linear. Größe nach oben und unten getrennt.
  - Ab 4 Toren Rückstand negativ für alle.
  - Charakterzüge verschieben die Schwellen (Kämpfer, nervenstark; vorhandene Kennungen in `K08.TB_*` und `schema/basics.ts` `TRAIT_IDS` prüfen). Leader in der Einheit auf dem Eis und Kapitän verschieben die Schwelle der Mitspieler. Motivator-Trainer ebenso.
- Der Zustandsfaktor nutzt die Spielmoral statt der Ausgangsmoral.
- Es entfallen aus `Ti.push`: `PUSH`/`RELAX`, Moral (`MORALE_K`, `MOR_UD`, `MOR_UD_GAP`), `LEAD_K`, `MOTIV`, `momBonus` (`MOM_SMALL`, `MOM_BIG`). Es bleiben: Überzahl, Heimvorteil. Das Momentum selbst (Anstöße, Abklingen, Drittelpause, Auszeit) bleibt unverändert.
- Die Leader-Ansage im Ticker bleibt sinngemäß (wenn der Leader die Reihe stützt).
- Torhüter: gleiche Spielmoral; prüfen, ob Gegentore und Paraden über das vorhandene Momentum (`MOM_GOAL`, `MOM_SAVE`) ausreichend ankommen.
- Tests: Rückstand 2 Tore hebt den Spieler mit Moral 85 und senkt den mit Moral 40; ab 4 Toren sinken beide; Kämpfer reagiert früher positiv.

### Schritt 5: Chemie und Eingespieltheit

- Mechanik bleibt (Pass-Szenen, Fehlbesetzung, Risiko, Trap). In P-22 nur als Stellschrauben sauber benennen und in den Katalog, damit das Testprotokoll ihre Größe messen und auf das Budget einstellen kann.
- Kein Umbau der Szenen, außer das Testprotokoll zeigt, dass das Budget (≈ 0,24) mit den vorhandenen Szenen nicht erreichbar ist. Dann Matthias fragen.

### Schritt 6: Labor erweitern (vor den Texten, weil der Test davon abhängt)

- `TeamMods` zusätzlich für **Mannschaft B** im Spiegel (z. B. Schlüssel `$teamB`), damit „top gegen schwach“ messbar ist.
- Änderungen für **Teilgruppen**: nur erste Reihe, nur Torhüter (für „unzufriedener Star“, „Torhüter in Form“).
- Eiszeitverteilung setzen (kopflastig gegen vier Reihen).
- **Zustand normal verteilt ziehen** (für die Stärkewirkung im Ligaschnitt, Testprotokoll Z9a): Moral und Form je Spieler, Chemie je Reihe aus einer Normalverteilung mit Mittelwert und Streuung als Angabe im Auftrag, bei allen Mannschaften gleich, unabhängig von der Stärke, mit festem Startwert reproduzierbar.
- Im Liga-Szenario die Stärkewirkung (+1 Stärkepunkt) als Kennzahl ausweisen, falls sie dort noch nicht steht.
- Neue Kennzahlen im Spiegel und in der Liga: Siege nach 2 Toren Rückstand, Tordifferenz je Drittel, Anteil der vom Zustand entschiedenen Duelle, Tankstand am Spielende (Vielspieler, vierte Reihe).
- Alle neuen Stellschrauben in `data/lab/catalog.ts`. Zielwerte nur in `data/lab/analyse.ts` und erst, wenn Matthias sie setzt.
- Ein Auftrag soll **eine Liste von Varianten** in einem Durchgang rechnen können (Testprotokoll, Abschnitt 4). Prüfen, was `simlab-spiel.ts` dafür schon kann.

### Schritt 7: Markierung und Texte

- Wenn ein Duell mit neutralem Zustand beider Spieler anders ausgegangen wäre, bekommt die Szene im Protokoll einen Grund: `moral`, `muede`, `trotz`, `einbruch`. Nur mit `keepEvents`, nichts davon in den Spielstand.
- Wenige Tickerzeilen für die großen Momente („Jetzt erst recht“ nach Rückstand, müde Beine im Schlussdrittel, Einbruch nach dem dritten Gegentor), höchstens wenige je Spiel. Texte als Daten in `core/content/` bzw. im Kommentar-Katalog; fehlt Vokabular, den Übersetzer erweitern. Keine Engine-Zahlen im Text.
- Prüfen: `tests/commentary.test.ts`, `tests/vertrag.test.ts`.

### Schritt 8: Symbole in der Oberfläche

- Eine `core`-Funktion liefert je Spieler die Auffälligkeiten (Form hoch/niedrig, Moral hoch/niedrig, Fitness hoch/niedrig). Schwellen aus `config/`, die der Moral sind dieselben wie in Schritt 4.
- Eine Komponente (bei `components/Badges.tsx`) zeigt die Emojis mit `data-tip`. Orte: Kaderliste, Aufstellung, Spielerkarte.
- Emojis sind vorläufig (A-47: eigene Zeichen im TV-Look).

### Schritt 9: Würfeltabelle vorbereiten

- Die Tagesstärke, mit der gewürfelt wird, soll den Zustand vor dem Spiel aus derselben Quelle enthalten. Stelle suchen (`simlab eichen`, Würfel-Pfad) und anschließen. Die Stärke für „klar stärkerer Gegner“ in der Engine bleibt nominell.
- Neu eichen erst am Ende des Testprotokolls.

## 4 Prüfen und Doku

- Beim Bauen: `pnpm vitest run tests/<bereich>.test.ts`, Typecheck, `tests/architektur.test.ts`, `tests/stellschrauben.test.ts`, `tests/sim.test.ts`.
- `pnpm check:full --save` und `pnpm simlab eichen` erst nach dem Testprotokoll und nur nach Rückfrage (Laptop, `laptop-rechnen.md` im Claude-Projekt).
- Doku im Repo: `docs/zustand-im-spiel.md` (Stand „gebaut“, Abweichungen vom Konzept), `docs/engine-k08.md`, `docs/parameter.md`, `CHANGELOG.md`, Backlog über `docs/backlog.csv` + `node docs/backlog.mjs`.
- Am Ende: aus `docs/arbeitsstand.md` austragen, `uebergabe-stand.md` im Claude-Projekt aktualisieren.

## 5 An Matthias zurückgeben (nicht selbst entscheiden)

- Jede Stelle, an der ein Deckel oder Ausgleich nötig scheint.
- Wenn die Rechenzeit je Spiel deutlich steigt.
- Wenn der Schalter „aus“ viel doppelten Code erzwingt.
- Wenn ein Charakterzug oder Trainerwert fehlt, den das Konzept voraussetzt.
- Alles, was über den Umfang hinausgeht (Taktik, Entstehung der Werte).

## 6 Danach im Paket

Den Test führt der Konzept-Chat durch (Matthias 12.12.2026). Der Bau endet mit der Übergabe im Repo: was gebaut ist, Liste der Stellschrauben und Labor-Funktionen mit Namen, Abweichungen vom Konzept, offene Punkte. Der Bau-Chat bleibt für Korrekturen aus dem Test erreichbar.

Testprotokoll (`docs/p22-testprotokoll.md`), dann O-42 (Torflut, Verlängerungen, Liga 3), dann O-45 (Würfeltabelle eichen), `check:full --save`, Freigabe, Deploy, Schalter abbauen.
