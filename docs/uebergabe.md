# Übergabe – Einstieg für jede Sitzung

Stand: 30.11.2026 · **V1.0 online, V1.1 Phase 1 gebaut** (4 Ligen mit Auf-/Abstieg, Balancing der Ligen in `main`) · `SCHEMA_VERSION` 22 · Rücksprungpunkt V0.99 = Branch `release/v0.99`

Dieses Dokument bleibt kurz: nur Stand, nächste Schritte und Wegweiser. Verlauf und Details stehen in den unten verlinkten Dateien – nur lesen, wenn die Aufgabe sie braucht.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main`
- **Technik:** TypeScript-Monorepo (pnpm), Zod-Schemas, React + Vite, Simulation im Web Worker, Spielstand in IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

1. V1.1 Phase 1 gebaut (Vorbericht, Three Stars, Tour, Hilfe, Feedback-Datei, Live-Spiel sichern) – als Nächstes Test mit Testspielern
2. Wirtschaft D1–D3 online; **Lieferung 2 „Gehälter und Wirtschaft“ auf Zweig `gehaelter`** (nicht online): als Nächstes (beides `market/ai.ts`, Sommer-Markt `data/transition.ts`): **KI gibt Gehaltsrahmen nicht aus** (≈ 10 % bleiben liegen → Ergebnisse +4–9 %, Oberliga-Stärke 8,2 statt 8,5–9; Ziel ≈ 95 % Nutzung, freie Plätze füllen, aufrüsten), dann **Knappheitsmarkt** (Konzept `docs/wirtschaft.md`); Deploy nach Freigabe
3. Danach Lieferung 3: Spielernoten 1–6 und Magazin „Eiszeit“ (Projekt `spielernoten.md`, `magazin-eiszeit.md`); Stadtbilder sobald geliefert
4. Phase 2 laut `docs/backlog.md`; Bande/Eis-Sponsoren und Sound 2 ganz am Ende

## Wegweiser

| Ich will … | Datei |
|---|---|
| Arbeitsregeln, Aufbau des Codes | `CLAUDE.md` |
| eine Zahl / einen Balancing-Wert ändern | `docs/parameter.md` → `packages/core/src/config/`, prüfen mit `pnpm check:params <bereich>` |
| wissen, was offen ist (V1.1, Parking Lot, Beobachten) | `docs/backlog.md` |
| Grundsatzentscheidungen von Matthias | `docs/entscheidungen.md` |
| Pakete, Ablauf eines Spieltags | `docs/aufbau.md` |
| wissen, was wann gebaut wurde | `CHANGELOG.md` |
| Event, Spieltagsaktion, Trainingslager-Ereignis oder Exit-Gespräch ändern/anlegen | `docs/events-anleitung.md` (mit Prompt-Vorlagen) |
| Fachdetails | `docs/wirtschaft.md`, `ligensystem.md`, `training.md`, `verletzungen.md`, `events.md`, `sponsoring.md`, `stadion.md`, `sommerpause.md`, `live-spiel.md`, `kalibrierung.md`, `arbeitsplan-v1.md` |
| Konzepte, Bilder-/Soundlisten mit Prompts | Claude-Projekt „DEL Eishockey Manager“ |

## Arbeitsweise

- Immer nur eine Sitzung baut am Code; jede Arbeit auf eigenem Zweig, danach Merge in `main`.
- Prüfen: Parameter `pnpm check:params <bereich>`, Funktionen/Umbauten `pnpm check:full` (reine Umbauten `--umbau`).
- **Am Sitzungsende:** eine Zeile (bzw. ein kurzer Abschnitt bei neuen Funktionen) im `CHANGELOG.md`; dieses Dokument nur anpassen, wenn sich Stand oder nächste Schritte ändern; Fachdokument nur bei neuen Regeln oder wenn eine Kennzahl ihren Zielbereich verlässt; neue offene Punkte in `docs/backlog.md`.
- Das Claude-Projekt hält nur eine Kurzfassung (`uebergabe-stand.md`); maßgeblich ist das Repo.
