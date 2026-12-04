# Ligensystem (V1.0)

Stand: 29.11.2026 · Branch `ligensystem` (Rücksprungpunkt V0.99: Branch `release/v0.99`)

## Ligen

| Stufe | Liga | Kürzel | Vereine | Lizenzen (Kader/Spiel) | Etat / Gehaltsniveau | Modus |
|---|---|---|---|---|---|---|
| 1 | Hockey-Bundesliga | HBL | 14 | 11 / 9 | 2,6 / 2,0 | 1–6 Viertelfinale, 7–10 Pre-Playoffs, Letzter steigt ab |
| 2 | 2. Hockey-Bundesliga | HBL2 | 14 | 6 / 4 | 1,0 / 1,0 | wie bisher: Pre-Playoffs, Playdowns 11–14 |
| 3 | Oberliga Nord / Süd | OL Nord / OL Süd | 12 / 14 | 4 / 3 | 0,45 / 0,5 | Staffeln, je 1–6 + Pre-Playoffs 7–10, ab Achtelfinale über Kreuz; Letzter jeder Staffel steigt ab |
| 4 | Regionalliga | RL | – | – | – | nicht spielbar: Auffang für Absteiger, Quelle für Neulinge |

- Namen nach Version B (Entscheidung Matthias); Namen und Kürzel im Editor (Datenwerkstatt › Ligen) änderbar, auch im laufenden Spiel.
- Ausländerregeln nach Recherche: DEL-Modell 11/9, DEL2 §18 Spielordnung 6/4, Oberliga zuletzt 3 Kontingentspieler → 4/3.
- Vereine haben eine Region (Nord/Süd). Absteiger aus der 2. Liga kommen in die Oberliga ihrer Region.

## Auf- und Abstieg

- Meister steigt eine Stufe auf (Ziel spielbar), Absteiger eine Stufe ab – seit 01.12.2026 mit Aufstiegslizenz (siehe unten).
- Zielgrößen bleiben (14/14/12/14): Fehlende Plätze füllen neue Vereine aus der Regionalliga (echte Städte, Fantasie-Spitznamen; bei Zwangsabstieg/Insolvenz zuerst Nachrücker aus der Liga darunter), überzählige Vereine steigen zusätzlich ab (Option A).
- Absteiger in die Regionalliga verlieren alle Spieler-, Staff- und Sponsorenverträge und den Spielbetrieb.
- Eigener Verein steigt aus der Oberliga ab → Game Over (`World.fired.final`), keine letzte Chance.

### Aufstiegslizenz (S-18, Entscheidung Matthias 01.12.2026)

- Geprüft, sobald ein Wettbewerb entschieden ist (`core/licence.ts`, `reviewLicences` am Ende von `playDay`); Ergebnis am Wettbewerb: `promoted` (Aufsteiger, `''` = niemand) und `licenceDenied`.
- Lizenz nur mit hochgerechnetem Kontostand zum Saisonende ≥ 0 und Gehältern (inkl. Nebenleistungen, Staff) höchstens 5 % über dem Gehaltsrahmen (`LICENCE` in `config/season.ts`; gleiche Quote wie beim Vorstandsvertrauen). In der ersten Saison einer Welt zählt nur der Kontostand (Startkader vom Generator liegen oft über dem Rahmen).
- Ohne Lizenz rückt der Nächste nach: tiefste Playoff-Runde, dann Platz nach der Hauptrunde (`promotionOrder`). Hat niemand eine Lizenz, bleibt der sportliche Absteiger der Liga darüber (`leagueMoves`).
- Meldung beim Manager (Art `finance.licence`, Info-Fenster), sonst als Ligameldung.

## Geld je Liga (29.11.2026, Wunsch Matthias: Gehälter und Sponsoren ligaspezifisch)

- **Gehälter:** `League.payFactor` (HBL 2,0 · HBL2 1,0 · Oberliga 0,5). Ein Spieler verlangt seinen **Marktwert** (`marketSalary`): Gehalt auf dem Niveau der Liga, die zu seiner Stärke passt (bis 8 = Oberliga, 10 = 2. Liga, ab 12,5 = erste Liga, dazwischen gleitend; `fitPayFactor`). Vereine aus tieferen Ligen können starke Spieler deshalb kaum bezahlen. KI-Vereine bieten das Niveau ihrer Liga, höchstens 15 % über dem Marktwert (`expectedSalary(world, p, clubId)`). Staff-Forderungen (`askingSalary(s, payFactor)`) nach Liga des Vereins. Startkader und Staff mit dem Faktor erzeugt.
- **Liga-Prestige:** Spieler, die stärker sind als die Liga des bietenden Vereins, ziehen eine höhere Liga deutlich vor (Abzug je Stufe darunter, stärker bei sportlich ehrgeizigen Spielern).
- **KI-Markt:** Vereine mit freiem Gehaltsrahmen bieten mehr (bis +30 %) und rüsten in der Kaderplanung auf (ein Spieler, der mindestens 1,5 Punkte besser ist als ihr schwächster auf der Position).
- **Kader-Erzeugung:** Abstand der Stufen größer (`LEVEL_QUALITY` HBL +24, Oberliga −17), neue Vereinslose und Nachwuchs je nach Liga stärker/schwächer.
- **Etats:** `League.budgetFactor` (2,6 / 1,0 / 0,45); bei Auf- oder Abstieg wird der Etat auf das Niveau der neuen Liga umgerechnet.
- **Sponsoren:** folgen dem Etat (Sponsorenziel = Lücke zwischen Etat und übrigen Einnahmen) – HBL ≈ 3,8–4,0 Mio, HBL2 ≈ 1,7 Mio, Oberliga ≈ 0,75 Mio je Verein und Saison.
- **Auf-/Abstieg in Verträgen:** KI-Verträge haben standardmäßig „Gehalt +30 % bei Aufstieg / −30 % bei Abstieg“, im Startkader 60 % der Verträge.

## Verträge

- **Abstiegsklausel:** Spieler darf bei Abstieg gehen – Spieler schätzen das (Bewertung positiv, stärker bei Abstiegsgefahr).
- **Gehalt bei Aufstieg / Abstieg:** +0/10/20/30 % bzw. −0/10/20/30 %, wird beim Saisonwechsel angewendet.
- **Ligavertrag:** gilt nur in einer Stufe (eigene oder eine höher). Spielt der Verein dort nicht, ist der Vertrag ungültig und der Spieler vereinslos.
- Bewertung: `clauseValue` / `leagueOutlook` in `core/market/valuation.ts` (Auf-/Abstiegschance grob aus dem Stärkerang in der Liga).
- Ausländer über dem Limit der neuen Liga: Der Manager wählt in der Kaderplanung, wer geht (`OffseasonSchema.importRelease`, `importSurplus`, `toggleImportRelease`); sonst gehen die schwächsten.

## Oberfläche

- Reiter „Ligen“ (vorher „Liga“): oben Ligawahl (OL Nord/Süd getrennt), Tabelle, Spiele, Playoffs, Spieler, Teams je Liga.
- Transfermarkt: Ligen im Baum auf-/zuklappbar, 👁 je Liga = Liga scouten; Liga im Suchfilter (inkl. „vereinslos“).
- Scouting-Reiter: „Ligen scouten“ (Spieler der Ligen nach der Beobachtungsliste).
- Vereinswahl beim neuen Spiel aus allen Ligen; Kopfzeile zeigt die eigene Liga; Spieltagszählung je Staffel.

## Technik

- `packages/core/src/leagues.ts`: Helfer (`compOf`, `humanComp`, `humanLeague`, `rulesOf`, `rulesOfFor`, `leagueMoves`, `nextLeagueOf`, `finalPlaceOf`, `importSurplus` …).
- `packages/data/src/leagueSystem.ts`: Ligen, Vereinsvorlagen, Stärke/Ausländer je Stufe, Neulinge.
- `World.competitions` (statt `competition`), ein Wettbewerb je Stufe; Staffeln über `groups`/`groupStandings`; Absteiger in `down`.
- Speicher: IndexedDB (`store/persistence.ts`), alte localStorage-Kopie bleibt für V0.99 erhalten.
- Prüfung: früheres Skript `league-check` (heute `pnpm simlab`), `pnpm sim seasons 4`, früheres Skript `econ-check` (heute `pnpm simlab`).

## Messwerte (29.11.2026, nach Anpassung Geld je Liga)

- Ein Spieltag mit allen Ligen ≈ 0,4–0,5 s; eine Saison ≈ 30 s im Worker.
- Über 5 Saisons stabil: Spielerpool ≈ 1560, Ø Alter ≈ 27,3, Vereinsstärke 8–13; Top 50 sinkt leicht (13,75 → 13,4).
- Gehälter in % des Etats (Ø je Liga über 5 Saisons): HBL 54–66, HBL2 61–65, OL Nord 65–80, OL Süd 59–68; Einzelfälle über 100 % sind frische Absteiger.
- Auslastung HBL ≈ 84–86 %, HBL2 ≈ 80 %, Oberliga ≈ 74–75 %; Heimvorteil Ø ≈ 0,04; alle Stufen mit positivem Ø-Ergebnis.

## Offen / Beobachten

- Oberliga Nord liegt beim Gehaltsanteil etwas höher als Süd (weniger Vereine, Absteiger fallen stärker ins Gewicht).
- Bestehende Sponsorenverträge laufen nach Auf-/Abstieg bis zum Ende weiter; erst neue Verträge haben das Niveau der neuen Liga.
- Prämie „Viertelfinale erreicht“ heißt in der Oberliga weiterhin so (dort Achtelfinale).

## Spread je Liga (29.11.2026, Messung über 6 Saisons, Startwert 2026)

| | Start: Spieler Ø / Team Ø | nach 3 Saisons | nach 6 Saisons |
|---|---|---|---|
| HBL | 12,7 / 13,4 (12,9–14,1) | 12,1 / 12,7 | 11,9 / 12,4 |
| HBL2 | 10,1 / 10,8 (10,0–11,5) | 9,8 / 10,1 | 9,9 / 10,2 |
| OL Nord | 8,3 / 8,9 (8,2–9,5) | 8,8 / 9,2 | 9,3 / 9,7 |
| OL Süd | 8,3 / 9,0 (8,1–9,9) | 8,5 / 9,0 | 8,6 / 9,0 |

Etats Ø: HBL ≈ 12 Mio, HBL2 ≈ 4 Mio, Oberliga ≈ 1,5 Mio. Offen: Die Ligen nähern sich langsam an (Abstand HBL–Oberliga von ≈ 4,4 auf ≈ 3 Punkte); HBL-Vereine finden nicht genug starke Spieler und sparen Geld an (Konto Ø nach 6 Saisons ≈ 12 Mio).

## Balancing der Ligen (umgesetzt 29.11.2026, Entscheidung Matthias)

Ziel: Abstand HBL – Oberliga bleibt über die Jahre etwa auf dem Startwert (Teamstärke ≈ 4 Punkte), HBL-Vereine nutzen ihren Etat.

1. **Entwicklungsgrenze je Liga** (`DEV.LEVEL_CAP` in `core/development.ts`): Oberliga 95 (Anzeige 9,5), HBL2 135 (13,5), HBL ohne. Nur wenn es mehrere spielende Ligen gibt und darüber noch eine liegt. Oberhalb der Grenze wächst ein Spieler nur noch mit `CAP_STALL` (10 %) – im Sommer zählt schon der neue Verein. Starke Spieler entwickeln sich oben schneller (`LEVEL_BOOST`: HBL ab 11,5 ×1,15, HBL2 ab 11,0 ×1,05). Anzeige: Tempo „Ligagrenze“ im Profil, Kader und Nachwuchs.
2. **Wechselwunsch** (`CAP_WISH` in `market/valuation.ts`): Über der Grenze bewertet ein Spieler jedes Angebot aus einer Liga mit Grenze deutlich schlechter (−0,3 bis −0,4, keine Treue zum eigenen Verein) – er wartet auf eine höhere Liga. Exit-Gespräch „Ich will höher spielen“ (`higher` in `exitTalks.ts`): mitziehen, 20 % mehr Gehalt oder freigeben.
3. **Starke Ausländer** (`STRONG_IMPORTS` in `data/leagueSystem.ts`): beim Saisonwechsel je freie Ausländerlizenz der HBL 1,5 Spieler (+8, höchstens 40) mit Stärke ≈ 13,6, für die HBL2 0,5 je Lizenz (+2) mit ≈ 11,2. Sie zählen zur Gesamtmenge der neuen Vereinslosen (`FRESH_LEVELS`), der Markt wird insgesamt nicht größer.

**Messung** (früheres Skript `league-check` (heute `pnpm simlab`), Teamstärke Ø):

| | Start | vorher nach 6 Saisons | jetzt nach 6 Saisons |
|---|---|---|---|
| HBL | 13,4 | 12,4 | 12,9 |
| HBL2 | 10,8 | 10,2 | 10,5 |
| OL Nord | 8,9 | 9,7 | 9,4 |
| OL Süd | 9,0 | 9,0 | 9,6 |
| Abstand HBL – Oberliga | 4,45 | ≈ 3,05 | ≈ 3,4 |

Wirtschaft (früheres Skript `econ-check` (heute `pnpm simlab`)): HBL-Gehälter 62–65 % des Etats, Konto Ø 5,8 Mio nach zwei Saisons.

**Offen:** Die HBL hält ihr Niveau jetzt besser, die Oberliga steigt aber weiter um ≈ 0,5. Ursache laut Auswertung: Die starken Spieler der Oberliga kommen kaum aus der eigenen Entwicklung (die Grenze greift), sondern von oben – Veteranen aus HBL/HBL2, die mit dem Alter absteigen, Absteiger-Kader und Vereinslose. Mögliche nächste Hebel (mit Matthias klären): Oberliga-Etats für teure Veteranen knapper, Veteranen bevorzugen Karriereende statt Oberliga, Kader der Absteiger stärker ausdünnen.
