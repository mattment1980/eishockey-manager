# Übergabe – Einstieg für jede Sitzung

Stand: 03.12.2026 · **online bis einschließlich Z-2 Sommerpause in Tagen** (04.12.2026; davor Z-1 Tageskern, Bilder 24–31/33–34, davor S-02b, S-02a, S-01, 400 Porträts, L-02, „Woche & Feed“ u. a.) · `SCHEMA_VERSION` 25 · Rücksprungpunkte: `release/v1.07` (vor Z-2, 04.12.2026), `release/v1.06` (vor Bildern 24–34, 04.12.2026), `release/v1.05` (vor Z-1, 04.12.2026), `release/v1.04` (vor S-02b, 03.12.2026), `release/v1.03` (vor S-02a), `release/v1.02` (vor S-01, 03.12.2026), `release/v1.01`, `release/v0.99`

Dieses Dokument bleibt kurz: nur Stand, nächste Schritte und Wegweiser. Verlauf und Details stehen in den unten verlinkten Dateien – nur lesen, wenn die Aufgabe sie braucht.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Nur Fach 1 „Jetzt“ in `docs/backlog.md` (dort die einzige Liste mit Regeln); Verlauf im `CHANGELOG.md`. Z-1 Tageskern online (Zeit läuft Tag für Tag, `advanceDay` in `core/matchday.ts`, Fristen `core/decisions.ts`); Z-2 Sommerpause in Tagen online (`offseasonDay`, Meilensteine nach Ankern in `data/offseason.ts`); Z-2b online (Sommer je Verein `Club.summer`/`core/summerState.ts`, Camp in Tagen, Testspiele bis 05.09., Urlaubspost); als Nächstes Z-3 (Entwicklung an Exit-Gespräche und Combine knüpfen). Während der Entwicklung keine Migrationen (siehe `CLAUDE.md`). Fahrplan (Fach 4): Zeit-Paket (T-20 Tagesschritt, Sommerpause in Tagen, S-03; Konzept Projekt `sommerpause-neu.md`) → W-15 Ruhe im Verein → S-22 Ausländische Ligen → große Balancing-Runde (Mängelliste Fach 3). Offen aus S-01/S-02: nur Bilder (Fach 8).

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (acht Fächer, Kennungen wie W-15) | `docs/backlog.md` |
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
