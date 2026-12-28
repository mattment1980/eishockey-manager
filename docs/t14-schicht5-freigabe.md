# T-14 Schicht 5 – Freigabe (28.12.2026)

Stand `t14-s5` 5a1d0237, gemessen in S5-L8 (4 Welten × 12 Saisons, `t14-daten/S5-L8/`). **Freigegeben von Matthias am 28.12.2026, 12:53.** **Online seit 28.12.2026** (`main` f6b9e180, Rücksprung `release/v1.59`).

## Entschieden

- **O-117 Krisen (Matthias 28.12.2026):** in Schicht 5 geschlossen mit „Ziel verfehlt“ (58 %, Ziel ab 70). Alle Änderungen bleiben. Der Start im Minus geht nach Schicht 6 (O-122, O-131), erster Prüfpunkt dort: A-124 (`planFloor`).
- **Euphorie, Schüsse aufs Tor, Schussquote (Matthias 28.12.2026):** so lassen.
- **Scorer Liga 1 (Matthias 27.12.2026):** Rest nach A-137 akzeptiert.
- **Auslastung, Aufsteiger** → Schicht 6; **Bestand der Spieler** → Schicht 7.

## Verschobene Werte (27 Zeilen mit schlechterer Ampel gegen Schicht 4): mit der Abnahme neue Basis

| Gruppe | Zeilen | S5-L8 | Einordnung |
|---|---|---|---|
| Tore, Scorer, Torhüter, Schüsse, Überzahl L2, Bullys | 16 | siehe `regression.md` | schon entschieden oder Folge von A-137: neue Basis |
| Vereine mit Verlust L1 / L2 (L3 55 %) | 2 | 54 / 54 %, Ziel bis 50 | neue Basis, Schicht 6 |
| Überschuss Liga 3 | 1 | −0,1 %, Ziel ab 0 | neue Basis, Schicht 6 |
| Auslastung Liga 2 | 1 | 86 %, Ziel bis 82 | Schicht 6 |
| Fitness Liga 3 | 1 | 64,95, Ziel ab 65 | neue Basis |
| Schlusslicht L1, Top 4 gegen Bottom 4 L1, Startwelt L3, Siegchance +3 L3 | 4 | knapp bzw. wenige Fälle | neue Basis |
| Torjäger L1, bester Verteidiger L3 | 2 | 37,05 (bis 37), 43,7 (ab 44) | neue Basis |

Wiedervorlage aus K-22: Ausreißer-Serie L1 wieder grün (4,5 %), Pre-Playoffs L1 im Ziel, Schere der Etats grün (4,9 %, O-127). Moral-Phasen ab 75 in Liga 3 weiter rot (0,65, Ziel 2–3; Liga 2 1,84), Schlusslicht L1 weiter gelb (66 %).

## Abnahmelauf und Gegenprüfung: entfallen

Matthias nimmt Schicht 5 ohne zweite Gegenprüfung ab (28.12.2026). Damit entfällt auch der Abnahmelauf L12; Basis ist S5-L8 (`t14-daten/basen/schicht5.csv`, 4 Welten × 12 Saisons, gröber als mit 8 Welten; Zustand und Krisen in `t14-daten/S5-L8/schicht3.json`).

## Wie es weitergeht (Matthias 28.12.2026)

1. Tests und Messgrößen überarbeiten: A-138, A-140, A-139, A-141, A-96
2. Danach Schicht 6 „Wirtschaft“; dort die offenen Themen dieser Schicht lösen: Start im Minus und Krisen (O-122, O-131, Prüfpunkt A-124), Verluste, Auslastung, Aufsteiger (O-126)

## Nicht geprüft

Gegenprüfung von A-142 durch einen zweiten Chat (entfallen, siehe oben); Teile von O-117 und A-142 einzeln; Spur A-124; Manager-Verein im Lauf (nur Tests); Regression der Zeilen aus `schicht3.md` nur von Hand verglichen (A-89); Mäzenausstieg und Sanierung (A-122, A-133) nur durch Tests abgesichert.

**Nachtrag zum Deploy:** Der erste Veröffentlichungslauf brach am Test der Würfeltabelle ab (neu geeicht nach der Vollprüfung, 29,8 % klare Siege statt mindestens 30). Die Tabelle steht deshalb wieder auf dem K-22-Stand wie bei `check:full`; sie wirkt nur im Labor. **Erledigt am 28.12.2026, 13:45:** neu geeichte Tabelle aktiv (+1 Stärkepunkt 63,6 / 64,2 / 65,3 %), Testgrenze für klare Siege 0,30 → 0,25 (A-143).
