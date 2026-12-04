# Übergabe – Einstieg für jede Sitzung

Stand: 04.12.2026 · **online bis einschließlich Simulationsumgebung Lieferung 6** (04.12.2026, Simulationsumgebung vollständig: `pnpm simlab`, Dashboard je Lauf, altes Labor entfernt; Spielverhalten unverändert; Verlauf im `CHANGELOG.md`) · `SCHEMA_VERSION` 30 (Z-5) · Rücksprungpunkte: `release/v1.19` (vor Dashboard), `release/v1.18` (vor Vereins-Rechner), `release/v1.17` (vor Strategien), `release/v1.16` (vor Spiel-Labor), `release/v1.15` (vor Tempo-Umbau), `release/v1.14` (vor Simulationsumgebung), `release/v1.13` (vor Kleinigkeiten), `release/v1.12` (vor Z-5), `release/v1.11` (vor Z-6), `release/v1.10` (vor Z-4), `release/v1.09` (vor Z-3), `release/v1.08` (vor Z-2b), `release/v1.07` (vor Z-2), `release/v1.05` (vor Z-1), ältere im `CHANGELOG.md`

Dieses Dokument bleibt kurz: nur Stand, nächste Schritte und Wegweiser. Verlauf und Details stehen in den unten verlinkten Dateien – nur lesen, wenn die Aufgabe sie braucht.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Nur Fach 1 „Jetzt“ in `docs/backlog.md` (dort die einzige Liste mit Regeln); Verlauf im `CHANGELOG.md`. Z-1 Tageskern (`advanceDay` in `core/matchday.ts`, Fristen `core/decisions.ts`), Z-2 Sommerpause in Tagen (`offseasonDay`, Meilensteine in `data/offseason.ts`), Z-2b Sommer je Verein (`Club.summer`, `core/summerState.ts`) online; Z-3 online (Saisonbewertung bei den Exit-Gesprächen mit Notenschnitt, Leistungstest + Combine am 01.08., Sommer-Motivation, Nachwuchs-Frist 10.08.; `docs/sommerpause.md`), Z-4 online (Sportdirektor, Suchaufträge `core/director.ts`, KI-Unschärfe); Z-6 online (Sommer im Kalender, Termine mit Fenstern, Echo in Feed/Meldungen; `docs/sommerpause.md`), Z-5 online (Baustelle `core/venue/site.ts`, Berater-Anrufe/Tryout `core/agents.ts`) – Zeit-Paket abgeschlossen, Deadline Day als S-29 in Fach 5; Paket „Kleinigkeiten“ online (Reiter Verein: Zuschauer/Ausbau/Geschäftsstelle); als Nächstes W-15 Ruhe im Verein (Backlog Fach 1). Während der Entwicklung keine Migrationen (siehe `CLAUDE.md`). Fahrplan (Fach 4): Zeit-Paket (T-20 Tagesschritt, Sommerpause in Tagen, S-03; Konzept Projekt `sommerpause-neu.md`) → W-15 Ruhe im Verein → S-22 Ausländische Ligen → große Balancing-Runde (Mängelliste Fach 3). Offen aus S-01/S-02: nur Bilder (Fach 8).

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
