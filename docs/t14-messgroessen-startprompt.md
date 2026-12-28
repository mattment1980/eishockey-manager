# Startprompt – Tests und Messgrößen überarbeiten (Stand 28.12.2026)

Du übernimmst im Projekt Pro Hockey Manager den Block **„Tests und Messgrößen“** zwischen T-14 Schicht 5 und Schicht 6. Erst wenn er fertig ist, beginnt Schicht 6 „Wirtschaft“ (Matthias 28.12.2026).

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen.
2. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`, `docs/t14-schicht5-freigabe.md`, `docs/t14-daten/S5-L8/auswertung.md`.
3. Im Backlog vollständig lesen: A-138, A-140, A-139, A-141, A-96, dazu A-89 und A-97.
4. Im Arbeitsstand eintragen, dann Matthias kurz sagen, was du vorhast.

## Stand

- **Schicht 5 online seit 28.12.2026** (`main` f6b9e180, Rücksprung `release/v1.59`), ohne zweite Gegenprüfung und ohne Abnahmelauf abgenommen.
- **Letzte Messung:** S5-L8, 4 Welten × 12 Saisons, Code 5a1d0237. Basis `docs/t14-daten/basen/schicht5.csv` (706 Zeilen); Krisen, Euphorie und Moral stehen nur in `S5-L8/schicht3.json`, die Regressionsprüfung liest sie noch nicht (A-89).
- **Rohdaten auf dem Laptop** (`C:\Users\regis\Documents\phm`): `hm-s5-5a1d0237/sim-ergebnisse/s5-l8` (dazu `s5-l8.tgz`) und `hm-s5-8c97f843/sim-ergebnisse/s5-l7`, mit Einzelwerten je Spiel, Woche und Spieler und dem Feld `extrem` (Extremwerte je Saison). **Neue Kennzahlen zuerst damit rechnen, statt neu zu simulieren.**

## Auftrag

| Schritt | Kennung | Inhalt |
|---|---|---|
| 1 | A-138 | Mechaniken auflisten, je Mechanik zwei bis drei Größen zum Überwachen vorschlagen (heute 733 Zeilen in `ziele.csv`, davon rund 445 mit Ampel) |
| 2 | A-140 | Ziele dazu neu festlegen, auch für Extremwerte, wo das sinnvoll ist; DEL- und DEL2-Werte vorher recherchieren |
| 3 | A-139 | Ergebnis je Lauf als Excel-Datei, eine Zeile je Test (Aufbau im Backlog entschieden) |
| 4 | A-141, A-89 | Testumgebung aufräumen, alle Zeilen in eine Regressionsprüfung |
| – | A-143 | Würfeltabelle eichen und Testgrenze neu begründen (steht noch auf dem K-22-Stand) |
| 5 | A-96 | Tests beschleunigen (`check:full` zuletzt 18 Minuten in der Cloud) |

Die Reihenfolge ist ein Vorschlag; Matthias entscheidet Block für Block.

## Was Schicht 5 gelehrt hat

- **Durchschnitte verstecken Ausreißer:** Das Trainergehalt stieg im Schnitt von 88 auf 100 T€, der Höchstwert auf 948 T€. Erst die Extremwerte haben das Trainerkarussell gezeigt.
- **Zusammenhang ist keine Ursache:** Das Karussell sah wie die Ursache der Krisen aus und war es nicht. Vor einem Lauf festlegen, welches Ergebnis die Vermutung widerlegt.
- **Vier Welten sind grob:** Die Krisen-Quote schwankt um ±7 Punkte. Ein Ziel, das ein Lauf nicht auflösen kann, taugt nicht als Ampel.
- **Fehlalarme durch Werte ohne Wirkung:** Beispiel Mäzenstimmung bei Vereinen ohne Mäzen. Nur messen, was im Spiel wirkt.

## Danach: Schicht 6

Offen aus Schicht 5: Start im Minus und Krisen (O-122; 42 % der im Minus gestarteten Vereine kippen, sonst 7 %; erster Prüfpunkt A-124, `planFloor`), Absteiger in Liga 3 (O-131), Verluste, Auslastung, Aufsteiger (O-126). Vorher Schicht 6 neu planen (`docs/t14-laufplan.md`). Schalterabbau K22, LEAGUE_T14 und Markt aufräumen (A-93, A-85, A-86): Zeitpunkt mit Matthias klären.

## Grenzen

- Keine Simulation ohne Ja von Matthias, vorher Ziel und kleinsten sinnvollen Umfang nennen.
- Der Block ändert nur Messung und Tests, nicht das Spiel: Der Fingerabdruck bleibt gleich (`pnpm check:full --umbau`).
- Kein Code nach `main` ohne sein „Deploy“; Doku darf direkt nach `main`.
- Kurz und einfach, mit Beispiel; ein Punkt nach dem anderen; bei Entscheidungen Situation, Problem, Lösungen, Empfehlung.
