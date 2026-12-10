# Übergabe – Einstieg für jede Sitzung

Stand: 10.12.2026 · online inkl. P-09 KI-Vereinsführung (09.12.) und T-08 · `SCHEMA_VERSION` 32 · Rücksprungpunkte je Eintrag im `CHANGELOG.md`

Nur Stand, nächste Schritte und Wegweiser; alles Weitere in den verlinkten Dateien.

## Projekt

- **Spiel:** „Pro Hockey Manager“ – browserbasierter Eishockey-Manager nach deutschem Vorbild (Fantasienamen), Einzelspieler, Simulation im Gerät
- **Repo:** https://github.com/mattment1980/eishockey-manager · **Live:** GitHub Pages, Deploy automatisch bei Push auf `main` (nicht bei reinen Doku-Änderungen)
- **Technik:** TypeScript-Monorepo (pnpm), Zod, React + Vite, Web Worker, IndexedDB, Vitest, deterministischer Zufall

## Nächste Schritte

Maßgeblich ist `docs/backlog.csv` (Übersicht `docs/backlog.md`, Regeln in `CLAUDE.md`); wer gerade woran arbeitet: `docs/arbeitsstand.md`.

- **P-09 online (09.12.):** KI-Vereinsführung (`docs/ki-vereinsfuehrung.md`, Abnahme `docs/p09-bauvermerke.md`), Rücksprung `baseline/k13`.
- **T-08 (10.12.):** Balancing nach P-09, alter Code entfernt; Vermerke `docs/t08-vermerke.md`.
- **K-18 Stufe 1 „Jugendökonomie“ gebaut, nicht online (10.12.):** Zweig `k18-stufe1` (U23/U21-Regel, Auffüllen, Mindeststandard, Saisonalter, Abgang ab 18, Erstverhandlungsrecht, KI-Kaderplanung; Schalter `config/k18.ts`, `SCHEMA_VERSION` 33). Alles dazu auf dem Zweig: `docs/k18-bauvermerke.md` (Entscheidungen, Eichung, Sichtung, Strategie-Lauf), `docs/u23-regel.md`. **Wartet auf Matthias:** Freigabe und „Deploy“, Strafe, Abgangsalter 18/19, Zielwerte, Tabelle Mindeststandard, Einstieg Stufe 2. Fallback `main` @ `7239de8`. Bis zum Merge keine andere Spiellogik auf `main` bauen.
- **Next:** Entscheidungen K-18 Stufe 1, Merge und neuer Fingerabdruck; dann Nachtlauf (8 × 15 Engine, Strategie, 25 Saisons) mit den offenen Punkten aus T-08 und K-18 (O-33, O-34); K-18 Stufe 2; O-31; K-16, K-11.
- Während der Entwicklung keine Migrationen (siehe `CLAUDE.md`). Offen aus S-01/S-02: Bilder (A-03, A-04).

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
