# Übergabe – Einstieg für jede Sitzung

Stand: 04.12.2026 · **online bis einschließlich Aufräumen Schritt 4 (Prüfskripte)**, davor Simulationsumgebung Lieferung 6 (Spielverhalten jeweils unverändert) · `SCHEMA_VERSION` 30 · Rücksprungpunkte: `release/v1.23` (vor Aufräumen 4), `release/v1.22` (vor Aufräumen 3), `release/v1.21`; ältere je Eintrag im `CHANGELOG.md`

Nur Stand, nächste Schritte und Wegweiser; alles Weitere in den verlinkten Dateien.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Nur Fach 1 „Jetzt“ in `docs/backlog.md` (dort die einzige Liste mit Regeln).

- **Jetzt:** X-17 Aufräum-Block ist bis auf die Prüfskripte erledigt (Vorschlag im Backlog, wartet auf Matthias) → W-15 Ruhe im Verein → S-22 Ausländische Ligen → große Balancing-Runde (Mängelliste Fach 3, Werkzeug `pnpm simlab`).
- **Online seit Anfang Dezember:** Zeit-Paket Z-1 bis Z-6, Paket „Kleinigkeiten“, Simulationsumgebung (Details im `CHANGELOG.md`).
- Während der Entwicklung keine Migrationen (siehe `CLAUDE.md`). Offen aus S-01/S-02: nur Bilder (Fach 8).

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (acht Fächer, Kennungen wie W-15) | `docs/backlog.md` |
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
- **Am Sitzungsende:** Eintrag im `CHANGELOG.md`, neue offene Punkte in `docs/backlog.md`; alles Weitere unter „Doku pflegen“ in `CLAUDE.md`.
