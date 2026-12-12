# P-22 Zustand im Spiel – Rückmeldung des Tests nach Lauf 3

Stand 12.12.2026, Test-Chat „P-22 Test“. Grundlage: `docs/p22-uebergabe-test.md` (Abschnitt 9), Testplan `docs/p22-testprotokoll.md`.
Gerechnet auf Matthias' Laptop (8 Kerne). Code-Stände: `54a49f9` (Lauf 1), `07c204f` (T-1: Lauf 1b, 2, 2b, 2c), `9ba3b55` (T-2: Lauf 2d), `f67f111` (T-2 zurück: Lauf 2e, 2f, Eiszeit, Lauf 3). T-3 (`21f6d96`) ist gebaut und geprüft, wirkt nur in Welt-Läufen und war in den Läufen 1–3 nicht beteiligt.

**Kurzfassung:** Im Spiegel (gleich starke Mannschaften) wirkt das Modell wie gewollt, und die knappen Spiele kommen nach dem Senken des Team-Zufalls fast in den Korridor der echten Ligen. **Im Ligabetrieb (Lauf 3) gewinnt der Favorit aber deutlich zu klar:** Stärkewirkung 74 % statt ≈ 65 %, Ein-Tor-Spiele 28 % statt 38–45 %, 10+ Tore 20 % statt 12 % (Liga 1). Ursachen: P-22 hat die versteckten Ausgleichsgrößen der alten Engine entfernt (≈ +4 Punkte Stärkewirkung), und die Form verstärkt sich über die Saison selbst (≈ +5 Punkte). **Entscheidung Matthias 12.12.2026:** Keine pauschale Senkung der Duellschärfe (würde den Saisonbeginn zu zufällig machen). Stattdessen baut der Bau „Form gegen Erwartung“ (A-29) vor Schritt 9, danach wird Lauf 3 wiederholt und erst dann die Einstellung festgelegt.

## 1 Stand der Startwerte

Im Code ist **nichts** geändert. Alle Werte unten wurden nur als Labor-Varianten gerechnet. **H1** ist der vorläufige Kandidat, Festlegung erst nach der Wiederholung von Lauf 3.

| Stellschraube | Code heute | H1 (vorläufig) | Anlass |
|---|---|---|---|
| `K08.FORM_SD` (Team-Tagesform, Zufall) | 0,10 | **0,045** | Hauptursache zu weniger knapper Spiele im Spiegel (Lauf 2, 2c): der Zustand erklärt einen Teil dessen, was vorher Zufall war |
| `MOOD.HIGH` / `MOOD.LOW` (Mitte) | 70 / 50 (60) | **57 / 37 (47)** | Reaktion auf Gegenwind auch bei normaler Moral; kleiner Beitrag zu knappen Spielen. Moral-Symbole wandern mit (grün ab 57) |
| `MOOD.REACT_UP` / `REACT_DOWN` | 10 / 10 | 19 / 11 | dito |
| `MOOD.TAILWIND` | 10 | 4 | wirkt kaum (Lauf 2), kleiner gesetzt |
| `K08.K` (Duellschärfe) | 0,030 | 0,027 | Gegensteuerung zu Z1/Z2; wirkt in der Liga kaum (H1 gegen H2) – **nicht als Hebel für die Stärkewirkung verwenden** (Matthias) |
| `STATE.READY_UP` / `READY_DOWN` | 0,052 / 0,052 | 0,043 / 0,027 | Z1 und vor allem Z2 (Abzüge für „schwach“ zu groß) |
| `STATE.READY_W_MORALE` / `READY_MIN_MIX` | 0,36 / 0,5 | 0,41 / 0,44 | Modell aus Lauf 2 |
| `STATE.FORM_UP` = `FORM_DOWN` | 0,024 | 0,020 | dito |
| `K08.CHEM_K` | 0,08 | 0,045 | Chemie top lag mit 0,31–0,35 über dem Budget 0,24 |
| `STATE.G_FORM_SHIFT_UP/DOWN` | 0,10 | 0,076 | Torhüter nach T-1 |
| `STATE.G_DAYFORM_SD` | 0,11 | 0,13 | dito |
| `TANK.*` | unverändert | unverändert | Tank bleibt (siehe Befund T-2/D) |

Kandidaten H2 (wie H1, `K08.K` 0,033) und H3 (wie H1, `FORM_SD` 0,035) sind in Lauf 3 nicht besser.

## 2 Zielgrößen

Liga 1, Spiegel, wenn nicht anders angegeben. Stärkepunkte aus der Siegquote (Logit ÷ 0,575).

| # | Ziel | gemessen | Ampel | Lauf |
|---|---|---|---|---|
| Z1 alle top gegen normal | ≈ 1,25 (67 %) | Startwerte 1,49 (70 %); H1 1,36 (69 %) | 🟢 | 1b, 2c |
| Z2 top gegen schwach | ≈ 2,5 (81 %) | Startwerte 3,33 (87 %); H1 2,98 (84 %) | 🟡 Abzüge für „schwach“ zu groß | 1b, 2c |
| Z3 Anteile | M+F 0,52 / Form 0,24 / Chemie 0,24 / TH 0,25 | 0,54 / 0,20 / 0,35 / 0,25 (TH nach T-1) | 🟢 / Chemie 🟡 | 1, 1b |
| Z4 schwächstes Glied | deutlich unter Summe | Moral top +0,24, Fitness top +0,17, beide +0,54; topfit bei schwacher Moral = schwache Moral allein | 🟢 | 1 |
| Z5 Außenseiter top gegen Favorit normal | ≈ ausgeglichen | 42–48 % (−1,5 Punkte über `skaters` 0,85 ist in Liga 1 ≈ 1,96 Punkte) | 🟢 | 1b |
| Z6 Aufholen Moral 85 gegen 40 | klarer Unterschied | 14,1 % gegen 6,2 % (Liga 3: 11,9 / 7,9) | 🟢 | 1 |
| Z7 Eiszeit | vier Reihen nicht unterlegen | drei Reihen gegen Standard 52 % (+0,15), kopflastig gegen gleich verteilt +0,38 – siehe Befund Z7 | 🟡 im Spiel ungefähr ausgeglichen (so gewollt), Preis über die Saison (T-3, Lauf 4) | 2e, 2f |
| Z8 Tank am Spielende | −5 bis −8 / −1 bis −2 | −6,0 / −1,8 (Liga 3: −8,0 / −2,4) | 🟢 | 1 |
| Z9a Stärkewirkung | ≥ 62–65 %, Konzept ≈ 64–66 % | Liga 1 verteilt: heute 65,4 / Startwerte 67,6 / H1 69,6 %; Saison: heute 67,4 / H1 74,4 % | 🔴 zu hoch | 3 |
| Z9b 10+ Tore | nicht schlechter | Liga 1 Saison: heute 12,1 / H1 20,2 %; Liga 3: 8,9 / 11,4 % | 🔴 | 3 |
| Z9c knappe Spiele (Korridor DEL/DEL2/NHL 2023–26: 1 Tor 38–45, Verl. 19–24, 3+ 35–41 %) | | Spiegel H1: 37,4 / 18,3 / 40,9 🟡; **Liga 1 Saison H1: 27,8 / 11,6 / 55,6** (heute 36,5 / 16,6 / 44,8) | 🔴 | 2c, 3 |
| Z10 Rechenzeit | leicht über heute | nicht getrennt gemessen; Liga-Läufe mit P-22 ≈ gleich schnell wie ohne (je ≈ 1 Min. für 6.000 Spiele) | 🟢 vorläufig | 3 |

**Lauf 3 vollständig** (6.000 Spiele je Zelle, Mannschaften nach 39 Spieltagen; „verteilt“ = Moral 60 ± 10, Form 50 ± 12, Chemie 65 ± 10 für alle; Liga 3 verteilt H3 fehlt):

| Liga | Zustand | Stand | Sieg +1 | Tore | 1 Tor | Verl. | 3+ | 10+ |
|---|---|---|---|---|---|---|---|---|
| 1 | Saison | heute / Start / H1 / H2 / H3 | 67,4 / 73,9 / 74,4 / 74,7 / 76,6 | 6,24 / 7,67 / 7,03 / 7,00 / 7,12 | 36,5 / 22,0 / 27,8 / 27,9 / 26,7 | 16,6 / 9,9 / 11,6 / 12,5 / 12,1 | 44,8 / 63,9 / 55,6 / 55,6 / 56,7 | 12,1 / 25,5 / 20,2 / 19,4 / 19,6 |
| 1 | verteilt | dito | 65,4 / 67,6 / 69,6 / 69,5 / 70,3 | 6,08 / 6,63 / 6,47 / 6,41 / 6,50 | 36,8 / 25,5 / 30,8 / 30,8 / 30,3 | 17,8 / 11,7 / 13,5 / 13,5 / 14,1 | 43,0 / 57,7 / 50,6 / 51,5 / 52,0 | 10,8 / 16,4 / 14,3 / 13,2 / 14,1 |
| 2 | Saison | dito | 65,8 / 71,4 / 72,1 / 72,9 / 71,7 | 5,71 / 5,95 / 5,75 / 5,89 / 5,82 | 41,9 / 30,1 / 35,3 / 33,5 / 35,8 | 19,3 / 13,8 / 16,2 / 15,0 / 16,1 | 37,6 / 51,3 / 44,9 / 46,8 / 43,9 | 6,9 / 9,5 / 8,0 / 9,3 / 8,2 |
| 2 | verteilt | dito | 65,2 / 65,7 / 68,9 / 66,7 / 66,9 | 5,61 / 6,04 / 5,81 / 5,83 / 5,84 | 43,9 / 31,7 / 34,9 / 36,7 / 36,7 | 20,7 / 14,3 / 15,2 / 17,0 / 16,3 | 35,4 / 49,4 / 43,5 / 41,7 / 42,2 | 6,9 / 9,6 / 7,9 / 7,8 / 8,3 |
| 3 | Saison | dito | 66,1 / 70,4 / 71,2 / 71,8 / 71,3 | 5,86 / 6,42 / 6,14 / 6,11 / 6,05 | 39,8 / 26,6 / 32,2 / 31,6 / 32,5 | 19,4 / 12,0 / 15,3 / 14,8 / 14,2 | 39,8 / 56,3 / 48,4 / 49,3 / 49,0 | 8,9 / 14,7 / 11,4 / 11,3 / 10,6 |
| 3 | verteilt | heute / Start / H1 / H2 | 63,6 / 65,3 / 68,6 / 68,1 | 5,79 / 6,17 / 6,03 / 6,06 | 41,2 / 30,4 / 33,3 / 33,9 | 18,6 / 13,6 / 15,3 / 15,2 | 38,4 / 52,1 / 46,8 / 46,6 | 8,7 / 11,3 / 10,5 / 10,3 |

## 3 Befunde an den Bau

| # | Befund | Stand | Dringlichkeit |
|---|---|---|---|
| T-1 | Torhüter-Zustand wirkte über die Werte nur 0,05–0,11 statt 0,25 Punkte | **gebaut** (Tagesform), gemessen +0,25 / +0,27 | erledigt |
| T-2 | Erschöpfungszone, Neuberechnung im Wechsel, Verletzungsrisiko | gebaut, **ohne Wirkung** (Lauf 2d), **zurückgenommen** | erledigt |
| T-3 | Fitnessverlust nach dem Spiel bei Überlastung (Stürmer ab 23, Verteidiger ab 26 Min., 1,5 je Minute) | **gebaut** (`21f6d96`), am Code geprüft: richtig | Messung in Lauf 4 |
| **T-4** | **Form gegen Erwartung** (Bauauftrag unten) | offen | **vor Schritt 9** |
| T-5 | Abschlag für drei Reihen im gewürfelten Spiel (`YOUNG.LINE_COST`, K-18 1m) beruht auf der alten Engine (drei Reihen 46,8 %); mit P-22 gewinnen drei Reihen leicht (51,7 % mit Saison-Fitness, Lauf 2e). Neu messen mit `scripts/eichung-drei-reihen.ts` | offen | mit Schritt 9 / Lauf 4 |
| T-6 | Startwerte H1 (Abschnitt 1) übernehmen | offen, **erst nach der Wiederholung von Lauf 3** | nach T-4 |

**Befund „entfernte Ausgleichsgrößen“** (zur Kenntnis, kein Fehler): Die alte Engine half der nominell schwächeren bzw. zurückliegenden Mannschaft über Außenseiter-Bonus (`MOR_UD`, `situ`) und Aufhol-Zuschlag (`PUSH`). Mit P-22 entfallen beide (Absicht, keine Hilfsgrößen). Folgen: (1) Ein Favorit gewinnt am Saisonbeginn häufiger (Stärkewirkung verteilt 65,4 → 69,6 %), (2) wer die Eiszeit auf die besten Reihen verteilt, ist auf dem Papier stärker und bekommt keinen Gegner-Bonus mehr (drei Reihen −0,19 → +0,12 Punkte, Lauf 2e). Ob Punkt (1) nach T-4 noch korrigiert werden muss, zeigt die Wiederholung von Lauf 3.

### Bauauftrag T-4: Form gegen Erwartung (Entscheidung Matthias 12.12.2026)

**Anlass:** Lauf 3. Die Stärkewirkung steigt im Lauf der Saison von 69,6 % (Zustand gleich verteilt) auf 74,4 % (Zustand nach 39 Spieltagen). Grund: Die Form verstärkt sich selbst. Wer gewinnt, sammelt Punkte und Plus/Minus, steigt in der Form, und die Form wirkt mit P-22 stärker im Spiel als vorher. Starke Mannschaften sind deshalb nach einigen Wochen dauerhaft in Topform. Die Folge sind zu viele einseitige Spiele (Liga 1: 3+ Tore 55,6 % statt 35–41 %, 10+ Tore 20 % statt 12 %).

**Vorgabe Matthias (A-29, 11.12.2026):** Form ist erfolgsabhängig und individuell. Eigene Leistung (Punkte, Tore, Note, erfolgreiche Aktionen) zählt viel, Team-Effekte wenig. Jeder Spieler hat eine grobe Erwartung, und die Form wird **dagegen** gemessen. Stars sind nicht dauerhaft in Topform. Die Selbstverstärkung Sieg → Form → Sieg wird gebremst. Über- und unterdurchschnittliche Leistung ist auch Stoff für den Feed.

**Umfang:** Nur die Entstehung der Form nach dem Spiel (`training/condition.ts`, `performance` und `updateCondition`). Die Wirkung im Spiel (P-22) bleibt.

1. **Erwartung je Spieler und Spiel**, aus Werten, die vor dem Spiel feststehen:
   - **Feldspieler:** erwartete Punkte, erwartetes xG und erwartetes Plus/Minus aus seiner Offensiv- bzw. Gesamtqualität, seiner Eiszeit und der Stärke des Gegners.
   - **Sieg:** Statt eines festen Zuschlags (+0,15 / −0,1) zählt der Sieg **gegen die Siegerwartung** der Mannschaft (Stärkeabstand vor dem Spiel, dieselbe Umrechnung wie in der Eichung). Beispiel: Ein Favorit mit 70 % Siegerwartung bekommt für den Sieg nur +0,3 × Gewicht, ein Außenseiter mit 30 % +0,7 × Gewicht.
   - **Torhüter:** Fangquote gegen die erwartete Fangquote aus seiner Qualität und der Schussqualität (xG) des Gegners statt des festen Bezugs 0,905.
2. **Form-Leistung = tatsächlich − erwartet** je Baustein, mit Gewichten, die eigene Leistung stark und Team-Effekte schwach zählen (Matthias). Rauschen und Zug zur Mitte bleiben.
3. **Zahlen in `config/condition.ts`**, benannt und kommentiert mit Spanne, dazu im Labor-Katalog. Keine neue Ausgleichsgröße: Die Erwartung ist Ursache und Wirkung (wer viel kann und gegen Schwache spielt, von dem wird mehr erwartet).
4. **Abstimmung mit P-12:** Laut `docs/zustand-im-spiel.md` gehörte „Form gegen Erwartung“ ins nächste Paket, und `docs/ruhe-im-verein.md` (Zeile 53) vermerkt die Abstimmung mit dem Wirkkreis R3. Der Bau zieht es nach Entscheidung Matthias vor. Bitte so bauen, dass P-12 die Erwartung später mitnutzen kann (eine Quelle für die Erwartung je Spieler, z. B. für Feed und Moral).
5. **Vor dem Bau** eine Skizze der Formel mit Beispielzahlen an Matthias (ein Star gegen einen Schwachen, ein Rollenspieler gegen einen Starken), dann bauen.
6. Hinter den Schalter `P22.ON`, mit Schalter aus bitgleich. Tests: Erwartung steigt mit Qualität, Eiszeit und Schwäche des Gegners. Ein Favoritensieg bringt weniger Form als ein Außenseitersieg.
7. Danach Abschnitt 10 von `docs/p22-uebergabe-test.md` ergänzen und den Arbeitsstand an den Test zurückgeben. Kein Deploy.

**Prüfung danach (Test):** Wiederholung von Lauf 3. Ziel: Die Stärkewirkung „Saison“ nähert sich „verteilt“ an (Lücke < 2 Punkte). Danach Bewertung, ob am Saisonbeginn (verteilt 69,6 %) noch etwas zu tun ist, **nicht über die Duellschärfe** (Matthias).

## 4 Deckel (O-50)

Keiner der vier Deckel greift spürbar (Lauf 1, beide Ligen). „Chemie top“ und „alle top“ ändern sich ohne Deckel (`FAM_DZ_MAX` 10, `TRAP_MAX` 10, `MISM_CAP` 1, `MISFIT_MIN` 0) um höchstens 0,8 Prozentpunkte, das liegt im Rauschen. **Empfehlung:** Die Deckel können entfallen (Logik-Entscheidung Bau, nicht dringend).

## 5 Für Schritt 9 wichtig

- **Noch keine endgültige Einstellung.** Schritt 9 erst nach T-4 und der Wiederholung von Lauf 3.
- `K08.K` ist **nicht** geändert. Entscheidung Matthias: nicht als Hebel für die Stärkewirkung.
- Die Würfeltabelle muss den Torhüter über die Tagesform (T-1) abbilden.
- Streuung des Zustands für Lauf 4, vorläufig: Moral 60 ± 10, Form 50 ± 12, Chemie 65 ± 10. Form und Chemie sind Annahmen und aus den Saisonständen nach T-4 neu zu bestimmen.

## 6 Offen für Lauf 4

- **T-3:** Holen drei Reihen über die Saison nicht mehr Punkte als vier? (K-18: 1,59 gegen 1,51.) Fitness-Abstand der Stürmer mit und ohne Überlastung.
- **T-5:** Neumessung `YOUNG.LINE_COST`.
- Selbstverstärkung der Form nach T-4 über ganze Saisons, Tabellenspreizung, Überraschungen in den Playoffs.
- **Z2** (Abzüge für „schwach“) nach T-4 erneut prüfen.
- Ticker-Schwellen „müde Beine“ passen zum Tank (Verbrauch bleibt 0,8).

## 7 Verworfene Wege (damit sie nicht wiederkommen)

- **Höherer Tankverbrauch (Entscheidung D):** Z7 unverändert, weil sich die Gesamtmüdigkeit einer Mannschaft nicht ändert. Bis −25 Punkte getestet (Lauf 2).
- **Erschöpfungszone, nicht linear (T-2):** ohne Wirkung. Vielspieler verlieren nur ≈ 6,6 gegen 6,0 Punkte (Lauf 2d).
- **Starke akute Müdigkeit je Wechsel** (8–12 Punkte, Erholung 60–90 s): ohne Wirkung auf drei Reihen (Lauf 2f). Die Papierrechnung (−1 %) hat die Engine nicht bestätigt.
- **Pauschale Senkung der Duellschärfe:** von Matthias verworfen. Sie würde den Saisonbeginn zu zufällig machen und nur das Symptom der Formschleife überdecken.

Messdaten auf Matthias' Laptop unter `Documents\phm\hm-p22-*\sim-ergebnisse\p22-*`.

## 8 Nachtrag 12.12.2026 abends: Wiederholung von Lauf 3 nach T-4

Code-Stand `19e4ce9` (T-4 Form gegen Erwartung), 24 Teilläufe je 6.000 Spiele, Stände heute / P-22-Startwerte / H1 / H3, Liga 1–3, Zustand „Saison“ (nach 39 Spieltagen) und „verteilt“.

| Liga | Zustand | heute | Start | H1 | H3 |
|---|---|---|---|---|---|
| 1 | Saison: Sieg +1 / 1 Tor / Verl. / 3+ / 10+ | 67,4 / 36,5 / 16,6 / 44,8 / 12,1 | 68,3 / 25,7 / 11,8 / 58,4 / 20,4 | 71,1 / 30,3 / 13,5 / 51,9 / 17,9 | 69,9 / 29,6 / 13,7 / 52,4 / 16,6 |
| 1 | verteilt | 65,4 / 36,8 / 17,8 / 43,0 / 10,8 | 67,8 / 24,9 / 11,5 / 58,5 / 15,8 | 70,4 / 31,6 / 14,3 / 51,2 / 15,0 | 70,0 / 30,5 / 13,7 / 50,3 / 13,9 |
| 2 | Saison | 65,8 / 41,9 / 19,3 / 37,6 / 6,9 | 66,2 / 30,4 / 13,2 / 49,6 / 8,8 | 68,1 / 36,0 / 15,9 / 42,6 / 7,0 | 67,8 / 36,2 / 16,4 / 42,2 / 8,7 |
| 2 | verteilt | 65,2 / 43,9 / 20,7 / 35,4 / 6,9 | 66,3 / 32,0 / 14,0 / 48,9 / 9,1 | 68,3 / 36,0 / 16,2 / 43,3 / 8,6 | 68,4 / 36,0 / 16,7 / 43,2 / 8,3 |
| 3 | Saison | 66,1 / 39,8 / 19,4 / 39,8 / 8,9 | 66,3 / 30,0 / 14,2 / 51,6 / 10,7 | 68,7 / 34,6 / 16,3 / 45,7 / 9,8 | 69,0 / 33,8 / 15,9 / 45,7 / 10,0 |
| 3 | verteilt | 63,6 / 41,2 / 18,6 / 38,4 / 8,7 | 65,6 / 29,6 / 13,8 / 51,7 / 11,7 | 67,4 / 34,4 / 15,3 / 44,8 / 10,0 | 68,3 / 33,8 / 15,7 / 46,0 / 9,7 |

**Lesart:**
1. **T-4 wirkt:** „Saison“ und „verteilt“ liegen fast gleich (Liga 1 Start 68,3 / 67,8 %, vorher 73,9 / 67,6 %). Die Form verstärkt sich nicht mehr selbst.
2. **Die knappen Spiele fehlen unabhängig von der Stärkewirkung.** Liga 2, Saison: heute 65,8 % Stärkewirkung mit 41,9 % Ein-Tor-Spielen, P-22 66,2 % mit nur 30,4 %. Der Favorit gewinnt nicht öfter, aber höher. Ursache: Mit P-22 an setzt sich der Mannschaftsdruck nur aus Überzahl und Heimvorteil zusammen (`engine/k08/game.ts` Z. 324). Aufhol-Zuschlag (`K08.PUSH`) und Zurückschalten bei Führung (`K08.RELAX`, ohnehin 0) wirken nicht mehr. „Jetzt erst recht“ greift nur bei hoher Moral und bringt höchstens ≈ 2 Punkte (Lauf 2).
3. Stärkewirkung mit H1 68–71 %, also etwas über dem Konzept (≈ 64–66 %). Erwartung: T-5 senkt sie, weil Außenseiter öfter zurückliegen.

### Bauauftrag T-5: Spielstand-Effekt (Entscheidung Matthias 12.12.2026)

**Ziel:** Spiele laufen nicht mehr davon, so wie im echten Eishockey. Der Zurückliegende geht ins Risiko, der klar Führende nimmt Einsatz heraus. Ursache und Wirkung, für alle Mannschaften, unabhängig von der Moral. Kein reiner Bonus.

1. **Risiko bei Rückstand:** Je Tor Rückstand (bis `PUSH_MAX` 3) verschiebt die zurückliegende Mannschaft ihr Spiel Richtung Angriff: **Zuschlag in eigenen Angriffsduellen** (`K08.TRAIL_OFF` je Tor) und **Abschlag in eigenen Abwehrduellen** (`K08.TRAIL_DEF` je Tor). Sie trifft öfter, fängt sich aber auch eher Konter. Startwerte so, dass der Angriffs-Zuschlag größer ist als der Abwehr-Abschlag, z. B. 0,03 / 0,015 (Größenordnung des alten `PUSH` 0,015 als Netto).
2. **Zurückschalten bei klarer Führung (Matthias):** Je Tor Führung **über 2** (also ab 3 Toren) nimmt die führende Mannschaft etwas Einsatz heraus, `K08.LEAD_RELAX` je Tor, Startwert 0,02, wirkt in Angriff und Abwehr. Die führende Mannschaft wird etwas schwächer.
3. **Ort:** In der Engine braucht es dafür getrennte Werte für Angriff und Abwehr statt des einen symmetrischen `push` (Duelle in `game.ts` Z. 402, 461, 485 und `play.ts` Z. 97 rechnen heute `A.push − D.push`). Vorschlag: `pushOff` und `pushDef` je Mannschaft. Überzahl und Heimvorteil wirken wie bisher in beiden. Mit Schalter aus bitgleich (alter Pfad mit `PUSH`/`RELAX` unverändert).
4. **Zahlen** benannt und kommentiert in `config/k08.ts` mit Spanne (`TRAIL_OFF` 0–0,08, `TRAIL_DEF` 0–0,05, `LEAD_RELAX` 0–0,05), Katalog des Labors, `docs/parameter.md`.
5. **Ticker (optional, Inhalte als Daten):** „X wirft jetzt alles nach vorne“ bzw. „Y schaltet einen Gang zurück“, beim Wechsel der Stufe.
6. Test: Mit Schalter aus bitgleich. Ein Rückstand erhöht die Angriffs- und senkt die Abwehrwirkung. Eine Führung ab 3 Toren senkt beide.
7. Danach Abschnitt 10 von `docs/p22-uebergabe-test.md` ergänzen und den Arbeitsstand an den Test zurückgeben. Kein Deploy.

**Prüfung danach (Test):** Kurzer Spiegel-Lauf (Stellschrauben einstellen gegen 1 Tor / Verl. / 3+), dann Lauf 3 erneut. Ziel Liga 1–3: Ein-Tor-Spiele ≈ heute bzw. 38–45 %, Verlängerung 19–24 %, 3+ 35–41 %, 10+ nicht über heute, Stärkewirkung ≈ 64–67 %.

## 9 Nachtrag 12.12.2026 spät: T-5 eingestellt (Lauf 3c), gewählte Einstellung

**Lauf 3c:** Code `17230ac` (T-5), Ligabetrieb nach 39 Spieltagen, Zustand wie in der Saison, H1 plus 18 Kombinationen `TRAIL_OFF` 0,03/0,05/0,07 × `TRAIL_DEF` 0/0,015/0,03 × `LEAD_RELAX` 0,02/0,04, je 6.000 Spiele, Liga 1 und 2.

| Liga | | Sieg +1 | 1 Tor | Verl. | 3+ | 10+ | Tore |
|---|---|---|---|---|---|---|---|
| 1 | DEL (2023–26 gesamt; Saisons) | – | 39,6 (33,2–42,9) | 19,4 | 37,9 (33,8–41,7) | – | – |
| 1 | heute (P-22 aus) | 67,4 | 36,5 | 16,6 | 44,8 | 12,1 | 6,24 |
| 1 | H1 + T-5-Startwerte 0,03/0,015/0,02 | 70,8 | 31,3 | 14,1 | 50,0 | 19,5 | 6,97 |
| 1 | **H1 + T-5 0,05/0,015/0,04** | **68,3** | **37,3** | **16,3** | **41,0** | 18,2 | 6,82 |
| 2 | DEL2 (2023–26 gesamt; Saisons) | – | 44,5 (43,3–45,5) | 22,6 | 36,1 (33,5–37,2) | – | – |
| 2 | heute (P-22 aus) | 65,8 | 41,9 | 19,3 | 37,6 | 6,9 | 5,71 |
| 2 | H1 + T-5-Startwerte | 68,9 | 38,3 | 16,9 | 39,9 | 8,2 | 5,85 |
| 2 | **H1 + T-5 0,05/0,015/0,04** | **67,6** | **40,3** | **17,7** | **36,6** | 9,6 | 6,02 |

Weitere Kombinationen: ohne Abwehr-Abschlag (`TRAIL_DEF` 0) ähnlich gut in Liga 1, aber in Liga 2 zu ausgeglichen (0,07/0/0,02: 3+ 32,7 %) und ein reiner Bonus. Ein großer Abwehr-Abschlag (0,03) verschlechtert, weil der Zurückliegende zu viele Konter kassiert.

**Gewählte Einstellung (Matthias 12.12.2026):** H1 + T-5 `TRAIL_OFF` 0,05, `TRAIL_DEF` 0,015, `LEAD_RELAX` 0,04 (ab 3 Toren Führung). Stellschrauben für den Bau (T-6) alt → neu:

| Stellschraube | alt | neu |
|---|---|---|
| `K08.FORM_SD` | 0,10 | 0,045 |
| `K08.CHEM_K` | 0,08 | 0,045 |
| `K08.TRAIL_OFF` / `TRAIL_DEF` / `LEAD_RELAX` | 0,03 / 0,015 / 0,02 | 0,05 / 0,015 / 0,04 |
| `STATE.READY_UP` / `READY_DOWN` | 0,052 / 0,052 | 0,043 / 0,027 |
| `STATE.READY_W_MORALE` / `READY_MIN_MIX` | 0,36 / 0,5 | 0,41 / 0,44 |
| `STATE.FORM_UP` / `FORM_DOWN` | 0,024 / 0,024 | 0,020 / 0,020 |
| `STATE.G_FORM_SHIFT_UP` / `DOWN` | 0,10 / 0,10 | 0,076 / 0,076 |
| `STATE.G_DAYFORM_SD` | 0,11 | 0,13 |
| `MOOD.HIGH` / `LOW` | 70 / 50 | 57 / 37 (Moral-Symbole wandern mit) |
| `MOOD.REACT_UP` / `REACT_DOWN` | 10 / 10 | 19 / 11 |
| `MOOD.TAILWIND` | 10 | 4 |
| `K08.K` | 0,030 | **bleibt 0,030** – H1 rechnete mit 0,027, Unterschied zu 0,033 in der Liga im Rauschen (Lauf 3); Matthias: die Duellschärfe ist kein Hebel für die Stärkewirkung. Lauf 4 prüft |
| `TANK.*`, `COND.OVERLOAD_*`, `FORM_EXP` | unverändert | unverändert |

**Nicht geprüft (Entscheidung Matthias, Lauf 4 prüft mit):** Liga 3 mit der gewählten Einstellung, Stärkewirkung „verteilt“ (Z9a), `K08.K` 0,030 statt 0,027.

**Offen:** 10+ Tore und Tore je Spiel über heute (Liga 1 6,8 statt 6,2) → Torniveau, Eichung in Lauf 4 (`pnpm simlab eichen`, O-45). Verlängerungen 16–18 statt 19–23 % → schon heute so, O-42. Stärkewirkung 67,6–68,3 % knapp über dem Konzept (64–67 %) → Lauf 4.

**Nächste Schritte:** Bau T-6 (Startwerte übernehmen) und Schritt 9 (Würfeltabelle), danach Lauf 4 (Saisonlauf: Eichung, T-3, Neumessung `YOUNG.LINE_COST`, Liga 3, Z9a verteilt, Z2).
