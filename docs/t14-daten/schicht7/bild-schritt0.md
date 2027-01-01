# Schicht 7, Schritt 0: eigenes Bild und Prüfung des Startauftrags

1.1.2027 · Keine Saison simuliert, kein Spielcode geändert. Drei Arten von Aussagen: **Beleg** = Code oder vorhandene Laufdaten, **Rechnung** = Überschlag aus belegten Zahlen, **Schluss** = daraus abgeleitet, nicht gemessen.

> **Nachtrag 1.1.2027:** Das Bild unten ist einseitig auf die Akademie gerichtet. Mit der alten Bietregel stieg der Preis der Stärke 9 und 10 um 0,9 / 1,3 % je Jahr, obwohl der Bestand ähnlich wuchs (431 → 500): Überhöhte Gebote stützten ihn. Stärke-Drift, Stars und Konten stiegen ebenfalls erst mit B-66/O-151 über das Ziel. Der Wert 8,5 ist eine Option, kein Plan. Maßgeblich sind die Zielgrößen in `zielgroessen.md`.

## 1. Zusammenhang

Akademie → Übernahme und Auslese → Entwicklung → Bestand je Stärke → Plätze und Geld der Vereine → Preis.

- **Plätze sind fest:** 54 Vereine × 25 = 1.350. Mehr gute Spieler verdrängen schwächere (unter Stärke 8: 416 → 225).
- **Der Preis ist das Ventil:** Das Geld wächst nicht mit dem Angebot, also fällt der Preis je Spieler.
- **Engpass** ist die Aufnahme in Liga 3 und 2: im Juli 4,7 / 3,9 Spieler der Stärke 9 / 10 je offenem Platz, bei 11 und 12 nur 1,7 / 2,0 (`o151-l3/preis/stellgroessen.md`).

## 2. Ursachen

### A. Stärke 9: zu viele Spieler

| Warum? | Antwort | Nachweis |
|---|---|---|
| Preis fällt 1,1 % je Jahr | Abschlüsse liegen im Mittel 5,9 Punkte unter dem Basispreis | Beleg, Sommertest |
| Warum darunter? | Überangebot: 20 % weniger freie Spieler heben die Abschlüsse um 4,4 ± 2,1 Punkte | Beleg, 11 Sommer |
| Warum Überangebot? | Bestand 9–10 wächst 443 → 538 in sieben Saisons = +13,6 je Jahr | Beleg |
| Warum wächst er? | Zugang 65 je Jahr (39 von unten, 12 von oben, 14 neu); von den 39 kommen 69 % = 27 aus der Akademie | Beleg, nur Welt 2028 |
| Warum landen sie bei 9–10? | Die 60 Talente, die bleiben, haben Potenzial 10,5; ab 24 stehen 61–66 % bei 9–10 | Beleg |
| Warum 10,5? | **Nicht eingestellt.** Eingestellt sind 9,5 ± 1,1 (`ACADEMY.POT_MEAN`, `POT_SD`), dazu 3 % Ausnahmetalente. Von rund 200 bis 230 Kandidaten bleiben 60 | Beleg (Code) |

**Grundursache (Schluss):** Startwelt und Akademie wurden getrennt gesetzt (S-01, 3.12.2026: „Zahlen zunächst als Vorschlag“) und nie aufeinander abgestimmt. Die Startwelt läuft deshalb auf ein anderes, stärkeres Gleichgewicht zu.

**Rechnung zur Auslese:** Zieht man je Verein vier Talente aus 9,5 ± 1,1 und behält das beste, kommt im Mittel 11,0 heraus; die besten 60 von 232 mit Schätzfehler ergeben 10,8. Gemessen 10,5. Gegenprobe Liga 3: Übernommen wird dort nur ab geschätztem Potenzial 11,0 (`youth.ts`, `v >= 110`, feste Zahl in der Logik). Rechnung 0,52 Übernahmen je Verein und Sommer, gemessen 0,50 (S6-L2).

**Folge für den Hebel:** Um das Wachstum zu stoppen, müssen 13,6 von 27 Akademie-Zugängen wegfallen, also die Hälfte.

### B. Stärke 10: eine andere Ursache

| Warum? | Antwort | Nachweis |
|---|---|---|
| Preis fällt 1,0 % je Jahr | Summe der Abweichungen −2,1 Punkte: +5,2 über, −4,5 unter Preis, −2,8 ohne Angebot | Beleg, 25 Weltjahre |
| Was wäre ohne die dritte Zahl? | +0,7 Punkte, der Preis stiege | Rechnung |
| Wie viele Spieler sind das? | 13,2 % von 33,9 = 4 bis 5 je Sommer und Welt | Rechnung aus Sommertest |
| Warum bekommen sie kein Angebot? | Passende Plätze bleiben offen, weil der Spieler für den Plan zu teuer ist (55 %), davon 86 % in Liga 3 | Beleg, April-Stände |
| Liegt es am Bestand? | Kaum: Zahl der 10er 213 (April 2027) gegen 171 (Endwelten) | Beleg |

**Schluss:** Die Akademie allein reicht bei Stärke 10 wahrscheinlich nicht. Mit 20 % weniger freien Spielern ist die Wirkung nicht gesichert (+2,1 ± 2,9), erst mit 40 % (+4,1 ± 1,9). Wer die 4 bis 5 Spieler sind (Alter, Position, Gehaltsforderung), ist nicht ausgewertet.

### C. Talente hängen in Liga 3 fest

Von 221 Spielerjahren an der Grenze steigen 59 auf (27 %).

1. **Vertrag läuft weiter (Beleg):** 111 von 221 (50 %) bleiben trotz Wunsch, weil niemand einen Spieler unter Vertrag holen kann (`availability`: nur auslaufende Verträge). Selbst wenn jeder mit auslaufendem Vertrag aufstiege, wären es 110 von 221 = 50 %.
2. **Liga 3 bietet zuerst (Code belegt, Häufigkeit nicht gemessen):** Für einen Drittligisten (Schnitt 8,6) ist ein 9,5er ein Platz der ersten Reihe (Ziel 9,6) und damit „Gerüst“, er bietet ab November. Für einen Zweitligisten (Schnitt 10,2) ist er dritte Reihe (Ziel 9,2), also „Breite“. Die wartet bei Neuzugängen, bis das Gerüst steht (L86). In Liga 2 sind am letzten Spieltag erst 85 % der elf Gerüstplätze belegt, im Schnitt fehlen 1,6. Der Spieler entscheidet aber 75 bis 115 Tage nach dem ersten Angebot, also von Mitte Januar bis Ende Februar.
3. **Die Rolle wiegt den Wunsch auf (Code belegt, Häufigkeit nicht gemessen):** Der Wunsch nach oben zählt bei Jungen 0,37. Jede Rollenstufe zählt 0,165. Star in Liga 3 gegen Ergänzung in Liga 2 sind bis zu drei Stufen = 0,50.
4. **Widerspruch im Code (Beleg):** Die Entwicklungsgrenze liegt bei 9,5, als „Spieler für Liga 2“ gilt er erst ab rund 9,9 (`FIT_L2` 0,8 auf der Gehaltskurve). Dazwischen fehlt der Abzug für eine zu tiefe Liga.

### D. Spieler ab 13

86 → 127. **Grundursache (Beleg Code, Rechnung):** `STRONG_IMPORTS` setzt freie Lizenz gleich Bedarf. Liga 1 hat 154 Lizenzen, belegt sind im Schnitt 9,6 je Verein = 134. Rund 20 bleiben immer frei, × 0,8 = bis zu 16 neue starke Ausländer jeden Sommer, abzüglich passender Vereinsloser. Gemessen 110 in acht Jahren = 14 je Jahr. Der übrige Nachschub fragt dagegen den Markt (`dealSignal`), dieser nicht.

## 3. Überschlagsmodell für den Hebel Akademie

Jahrgangsmodell (`ueberschlag.py.txt`): Zugang, Wachstum, Altern, Grenze Liga 3, feste Zahl an Plätzen. Kein Markt, kein Geld. An die gemessenen Werte angepasst, die Übereinstimmung ist also **kein unabhängiger Beweis**. Es taugt für Richtung und Größenordnung.

| | gemessen | Modell |
|---|---|---|
| Bestand 9–10, Saison 5 → 12 | 443 → 538 | 452 → 564 |
| davon 9 / 10 am Ende | 371 / 171 | 389 / 175 |
| Anteil Akademie | 63–66 % | 62 % |
| Liga 3 mit Luft | 115–146 | 138 |
| ab 13 (Abweichung!) | 127 | 160 |
| Durchschnitt (Abweichung!) | 9,7 | 10,0 |

Zuwachs 9–10 je Jahr, Saison 5 bis 12, in vier verschiedenen Einstellungen des Modells:

| Variante | Zuwachs je Jahr | Urteil |
|---|---|---|
| heute | 16 / 19 / 24 / 20 | |
| Anker 9,5 → 9,0 | 7 / 11 / 17 / 14 | bremst nur |
| **Anker 9,5 → 8,5** | **−2 / 1 / 7 / 5** | stoppt fast ganz |
| nur breiter (1,1 → 1,5) | 15 / 18 / 24 / 17 | praktisch ohne Wirkung |
| Anker 9,0 und breiter | 10 / 14 / 20 / 15 | breiter hebt die Hälfte des Gewinns auf |
| 45 statt 60 Talente | 11 / 13 / 17 / 15 | Lücken füllt der Nachschub |
| mehr Talente steigen auf | 15 / 18 / 20 / 19 | Bestand fast gleich, rund 5 % mehr 10er (eine Einstellung 18 %) |
| Grenze Liga 3 auf 10,0 | 15 / 18 / 22 / 18 | macht aus 9ern 10er |

**Plateau:** Ohne Eingriff steigt der Bestand im Modell bis etwa Saison 20 und bleibt dann stehen, rund 18 bis 21 % über Saison 12. Grund: Erst dann sind alle Startspieler durch Akademiespieler ersetzt. Ein Lauf über 12 Saisons endet mitten im Übergang.

**Warum breiter nicht hilft:** Die Vereine behalten die Besten. Mehr Streuung macht genau diese besser.

## 4. Nebenwirkungen des Wegs über die Akademie

| Wirkung | Zahl | Art |
|---|---|---|
| Liga 3 übernimmt kaum noch eigene Talente, weil die Schwelle 11,0 stehen bleibt | 0,50 → 0,18 je Verein und Sommer; Eigengewächse heute 1,06 bei Ziel ab 1 | Rechnung |
| Weniger Talente auf Niveau der Liga 1 (Potenzial ab 11,7) | 5,5 → 3,2 % eines Jahrgangs | Rechnung |
| Akademie lohnt sich noch weniger | Ertrag zu Kosten heute 0,68 / 0,50 / 0,16 | Beleg heute, Richtung Schluss |
| Trifft auch den Manager | `drawPotential` gilt für alle; Entscheidung S-01: Anker für alle gleich | Beleg |
| 11–12 schrumpft etwas weiter | heute 0,90 bei Grenze 0,85; Modell −0,03 bis −0,10 | Rechnung |
| Weltstärke steigt weniger (erwünscht) | heute +0,38 bei Grenze 0,3; Modell −0,2 | Rechnung |
| U23-Pflicht | heute 0,1 / 0,3 % Platzhalter, Ziel bis 2 | Beleg, Folge offen |

Ausnahmetalente (3 %) bleiben unverändert, sie haben eine eigene Ziehung.

## 5. Prüfung des Startauftrags

| Aussage im Auftrag | Urteil |
|---|---|
| Überangebot drückt den Preis | stimmt, bei 9 gesichert, bei 10 erst ab 40 % weniger |
| „Talente kommen mit Potenzial um 10,5 und wenig Streuung“ | stimmt als Messung, ist aber Ergebnis der Auslese, keine Stellschraube |
| Backlog O-99: „niedriger **und breiter**“ | widerspricht der Rechnung: nur niedriger |
| Bestand und Preis als ein Ziel | nicht gleichwertig: Steht der Bestand ab Saison 5 still, sind im Schnitt der Saisons 5 bis 12 nur 9 % weniger Spieler da. Grob umgerechnet −0,6 (Stärke 9) und −0,7 (10), knapp unter dem Ziel −0,5; am Ende des Laufs rund 0 und −0,4 |
| Talente, Grenze und Ausländer als Unterpunkte von „Jugend“ | vier verschiedene Ursachen, getrennt behandeln |
| Schritt 4: kleiner Test auf gespeicherten Welten | geht für Kaufregeln, nicht für die Akademie: Ein Talent mit 8,0 braucht rund drei Jahre bis Stärke 9 |
| Konto der Reichen als Ziel | kein Schritt im Ablauf, und O-152 sagt „nichts bauen“. Weniger starke Ausländer könnten das ungenutzte Budget (10,7 %) sogar erhöhen |
| Fehlt | Plateau oder Dauertrend (Testkonzept Frage 1), lohnt die Akademie (Frage 2, I-44), Halle, Gelände und Legenden über die Jahre (Frage 3) |

## 6. Nicht geprüft

- Ob Zweitligisten den Talenten in Liga 3 tatsächlich zu spät oder gar nicht bieten (C2, C3). Im Code belegt, Häufigkeit offen; die Gebotslisten des Sommertests liegen auf dem Laptop.
- Wer die 4 bis 5 Spieler der Stärke 10 ohne Angebot sind.
- Wirkung eines niedrigeren Ankers auf Gehälter, U23-Pflicht, Kooperationen und Extremstrategien.
- Zugangszahlen (65 je Jahr) stammen aus einer Welt (2028).
- DEL- und DEL2-Werte zu Alter, jungen Deutschen und Eigengewächsen: noch nicht recherchiert.
