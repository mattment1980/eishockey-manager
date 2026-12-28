# Tests (Aufbau und Befehle)

Stand 28.12.2026 (A-96, A-97). Betrifft die automatischen Tests des Codes. Messläufe des Spiels: `docs/simlab.md`.

## Welcher Befehl wann

| Wann | Befehl | Was läuft |
|---|---|---|
| Beim Bauen, nach jedem Schritt | `pnpm check:nah` | Typprüfung, alle schnellen Tests, langsame nur aus den Bereichen der geänderten Dateien |
| … nur für bestimmte Bereiche | `pnpm check:nah market lead/planziel` | wie oben, langsame nur von dort (Ordner oder Datei) |
| … gegen einen anderen Stand | `pnpm check:nah --seit main` | geänderte Dateien seit diesem Stand |
| Nur eine Datei | `npx vitest run tests/market/preise.test.ts` | genau diese Datei, auch ihre langsamen Tests |
| Reine Parameteränderung | `pnpm check:params <bereich>` | Typprüfung, Tests des Bereichs, Kennzahlen vorher und nachher |
| Einmal vor dem Merge | `pnpm check:full` (Umbau: `--umbau`) | alles, dazu Fingerabdruck |

Ohne Angabe nimmt `check:nah` die noch nicht eingecheckten Dateien, sonst alles auf dem Zweig gegenüber `main`. Beispiel: Wer nur etwas in `core/src/market` ändert, bekommt die langsamen Tests aus `tests/market` und `tests/struktur`. Ändert sich eine Grundlage (`packages/schema`, `core/src/base`, gemeinsame Testhilfen), laufen alle. Eine Stellschraube wählt die Bereiche, die sie lesen. Regeln: `scripts/test-auswahl.ts`.

**Grenze:** `check:nah` ersetzt `check:full` nicht. Eine Änderung am Markt kann einen langsamen Saisontest kippen, der erst vor dem Merge läuft.

## Aufbau

- **Ordner** unter `tests/` heißen wie die Bereiche in `core/src`; dazu `data` (Weltgenerator, Einlesen), `lab` (Simulationsumgebung), `web` (Oberfläche) und `struktur` (Wächter über den Code). `board`, `competition` und `marketing` haben keinen eigenen Ordner; wo ihre Regeln geprüft werden, steht in `ELSEWHERE`.
- **Dateiname nach Thema**, nicht nach Paket. Neue Tests in die passende Datei des Bereichs.
- **Langsame Tests** (ab rund 2 Sekunden) heißen `langsam` statt `it`:
  `const langsam = langsamIn(import.meta.url);`
- **Teure Vorbereitung** nie direkt beim Laden der Datei, sondern in `einmal(() => …)` (`tests/fixtures.ts`). Sonst rechnet sie auch dann, wenn der Test gar nicht läuft.
- **Testwelten** (`tests/fixtures.ts`): `startWorld(seed)`, `aiSeason`, `summer`, `human60`, `humanSeason`, `leagueSeason` (alle Ligen, eine Saison). Sie liegen in `tests/.fixtures` und werden nur neu gerechnet, wenn sich `packages/schema`, `core` oder `data` (ohne Labor) ändern; `EHM_FRISCH=1` erzwingt es. Wer Stellschrauben verstellt hat, bekommt seine Welt frisch gerechnet. `generateWorld` direkt nur, wo der Generator selbst geprüft wird.

## Messung

28.12.2026, Cloud-Arbeitsbereich mit 2 Kernen, 1044 Tests; die Zeiten schwanken dort um rund ein Viertel.

| Lauf | Dauer |
|---|---|
| `check:nah`, keine langsamen Tests (905 Tests) | rund 70 s |
| `check:nah market` | rund 2 min |
| alle Tests, alles neu gerechnet | rund 15 min (vor dem Umbau rund 14 min, gleiche Größenordnung) |
| `check:full --umbau --frisch` | rund 18 min |

139 langsame Tests brauchen über 90 % der Rechenzeit. Der größte Einzelposten ist die gespielte Saison aller Ligen (`leagueSeason`), sie lief früher schon beim Laden von `leagues.test.ts`. Ganze Reihe kürzen hieße langsame Tests verkleinern: offen (A-96).

## Alte Dateinamen

Ältere Dokumente nennen die Tests noch mit altem Namen.

| Alt | Neu |
|---|---|
| `b12` | `market/kadergrenzen` |
| `b13` | `lead/aufbaujahr` |
| `data` | `data/import-namen` |
| `k13-einnahmen` | `arena/fans-preise-geldgeber` |
| `k18` | `market/u23-kaderplanung` |
| `k18stufe2` | `youth/foerderlizenz` |
| `k22-abgang` | `club/ersatz-abgang` |
| `k22-ablauf` | `market/bietablauf` |
| `k22-abstieg` | `club/abstieg` |
| `k22-dynastie` | `club/dynastie` |
| `k22-ebenen` | `club/aufgabenteilung` |
| `k22-einnahmen` | `finance/maezen-sponsoren` |
| `k22-gebote` | `club/gebotswert` |
| `k22-gebotsgrenzen` | `club/gebotsgrenzen` |
| `k22-jugend` | `club/jugendplanung` |
| `k22-kosten` | `finance/praemien-plan` |
| `k22-manager` | `club/manager-verein` |
| `k22-markt` | `market/austausch-bedenkzeit` |
| `k22-messung` | `lab/messung-geld-markt` |
| `k22-nachwuchs` | `academy/stilllegen` |
| `k22-personal` | `people/personalplan` |
| `k22-plan` | `club/finanz-platzplan` |
| `k22-planwelt` | `club/planwelt` |
| `k22-planziel` | `lead/planziel` |
| `k22-playoffplan` | `finance/playoffplan` |
| `k22-preise` | `market/preise` |
| `k22-saisonkosten` | `finance/saisonruecklage` |
| `k22-tempo` | `market/zwischenspeicher` |
| `k22-treue` | `market/treue-vertraege` |
| `k22-vermerke` | `club/planvermerke` |
| `k22-ziel` | `lead/saisonziel` |
| `k22-zuschauer` | `arena/zuschauer` |
| `kleinigkeiten` | `flow/verschiedenes` |
| `o30` | `arena/catering` |
| `p09` | `lead/vereinsfuehrung` |
| `s5-geld-staff` | `lead/staff-geld-krisen` |
| `shortage` | `lineup/personalnot` |
| `t10` | `lab/dauerpruefungen` |
| `t10-eigenschaften` | `market/wertfunktionen` |
| `t11` | `lead/vereinsfuehrung-ergaenzung` |
| `vertrag` | `engine/matchresult` |
| `wirtschaft-real` | `finance/umsatz-sanierung` |
| `z5` | `arena/baustelle-berater` |

Alle übrigen behielten ihren Namen und liegen im Ordner ihres Bereichs.
