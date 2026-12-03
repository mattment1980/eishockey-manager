# Übergabe – Einstieg für jede Sitzung

Stand: 03.12.2026 · **V1.1 Phase 1, Lieferung 2, Bedienungspakete, „Woche & Feed“, L-02, 400 Porträts, S-01 und S-02a online** · `SCHEMA_VERSION` 24 · Rücksprungpunkte: `release/v1.03` (vor S-02a, 03.12.2026), `release/v1.02` (vor S-01, 03.12.2026), `release/v1.01`, `release/v0.99`

Dieses Dokument bleibt kurz: nur Stand, nächste Schritte und Wegweiser. Verlauf und Details stehen in den unten verlinkten Dateien – nur lesen, wenn die Aufgabe sie braucht.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Nur Fach 1 „Jetzt“ in `docs/backlog.md` (dort die einzige Liste mit Regeln). Stand 01.12.2026: Feature-Pause; Bedienungspakete 1–3 online (Details `CHANGELOG.md`). Info-Fenster (E-03/E-05) und S-16 Personalnot online; Balancing M-01–M-03 online; **Balancing 2** (M-05, S-17, W-10, W-11, S-18, X-09, Langzeit-Test) online 01.12.2026. W-12/W-13, T-12 Tutorial komplett Paket „Bedienung 4“ (T-13–T-17) und S-20 Auto-Aufstellung online. T-18 + S-21 online. W-14 (Zuschauer, Playoffs, Hallenmiete) online. M-06 Aufsteiger online. Aufräumpaket X-14 + X-11 online. X-12 Parameter-Labor online (Hauptmenü › Entwickler-Labor). Feature-Pause aufgehoben; Paket **„Woche & Feed“** (T-19 neue Seite „Woche“, Termine per Klick auf den Tag, L-07 Social-Media-Feed `docs/feed.md`) online 02.12.2026. **L-02** Spielernoten + Magazin „Eiszeit“ online 03.12.2026 (`docs/eiszeit.md`); Porträts auf 400 Gesichter erweitert, Gesicht fest am Spieler (`core/faces.ts`). **S-01a Jugendarbeit (Kern)** online 03.12.2026 (Reiter Nachwuchs, Akademie `core/academy.ts`, Nachwuchsligen `core/youthLeague.ts`, Jahrgang/Kaderplanung `data/academy.ts`; Konzept Projekt `jugendarbeit.md`); **S-01b Teil 1** (Basis U9–U15 mit Ligen, Ausbildungsphilosophie, Charakterzüge, Eigengewächs-Treue) online 03.12.2026; **S-01b Teil 2** (Abwerbung beide Richtungen mit Ausbildungsentschädigung `core/youthPoach.ts`, Top-Talente der KI, 9 Nachwuchs-Events, Feed, Magazin-Rubrik) online 03.12.2026 – S-01 fertig bis auf die Bilder (Pakete 24–28, Matthias). **S-02a Halle & Ausbau** online 03.12.2026 (Reiter Verein › Halle mit Draufsicht, Blöcke/Logen/VIP/Komfort/Räume, Besitzmodell, Wirkungen der Räume, KI-Ausbau, Stadion-Posts und Magazin-Rubrik; `core/venue/`, `docs/stadion.md`; Bilder Pakete 29–32 von Matthias). Als Nächstes **S-02b** Betrieb & Geschäftsstelle (Schritt-für-Schritt-Entscheidung mit Matthias vor dem Bau; Geschäftsstelle im Reiter Standort). Fahrplan ab 03.12.2026 (Backlog Fach 4): S-01 → S-02 → W-15 → S-22 → Zeit-Paket (T-20, Sommerpause in Wochen, S-03) → große Balancing-Runde.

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
| Fachdetails | `docs/eiszeit.md` (Noten, Magazin), `docs/wirtschaft.md`, `ligensystem.md`, `training.md`, `verletzungen.md`, `events.md`, `sponsoring.md`, `stadion.md`, `sommerpause.md`, `live-spiel.md`, `kalibrierung.md`, `arbeitsplan-v1.md` |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, Merge in `main` nur nach Freigabe durch Matthias. Reine Doku (Backlog, Changelog …) direkt nach `main`, ohne Rückfrage. Sitzungsstart: erst `main` von GitHub holen.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** eine Zeile (bzw. ein kurzer Abschnitt bei neuen Funktionen) im `CHANGELOG.md`; dieses Dokument nur anpassen, wenn sich Stand oder nächste Schritte ändern; Fachdokument nur bei neuen Regeln oder wenn eine Kennzahl ihren Zielbereich verlässt; neue offene Punkte in `docs/backlog.md` einsortieren.
- Das Claude-Projekt hält nur eine Kurzfassung (`uebergabe-stand.md`); maßgeblich ist das Repo.
