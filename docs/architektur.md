# Architektur des Pro Hockey Manager

Stand: **12.12.2026**, nach Abschluss von P-10 „Architektur aufräumen“ (online seit `main` a71f2ed, Rücksprung `release/v1.39`, `SCHEMA_VERSION` 35).
Dieses Dokument beschreibt das Architekturkonzept so, wie es im Code umgesetzt ist: Zweck, Bausteine, Regeln und warum sie gelten.
Für den Arbeitsalltag reichen `CLAUDE.md` (Regeln, Kurzwegweiser) und `docs/aufbau.md` (Karte, Wegweiser im Detail). Hier steht das Ganze im Zusammenhang.

---

## 1 Leitbild

Das Spiel ist ein Eishockey-Manager im Browser, der sich später als App (PWA, Tauri), mit mehreren Managern (Multiplayer) und für weitere Länder erweitern lässt. Daraus folgen fünf Grundsätze, an denen sich jede Entscheidung misst:

1. **Spiellogik ist reine Rechnung.** Die gesamte Logik liegt in einem Paket ohne Oberfläche, ohne Datenbank, ohne Browser. Jede Funktion bekommt eine Welt und gibt eine neue Welt zurück. Zufall kommt nur aus einem Zufallsgenerator mit Startwert. Damit ist jedes Spiel reproduzierbar – Grundlage für Tests, Messläufe und später Multiplayer.
2. **Jedes Thema hat genau einen Ort mit fester Schnittstelle.** Wer eine Regel ändern will, weiß, in welchem Bereich sie steht, und ändert sie dort. Abhängigkeiten laufen nur in eine Richtung.
3. **Zahlen gehören nicht in die Logik.** Balancing-Werte stehen benannt in `config/`, Texte und Ereignisse als Daten in `content/`. Die Logik liest sie nur.
4. **Ergebnisse folgen aus Fähigkeiten, Werten und Entscheidungen** – keine Hilfsgrößen, die Werte künstlich in einem Korridor halten (Entscheidung Matthias 07.12.2026). Eine Ausnahme gibt es nur nach ausdrücklicher Rücksprache.
5. **Umbauten verändern das Spiel nicht – und das ist messbar.** Ein Fingerabdruck über vollständig simulierte Saisons beweist bei jedem Umbau, dass das Verhalten gleich geblieben ist.

---

## 2 Überblick: Pakete und Abhängigkeiten

Das Repo ist ein pnpm-Monorepo in TypeScript (strikte Typprüfung, `noUnusedLocals`).

```
            ┌──────────────┐
            │  apps/web    │  Oberfläche (React + Vite), Store, Web Worker
            └──────┬───────┘
                   │ nur @ehm/core, @ehm/data, @ehm/schema
   ┌───────────────┼──────────────────┐
   │               ▼                  │
   │        ┌──────────────┐   ┌──────┴───────┐
   │        │ packages/data│   │ packages/sim │  Messwerkzeuge (simlab)
   │        └──────┬───────┘   └──────┬───────┘
   │               │ nur @ehm/core    │
   │               ▼                  │
   │        ┌──────────────┐          │
   └──────► │ packages/core│ ◄────────┘   Spiellogik (21 Bereiche)
            └──────┬───────┘
                   ▼
            ┌──────────────┐
            │packages/schema│  Datenmodell (Zod), SCHEMA_VERSION
            └──────────────┘
```

| Paket | Aufgabe | darf nutzen |
|---|---|---|
| `packages/schema` (`@ehm/schema`) | Datenmodell als Zod-Schemas mit Standardwerten, eine Datei je Bereich (`player`, `club`, `competition`, `market`, `stadium`, `venue`, `world` …), `index.ts` sammelt; `SCHEMA_VERSION` in `basics.ts` | nichts |
| `packages/core` (`@ehm/core`) | Gesamte Spiellogik: Regeln, Engine, KI-Entscheidungen, Tages- und Saisonablauf, Eingaben des Managers | nur `@ehm/schema` |
| `packages/data` (`@ehm/data`) | Alles, was neue Spieler oder Staff **erzeugt**: Weltgenerator, Namen, Saisonwechsel (`transition.ts`), Ablauf der Sommerpause (`summerFlow.ts`), Nachwuchsjahrgang (`youth.ts`, `academyYear.ts`); dazu Import/Export (`io.ts`, `csv.ts`), Ligensystem und Vereinsvorlagen (`leagueSystem.ts`), Simulationsumgebung `lab/` | `@ehm/core`, `@ehm/schema` |
| `packages/sim` (`@ehm/sim`) | Messwerkzeuge: Läufe über viele Welten und Saisons, Spiel-Labor, Würfeltabelle, Strategien, Statistik | `@ehm/core`, `@ehm/data`, `@ehm/schema` |
| `apps/web` | Oberfläche, Spielstand im Browser, Rechnen im Web Worker | alle Pakete außer `sim` |
| `tests/`, `scripts/` | Tests (Vitest), Prüf- und Messskripte | wie ein äußerer Nutzer: nur über die Paketnamen |

**Warum `data` getrennt von `core`:** Das Erzeugen von Spielern und Staff braucht Namenslisten, Generatoren und Vorlagen – viel Material, wenig Regel. Die **Regeln** (wer wird übernommen, was kostet die Akademie, wie entwickelt sich ein Talent) stehen trotzdem in `core`; `data` ruft sie nur auf. Seit P-10 C9 gilt das streng: KI-Entscheidungen der Akademie, Nachwuchspläne und Ausstattungsregeln liegen in `core` (`club/academyAi.ts`, `youth/plans.ts`, `academy/equipment.ts`).

---

## 3 Datenmodell (`packages/schema`)

### 3.1 Die Welt

Der gesamte Spielzustand ist ein Objekt `World`: Datum und Saison, Ligen und Wettbewerbe (Spielplan, Tabellen, Statistik), Vereine (`Club` mit Kader-Bezügen, Finanzen, Halle, Akademie, Sponsoren, Aufstellung, Training, Manager-Zustand), Spieler, Staff, Markt, Chemie, Nachrichten.

- **Unveränderlich im Gebrauch:** Logik ändert die Welt nicht an Ort und Stelle, sondern gibt eine neue zurück. Helfer in `core/base/update.ts` (`updateClub`, `updatePlayer`) erledigen das für einen Verein bzw. Spieler; Nachschlagen über `clubOf`, `rosterOf`, `playerIndex`, `staffOfClub`.
- **Manager-Zustand je Verein:** alles, was zu einem Manager gehört, steht am `Club` (bzw. nach `clubId`), nie als Einzelwert an der Welt – Voraussetzung für Multiplayer. Bekannte Altlasten: `World.offseason`, `World.fired`, Nachrichten mit `mine`.
- **Vertragsverein und Einsatzverein** sind verschieden (Förderlizenz): Helfer `contractedTo`, `playClubId`, `squadOf`, `contractClubId` in `update.ts`, Wächter `tests/struktur/einsatzverein.test.ts`.

### 3.2 Version und Spielstände

- Datenformat ändert sich nur über `packages/schema`; bei Brüchen `SCHEMA_VERSION` erhöhen.
- **Keine Migrationen während der Entwicklung** (Matthias 04.12.2026): ältere Spielstände und Vorlagen werden abgewiesen („Veralteter Spielstand, bitte neues Spiel starten“). Ab der Freigabe für Tester (R-1) wieder Migration in `data/io.ts`.
- Spielstand und Vorlage werden nur über `apps/web/src/store/persistence.ts` gespeichert (IndexedDB), Herunterladen/Hochladen nur über `download.ts` bzw. den Import im Store.

---

## 4 Spiellogik (`packages/core`)

### 4.1 Grundprinzipien

- **Reine Funktionen** `(world, …) => World` bzw. `{ world, error }`. Kein `window`, `document`, `localStorage` in `core`.
- **Zufall nur über `Rng`** (sfc32, mit Startwert, `base/rng.ts`) bzw. über `hash01` aus festen Schlüsseln. Gleicher Startwert ⇒ gleiches Spiel.
- **Auf Modulebene nur Deklarationen:** keine Anweisungen beim Laden, keine kopierten Config-Werte (`const { X } = PLAN` würde Overrides im Labor wirkungslos machen; Test `tests/lab/sim.test.ts`).
- **Keine neuen globalen Zustände.** Einzige bekannte Ausnahme ist das Mess-Protokoll `base/labProbe.ts` (im Spiel aus, Kapselung offen: A-44).

### 4.2 Das Schichtenmodell: 21 Bereiche

`packages/core/src` besteht aus genau drei Arten von Einträgen: `index.ts` (die öffentliche Schnittstelle `@ehm/core`), den neutralen Ordnern `config/` und `content/` und **21 Bereichen**. Jede Datei gehört genau einem Bereich (= oberster Ordner). Die Bereiche sind geschichtet – ein Bereich darf nur Bereiche nutzen, die **weiter unten** stehen:

| # | Bereich | Zweck | typische Einstiege |
|---|---|---|---|
| 1 | `base` | fachneutrale Helfer und Blatt-Tabellen: Kalender, Woche, Ligen, Zufall, Format, Nachschlagen/Ändern, Positionen, Bewertungen, Buchen, Nachrichten, Manager, Strategie | `calendar`, `week`, `leagues`, `rng`, `format`, `update`, `ratings`, `ledger`, `news`, `managers`, `policy` |
| 2 | `competition` | Spielplan, Tabelle, Playoffs, Auf-/Abstieg | `competition`, `standings`, `postseason`, `promotion` |
| 3 | `people` | Personal, Scouting | `staff`, `scouting`, `sponsorPeople` |
| 4 | `business` | Geschäftsstelle | `costs`, `effects`, `stages`, `incidents` |
| 5 | `academy` | Regeln der Akademie, Ausstattung, Mindeststandard | `academy`, `equipment`, `youthStandard`, `youthFund`, `youthLeague` |
| 6 | `team` | Mannschaft und Umfeld (P-12): Beziehungen, Kabine, Moral-Mitte, Ruhe im Verein | `relations`, `cabin`, `morale`, `calm` |
| 7 | `lineup` | Aufstellung, Spielvorbereitung, Coaching-Regeln, Chemie | `lineup`, `lineupRules`, `planStrength`, `chemistry`, `familiarity` |
| 8 | `engine` | Spielsimulation K-08 | `match` (`simulateMatch`), `k08/` |
| 9 | `effects` | Wirkungen von Ereignissen, Register, Übersetzer-Kern | `events`, `eventCompile`, `eventFormat`, `eventHooks` |
| 10 | `training` | Training, Entwicklung, Verletzungen, Kondition, Trainingslager | `training`, `development`, `injuries`, `condition`, `camp` |
| 11 | `market` | Spielermarkt (Regeln): Angebote, Bewertung, Preise, Fenster | `offers`, `valuation`, `pricing`, `window` |
| 12 | `marketing` | Fans, Markenwert, Sponsoren | `fans`, `marketValue`, `sponsors/` |
| 13 | `arena` | Stadionbetrieb und Halle | `stadium/`, `venue/` |
| 14 | `lead` | Leitlinien der Vereinsführung, Geldgeber | `squad`, `goal`, `stress`, `trust`, `backers` |
| 15 | `finance` | Kosten, Budget, Prognose | `costs`, `budget`, `forecast` |
| 16 | `board` | Vorstand | `board`, `boardMeeting` |
| 17 | `youth` | Übernahme, Förderlizenz, Sichtung, Nachwuchspläne, Ertrag | `youth`, `plans`, `coop`, `combine`, `academyYield` |
| 18 | `season` | Saisonabschluss, Lizenz, Sommerphasen, Exit-Gespräche | `awards`, `licence`, `offseason`, `exitTalks` |
| 19 | `media` | Kommentar, Magazin, Feed, Noten, Pressetermine | `commentary/`, `magazine/`, `feed`, `grades`, `mediaDay` |
| 20 | `club` | Entscheidungen für einen Verein (KI und Manager) | `marketAi`, `academyAi`, `venueAi`, `businessAi`, `rescue`, `restructuring` |
| 21 | `flow` | Tages-, Saison- und Sommerablauf, Eingaben | `matchday` (`playDay`), `economy`, `eventWeek`, `commands`, `commandList` |

**Logik der Reihenfolge:** unten das Allgemeine, oben das, was vieles zusammenführt. Die Engine (7) braucht Aufstellung (6), aber nicht Training; Training (9) braucht die Engine-Typen; Entscheidungen eines Vereins (`club`, 19) nutzen fast alles; der Tagesablauf (`flow`, 20) ruft alles auf. Die Engstelle `lead` (13) < `finance` (14) < `board` (15) ist bewusst: Leitlinien liegen unter der Planrechnung, der Vorstand darüber. Braucht etwas künftig einen höheren Bereich, wandert die Funktion an den richtigen Ort – es gibt **keine Ausnahmen**.

### 4.3 Importregeln (Architekturtest)

Geprüft auf **Ursprungsebene**: Jeder importierte Name wird mit dem TypeScript-Checker bis zu seiner Deklaration verfolgt; Typ-Importe zählen mit. Regeln aus `tests/architektur-regeln.ts`:

| Regel | Inhalt |
|---|---|
| 1 | Import nur nach unten (in Bereiche weiter vorn in der Reihenfolge) |
| 2 | Zwischen Bereichen nur über die `index.ts` des Zielbereichs (benannter Export) |
| 3 | Eine `index.ts` reicht nichts aus einem anderen Bereich oder aus `config/`/`content/` weiter |
| 4 | Nie die `index.ts` des eigenen Bereichs importieren (innerhalb des Bereichs direkt) |
| 5 | `config/` importiert nur `config/` und `@ehm/schema`; `content/` untereinander frei, aus dem übrigen `core` nur Typen |
| 6 | Importe mit `.ts`-Endung, keine dynamischen Importe/`require`, Typ-Importe als `import type` |
| 7 | Auf Modulebene nur Deklarationen |
| 8 | Oberste Ebene von `core/src` nur `index.ts`, `config/`, `content/` und die 21 Bereiche |
| 10 | `data`, `sim`, Oberfläche, Tests und Skripte importieren nur `@ehm/core` (keine Tiefen-Importe) |
| – | Keine Import-Kreise zur Laufzeit |
| – | Wächter: **öffentlich ist genau, was außerhalb von `core` genutzt wird** |

Der Test ist nachweislich scharf: drei Proben bauen absichtlich einen Verstoß ein (Import nach oben, Weiterleitung quer über eine `index.ts`, reiner Typ-Import nach oben) und erwarten, dass er erkannt wird.

### 4.4 Öffentliche Schnittstelle

- `core/src/index.ts` exportiert benannt genau die Namen, die außerhalb von `core` gebraucht werden (927, davon 879 Laufzeitwerte; vor P-10: 1.297). Konfiguration zusätzlich gesammelt als `CONFIG`.
- Die `index.ts` jedes Bereichs exportiert genau, was andere Bereiche brauchen.
- Beide Listen entstehen aus dem tatsächlichen Gebrauch; wird ein Name außen nicht mehr genutzt, schlägt der Wächter an und er fällt heraus. Das hält die Schnittstelle klein und ehrlich.

### 4.5 Wohin mit neuem Code

1. Fachlich passenden Bereich wählen. Braucht die Datei etwas von weiter oben, gehört sie (oder die Funktion) höher.
2. Innerhalb des Bereichs direkt importieren, aus tieferen Bereichen über deren `index.ts`.
3. Was andere Bereiche oder Außenstehende brauchen, in der passenden `index.ts` freigeben.
4. Vorhandene Helfer nutzen statt neu schreiben (`base/positions.ts`, `managers.ts` mit `isHuman`/`humanClub`, `news.ts` mit `addNews`/`myNews`, `format.ts` mit `fmtNum`/`fmtK`/`seasonLabel`/`r1`, `clamp` aus `rng.ts`, Liga-Helfer aus `leagues.ts`, Buchen über `ledger.ts`, Woche über `week.ts`).
5. Ligen immer über die Helfer (`compOf`, `rulesOf` …), nie `world.competitions[0]` annehmen; Heimatnation über `homeNation(world, clubId)`, kein neues `'DE'`-Literal; wo eine `clubId` übergeben werden kann, kein neues `humanClub(world)`.

---

## 5 Stellschrauben (`core/src/config/`)

### 5.1 Prinzip

Jede Zahl, die das Spiel ausbalanciert, steht **benannt** in einer Datei je Bereich unter `config/` (u. a. `engine`, `k08`, `development`, `training`, `injuries`, `market`, `stadium`, `venue`, `economy`, `lead`, `young`, `youth` …), jeweils mit Kommentar zu Wirkung und sinnvoller Spanne. Die Übersicht steht in `docs/parameter.md`.

- **In der Logik bleiben nur:** Eishockey-Regeln (20-Minuten-Drittel, Strafzeiten 2/4/5 Minuten, Feldspieler), Umrechnungen (Anzeige ×10, Attributskalen 1–200, Normierungen) und Schwellen für Anzeigetexte.
- **Block D (P-10)** hat die letzten großen Zahlennester aufgelöst: Spielerwünsche und Nutzen eines Angebots (`PREFS`, `PERK_VALUE`, `OUTLOOK`, `UTILITY`), Entwicklung (`DEV.GROWTH_AGE`, Eiszeit, Trainer, Mentor), Verletzungen (`INJURY`, `INJ.MED`), Training (`INTENSITY`, `COACH_INTENSITIES`, `DEV_SHARE`, `TRAIN`), Akademie, Engine-Spielablauf (`K08`).
- **Werte nie auf Modulebene kopieren** – sie müssen zur Laufzeit gelesen werden, sonst greifen Overrides im Labor nicht.

### 5.2 Schalter für neue Pakete

Ein Paket, das abschaltbar ausgerollt wird, bekommt **ein** Schalterobjekt in `config/`, gelesen nur über einen Helfer. Nach dem Deploy ist der Abbau Pflicht (Schalter, alte Pfade, Prüfmodi, Basen) – damit keine toten Pfade liegen bleiben (Lehre aus K-18, Block 0).

### 5.3 Katalog des Labors

`data/lab/catalog.ts` enthält eine **Auswahl** der wichtigsten Stellschrauben mit Spanne und Erklärung für das Labor (Pfadschreibweise `OBJEKT.SCHLÜSSEL`, z. B. `INJ.MED.PHYSIO.PER`). Alle anderen sind über `config/` und `pnpm check:params <bereich>` erreichbar. Überschreiben geschieht streng (Pfad muss existieren, Form muss gleich sein) und an Ort und Stelle (`data/lab/params.ts`).

---

## 6 Inhalte als Daten (`core/src/content/`)

Ereignisse, Termine, Spieltagsaktionen, Trainingslager-Ereignisse, Exit-Gespräche (`content/events/`), Feed-Posts (`content/feed/`) und Magazin-Bausteine (`content/magazine/`) sind **reine Daten**: Bedingungen und Wirkungen in einem festen Vokabular, keine Logik.

- Übersetzt werden sie von Übersetzern beim jeweiligen Verbraucher: Kern in `effects/eventCompile.ts` und `effects/eventFormat.ts`, eigene Übersetzer in `arena/stadium/actions.ts`, `arena/venue/site.ts`, `training/camp.ts`, `season/exitTalks.ts`; Sonderfälle in `effects/eventHooks.ts`.
- Fehlt Vokabular, wird `eventFormat.ts` + `eventCompile.ts` erweitert – nie Logik in einen Eintrag.
- Neues ans Ende der Gruppe bzw. von `zufall.ts` (Reihenfolge beeinflusst den Zufall). Prüfen mit `pnpm check:params events`; Anleitung `docs/events-anleitung.md`.

---

## 7 Eingaben des Managers

Jede Handlung des Managers ist eine **Eingabe**: ein Name plus Angaben.

- **Form:** `(world, clubId, …Angaben) => World` bzw. `{ world, error }`, als Funktion im fachlichen Bereich (kleine Eingaben in `flow/commands.ts`).
- **Liste aller Eingaben:** `core/flow/commandList.ts` (`COMMANDS`, rund 90 Einträge). Aufruf nur über `runCommand(world, clubId, name, …Angaben)` → `{ world, error?, reply }`. Die Liste ergänzt eine einheitliche Form, die Prüfung, dass Spieler/Staff/Gespräch zum handelnden Verein gehören (`ownsPlayer`, `ownsStaff`), und eine einheitliche Fehlermeldung.
- **Oberfläche:** Der Store ruft Eingaben nur über `cmd('name')` auf, nie eine Eingabe-Funktion direkt (Test `tests/flow/eingaben.test.ts`).
- **Warum so:** Eine Eingabe ist damit übertragbar, protokollierbar und für mehrere Manager gleich – die Grundlage für Multiplayer und Wiederholung.

---

## 8 Zeit und Abläufe

### 8.1 Spieltag (`flow/matchday.ts`, `playDay`)

Bis zum Anpfiff (einmal je Spieltag, Marke `World.prepared`; einzeln über `prepareMatchday`): Monate abschließen → Entwicklung → Training der Woche (inkl. Überlastungsverletzungen) → Genesene zurück → Termine und Zufallsereignisse → Ausfälle ersetzen (Manager-Verein fragt die Oberfläche: `lineupQuestion`) → Zuschauerprognose je Heimspiel.
Dann: Spiele simulieren (Engine K-08) → Einnahmen und Heimspiel abrechnen → Moral, Chemie, Fitness, Form, Eingespieltheit → Verletzungen und Rückfälle → Fan- und Sponsorenstimmung → Scouting → Markt-Tick → nächsten Spieltag vorbereiten → Erholung bis zum nächsten Termin. Am Saisonende: Prämien, Monate bis 1. August abschließen, Sommerpause beginnt.

### 8.2 Engine K-08 (`engine/k08/`)

Eine Mannschaft (`team.ts`) mit Werten, Reihen und Taktik; der Ablauf mit Spieluhr (`game.ts`: Wechsel, Strafen, Momentum, Verlängerung, Penaltyschießen); Angriff und Schuss (`play.ts`); Coaching-Regeln und Torhüterwechsel (`rules.ts`); Statistik, Ticker, Szenen (`record.ts`). Einstieg `simulateMatch`, Typen `base/engineTypes.ts`, Stellschrauben `config/k08.ts`, Doku `docs/engine-k08.md`. Die Engine kennt nur die übergebene `MatchInput` – keine Welt.

### 8.3 Saison, Sommer, Saisonwechsel

- Saisonplanung und Monatsabschluss: `flow/economy.ts`; Prognose `finance/forecast.ts`, Saisonkalkulation `finance/budget.ts`.
- Sommerpause: Phasen in `season/offseason.ts` (`offseasonPhase`), Ablauf Tag für Tag in `data/summerFlow.ts` (Testspiele, Trainingslager, Exit-Gespräche, Vorstandssitzung, Leistungstest, Dauerkarten …), Doku `docs/sommerpause.md`.
- Saisonwechsel mit Auf-/Abstieg und neuen Spielern: `data/transition.ts`; Ligensystem `data/leagueSystem.ts`.

---

## 9 Oberfläche (`apps/web`)

- **Store** (`store.tsx`): hält den Spielstand. Jede Eingabe läuft als Aktion über `act` (während einer Simulation gemerkt und danach erneut angewendet), nie direkt `setSave`; Gruppen in `store/*Actions.ts`; Eingaben nur über `cmd('name')`.
- **Rechnen im Hintergrund:** Spieltage, Spiele und Sommertage laufen im Web Worker (`sim.worker.ts`, mit Rückfall auf den Hauptthread), damit die Oberfläche flüssig bleibt.
- **Speichern** nur über `store/persistence.ts` (IndexedDB); keine externen Quellen zur Laufzeit (kein CDN, keine Fonts oder Bilder von außen); Pfade relativ bzw. über `BASE_PATH` – Voraussetzung für PWA/Tauri.
- **Darstellungsregeln:** Namen über `PlayerName`/`ClubName`, Tooltips über `data-tip`, Bilder nur über `components/Scene.tsx`, Sounds nur in `sound.ts`, Gesichter nur an `FACES` anhängen. Neue Seite → Seiten-Tour in `tutorial/pages.ts`. Keine Engine-Zahlen oder Prozentwirkungen in Texten.

---

## 10 Simulationsumgebung (`packages/sim`, `data/lab`)

Werkzeuge, um Balancing zu messen statt zu raten (`pnpm simlab`, Doku `docs/simlab.md`):

- **Wirtschaft über viele Saisons:** mehrere Welten × Saisons, Varianten über Stellschrauben, Ergebnis als Dashboard und Bericht; Zielwerte nur an einer Stelle (`data/lab/analyse.ts`). Standbilder nach Saison n (`--sichern`) samt Zuschauerdaten der Vorsaison (`…-zuschauer.json`).
- **Spiel-Labor:** Engine-Fragen ohne ganze Saisons; Mannschaften gezielt ändern (`$team`: Taktik, Fitness, Form, Moral, Sturm, Abwehr, Kadertiefe, Chemie, Eingespieltheit, Torhüter).
- **Würfeltabelle** (`packages/sim/calibration.json`): schneller Ersatz für die Engine bei Wirtschaftsläufen; nach Engine-Änderungen `pnpm simlab eichen`. Ein Stempel (`engineStand`) zeigt, ob sie zum Engine-Code passt.
- **KI-Strategien** stehen als Daten am Verein (`club.controller.policy`) und werden nur über `policyOf` gelesen.
- Große Läufe laufen auf Matthias' Laptop (Projektdokument `laptop-rechnen.md`).

---

## 11 Qualitätssicherung

| Baustein | Was er sichert |
|---|---|
| Typprüfung (`strict`, `noUnusedLocals`) | Typfehler und tote Importe/Variablen fallen sofort auf |
| Tests (Vitest, ein Ordner je Bereich, 1044 Tests, `docs/tests.md`) | Regeln und Abläufe; gespielte Saisons kommen aus vorgerechneten Testwelten (`tests/fixtures.ts`: `aiSeason`, `human60`, `humanSeason`, `startWorld`), nicht aus eigener Simulation je Test |
| Architekturtest | Schichten, Importregeln, keine Kreise, schlanke öffentliche Schnittstelle (Abschnitt 4.3) |
| Fingerabdruck (`scripts/fingerprint.ts`) | Hash über Einzelspiel, Saison, Sommerpause, Folgesaison – je für eine KI- und eine Manager-Welt (7 Teile); bei reinen Umbauten muss er gleich `scripts/fingerprint-basis.txt` bleiben |
| Kennzahlen (`scripts/kennzahlen.ts`, Startwert 4242) | Wirtschafts- und Sportkennzahlen vorher/nachher mit Zielbereichen |

**Drei Prüfroutinen:**
- Beim Bauen nach jedem Schritt: `pnpm check:nah` (alle schnellen Tests, langsame nur aus den geänderten Bereichen).
- Reine Parameteränderung: `pnpm check:params <bereich>` (Typprüfung, Tests des Bereichs, Kennzahlen vorher/nachher); gewollte Wirkung mit `--save` als neue Basis.
- Funktionen und Umbauten: `pnpm check:full` einmal vor dem Merge; reine Umbauten mit `--umbau` (Fingerabdruck muss gleich bleiben). Unveränderter Stand kommt aus dem Zwischenspeicher, `--frisch` rechnet neu (kalt ≈ 3 Min. im Container mit 2 Kernen).
- Engine-Änderungen zusätzlich `pnpm simlab spiel liga1|liga2|liga3` und `pnpm simlab eichen`.

---

## 12 Leitplanken für die Zukunft

Nichts bauen, was App, Multiplayer oder weitere Länder verhindert (Matthias 29.11.2026, Review 2):

- Einzelspieler läuft komplett im Gerät; keine externen Quellen zur Laufzeit.
- Manager-Zustand je Verein; Eingaben als `core`-Funktion in der Befehlsliste; kein neues `humanClub(world)`, wo eine `clubId` übergeben werden kann; kein neues `'DE'`.
- Spielstand nur über `persistence.ts`; kein neuer direkter `localStorage`-Zugriff außer kleinen Ansichts-Einstellungen.
- Reale Städte, aber Fantasie-Spitznamen ohne Präfix und keine reale Kombination (Sperrliste `REAL_COMBOS` in `data/leagueSystem.ts`); keine realen Vereins-, Spieler- oder Ligamarken.

---

## 13 Bekannte Grenzen und offene Punkte

| Thema | Stand | Backlog |
|---|---|---|
| Rechenzeit der Simulation (Markt-KI rechnet Vereinsstärke oft neu) | im Spiel nicht störend, geparkt | O-49 |
| Mess-Protokoll `labProbe` mit globalem Zustand | vor Multiplayer bzw. parallelen Läufen kapseln | A-44 |
| KI-/Mensch-Verzweigungen verstreut (134) | mit der Trainer-KI bündeln | A-42 |
| Sommer mit Phasen 0–4 neben Tagen | prüfen, ob Phasen nur Anzeige sind | A-41 |
| Spielstand verdichten (Spielberichte) | mit S-22 | A-43 |
| Große Oberflächen-Bausteine zerlegen, Programm in Teilen laden | mit App-Version | A-09 |
| Anzeige der Statistik von Förderspielern nur beim Vertragsverein | Spiellogik/Anzeige | A-46 |
| Altlasten auf `World` (`offseason`, `fired`, Nachrichten mit `mine`) | im jeweiligen Paket umbauen | – |

---

## 14 Wo was steht

| Frage | Dokument |
|---|---|
| Arbeitsregeln, Kurzwegweiser | `CLAUDE.md` |
| Karte der Pakete und Bereiche, Wegweiser im Detail, Ablauf eines Spieltags | `docs/aufbau.md` |
| Stellschrauben | `docs/parameter.md`, `core/src/config/` |
| Engine | `docs/engine-k08.md` |
| Messen und Labor | `docs/simlab.md` |
| Ereignisse als Daten | `docs/events-anleitung.md` |
| Grundsatzentscheidungen | `docs/entscheidungen.md` |
| Messwerte des Aufräumens P-10 | `docs/p10-messwerte.md` |
| Stand, nächste Schritte | `docs/uebergabe.md`, `docs/backlog.md` |
