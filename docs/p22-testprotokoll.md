# P-22 Testprotokoll: Zustand im Spiel (Entwurf)

Stand: 12.12.2026 · Entwurf, mit Matthias noch abzustimmen · Konzept: `docs/zustand-im-spiel.md` · setzt die Labor-Erweiterungen aus `docs/p22-bauanleitung.md` (Schritt 6) voraus

## 1 Ziel

Mit möglichst wenigen Läufen zwei Fragen beantworten:
1. **Wirkt das Modell wie gewollt?** (Ausprägungen der Werte in vielen Konstellationen)
2. **Welche Einstellung der Stellschrauben trifft das Zielbild?** (Kombinationen der Gewichte)

Vier Läufe, jeder ein Auftrag auf dem Laptop. Zwischen den Läufen entscheidet Matthias.

**Durchführung (Matthias 12.12.2026):** Den Test führt ein neutraler Chat durch, weder der Bau-Chat noch der Konzept-Chat (unabhängige Prüfung; zuerst hieß es Konzept-Chat). Seine Anweisung steht in `docs/p22-uebergabe-test.md`. Grundlage ist die Übergabe des Bau-Chats im Repo. Fehler in der Umsetzung gehen mit genauer Beschreibung an den Bau-Chat zurück; reine Startwerte stellt der Test selbst ein.

## 2 Warum das mit wenigen Läufen geht

- Ein Spiel kostet rund 10 ms je Kern (mit Tank etwas mehr). Eine Million Spiele sind auf 8 Kernen etwa eine halbe Stunde. Die Zahl der Spiele ist nicht der Engpass, die Zahl der Aufträge und Auswertungen ist es.
- Deshalb packt jeder Lauf **viele Zellen in einen Auftrag**: Jede Zelle ist eine Konstellation (Zustand von A und B) mal eine Einstellung der Stellschrauben.
- **Gleiche Startwerte je Zelle** (gepaart): Unterschiede zwischen Zellen sind dann viel genauer als die einzelne Siegquote.
- **Versuchsplan statt Vollraster:** Bei 5 Werten mit je 3 Stufen wären es 243 Kombinationen. Ein orthogonaler Plan mit 27 Zellen zeigt dieselben Haupteffekte und die wichtigsten Wechselwirkungen.

## 3 Zielgrößen

Umrechnung: 1 Stärkepunkt ≈ 0,575 auf der Logit-Skala (gemessene Stärkekurve). Spiegel = Mannschaft A gegen ihr Spiegelbild B.

| # | Zielgröße | Soll (vorläufig) |
|---|---|---|
| Z1 | A top gegen B normal | ≈ +1,25 Punkte ≈ 67 % Siege |
| Z2 | A top gegen B schwach | ≈ +2,5 Punkte ≈ 81 % Siege |
| Z3 | Anteile einzeln (top gegen normal): Moral+Fitness / Form / Chemie / Torhüter | ≈ 0,52 / 0,24 / 0,24 / 0,25 |
| Z4 | Schwächstes Glied: nur Moral top bzw. nur Fitness top | deutlich unter der Summe der Einzelwerte |
| Z5 | Außenseiter (−1,5 Punkte) top gegen Favorit normal | etwa ausgeglichen |
| Z6 | Aufholen: Siege nach 2 Toren Rückstand, Moral 85 gegen Moral 40 | klarer Unterschied, Richtung und Größe ansehen |
| Z7 | Schlussdrittel: vier Reihen gegen kopflastige Eiszeit bei gleicher Fitness | Vorteil für vier Reihen im letzten Drittel |
| Z8 | Tank am Spielende | Vielspieler −5 bis −8, vierte Reihe −1 bis −2 |
| Z9a | Stärkewirkung im Ligaschnitt (+1 Stärkepunkt), wenn Moral, Form und Chemie bei allen Mannschaften **normal verteilt** sind | **62–65 %**, nicht darunter (Matthias 12.12.2026). Bei bewusst ungleicher Moral darf sie abweichen |
| Z9b | Spiele mit 10+ Toren | **nicht schlechter als heute** (Liga 1 9,4 %, Liga 3 10,4 %; Matthias 12.12.2026). Die Senkung selbst ist Thema von O-42 |
| Z9c | Übrige Liga-Kennzahlen (Tore, Verlängerung, Ein-Tor-Spiele, Heimsiege) | im heutigen Bereich; Verlängerungen danach Thema von O-42 |
| Z10 | Rechenzeit je Spiel | höchstens leicht über heute |

## 4 Die Läufe

### Lauf 1: Zustandskarte (Modell prüfen, Startwerte fest)

Frage: Reagiert das Modell in allen Konstellationen so wie im Konzept?

- Szenario: Spiegel in Liga 1 und Liga 3, je Zelle etwa 6.000 Spiele.
- **Block A, Versuchsplan (27 Zellen):** Für Mannschaft A die fünf Werte Moral, Fitness, Form, Chemie/Eingespieltheit, Torhüterform je auf schwach / normal / top nach orthogonalem Plan; B normal. Ergebnis: Haupteffekt jedes Werts und die Wechselwirkung Moral × Fitness.
- **Block B, Ankerpunkte (etwa 20 Zellen):**
  - alle top gegen normal; alle top gegen alle schwach; alle schwach gegen normal
  - je ein Wert allein top und allein schwach
  - schwächstes Glied: topfit + Moral schwach; Moral top + müde; beide top; beide schwach
  - Außenseiter: A um 1,5 Punkte geschwächt, Zustand top / normal, gegen B normal / schwach
  - individuell: nur die erste Reihe unzufrieden; nur der Torhüter in Topform
  - Eiszeit: kopflastig gegen vier Reihen, beide Fitness 92
- Zusätzlich je Zelle: Aufholquote, Tordifferenz je Drittel, Tank am Ende, Anteil der vom Zustand entschiedenen Duelle.
- Umfang: rund 50 Zellen × 2 Ligen × 6.000 Spiele ≈ 0,6 Mio. Spiele, auf 8 Kernen etwa 15–20 Minuten.

**Entscheidung danach:** Stimmt die Form der Wirkung (Richtung, schwächstes Glied, Aufholen)? Wenn nein, zurück in den Bau. Wenn ja, weiter mit den Größen.

### Lauf 2: Stellschrauben-Sieb (Einstellung finden)

Frage: Welche Kombination der Gewichte trifft Z1–Z8?

- Etwa 15 Stellschrauben: Schärfe der Duelle (`K08.K`, wegen Z9a), Größe der Bereitschaft nach oben und unten, Gewicht Moral gegen Fitness, Mischung schwächstes Glied, Formgewicht, Chemie, Eingespieltheit, Torhüter-Form, Rest-Zufall der Torhüter-Tagesform, Zufall der Team-Tagesform, Tank-Verbrauch, Tank-Erholung, Größe der Reaktion auf Gegenwind nach oben und nach unten, Größe des Rückenwinds.
- **Raumfüllender Plan** (lateinisches Hyperwürfel-Verfahren): 60–80 Einstellungen, die den ganzen Raum gleichmäßig abdecken, statt jede Schraube einzeln zu drehen.
- Jede Einstellung wird an **8 Messpunkten** aus Lauf 1 gerechnet (die Ankerpunkte für Z1–Z7), je etwa 3.000 Spiele, gepaart.
- Auswertung: Für jede Zielgröße ein einfaches Modell (Einfluss jeder Schraube und der wichtigsten Paare). Daraus die Einstellungen, die alle Ziele gleichzeitig am besten treffen, und die Schrauben, die kaum etwas bewirken (können fest bleiben).
- Umfang: 70 × 8 × 3.000 ≈ 1,7 Mio. Spiele, auf 8 Kernen etwa 45–60 Minuten.

**Entscheidung danach:** 3–4 Kandidaten auswählen (z. B. „Moral stark“, „ausgewogen“, „vorsichtig“).

### Lauf 3: Kandidaten in der Liga

Frage: Was machen die Kandidaten mit dem Ligabild?

- Szenarien `liga1`, `liga2`, `liga3` mit Mannschaften nach 39 Spieltagen (`--tag 39`), also mit Zuständen wie in der Saison. Dazu die Ankerpunkte Z1, Z2, Z5 zur Bestätigung.
- Stände: heutiger Stand (Schalter aus) und die 3–4 Kandidaten.
- **Zwei Arten, den Zustand zu setzen, getrennt ausgewiesen:**
  - *Normal verteilt:* Moral, Form und Chemie werden je Spieler bzw. Reihe aus einer Normalverteilung gezogen, bei allen Mannschaften aus derselben und unabhängig von der Stärke. Daran wird Z9a gemessen. So ist sichergestellt, dass eine gesunkene Stärkewirkung nicht aus ungleichen Zuständen stammt.
  - *Wie in der Saison:* Zustände nach 39 Spieltagen. Zeigt, was im Spielbetrieb heute ankommt (Moral noch eng um 60, weil K-01 fehlt).
- Annahmen für die Normalverteilung (vorläufig, mit Matthias abzustimmen): Mittelwerte = Bezugswerte „normal“ (Moral 60, Form 50, Chemie 65); Streuung der Form und Chemie aus den Saisonständen gemessen; Streuung der Moral angenommen mit etwa 10 Punkten, weil die heutige Streuung ohne K-01 zu eng ist. Fitness wie in der Saison.
- Kennzahlen: Z9 vollständig, dazu Aufholquote und Tordifferenz im Schlussdrittel.
- Umfang: 5 Stände × 3 Ligen × 6.000 Spiele ≈ 0,1 Mio. Spiele, wenige Minuten.

- Fällt Z9a unter 62 %, ist die Schärfe der Duelle (`K08.K`) der Hebel: Sie hebt die Stärkewirkung, ohne den Zustand zu deckeln. Sie läuft deshalb in Lauf 2 als Stellschraube mit.

**Entscheidung danach:** eine Einstellung wählen, die Z9a und Z9b einhält. Befund zu Verlängerungen geht an O-42.

### Lauf 4: Saisonlauf und Eichen

Frage: Hält das Modell über ganze Saisons?

- Ganze Saisons mit der gewählten Einstellung (z. B. 4 Welten × 3 Saisons): Verteilung von Fitness und Moral über die Saison, Abwärtsspiralen, Aufstellungen der KI nach Trainerqualität, Tabellenspreizung, Überraschungen in den Playoffs.
- Danach `pnpm simlab eichen` (O-45) und `pnpm check:full --save`.
- Der Torhüter-Befund aus T-10 (wirkt schwächer als angenommen) wird hier mit ausgewertet.

## 5 Was die Läufe nicht zeigen

- **Treiber der Moral fehlen noch (K-01).** In ganzen Saisons pendelt die Moral um 60. Die volle Wirkung zeigen deshalb vor allem die Spiegel-Läufe mit gesetzten Werten.
- **Form gegen Erwartung fehlt noch.** Die Selbstverstärkung der Form ist in Lauf 4 sichtbar, aber noch nicht gebremst.
- **Taktik** bleibt außen vor (O-43, I-46).

## 6 Offene Punkte für die Abstimmung

- Sollwerte Z6 und Z7 nach Lauf 1 festlegen (heutige Werte fehlen noch). Z9a und Z9b sind entschieden.
- Streuung der Moral für die Normalverteilung (Annahme 10 Punkte).
- Gewünschte Höchstdauer je Lauf. Geklärt (12.12.2026): Der Laptop hat 8 Kerne / 16 Threads; die Läufe starten direkt unter Windows über `_simlab.bat` und nutzen mit `--kerne 8` alle acht (bei knappem Arbeitsspeicher 6). Die Linux-VM des Laptops hat nur 4 Kerne und bricht nach 180 s ab, sie dient nur zur Vorbereitung.
- Ob Lauf 2 gleich mit Liga-Kennzahlen an einer Teilmenge der Einstellungen laufen soll (früher Hinweis auf die Torflut, kostet etwa 15 Minuten mehr).
