# Übergabe – Einstieg für jede Sitzung

Stand: 12.12.2026 · online inkl. K-18 Stufe 1+2 mit P-21 (11.12.) · `SCHEMA_VERSION` 35 · Rücksprungpunkte je Eintrag im `CHANGELOG.md`

Nur Stand, nächste Schritte, Wegweiser.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod, React + Vite, Web Worker, IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Maßgeblich ist `docs/backlog.csv` (Übersicht `docs/backlog.md`, Regeln in `CLAUDE.md`); wer gerade woran arbeitet: `docs/arbeitsstand.md`.

- **K-18 + P-21 online (11.12.):** U23-Regel, Förderlizenz, Ausbildungsentschädigung; Bestätigungslauf `sim-ergebnisse/t10-stufe-g`. Beobachtungen O-47, O-48.
- **Große Läufe auf Matthias' Laptop:** `_simlab.bat` in `C:\Users\regis\Documents\phm` (Projekt `laptop-rechnen.md`)
- **P-10 erledigt (12.12.):** Bereiche in `core`, Stellschrauben in `config/`, `noUnusedLocals` (`release/v1.39`, Messwerte `docs/p10-messwerte.md`). Weiter: **P-22 Engine-Feinschliff** (Now, seit 12.12.), danach P-23 Geldsenken.
- **P-22 Zustand im Spiel:** Konzept entschieden (12.12.) in `docs/zustand-im-spiel.md`; gebaut wird nach `docs/p22-bauanleitung.md`, gemessen nach `docs/p22-testprotokoll.md` (Entwurf).
- Während der Entwicklung keine Migrationen (siehe `CLAUDE.md`). Offen aus S-01/S-02: Bilder (A-03, A-04).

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
| Fachdetails | `docs/<thema>.md`: zustand-im-spiel, eiszeit, wirtschaft, ligensystem, training, verletzungen, events, sponsoring, stadion, betrieb, sommerpause, live-spiel, feed, kalibrierung |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, Merge in `main` nur nach Freigabe durch Matthias. Reine Doku (Backlog, Changelog …) direkt nach `main`, ohne Rückfrage. Sitzungsstart: erst `main` von GitHub holen.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** Eintrag im `CHANGELOG.md`, neue offene Punkte in `docs/backlog.csv` + `node docs/backlog.mjs`, aus `docs/arbeitsstand.md` austragen; alles Weitere unter „Doku pflegen“ in `CLAUDE.md`.
