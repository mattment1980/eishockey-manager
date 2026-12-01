# Übergabe – Einstieg für jede Sitzung

Stand: 30.11.2026 · **V1.1 Phase 1 und Lieferung 2 online** · `SCHEMA_VERSION` 22 · Rücksprungpunkte: `release/v1.01` (Lieferung 2, 30.11.2026), `release/v0.99`

Dieses Dokument bleibt kurz: nur Stand, nächste Schritte und Wegweiser. Verlauf und Details stehen in den unten verlinkten Dateien – nur lesen, wenn die Aufgabe sie braucht.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Nur Fach 1 „Jetzt“ in `docs/backlog.md` (dort die einzige Liste mit Regeln). Stand 01.12.2026: Feature-Pause; Pakete „Bugs & Bedienung“ und „Bedienung 2“ (Spielberichte, Finanz-Historie, Teamwerte im Training, Formabzug bei Verletzung) online, ebenso „Bedienung 3“ (T-11 Knopf „Zum nächsten Spiel“, T-09 Aufstellung mit Spielerliste). Reihenfolge danach (Matthias): E-05 + E-03, dann Balancing M-02 + M-01. Paket „Kleinkram“ und W-07 Playoff-Einnahmen online (30.11.2026).

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (sieben Fächer, Kennungen wie W-07) | `docs/backlog.md` |
| Grundsatzentscheidungen von Matthias | `docs/entscheidungen.md` |
| Pakete, Ablauf eines Spieltags | `docs/aufbau.md` |
| wissen, was wann gebaut wurde | `CHANGELOG.md` |
| Event, Spieltagsaktion, Trainingslager-Ereignis oder Exit-Gespräch ändern/anlegen | `docs/events-anleitung.md` (mit Prompt-Vorlagen) |
| Fachdetails | `docs/wirtschaft.md`, `ligensystem.md`, `training.md`, `verletzungen.md`, `events.md`, `sponsoring.md`, `stadion.md`, `sommerpause.md`, `live-spiel.md`, `kalibrierung.md`, `arbeitsplan-v1.md` |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, Merge in `main` nur nach Freigabe durch Matthias. Reine Doku (Backlog, Changelog …) direkt nach `main`, ohne Rückfrage. Sitzungsstart: erst `main` von GitHub holen.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** eine Zeile (bzw. ein kurzer Abschnitt bei neuen Funktionen) im `CHANGELOG.md`; dieses Dokument nur anpassen, wenn sich Stand oder nächste Schritte ändern; Fachdokument nur bei neuen Regeln oder wenn eine Kennzahl ihren Zielbereich verlässt; neue offene Punkte in `docs/backlog.md` einsortieren.
- Das Claude-Projekt hält nur eine Kurzfassung (`uebergabe-stand.md`); maßgeblich ist das Repo.
