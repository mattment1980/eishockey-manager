# Ligensystem (V1.0)

Stand: 29.11.2026 · Branch `ligensystem` (Rücksprungpunkt V0.99: Branch `release/v0.99`)

## Ligen

| Stufe | Liga | Kürzel | Vereine | Lizenzen (Kader/Spiel) | Etat-Faktor | Modus |
|---|---|---|---|---|---|---|
| 1 | Hockey-Bundesliga | HBL | 14 | 11 / 9 | 1,3 | 1–6 Viertelfinale, 7–10 Pre-Playoffs, Letzter steigt ab |
| 2 | 2. Hockey-Bundesliga | HBL2 | 14 | 6 / 4 | 1,0 | wie bisher: Pre-Playoffs, Playdowns 11–14 |
| 3 | Oberliga Nord / Süd | OL Nord / OL Süd | 12 / 14 | 4 / 3 | 0,62 | Staffeln, je 1–6 + Pre-Playoffs 7–10, ab Achtelfinale über Kreuz; Letzter jeder Staffel steigt ab |
| 4 | Regionalliga | RL | – | – | – | nicht spielbar: Auffang für Absteiger, Quelle für Neulinge |

- Namen nach Version B (Entscheidung Matthias); Namen und Kürzel im Editor (Datenwerkstatt › Ligen) änderbar, auch im laufenden Spiel.
- Ausländerregeln nach Recherche: DEL-Modell 11/9, DEL2 §18 Spielordnung 6/4, Oberliga zuletzt 3 Kontingentspieler → 4/3.
- Vereine haben eine Region (Nord/Süd). Absteiger aus der 2. Liga kommen in die Oberliga ihrer Region.

## Auf- und Abstieg

- Meister steigt eine Stufe auf (Ziel spielbar), Absteiger eine Stufe ab – rein sportlich, keine Lizenzprüfung.
- Zielgrößen bleiben (14/14/12/14): Fehlende Plätze füllen neue Fantasievereine aus der Regionalliga, überzählige Vereine steigen zusätzlich ab (Option A).
- Absteiger in die Regionalliga verlieren alle Spieler-, Staff- und Sponsorenverträge und den Spielbetrieb.
- Eigener Verein steigt aus der Oberliga ab → Game Over (`World.fired.final`), keine letzte Chance.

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
- Prüfung: `npx tsx scripts/league-check.ts 3`, `pnpm sim seasons 4`, `npx tsx scripts/econ-check.ts 2 2026`.

## Messwerte (29.11.2026)

- Ein Spieltag mit allen Ligen ≈ 0,4–0,5 s (vorher ≈ 0,8 s); eine Saison ≈ 25–30 s im Worker.
- Über 4 Saisons stabil: Spielerpool ≈ 1560, Ø Alter ≈ 27,4, Vereinsstärke 9–13; Top 50 sinkt leicht (13,9 → 13,5).
- Auslastung: HBL ≈ 85 %, HBL2 ≈ 80 %, Oberliga ≈ 77 %; Heimvorteil Ø ≈ 0,04 in allen Stufen.
- Gehälter in % des Etats: HBL2 ≈ 50–85 %, HBL ≈ 35–60 % (Etat noch etwas üppig), Oberliga 60–115 % (Absteiger tragen Verträge mit).

## Offen / Beobachten

- Sponsoreneinnahmen hängen noch nicht von der Liga ab (HBL-Vereine erhalten etwa so viel wie HBL2).
- Oberliga-Absteiger aus der 2. Liga mit zu hohen Gehältern (Gehaltskürzung bei Abstieg nutzen die KI-Vereine noch nicht).
- Prämie „Viertelfinale erreicht“ heißt in der Oberliga weiterhin so (dort Achtelfinale).
