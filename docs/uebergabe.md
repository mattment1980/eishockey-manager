# Übergabe – Einstieg für jede Sitzung

Stand: 08.12.2026 · online inkl. P-08 Gehaltsmarkt (08.12.) · `SCHEMA_VERSION` 31 · Rücksprungpunkte je Eintrag im `CHANGELOG.md`

Nur Stand, nächste Schritte und Wegweiser; alles Weitere in den verlinkten Dateien.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Maßgeblich ist `docs/backlog.csv` (Übersicht `docs/backlog.md`, Regeln in `CLAUDE.md`); wer gerade woran arbeitet: `docs/arbeitsstand.md`.

- **Jetzt:** K-13 Einnahmen und Polster in Liga 1/2 (Phase 1, Projekt `k13-plan.md`); am Ende Rücksprungpunkt = Baseline.
- **Next:** P-09/K-14 KI-Vereinsführung neu (drei Engines) – verbindliche Richtlinie im Projekt `ki-vereinsfuehrung-grundlage.md`. K-12, K-11 werden dort eingeordnet.
- P-08 online seit 08.12. (`release/v1.31`, `docs/wirtschaft.md`); K-08 Engine seit 07.12. (`docs/engine-k08.md`).
- Während der Entwicklung keine Migrationen (siehe `CLAUDE.md`). Offen aus S-01/S-02: nur Bilder (A-03, A-04).

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (Kennungen R/P/K/I/B/A/O/T) | `docs/backlog.csv` → Übersicht `docs/backlog.md` |
| Grundsatzentscheidungen von Matthias | `docs/entscheidungen.md` |
| Pakete, Ablauf eines Spieltags | `docs/aufbau.md` |
| wissen, was wann gebaut wurde | `CHANGELOG.md` (ab 01.12.2026), davor `docs/changelog-archiv.md` |
| Balancing messen, Varianten vergleichen | `docs/simlab.md` (`pnpm simlab`) |
| Event, Spieltagsaktion, Trainingslager-Ereignis oder Exit-Gespräch ändern/anlegen | `docs/events-anleitung.md` (mit Prompt-Vorlagen) |
| Fachdetails | `docs/<thema>.md`: eiszeit, wirtschaft, ligensystem, training, verletzungen, events, sponsoring, stadion, betrieb, sommerpause, live-spiel, feed, kalibrierung |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, Merge in `main` nur nach Freigabe durch Matthias. Reine Doku (Backlog, Changelog …) direkt nach `main`, ohne Rückfrage. Sitzungsstart: erst `main` von GitHub holen.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** Eintrag im `CHANGELOG.md`, neue offene Punkte in `docs/backlog.csv` + `node docs/backlog.mjs`, aus `docs/arbeitsstand.md` austragen; alles Weitere unter „Doku pflegen“ in `CLAUDE.md`.
