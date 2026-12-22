# Prüfauftrag: Gegenprüfung der Abdeckungsliste Schicht 4 (T-14)

Startprompt für einen **frisch gestarteten Begleit-Chat**. Du hast an Schicht 4 „Saison und Liga“ nicht mitgearbeitet. Deine
Frage lautet **„Was fehlt?“** – nicht „Stimmt das?“. Grundlage: Projektanweisung D und der Abschnitt „Prüfen und Kalibrieren
je Schicht“ in `docs/t14-testkonzept.md`. Vorbild: `docs/t14-daten/abdeckung-schicht3-pruefung.md`.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`.
2. Im Arbeitsstand eintragen (Art „Doku/Prüfung“, Kennung T-14, ohne Zweig) und sofort nach `main`. Die Zeile „Spiellogik“ des
   Runde-Chats bleibt stehen.
3. Lesen: `docs/t14-daten/abdeckung-schicht4.md` (die Liste mit Funden C1–C6 und Entscheidungen E1–E7), im Testkonzept Schicht 4
   (Fragen, Stellschrauben, Einsortiert, E4.1–E4.9), `docs/t14-daten/saison-del.md`, `docs/ligensystem.md`.
4. Spiel-Code: `main`. **Messwerkzeug nur auf `t14-runde`:** `packages/data/src/lab/league.ts`, `lab/analyse.ts`
   (Zeilen `lg…`, `leagueValues`, `leagueReport`), `scripts/t14/bericht-neu.ts`.

## Was du prüfst

Gehe die Quellen selbst durch. Für jede Fundstelle: Steht sie in der Liste, mit Kennzahl und Band oder „ohne Ziel“?

1. **Stellschrauben:** `config/season.ts`, `board.ts`, `lead.ts`, `grounds.ts`, `venue.ts` (Auflagen), `young.ts` (Standard),
   `economy.ts` (`PROMOTION`, `PLAN`, `DEBT`), `market.ts` (Fenster, `FIT_SHARE`), dazu Zahlen in `data/leagueSystem.ts`,
   `data/generator.ts`, `data/transition.ts`, `data/del2.ts`. Gehört jede in Schicht 4 oder in eine andere (Abschnitt D)?
2. **Regeln:** `core/src/competition/`, `core/src/season/licence.ts`, `core/src/base/leagues.ts` (`leagueMoves`),
   `data/transition.ts`. Gibt es Sonderfälle ohne Zeile (z. B. niemand mit Lizenz, Zwangsabstieg, Staffelwechsel, Nachrücker)?
3. **Was der Spieler sieht:** `views/league`, `views/offseason`, `views/matchday`, Kopfzeile, Vorstand, Jugend (Standard), Halle
   (Auflagen), Meldungen (`config/news.ts`, Texte in `transition.ts`).
4. **Bänder:** Ist jedes Band auf `saison-del.md`, `statistik-del.md` oder eine Entscheidung E4.x zurückführbar? Passt die
   **Definition der Messung** zur Definition der Quelle (z. B. Niederlagenserie nur Hauptrunde, Niederlagen nach Verlängerung,
   Serien ab Viertelfinale, je Staffel)? Trägt die geplante Laufgröße jede Zeile (z. B. „1 von 10 Saisons“)?
5. **Messweg:** Hat jede Zeile mit Ziel einen Weg (Bericht, Standbild, Test)? Misst der Fühler, was die Zeile sagt?
6. **Querbezüge:** Welche Zeilen bedingen sich (z. B. Startwelt, Schlusslicht und Serien; Saisonziel und Vertrauen aus Schicht 3)?

## Was du nicht tust

Keine Läufe, keine Kalibrierung, keine Code-Änderung. Keine Bewertung, ob die Ziele „richtig“ sind.

## Ergebnis

`docs/t14-daten/abdeckung-schicht4-pruefung.md` nach `main`: **Fehlende Zeilen** (Fundstelle, warum sie zählt, Vorschlag) ·
**Lücken in vorhandenen Zeilen** · **Andere Schicht** · **Fazit in einem Satz**. Danach austragen und Matthias das Fazit kurz
berichten (Deutsch, knapp, mit Beispiel).
