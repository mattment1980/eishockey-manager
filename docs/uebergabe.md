# Übergabe – Einstieg für jede Sitzung

Stand: 03.12.2026 · **V1.1 Phase 1, Lieferung 2, Bedienungspakete, „Woche & Feed“, L-02, 400 Porträts, S-01 und S-02a online** · `SCHEMA_VERSION` 25 (S-02b, Zweig `s02b-betrieb`) · Rücksprungpunkte: `release/v1.03` (vor S-02a, 03.12.2026), `release/v1.02` (vor S-01, 03.12.2026), `release/v1.01`, `release/v0.99`

Dieses Dokument bleibt kurz: nur Stand, nächste Schritte und Wegweiser. Verlauf und Details stehen in den unten verlinkten Dateien – nur lesen, wenn die Aufgabe sie braucht.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Nur Fach 1 „Jetzt“ in `docs/backlog.md` (dort die einzige Liste mit Regeln); Verlauf im `CHANGELOG.md`. Zuletzt online: S-01 Jugendarbeit (`core/academy.ts`, Bilder Pakete 24–28 offen) und S-02a Halle & Ausbau (`core/venue/`, `docs/stadion.md`, Bilder 29–32 offen). **S-02b Betrieb & Geschäftsstelle** gebaut 03.12.2026 auf Zweig `s02b-betrieb` (`core/business/`, `docs/betrieb.md`, Bilder 33–34) – wartet auf „Deploy“ von Matthias. Fahrplan (Backlog Fach 4): S-02 → W-15 → S-22 → Zeit-Paket (T-20, Sommerpause in Wochen, S-03) → große Balancing-Runde.

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (acht Fächer, Kennungen wie W-07) | `docs/backlog.md` |
| Grundsatzentscheidungen von Matthias | `docs/entscheidungen.md` |
| Pakete, Ablauf eines Spieltags | `docs/aufbau.md` |
| wissen, was wann gebaut wurde | `CHANGELOG.md` |
| Event, Spieltagsaktion, Trainingslager-Ereignis oder Exit-Gespräch ändern/anlegen | `docs/events-anleitung.md` (mit Prompt-Vorlagen) |
| Fachdetails | `docs/eiszeit.md` (Noten, Magazin), `docs/wirtschaft.md`, `ligensystem.md`, `training.md`, `verletzungen.md`, `events.md`, `sponsoring.md`, `stadion.md`, `betrieb.md`, `sommerpause.md`, `live-spiel.md`, `kalibrierung.md`, `arbeitsplan-v1.md` |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, Merge in `main` nur nach Freigabe durch Matthias. Reine Doku (Backlog, Changelog …) direkt nach `main`, ohne Rückfrage. Sitzungsstart: erst `main` von GitHub holen.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** eine Zeile (bzw. ein kurzer Abschnitt bei neuen Funktionen) im `CHANGELOG.md`; dieses Dokument nur anpassen, wenn sich Stand oder nächste Schritte ändern; Fachdokument nur bei neuen Regeln oder wenn eine Kennzahl ihren Zielbereich verlässt; neue offene Punkte in `docs/backlog.md` einsortieren.
- Das Claude-Projekt hält nur eine Kurzfassung (`uebergabe-stand.md`); maßgeblich ist das Repo.
