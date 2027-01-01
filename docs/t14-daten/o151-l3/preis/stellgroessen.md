# Preisdrift Stärke 9 und 10: Einflussgrößen, Engpass, Stellgrößen

1.1.2027 · kein neuer Lauf. Daten: 20 Weltläufe × 12 Saisons (`o151-l3` 8, `o151-l2`, `beides`, `vorher` je 4), 25 Weltjahre mit vollständiger Abschlussliste und rund 40 gespeicherte Weltstände aus dem Code von `o151-l2`. Gemessen: Basispreis deutscher Feldspieler von 24 bis 30 im September.

## 1. Korrelation

r mit der jährlichen Preisänderung, 180 Weltjahre; erst innerhalb der Welten, dann zusätzlich ohne gemeinsamen Zeittrend. Nur wer beide Prüfungen besteht, gilt als belastbar.

| Einflussgröße | Stärke 9 | Stärke 10 | Urteil |
|---|---|---|---|
| alle Abschlüsse zusammen | +0,84 / +0,77 | +0,52 / +0,63 | belastbar (rechnerisch der Weg zum Preis) |
| **Abschlag bei Abschlüssen Mai bis August** | **+0,68 / +0,55** | **+0,34 / +0,42** | belastbar |
| Aufschlag bei Abschlüssen Oktober bis April | +0,59 / +0,45 | +0,47 / +0,44 | belastbar |
| Abschlüsse mit mehreren Bietern | +0,71 / +0,63 | +0,53 / +0,51 | belastbar |
| **weniger Spieler, die ohne Angebot gehen** | +0,63 / +0,38 | +0,34 / +0,32 | belastbar |
| Bestand Stärke 9–10 | −0,50 / −0,02 | +0,19 / +0,13 | nur Zeittrend |
| Kaderstärke Liga 3 | −0,37 / +0,20 | +0,17 / +0,08 | nur Zeittrend |
| Spielerbudget Liga 3 | −0,26 / +0,19 | +0,20 / +0,08 | nein |
| Geld je Stärke Liga 3 | +0,24 / +0,01 | −0,01 / +0,01 | nein (zwischen den Regelständen +0,71 / +0,58) |
| ungenutztes Budget Liga 1 bis 3, Kadergröße, Konten, Zugänge aus Akademie und Ausland, Karriereenden | alle unter 0,25 ohne Zeittrend | ebenso | nein |

36 Größen geprüft (`screen.py`, `fin.py`); bei so vielen sind einzelne Werte um 0,2 Zufall.

## 2. Zerlegung: zwei Lecks

Abweichung vom Basispreis in Punkten je Jahr; rund die Hälfte davon wird zur Preisänderung (`YEAR_SHARE` 0,5). 25 Weltjahre, Stand `o151-l2`.

| | Stärke 9 | Stärke 10 | Stärke 11 | Stärke 12 |
|---|---|---|---|---|
| über Preis | +4,8 | +5,2 | +4,3 | +5,0 |
| unter Preis | −4,5 | −4,5 | −3,4 | −3,1 |
| **ohne Angebot gegangen** (zählt mit −25 %) | −0,9 (4 % der Fälle) | **−2,8 (12 %)** | −1,3 (6 %) | −0,3 (1 %) |
| Summe | −0,6 | −2,1 | −0,4 | +1,4 |

Damit ist auch Stärke 10 erklärt: Der „Rest“ der ersten Zerlegung sind die Spieler ohne Angebot. Im Juli schließen 37 % (Stärke 9) und 39 % (Stärke 10) ab, bei 11 und 12 nur 15 bis 16 %.

## 3. Engpass: Plätze werden bis zum 1. Juli blockiert

| Stand | Spieler je offenem Platz, Stärke 9 / 10 / 11 / 12 |
|---|---|
| April | 1,9 / 1,7 / 1,3 / 1,4 |
| Juli | **4,7 / 3,9** / 1,7 / 2,0 |

Warum bleiben Plätze im April offen? Kaufrunde aller KI-Vereine auf zehn April-Ständen:

| Grund | Platz Stärke 9 | Platz Stärke 10 |
|---|---|---|
| Passender Spieler da, aber für den Plan zu teuer („Budget“) | 55 % | 55 % (davon 86 % Liga 3) |
| Breite wartet, bis das Gerüst steht | 40 % | 34 % |
| Gebot oder Absage | 5 % | 10 % |

Der Plan verlangt Spieler, die der Verein nicht bezahlen kann. Bis zum 1. Juli (`SLOT_PLAN.MUST_FROM`) hält er daran fest; erst dann passt er die Plätze an das Geld an. Solange das Gerüst klemmt, wartet auch die Breite. Inzwischen sinken die Forderungen seit März um 5 % je Monat. Am 1. Juli wird der Stau auf einmal gelöst: viele Spieler, wenige Plätze, niedrige Forderungen.

## 4. Stellgrößen

Wirkung statisch geschätzt, ohne Rückwirkung auf die Gebote; grob.

| Stellgröße | 9 | 10 | Nebenwirkung | Urteil |
|---|---|---|---|---|
| **`SLOT_PLAN.MUST_FROM` 1. Juli → 1. Mai** | rund +0,6 %/J | rund +0,3 %/J | nur KI; schwächere Pläne in Liga 3, weniger Schnäppchen; Mai liegt außerhalb der notierten Spanne (15.6. bis 15.7.) | **1. Wahl**, löst den Engpass |
| **`BASE_PRICE.FLOOR` 0,75 → 0,80** | rund +0,2 | rund +0,3 | alle Spieler, auch beim Manager; kleinster Basispreis 16.000 → 15.000 €; Nachschub im Sommer reagiert stärker (`transition.ts`) | **2. Wahl**, trifft das zweite Leck |
| `EXPIRING_FROM_MONTH` März → Mai | + | + | Vereine warten länger, der Stau bleibt | Ersatz |
| `ASK_DROP` 5 → 4 % | + | + | wirkt auf alle, Stau bleibt | nein |
| `YEAR_SHARE` 0,5 → 0,3 | bremst | bremst | verdeckt nur, Markt reagiert träger | nein |
| weniger 9er und 10er aus Akademien | nicht belegt | nicht belegt | ändert die ganze Welt | nicht für den Preis |
| Gehaltsbudget Liga 3 erhöhen | nicht belegt | nicht belegt | Wirtschaft aller Vereine | nein |

## 5. Genauer nachgesehen (1.1., 13 Uhr): kleine Lücke, große Wirkung

- **Die Pläne liegen kaum über dem Geld.** Im April brauchen 66 bis 71 % der Vereine mit offenen Plätzen keine Absenkung, 20 bis 32 % genau eine Stufe (0,25). In Liga 3 schließen 8 % (April) bis 14 % (Juli) die Lücke auch mit 4 Punkten nicht.
- **Trotzdem klemmt es**, weil für jeden offenen Platz das „von“ zum vollen Basispreis zurückgelegt wird. Für den einzelnen Platz bleibt dann kaum mehr als der Preis eines um 0,5 schwächeren Spielers.
- **`MUST_FROM` steuert zwei Regeln:** A = Plan ans Restgeld (`standing`), B = Pflichtplätze mit dem besten Bezahlbaren (`planRound`). Beide gelten ab dem Stichtag in jeder Kaufrunde neu. Neue Gebote an Feldspieler je Weltstand in einer einzigen Kaufrunde:

| | heute | nur A | nur B | A und B |
|---|---|---|---|---|
| April (10 Stände) | 8 | 88 | 114 | 149 |
| Mai (9) | 68 | 141 | 157 | 200 |
| Juni (7) | 57 | 95 | 106 | 124 |

- **Spieler unter Stärke 11 entscheiden spät:** 75 bis 115 Tage Bedenkzeit, spätestens 24. Juli (`DECISION`). Ein Gebot im Mai führt also oft erst im Juli zum Abschluss, aber zum Preis vom Mai: Mit offenem Gebot sinkt die Forderung nicht weiter.
- **Vorschlag Matthias:** eigenes Datum für A (1. Mai), B bleibt am 1. Juli. Gleitende Dringlichkeit erst, wenn B nach dem 1. Juli noch viele Plätze füllen muss.

## Wer liest die Werte

| Wert | Stelle | Folge | Kennzahl |
|---|---|---|---|
| `MUST_FROM` | `club/planMarket.ts` `standing` (Platzplan ans Restgeld) | Pläne früher schwächer, Gerüst früher voll | Kaderstärke, Abschlüsse Juli/August, Preisdrift |
| | `club/planMarket.ts` `planRound` (Pflichtplätze) | Mindestbesetzung früher mit dem Besten bezahlbaren | dünne Positionen, fremde Positionen |
| `FLOOR` | `market/pricing.ts` | tiefste Forderung | Abschlüsse unter 80 %, Spieler ohne Verein |
| | `market/basePrice.ts` `minBasePrice` | kleinster Basispreis | Preis Stärke 7 und 8 |
| | `data/transition.ts` | Nachschub im Sommer | Zugang Nachschub, Bestand |

## Nicht geprüft

- Wirkung der Stellgrößen im Spiel; die Zahlen sind Schätzungen
- ob frühere Käufe Spieler der Stärke 10 häufiger ohne Verein lassen (schwächere Pläne in Liga 3)
- Engpass auf Ständen von `o151-l3`; die gespeicherten Welten stammen aus `o151-l2` (Kaufplan gleich, nur die letzte Runde anders)
