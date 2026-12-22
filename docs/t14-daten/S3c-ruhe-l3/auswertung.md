# Lauf 3 – ohne und mit KI-Eingriffen (T-14 S3 Punkt 5, 22.12.2026)

Laptop 10:02–11:12, Code `t14-runde` 875d84d, 8 Welten (2026–2033) × 8 Saisons.

## Gültigkeit
- **Ohne KI: gültig**, alle Dauerprüfungen ohne Befund – vollständige Baseline mit E3.50 und E3.53 (Kapitän, Definition der Unruhestifter).
- **Mit KI: nur die Saisons 2027–2029 verwendbar.** Ein Fehler in der neuen Trainerregel (E3.53, „Neuer Besen“ wirkt Jahre später erneut, nach drei Jahren mit ungültiger Moral) verfälscht alle Welten, frühestens ab Saisonstart 2030. Behoben in ab9e01d. Vor 2030 kann der Vertrauensvorschuss vereinzelt doppelt gewirkt haben; Zahl unbekannt.
- `bericht.md`, `p25.md`, `t10.md`, `schicht3.md` enthalten für den Stand mit KI die verfälschten Saisons: **Spalten mit KI dort nicht verwenden.**

## Ergebnis 2027–2029 (vorläufig), Liga 1/2/3

| | ohne KI | mit KI | Ziel | Urteil |
|---|---|---|---|---|
| Ruhe Ø | 15/8/3 | 25/19/14 | höchstens 5 neben der Baseline | verfehlt (+10/+11/+11) |
| Fanstimmung Ø | 54/54/51 | 62/61/59 | – | Hauptgrund |
| Vertrauen Ø | 65/60/57 | 66/61/60 | – | kaum verändert |
| kippende Vereine je 14 und Saison | 1,1/1,0/1,6 | 0,0/0,2/0,5 | 1–2 | verfehlt |
| Vereine mit Euphorie je 14 | 3,9/2,8/2,2 | 5,8/4,0/3,1 | – | mehr |
| Euphorie ab 40 / 60 Spielwochen | 8/4 % | 14/7 % | 10/5 % | verfehlt |
| Krise in % der Vereins-Saisons: gut / mittel / schwach geführt | 8/9/10 | 1,8/2,6/1,6 | gut deutlich besser | kein Unterschied |
| erholt zum Saisonstart | 14 % (100 Fälle) | 12 % (17 Fälle) | 70 % | zu wenige Fälle |
| Trainerwechsel je Liga und Saison | – | 1,5/2,4/2,4 | erwartet 1–4 | wie erwartet |

Ohne KI über alle 7 gezählten Saisons: Ruhe 15/9/2, kippend 1,0/1,2/1,8, erholt 16 % (214 Fälle), Euphorie ab 40/60 Wochen 10/4 %, Krise 4/1 %. „Erholt“ hier vor dem 1. Spieltag gemessen, in `hochphasen.ts` in der ersten Spielwoche; die 35 % dort sind nicht vergleichbar.

Trennungen von Unruhestiftern 0,1 je Liga und Saison, Kapitänswechsel 0,4–0,7, Ehrungen 0–0,2, Benefizspiele/Kindertage 1,5–3,5.

## Nicht geprüft
Vollvergleich aller Zielzeilen für den Stand mit KI (erst nach einem neuen Lauf); Wirkung einzelner Maßnahmen; Abfindungen im Sommer.

## Nachprüfung: Was treibt den Anstieg? (22.12.2026)
- **Schnitt:** Fans rund +6/+6/+7 von +10/+11/+11 (gerechnet aus Δ Fanstimmung × Gewicht), Vorstand +1/+1/+2, Kabine +1/+2/<1, Rest nicht zuzuordnen.
- **Krisen:** Wochenwerte ohne KI um +7 verschoben ergeben 0,9/0,7/1,0 kippende Vereine statt 1,1/1,0/1,6; mit KI gemessen 0,0/0,2/0,5. Die Fans erklären also nur etwa 18 %/33 %/55 % des Rückgangs. In Kipp-Phasen ohne KI drücken Vorstand (−32) und Kabine (−17), Fans −7 (Lauf 1, Welt 11).
- **Verdacht:** Vertrauensvorschuss beim Trainerwechsel (nicht belegt).

## Diagnoselauf (Ja von Matthias, 22.12. 11:30)
Ziel: Wie viel Schnitt kommt von Fan-Aktionen ohne Anlass, wie viele Krisen verhindert der Vertrauensvorschuss?
Code e0c3f07, Laptop, Ordner `hm-t14l3-875d84d` mit überschriebenen Dateien (Fehlerbehebung, zwei Prüfvarianten, Rohdaten), Welten 2026–2029 × 4 Saisons (3 gezählt), `ruhe-zerlegung.ts`:
1. `ki`: KI wie in Lauf 3, Fehler behoben · 2. `anlass`: dazu `EVT.AI_TERMIN_CHANCE` 0 (auch der zufällige Teamabend), kein Fan-Tag im Derby · 3. `ohne`: dazu `COACH_CHANGE.TRUST_SHARE` [0, 0].
Vergleich ohne KI: dieselben Welten aus Lauf 3. Kein Vollvergleich aller Zielzeilen (nur Diagnose, keine Freigabe).
Erwartung vor dem Lauf: Stand 2 Ruhe −4 bis −6 gegen Stand 1, Krisen kaum mehr; Stand 3 deutlich mehr Krisen, falls der Vorschuss der Grund ist.

### Ergebnis (11:33–11:57, `diagnose/`; Saisons 2027–2029, Liga 1/2/3)
| | ohne KI (Lauf 3) | 1 `ki` | 2 `anlass` | 3 `ohne` |
|---|---|---|---|---|
| Ruhe Ø | 13/8/4 | 26/19/14 | 22/13/8 | 21/12/8 |
| Fans Ø | 54/54/51 | 62/62/60 | 56/56/54 | 57/56/54 |
| kippende Vereine je 14 | 1,3/0,9/1,5 | 0/0,2/0,4 | 0,3/0,3/0,5 | 0,1/1,0/0,8 |
| kippende Vereins-Saisons, Summe (je Welt) | 61 (19/11/13/18) | 11 (0/4/3/4) | 20 (7/2/6/5) | 31 (12/7/5/7) |
| Vereine mit Euphorie je 14 | 3,6/3,2/2,3 | 5,8/4,4/3,1 | 4,9/2,7/2,2 | 4,5/3,6/2,7 |
| Ruhe vor Trainerwechsel → nach 6 Wochen | – | −16 → −15 | −19 → −20 | −20 → −30 |

Fans aus Ereignissen je Vereins-Saison: +18…+24 → +8…+11 (Welten 2026/2027). Stand 1 trifft Lauf 3 mit KI (Ruhe 25/19/14, Kipper 10): die Fehlerbehebung ändert 2027–2029 kaum etwas.
- Aktionen ohne Anlass: 3/7/6 Punkte Ruhe, dazu 9 der 50 verschwundenen Kipper. Erwartung beim Schnitt getroffen (−4 bis −6), Krisen nahmen stärker zu als erwartet.
- Vertrauensvorschuss: 11 weitere Kipper, fast keine Wirkung auf den Schnitt. Rest (30 von 50): übrige KI-Maßnahmen, nicht zerlegt.
- Unsicher: Summen über 4 Welten; Abstand 20 → 31 knapp über dem Zufall, je Liga nicht belastbar (L1 4 → 1, L2 4 → 12). Stützend: Verlauf nach dem Trainerwechsel.
- Erholt zum Saisonstart: 2 von 6 / 4 von 10 / 4 von 14, nicht bewertbar.

**Nicht geprüft:** übrige Zielzeilen; Führungsqualität (gut/schwach geführt); Einzelwirkung der übrigen Maßnahmen; Fan-Termine und Fan-Tag getrennt; der zufällige Teamabend fiel mit weg.

### Werte in den einzelnen Krisen (Frage von Matthias, 12:02; `diagnose/krisen-einzeln.txt`)
Rohwerte, Mittel über die Wochen der Krise (Ruhe < −40, ≥ 6 Wochen). Median Fans/Vorstand/Kabine: `ki` 45/19/−7 (11 Phasen), `anlass` 43/26/−8 (21), `ohne` 46/22/−11 (33); alle Vereinswochen im Stand `anlass` 55/61/+6. Größter Druck auf die Ruhe: Vorstand in 9 von 11, 18 von 21, 29 von 33 Krisen.

### Tabellenplatz am Saisonende, Siege und Niederlagen (Frage von Matthias, 12:09)
- Lauf 3 ohne KI, Welten 2026–2029, 61 Krisen (`diagnose/krisen-platz-ende.txt`: Liga, Endplatz, von, Saisonziel, Stärkerang, Punkte je Spiel, Woche des Beginns, Dauer, Welt, Saison, Verein). L1/L2: 27 Krisen, 12 mindestens 3 Plätze hinter dem Ziel, 9 um 1–2, 6 im Soll. Platz beim Eintritt nicht gespeichert; Liga 3 zählt beide Gruppen zusammen.
- Siege/Verlängerung/Niederlagen aus dem Baseline-Lauf (Welten 11–18, 161 Krisen, `diagnose/krisen-siege.txt`): bis zum Beginn 8,0/5,9/16,8, letzte 10 Spiele davor 1,9/1,6/5,3 (Rest: weniger als 10 Spiele), in der Krise 4,2/3,3/10,1.
