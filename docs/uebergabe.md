# Übergabe – Einstieg für jede Sitzung

Stand: 14.12.2026 · online inkl. K-18 Stufe 1+2 mit P-21 (11.12.), P-10 (12.12.), P-22 (13.12.) und P-12 (14.12.) · `SCHEMA_VERSION` 41 · Rücksprungpunkte je Eintrag im `CHANGELOG.md`

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod, React + Vite, Web Worker, IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Maßgeblich ist `docs/backlog.csv` (Übersicht `docs/backlog.md`, Regeln in `CLAUDE.md`); wer gerade woran arbeitet: `docs/arbeitsstand.md`.

- **Große Läufe auf Matthias' Laptop:** `_simlab.bat` in `C:\Users\regis\Documents\phm` (Projekt `laptop-rechnen.md`)
- **P-22 Zustand im Spiel online** (13.12., `release/v1.40`; Schalter abgebaut, `release/v1.41`). Konzept `docs/zustand-im-spiel.md`, Test `docs/p22-rueckmeldung-lauf4.md`.
- **P-12 Ruhe im Verein online** (14.12., `release/v1.42`); Schalter `P12.ON` bleibt bis nach T-12 Phase 7. Als Nächstes P-26, dann P-25, dann T-12 Phase 5–8 (O-52/53/56), P-23.
- **P-26 auf Zweig `p26-engine-korrekturen`** (15.12., nicht deployt, Schalter `P26.ON` aus): Schritte 0–5 gebaut und gemessen; Entscheidungen und offene Punkte `docs/p26-entscheidungen.md` (Kurzfassung oben). Vor dem Deploy: Durchsicht Matthias, eigener Deploy oder mit P-25.
- Keine Migrationen während der Entwicklung (`CLAUDE.md`). Offen: Bilder (A-03, A-04).

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (Kennungen R/P/K/I/B/A/O/T) | `docs/backlog.csv` → Übersicht `docs/backlog.md` |
| Grundsatzentscheidungen von Matthias | `docs/entscheidungen.md` |
| Pakete, Bereiche von `core`, Ablauf eines Spieltags | `docs/aufbau.md` |
| wissen, was wann gebaut wurde | `CHANGELOG.md` (ab 01.12.2026), davor `docs/changelog-archiv.md` |
| Balancing messen, Varianten vergleichen | `docs/simlab.md` (`pnpm simlab`) |
| Event, Spieltagsaktion, Trainingslager-Ereignis oder Exit-Gespräch ändern/anlegen | `docs/events-anleitung.md` (mit Prompt-Vorlagen) |
| Fachdetails | `docs/<thema>.md`: eiszeit, wirtschaft, ligensystem, training, verletzungen, events, sponsoring, stadion, betrieb, sommerpause, live-spiel, feed, kalibrierung |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, Merge in `main` nur nach Freigabe durch Matthias. Reine Doku (Backlog, Changelog …) direkt nach `main`, ohne Rückfrage. Sitzungsstart: erst `main` von GitHub holen.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** Eintrag im `CHANGELOG.md`, neue offene Punkte in `docs/backlog.csv` + `node docs/backlog.mjs`, aus `docs/arbeitsstand.md` austragen; alles Weitere unter „Doku pflegen“ in `CLAUDE.md`.
