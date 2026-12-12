# P-10 Messwerte (vorher/nachher je Block)

Container mit 2 Kernen. Ausgangswerte aus dem Abnahmelauf von Block 0 (11.12.2026, `main` 5357673, gleicher Code wie online) – kein eigener Simulationslauf.

## Prüfen (Block P)

| Größe | Ausgang 11.12. | nach Block P | Ziel |
|---|---|---|---|
| `check:full --umbau` gesamt | 4:15 Min. | **2:58 Min.** kalt (`--frisch`, ohne gemerkte Typprüfung) | ≤ 2:30 Min. – verfehlt um ≈ 25 s |
| davon Typprüfung | 21 s (allein) | 34 s, aber parallel zu den Tests; warm 3 s | |
| davon alle Tests (Wandzeit) | 162 s | 131 s (parallel zur Typprüfung); allein 115 s | |
| – Vorrechnen Testwelten | 12 s | | |
| – Laden der Module (Vitest „collect“, Summe über Prozesse) | 98 s | 59 s (Rest ist Welt-Erzeugung beim Laden der Testdateien) | |
| – Tests selbst (Summe über Prozesse) | 189 s | 146 s | |
| davon Fingerabdruck ki/manager + Kennzahlen (parallel) | 71 s (3 Welten) | 46 s (2 Welten, Kennzahlen an der ki-Welt) | |
| zweiter Lauf ohne Code-Änderung | wie erster | **0,5 s** (Zwischenspeicher) | deutlich schneller ✔ |
| Ende P-10 (12.12., nach Block E, `--frisch`) | | **3:17 Min.** kalt (mehr Tests: 59 Dateien) | |

Grenze: Die 2 Kerne sind in beiden Abschnitten voll ausgelastet; schneller wird es nur mit weniger Rechenarbeit (Simulation selbst, Block B). check:params nicht gemessen.

Langsamste Testdateien (11.12.): `k18stufe2` 24 s, `leagues` 21 s, `summer` 19 s, `engine` 12 s, `injuries` 12 s, `season` 11 s.

## Code (ohne Simulation gezählt)

| Größe | Ausgang 11.12. | Ende P-10 |
|---|---|---|
| Dateien oberste Ebene `core` | 84 | **1** (`index.ts`; dazu `config/`, `content/` und 20 Bereichsordner) |
| `export *` in `core/index.ts` | 87 | **1** (`CONFIG`) |
| öffentliche Laufzeit-Namen `@ehm/core` (ohne Typen) | 1.291 | **879** (927 mit Typen) |
| `isHuman(` + `controller.type` | 136 | 134 (W7 nicht Teil von P-10) |
| TypeScript ohne Tests (Zeilen) | 60.279 | 59.272 |
| Kennungs-Verweise / „Matthias“ in Code-Kommentaren | 1.438 / 178 | 1.165 / 188 |
| Funktionen > 6 KB | 43 | 39 |
| unbenutzte Importe/Variablen (`--noUnusedLocals`) | 88 | **0**, jetzt in `tsconfig.json` erzwungen |
| Tests | 57 Dateien, 492 `it` (501 Fälle laut Vitest) | 58 Dateien, 505 `it` |
| Skripte | 31 (26 TS, 3 Python) | nach Block A: 32 (inkl. `kennzahlen-lib`, `kennzahlen-trenner`), alle typgeprüft |
| Programm (JS) | 1,96 + 1,00 MB | 1,92 + 0,97 MB |
| `CLAUDE.md` / `CHANGELOG.md` / `uebergabe.md` | 17,9 / 142 / 3,0 KB | 10,6 / 41 / 3,0 KB (Ziel ≤ 12 / – / ≤ 3 KB) |

## Rechenzeit (Block B – herausgenommen, jetzt O-49, Prio C)

| Größe | vorher | nachher | Ziel |
|---|---|---|---|
| Saison (`perf-check 2026 2`, nach B-15) | Saison 1: 28,5 s · Saison 2: 33,3 s | | ≤ 23 s |
| Spieltag Median | 239 / 334 ms | | |
| Spieltag 95 % | 773 / 929 ms | | ≤ 500 ms |
| Spielstand nach Saison 1 / 2 | 7,8 / 9,4 MB | | |

## Block C – Schichten (Messlatte während der Umsetzung; ersetzt durch `tests/architektur.test.ts`)

| Stand | Verstöße (Datei → Ursprungsdatei) | Bereichspaare | offen nach Plan | Weiterleitung quer (`index.ts`) |
|---|---|---|---|---|
| Start (Commit 7c50c1b, nur Datei-Zuordnung) | 22 (3 nur Typen, 0 aus `base`) | 17 | 0 | 14 |
| nach Gruppe a (Weiterreichungen) | 22 | 17 | 0 | 14 |
| nach Gruppe b (Blatt-Helfer) | 15 | 12 | 0 | 14 |
| nach Gruppe c (Konstanten nach `config/lead.ts`) | 15 | 12 | 0 | 14 |
| nach Gruppe d (`economy.ts` geteilt) | 10 | 9 | 0 | 14 |
| nach Gruppe e (`events.ts` geteilt, Register ausdrücklich) | 10 | 9 | 0 | 14 |
| nach Gruppe f (`arena/stadium/planning.ts` geteilt, toter Code weg) | 10 | 9 | 0 | 14 |
| nach Gruppe g (Event-Übersetzer aufgeteilt) | 7 | 6 | 0 | 14 |
| nach Gruppe h (einzelne Funktionen, `startWeek` gelöscht) | **0** | 0 | 0 | 14 |
| nach Gruppe i (`index.ts` der Unterordner bereinigt) | **0** | 0 | 0 | **0** |
| nach Schritt 5 (20 Bereichsordner, Importe zwischen Bereichen über deren `index.ts`) | **0** | 0 | 0 | **0** |

**Entscheidung Matthias 11.12.2026 (Schritt 8, Würfeltabelle):** `configHash` ist wie `engineStand` und `commit` ein Stempel und darf sich ändern (Prüfsumme über das ganze `CONFIG`; schon durch Block 0/A und Gruppe c verändert, ohne Engine-Bezug). Gleich bleiben müssen `levels` (Koeffizienten und Verteilungen), `spieleJeLiga`, `welten`, `start`, `tag`.

**Entscheidung Matthias 11.12.2026 (Schritt 6, Regel 5):** Importe innerhalb von `content/` sind frei (z. B. `group` in `content/magazine/format.ts` setzt Textbausteine zusammen); aus dem übrigen `core` importiert `content/` nur Typen.

### Öffentliche Namen (`@ehm/core`, Schritt 7)

| Stand | öffentlich | außen genutzt | davon Produktcode (data, sim, Oberfläche) | tiefe Importe |
|---|---|---|---|---|
| vor Block C | 1.469 | – | 732 | 6 |
| nach Schritt 7 | **940** | 940 | 732 | **0** |

Mehr als die erwarteten 870–900, weil die Analyse jetzt auch Zugriffe der Tests über `await import('@ehm/core')` und `core.X` zählt (Tests 542 Namen). Wächter in `tests/architektur.test.ts`.

### Würfeltabelle (Schritt 8)

`pnpm simlab eichen` nach Block C (606d325) und zum Vergleich auf dem Stand direkt vor Block C (de3e6fa): `levels` (Koeffizienten und Verteilungen), `spieleJeLiga`, `welten`, `start`, `tag` **exakt gleich** – Block C ändert das Spiel nicht. Gegenüber der alten Tabelle (Stempel 3ac6b21) weichen beide ab (Liga 1 Koeffizienten 0,098 / 0,729 / 2,33 → 0,081 / 0,698 / 3,38); Ursache sind die Verhaltensänderungen vor Block C mit neuer Fingerabdruck-Basis: K-18 Stufe 1 (ea0dd12), P-21 (c412dcf), B-15 (6c3e2aa). Neue Tabelle übernommen (Engine-Stand c848f9cf9f).

### Veraltete Pfadangaben nach Block C (nicht automatisch geändert)

Korrigiert: Kommentare in allen Dateien unter `packages/core/src`, dazu `aufbau.md`, `CLAUDE.md`, `events-anleitung.md`, `events.md`, `training.md`. Offen (Pfad mit Ordner, den es nicht mehr gibt; reine Dateinamen nicht gezählt), Stand 11.12.2026:

- **Doku:** `docs/k18-bauvermerke.md` (103), `docs/t10-sollist.md` (94), `docs/sommerpause.md` (20), `docs/stadion.md` (16), `docs/parameter.md` (12), `docs/wirtschaft.md` (10), `docs/u23-regel.md` (8), `docs/ki-vereinsfuehrung.md` (7), `docs/simlab.md` (6), `docs/backlog-alt.md` (4), `docs/backlog.md` (4), `docs/eiszeit.md` (4), `docs/engine-k08.md` (4), `docs/ligensystem.md` (3), `docs/feed.md` (2), `docs/kommentar-neu.md` (2), `docs/live-spiel.md` (2), `apps/web/public/images/README.md` (1), `apps/web/public/portraits/README.md` (1), `docs/entscheidungen.md` (1), `docs/p09-bauvermerke.md` (1), `docs/t10-haltepunkt1.md` (1), `docs/verletzungen.md` (1)
- **Kommentare außerhalb von core:** `apps/web/src/images.ts` (5), `packages/schema/src/youth.ts` (2), `apps/web/src/portraits.ts` (1), `apps/web/src/scenes.ts` (1), `apps/web/src/views/youth/Coop.tsx` (1), `apps/web/src/views/youth/Poach.tsx` (1), `packages/data/src/agents.ts` (1), `packages/data/src/lab/policy.ts` (1), `packages/schema/src/player.ts` (1), `tests/einsatzverein.test.ts` (1), `tests/faces.test.ts` (1)

### Schritt 9: data entwirren (12.12.2026, Zweig `aufraeumen-p10-c9`)

Regeln aus `packages/data` nach `core` (Funktionsliste von Matthias freigegeben 11.12.2026): `academy/equipment.ts` (Ausbaustufen, Mindeststandard, Stärke der KI-Nachwuchsteams), `youth/plans.ts` (Empfehlung, Nachwuchspläne, Eigenschaft beim Hochziehen, Altern der KI-Spitzentalente, Jahrgangsschwelle), `club/academyAi.ts` (KI-Ausbau der Akademie), `offseasonPhase` nach `season/offseason.ts`. In `data` umbenannt: `academy.ts` → `academyYear.ts` (nur noch, was Spieler erzeugt), `offseason.ts` → `summerFlow.ts`.

| Stand | öffentliche Namen | unbenutzte Importe (neu) | Fingerabdruck | Kennzahlen |
|---|---|---|---|---|
| vor Schritt 9 | 940 | – | Basis | – |
| nach Schritt 9 | **950** (+13 verschobene, die `data`/Tests/Oberfläche nutzen; −3 `YOUTH_TRAITS`, `coachOf`, `youthAge` nicht mehr außen) | 0 | gleich | ±0 |

`data/commandList.ts` braucht danach nur noch `@ehm/core` (Umzug nach `core` offen: A-40). Der Hinweis „Würfeltabelle passt nicht mehr zur Engine“ in `check:full` bestand schon auf `main` (Stempel `engineStand` vom Stand vor Block C; Block C hat Dateien im Engine-Ordner verschoben). Neu geeicht auf Matthias' Laptop (496cbca, 114 s, Freigabe Matthias 12.12.2026): `levels`, `spieleJeLiga`, `welten`, `start`, `tag`, `configHash` **exakt gleich**, nur die Stempel `engineStand` (98329fb3d5) und `commit` („unbekannt“, Kopie ohne Git) neu.

## Block D – Stellschrauben aus der Logik (12.12.2026, Zweig `aufraeumen-p10-d`)

| Datei | Zahlen im Code vorher → nachher (ohne 0, 1, 2, 0,5, 10, 12, 100) | jetzt in `config/` | bewusst im Code |
|---|---|---|---|
| `market/valuation.ts` | 71 → 10 | `PREFS`, `PERK_VALUE`, `OUTLOOK`, `UTILITY` | Altersgrenzen der Gehaltstabelle (gehören zu `SALARY.AGE_*`), Ligastufe |
| `training/development.ts` | 84 → 27 | `DEV.*` | Attributskala 1–200, Anzeige /20, Box-Muller, Saisonmonate, Verlaufslänge, Textschwellen der Begründungen |
| `training/injuries.ts` | 79 → 5 | `INJURY`, `INJ.*` | Formuntergrenze, Prognose-Anzeige, Verlaufslänge |
| `training/training.ts` | 59 → 16 | `INTENSITY`, `COACH_INTENSITIES`, `DEV_SHARE`, `TRAIN.*` | 3 Einheiten / 3 Einzeltrainings (Regel), Fitness 40–100, Nachholgrenze 21 Tage, Belastungstexte |
| `academy/academy.ts` | 51 → 46 (war schon weitgehend in `config/youth.ts`) | `ACADEMY.*`, `BASIS.U15_WEIGHTS` | Umrechnungen auf 1–20 und Sterne, Altersklassen, Ausbaustufen, Hash |
| `engine/k08/game.ts` | 127 → 76 | `K08`, Abschnitt „aus der Spiellogik“ | Drittel 1200 s, Strafzeiten 120/240/300 s, Feldspieler, Normierung der Attribute (130/135/140, /20, /40, /60), Penaltyschießen 3 Runden |

Fingerabdruck gleich der Basis, Kennzahlen ±0, öffentliche Namen 950 (unverändert). Labor-Katalog: 14 neue Einträge (Auswahl, Entscheidung Matthias 12.12.2026), alle übrigen über `config/` und `check:params <bereich>`. Würfeltabelle neu geeicht (Laptop, 33c32ba, 120 s): `levels` und Rahmen exakt gleich, nur die Stempel `engineStand` (4058621a2b) und `configHash` neu.

## Block E – Restpunkte und Abschluss (12.12.2026, Zweig `aufraeumen-p10-e`)

| Punkt | Ergebnis |
|---|---|
| E1 A-35 | 88 unbenutzte Importe/Variablen entfernt (keine vergessene Prüfung darunter); `noUnusedLocals` in `tsconfig.json` |
| E2 A-36 | `r1` nur noch in `base/format.ts` (vorher 3 Kopien) |
| E3 A-39 | `fillLine`/`LineVars` (Kommentar), `fillMagazine`/`MagazineVars` (Magazin); Ausnahme im Medien-Index aufgelöst |
| E4 A-40 | `data/commandList.ts` → `core/flow/commandList.ts`; öffentliche Namen 949 → 926 (Eingabe-Funktionen nur noch innerhalb von `core`) |
| E5 A-37 | Katalogtest der Spieltagsaktionen wieder aktiv; ruhend nur noch drei reine Migrationstests (bis R-1) |
| E6 A-45a | Standbild: `…-s<n>-zuschauer.json` mit Zuschauern der abgelaufenen Saison; Spielstand unverändert |
| E7 A-45c | Ursache: Statistik steht schon je Wettbewerb getrennt, die Anzeige liest nur den Vertragsverein → Labor zählt beide Vereine; Anzeige-Befund A-46 (Spiellogik, nicht P-10) |
| E8 A-45b | `TeamMods`: `forwards`, `defense`, `depth`, `chemistry`, `familiarity`, mit Tests ohne Simulation |

`check:full --umbau --frisch` grün, Fingerabdruck gleich, Kennzahlen ±0. `perf-check` nicht gelaufen (Tempo geparkt als O-49).

### Vergleichslauf vor/nach Block C (Laptop, 11.12.2026)

`pnpm simlab --welten 3 --saisons 6 --spiele wuerfel --kerne 8 --name p10c-vergleich` auf de3e6fa (vor Block C) und fa070af (nach Block C), beide mit derselben Würfeltabelle, unter Windows auf Matthias' Laptop (je rund 6 Minuten). Ergebnis: Rohdaten aller drei Welten (`laeufe/basis-2026…2028.json`, je rund 1,2 MB) **identisch**, ebenso `ziele.csv`, `verlauf.csv`, `sommer.csv`, `t10.json`, `t10.md` und `ergebnis.json` (ohne Zeit- und Stempelfelder). Block C ist auch über sechs Saisons mit Sommerpausen verhaltensneutral.
