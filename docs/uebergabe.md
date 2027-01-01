# Übergabe – Einstieg für jede Sitzung

Stand: 01.01.2027 · online bis B-66/O-151 mit Schalterabbau und B-70 (1.1., Rücksprünge `release/v1.64` bis `v1.66`) · `SCHEMA_VERSION` 45 · Rücksprünge im `CHANGELOG.md`

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod, React + Vite, Web Worker, IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Maßgeblich ist `docs/backlog.csv` (Übersicht `docs/backlog.md`, Regeln in `CLAUDE.md`); wer gerade woran arbeitet: `docs/arbeitsstand.md`.

- **Große Läufe auf Matthias' Laptop:** `_simlab.bat` in `C:\Users\regis\Documents\phm` (Projekt `laptop-rechnen.md`)
- **P-12 Ruhe im Verein online** (14.12., `release/v1.42`); Schalter `P12.ON` bleibt bis nach T-12 Phase 7 (A-53).
- **P-23 online** (16.12., `release/v1.48`). **P-27 Vorarbeit T-14 online** (16.12., `release/v1.49`); als Nächstes Kachelbilder P-23 (Zweig `p23-kacheln`), dann **T-14** (`docs/t14-testkonzept.md`; Werkzeuge in `docs/simlab.md`). **T-14 Schicht 2 online** (v1.55). **T-14 Schicht 3 online** (22.12., v1.56). **T-14 Schicht 4 online** (23.12., Rücksprung v1.57).
- **T-14 Schicht 5 online** (28.12.): Freigabe `docs/t14-schicht5-freigabe.md`. Messgrößen (`docs/t14-messgroessen.md`, Bericht `monitor.md`) und Testsuite (`docs/tests.md`, `pnpm check:nah`) neu. **T-14 Schicht 6 online** (30.12., Rücksprung `release/v1.61`): Freigabe `docs/t14-schicht6-freigabe.md`. Aufräumen: Schalter von Schicht 3, K-22 und P-23 und toter Code der Wirtschaft sind raus (online seit 30.12.2026, Rücksprung `release/v1.62`); Excel (A-139) und Testumgebung (A-141) online seit 31.12.2026, Rücksprung `release/v1.63`. Bietregel und Positionen im KI-Kader (O-151, B-66) online seit 1.1.2027. **Als Nächstes** Schicht 7 in neuem Chat: `docs/t14-schicht7-startprompt.md`. K-22 online seit 27.12. (`docs/ki-ueberarbeitung-leitfaden.md`).
- Keine Migrationen während der Entwicklung (`CLAUDE.md`).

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
