# P-10 Messwerte (vorher/nachher je Block)

Container mit 2 Kernen. Ausgangswerte aus dem Abnahmelauf von Block 0 (11.12.2026, `main` 5357673, gleicher Code wie online) – kein eigener Simulationslauf.

## Prüfen (Block P)

| Größe | Ausgang 11.12. | nach Block P | Ziel |
|---|---|---|---|
| `check:full --umbau` gesamt | 4:15 Min. | | ≤ 2:30 Min. |
| davon Typprüfung | 21 s | | |
| davon alle Tests (Wandzeit) | 162 s | | |
| – Vorrechnen Testwelten | 12 s | | |
| – Laden der Module (Vitest „collect“, Summe über Prozesse) | 98 s | | |
| – Tests selbst (Summe über Prozesse) | 189 s | | |
| davon Fingerabdruck ki/manager + Kennzahlen (parallel) | 71 s | | |
| zweiter Lauf ohne Code-Änderung | wie erster | | deutlich schneller |

Langsamste Testdateien (11.12.): `k18stufe2` 24 s, `leagues` 21 s, `summer` 19 s, `engine` 12 s, `injuries` 12 s, `season` 11 s.

## Code (ohne Simulation gezählt)

| Größe | Ausgang 11.12. | Ende P-10 |
|---|---|---|
| Dateien oberste Ebene `core` | 84 | |
| `export *` in `core/index.ts` | 87 | |
| öffentliche Laufzeit-Namen `@ehm/core` (ohne Typen) | 1.291 | |
| `isHuman(` + `controller.type` | 136 | |
| TypeScript ohne Tests (Zeilen) | 60.279 | |
| Tests | 57 Dateien, 492 `it` (501 Fälle laut Vitest) | |
| Skripte | 31 (26 TS, 3 Python) | |
| Programm (JS) | 1,96 + 1,00 MB | |
| `CLAUDE.md` / `CHANGELOG.md` / `uebergabe.md` | 17,9 / 142 / 3,0 KB | ≤ 12 / – / ≤ 3 KB |

## Rechenzeit (Block B)

| Größe | vorher | nachher | Ziel |
|---|---|---|---|
| Saison (`perf-check`) | (Rückfrage vor Block B) | | ≤ 23 s |
| Spieltag 95 % | | | ≤ 500 ms |
