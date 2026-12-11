# P-10 Block C – Schichtenplan für `packages/core` (Entwurf zur Prüfung)

Stand **11.12.2026**, Zweig `aufraeumen-p10-c` (von `main` nach Deploy Block A, `release/v1.35`). Grundlage: Projekt `p10-start-briefing.md` (Abschnitt Block C), `architektur-review-5.md` (W4, W5, W7, W9). **Noch nichts umgesetzt** – dieses Dokument ist der Plan, der vor der Umsetzung geprüft wird.

**Entscheidungen Matthias (11.12.2026):** Block C als **Schichtenmodell „B voll“** (sauber, ohne Ausnahmeliste) statt der reinen Ordnerstruktur des Briefings. Block B (Tempo) herausgenommen → O-49. P-10 komplett vor P-23.

## 1 Warum nicht einfach Ordner (Befund)

Die Zieltabelle des Briefings (Ordner je Fachbereich, Zugriff nur über deren `index.ts`) wurde gegen die heutigen Importe gerechnet (`scripts/architektur-schichten.py`, liest nur):

- **126 Importe gingen „nach oben“**, **41 Bereichspaare** hingen gegenseitig voneinander ab (stärkste: Halle ⇄ Finanzen 21/19, Basis ⇄ Finanzen 3/32, Medien ⇄ Saison 21/10, Finanzen ⇄ Saison 19/9, Halle ⇄ Saison 20/8, Vorstand ⇄ Finanzen 14/13). Selbst „Basis“ importierte aus Halle, Finanzen, Saison (über `commands.ts`).
- Folge: Mit `index.ts` je Ordner entstünden **Kreise zwischen Ordnern** (heute 0 Kreise zwischen Dateien, Test `architektur.test.ts`) – Risiko für Ladefehler (ES-Module, Wert beim Laden noch `undefined`) und vor allem nur äußere Ordnung.
- Ursache: wenige Dateien, die vieles zusammenführen (`matchday.ts`, `economy.ts`, `commands.ts`), viel genutzte Helfer in Fachbereichen (`calendar`, `leagues`, `news`, `ledger`, `ratings`, Effekt-Tabellen) und KI-Entscheidungsstellen, die in Fachbereichen liegen, aber viele andere aufrufen (`market/ai`, `lead/escalation` …).

## 2 Zielbild

**Schichten, Import nur nach unten.** Innerhalb eines Bereichs frei; zwischen Bereichen nur von oben nach unten und nur über die `index.ts` des Zielbereichs; `base` importiert nur `config/`, `content/`, `@ehm/schema`; `config/` und `content/` bleiben neutral (wie heute). `data`, Oberfläche, `sim`, Skripte importieren weiter nur `@ehm/core`.

Fachlich beabsichtigte Reihenfolge (unten → oben), **endgültig erst nach Schritt 3/4 festzulegen**:

`base` < `engine` < `lineup` < `training` < `people` < `youth` < `market` < `finance` < `arena` < `board` < `media` < `events` < `season` < `ai` (KI-Entscheidungen) < `flow` (Spieltag, Saisonablauf, Sommer, Eingaben)

**Gemessen mit dieser fachlichen Reihenfolge (nach Schritt 1–2, vor 3–4): 86 Verstöße in 40 Paaren** – größte: `finance → arena` 8, `people → market` 5, `youth → market` 5, `media → season` 5, `season → flow` 5, `board → ai` 5; dazu `engine → lineup`/`training` (die Engine nutzt Aufstellungs-/Trainingshilfen – spricht dafür, `engine` über `lineup`/`training` zu legen). Die fachliche Reihenfolge ist also selbst noch ein Prüfpunkt.

Hinweis: Die vom Skript gesuchte Reihenfolge mit den wenigsten Verstößen ist heute eine andere (`base < lineup < events < arena < board < market < people < youth < training < finance < engine < season < media < ai < flow`) – sie spiegelt die **heutige** Verflechtung. Nach dem Auflösen (Schritte 3–4) soll die fachliche Reihenfolge 0 Verstöße haben; das Skript nimmt sie mit `--reihenfolge` entgegen.

### Zuordnung je Datei (Entwurf, 166 Dateien ohne `config/`, `content/`, `index.ts`)

Quelle: `scripts/architektur-schichten.json` (Zweig `aufraeumen-p10-c`).

| Bereich | Anz. | Dateien (heutiger Pfad unter `packages/core/src`) |
|---|---|---|
| `base` | 31 | `business/effects`, `business/stages`, `calendar`, `engine/state`, `engine/types`, `faceFit`, `faces`, `format`, `jersey`, `labProbe`, `lead/character`, `lead/knowledge`, `leagues`, `ledger`, `loanStats`, `managers`, `market/labels`, `news`, `normal`, `playerTypes`, `policy`, `positions`, `promotion`, `ratings`, `rng`, `sponsors/people`, `summerState`, `u23`, `update`, `venue/effects`, `week` |
| `engine` | 8 | `engine/k08/game`, `engine/k08/index`, `engine/k08/play`, `engine/k08/record`, `engine/k08/rules`, `engine/k08/team`, `engine/k08/util`, `engine/match` |
| `lineup` | 6 | `chemistry`, `familiarity`, `lineup`, `lineupRules`, `planStrength`, `shortage` |
| `training` | 7 | `camp`, `coaching`, `combine`, `condition`, `development`, `injuries`, `training` |
| `people` | 5 | `agents`, `director`, `exitTalks`, `scouting`, `staff` |
| `youth` | 8 | `academy`, `academyYield`, `coop`, `youth`, `youthFund`, `youthLeague`, `youthPoach`, `youthStandard` |
| `market` | 11 | `market/index`, `market/offers`, `market/pricing`, `market/release`, `market/segments`, `market/stats`, `market/trainingFee`, `market/valuation`, `market/window`, `market/youngPlan`, `marketValue` |
| `finance` | 14 | `budget`, `business/costs`, `business/geo`, `business/incidents`, `business/index`, `business/surplus`, `costs`, `rescue`, `restructuring`, `sponsors/catalog`, `sponsors/index`, `sponsors/negotiate`, `sponsors/offers`, `sponsors/season` |
| `arena` | 21 | `fans`, `stadium/actions`, `stadium/catchment`, `stadium/catering`, `stadium/constants`, `stadium/demand`, `stadium/index`, `stadium/prices`, `stadium/seasonTickets`, `stadium/settle`, `stadium/stats`, `venue/build`, `venue/index`, `venue/layout`, `venue/loges`, `venue/money`, `venue/mothball`, `venue/requirements`, `venue/signals`, `venue/site`, `venue/siteNotice` |
| `board` | 9 | `backers`, `board`, `boardMeeting`, `lead/goal`, `lead/index`, `lead/log`, `lead/squad`, `lead/stress`, `lead/trust` |
| `media` | 17 | `commentary/catalog`, `commentary/catalogK08`, `commentary/context`, `commentary/index`, `commentary/narrator`, `commentary/say`, `feed`, `grades`, `magazine/facts`, `magazine/index`, `magazine/stadiumRubric`, `magazine/text`, `magazine/youthRubric`, `matchPreview`, `mediaDay`, `preview`, `threeStars` |
| `events` | 3 | `eventCatalog`, `eventWear`, `events` |
| `season` | 13 | `awards`, `competition`, `history`, `licence`, `offseason`, `phaseReports`, `postseason`, `season`, `seasonScore`, `standings`, `summerEcho`, `summerPlans`, `testGames` |
| `ai` | 9 | `business/ai`, `lead/escalation`, `lead/invest`, `lead/points`, `lead/value`, `lead/view`, `market/ai`, `stadium/planning`, `venue/ai` |
| `flow` | 4 | `commands`, `decisions`, `economy`, `matchday` |

`lab` (`labProbe`) liegt vorerst in `base`; Kapselung des globalen Zustands (W9) ist eigener Schritt.

## 3 Schritte

| Schritt | Inhalt | Verstöße danach (gemessen bzw. erwartet) |
|---|---|---|
| 0 | Werkzeug: Skript, das eine Datei verschiebt und alle relativen Importe in `packages/`, `tests/`, `scripts/` anpasst (TypeScript-Parser, im Repo vorhanden), auf Probeordner getestet. Kein Umschreiben von Hand | – |
| 1 | **Hilfsdateien nach `base`** (reine Verschiebung, ≈ 20 Dateien: `calendar`, `week`, `leagues`, `news`, `ledger`, `policy`, `ratings`, `summerState`, `u23`, `loanStats`, `promotion`, `engine/types`, `engine/state`, `business/effects`, `business/stages`, `venue/effects`, `sponsors/people`, `lead/character`, `lead/knowledge`, `market/labels`, `labProbe`). Geprüft: Diese Dateien importieren selbst nur `base`/`config` (Ausnahme prüfen: `eventWear` importiert `events` → bleibt bei `events`) | 126 → **61** (gemessen) |
| 2 | **Schicht `ai`** (W7): `market/ai`, `lead/escalation`, `lead/view`, `lead/invest`, `lead/points`, `lead/value`, `venue/ai`, `business/ai`, `stadium/planning`. **Schicht `flow`**: `matchday`, `commands`, `decisions`, Ablaufteil von `economy` | → **54** bei der vom Skript gesuchten Reihenfolge, **86** bei der fachlichen (gemessen) |
| 3 | **Gemischte Dateien teilen** (Abschnitt 4) und `index.ts` in `lead/`, `market/`, `stadium/`, `venue/`, `business/` bereinigen (exportieren heute die KI-Dateien mit) | erwartet ≈ 20 |
| 4 | **Einzelfälle** (Abschnitt 5): Funktion an den fachlich richtigen Ort, Aufruf nach oben in den Ablauf verlagern oder Wert als Parameter übergeben | erwartet **0** |
| 5 | Ordner anlegen und Dateien verschieben (je Bereich ein Commit), `index.ts` je Bereich exportiert **nur, was andere Bereiche bzw. `data`/Oberfläche nutzen** (aus dem Import-Graph), `core/index.ts` exportiert die Bereiche | – |
| 6 | **Architekturtest** erweitern: (a) Schichtreihenfolge, nur nach unten; (b) zwischen Bereichen nur über `index.ts`; (c) `base` importiert keinen Bereich; (d) oberste Ebene von `core` nur `index.ts` + Bereichsordner + `config/`, `content/`; (e) Kreis-Test bleibt. **Probe:** absichtlich einen Verstoß bauen, Test muss rot werden | – |
| 7 | `data` entwirren (W5): KI-Entscheidungen aus `data/academy.ts` nach `core/ai` bzw. `core/youth`; `data/academy.ts` → `academyYear.ts`, `data/offseason.ts` → `summerFlow.ts`; `offseasonPhase` nach `core/season` | – |
| 8 | Doku: `docs/aufbau.md` (Karte Bereich → Zweck → Einstieg), `CLAUDE.md`-Regel „neue Dateien nur in einen Bereich, Import nur nach unten über `index.ts`“ (Datei bleibt ≤ 12 KB) | – |

Prüfung nach **jedem** Schritt: `typecheck` + Bereichstests; nach jedem zweiten Bereich `check:full --umbau` (Fingerabdruck gleich der Basis nach B-15). Reine Verschiebung → Verhalten unverändert.

## 4 Gemischte Dateien (Schritt 3)

**`economy.ts`** – heute Hilfen **und** Ablauf; 12 der 54 Restverstöße zeigen auf sie. Vorschlag:
- nach `finance` (neue Datei z. B. `finance/money.ts`): `payrollOf`, `creditLine`, `expectedIncome`, `baseFill`, `expectedFrameNext`, `expectedOtherCosts`, `liquidityForecast`, `nextSeasonOutlook`, `seasonEndDebt`, `restructureTargetPlanned`; `GOAL_LABEL` → Beschriftungen (`base` oder `board`)
- Weiterreichungen auflösen: `bookExpense`, `INCOME`, `EXPENSE`, `LedgerCategory` direkt aus `ledger` (`base`) importieren (betrifft `testGames`, `events`, `camp`, `exitTalks`, `budget`)
- in `flow` bleibt: `beginSeasonFinances`, `bookFixture`, `closeMonth`, `closeMonthsBetween`, `evaluateSeason`, `investAdviceAll` (prüfen)
- `competition.ts` ruft heute `beginSeasonFinances(seasonEndDebt(…))` beim Saisonstart auf (Z. 239) → dieser Aufruf gehört in den Ablauf (`flow`), `competition` liefert nur den Spielplan

**`index.ts` in Unterordnern** (`lead/`, `business/`, `stadium/`, `venue/`, `market/`) exportieren KI-Dateien mit → nach dem Umzug der KI-Dateien entfallen 9 Verstöße von selbst.

**`sponsors/`** (heute `finance`) wird von Halle (`stadium/catering`, `settle`, `demand`), `events` und `boardMeeting` gelesen (7 Verstöße) → prüfen, ob Sponsoren eine eigene Schicht unter `arena` bilden (Sponsoren hängen selbst nur an `base`?) oder die gelesenen Teile Hilfen sind.

## 5 Einzelfälle (Schritt 4) – mit Vorschlag, fachliche Fragen für Matthias markiert

| Import heute | Vorschlag |
|---|---|
| `testGames → matchday` (`matchInputFor`) | `matchInputFor` baut die Engine-Eingabe → in eine tiefere Datei (Grenze `lineup`/`engine`) |
| `development → summerPlans`, `combine → summerPlans` | **Frage Matthias:** Sommerpläne (Positionsumschulung) fachlich zu Training? Dann `summerPlans` → `training` |
| `development → seasonScore`, `exitTalks → seasonScore` | Saisonnote eines Spielers → tiefer (`lineup` oder `training`) |
| `exitTalks → competition`, `exitTalks → development`, `exitTalks → economy` | Exit-Gespräche sind Sommerablauf → `exitTalks` nach `season` oder `flow` statt `people` |
| `lineup → coaching`, `shortage → injuries` | **Frage Matthias:** Personalnot fachlich Teil der Aufstellung oder der Verletzungen? Coaching-Hinweise → tiefer |
| `lineupRules → youthStandard`, `planStrength → youthStandard`, `market/youngPlan → youthStandard` | Regelteil (`belowYouthLicence`, `fillStrength`, Mindeststandard) ist Eingabe für Aufstellung → `youth` teilen in Regeln (tief, bei `u23`) und Akademie-Ablauf (höher) |
| `market/offers → injuries`, `coop → injuries` | Verletzungsstatus (`isAvailable` o. ä.) → `base`- bzw. `training`-Hilfe, sofern nur Lesen |
| `market/valuation → development`, `board → development` | prüfen, ob nur Lese-Hilfen (z. B. Potenzialschätzung) → tiefer |
| `market/offers → history`, `stadium/demand → standings` | Lesen von Archiv/Tabelle → Lese-Hilfen (`seasonLabel` etc.) nach `base` bzw. tiefere Saison-Datei |
| `budget → postseason` | prüfen |
| `summerEcho → feed` | `summerEcho` ist Medien → `media` |
| `venue/loges → marketValue` | Marktwert des Vereins → `finance` (tiefer als `arena`?) – Reihenfolge `finance`/`arena` klären |
| `rescue → business/ai`, `business/surplus → venue/ai`, `youth → lead/value`, `agents → market/ai` | Entscheidungen gehören nach `ai`; wo eine tiefere Datei sie aufruft, Aufruf nach oben verlagern oder Entscheidung als Parameter übergeben |
| `market/release → budget`, `market/release → economy` | nach Schritt 3 (`payrollOf` in `finance`) prüfen; Reihenfolge `market`/`finance` |

## 6 Risiken und Gegenmittel

| Risiko | Gegenmittel |
|---|---|
| Verhalten ändert sich doch (Reihenfolge von Aufrufen beim Teilen von Dateien, Modul-Ladereihenfolge mit Nebenwirkungen) | Fingerabdruck nach jedem Schritt; Module ohne Seiteneffekte beim Laden prüfen |
| Kreise über `index.ts` trotz Schichten (Unterordner-`index.ts` re-exportieren quer) | Test (b) + Kreis-Test; Schritt 3 bereinigt Unterordner-`index.ts` |
| Reine Typ-Importe zählen im Skript mit (Kopplung ja, Laufzeitkreis nein) | Skript mit `--ohne-typen`: 56 statt 58 – fast alles echte Abhängigkeiten; Typen in `base/types` oder `engine/types` |
| Öffentliche Namen (heute 1.291 Laufzeit-Namen) – `data`/Oberfläche brauchen viele | `index.ts` je Bereich aus tatsächlicher Nutzung erzeugen; Ziel ≤ 600 |
| Tests importieren an 4 Stellen tief (`postseason.ts`, `content/events/*`) | auf `@ehm/core` umstellen oder begründen |
| Großer Diff, schwer prüfbar | je Schritt/Bereich ein Commit; Verschiebe-Werkzeug statt Handarbeit |
| `labProbe` (globaler Zustand, W9) | eigener Schritt nach Block C |

## 7 Aufwand

Schritte 0–2: ≈ 1 Sitzung (reine Verschiebung mit Werkzeug). Schritte 3–4: ≈ 1 Sitzung (Teilen, Einzelfälle, Entscheidungen Matthias). Schritte 5–8: ≈ ½–1 Sitzung. **Gesamt 2–3 Sitzungen.**

## 8 Nachrechnen

```
git checkout aufraeumen-p10-c
python3 scripts/architektur-schichten.py                  # sucht Reihenfolge, listet alle Verstöße
python3 scripts/architektur-schichten.py --ohne-typen     # ohne reine Typ-Importe
python3 scripts/architektur-schichten.py --reihenfolge engine,lineup,training,people,youth,market,finance,arena,board,media,events,season,ai,flow
```
Zuordnung ändern: `scripts/architektur-schichten.json` (Datei → Bereich).
