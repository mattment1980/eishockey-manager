# Gegenprüfung vor S5-L7 (T-14 Schicht 5, 28.12.2026)

Prüf-Chat, nicht am Bau beteiligt. Geprüft: Zweig `t14-s5`, 62a54692, gegen 23cf29c1. Nichts simuliert, kein Code geändert. Nachgerechnet mit den neuen Messzeilen an den Rohdaten von S5-L5 und S5-L6 (je 4 Welten, erste 12 Saisons, Saison 1 zählt nicht). Bereichstests zu Schicht 5 und K-22: 86 von 86 grün.

**Fazit: noch nicht bereit für S5-L7.** Fünf kleine Punkte vorher, davon einer im Spiel und vier an Messung oder Vergleich. Danach ja.

## Vor dem Lauf beheben

**1. Auch in Liga 1 sagen Trainer ab, „weil sie in einer stärkeren Liga arbeiten wollen“ (O-91)**
- **Stelle:** `core/src/people/staff.ts:90` (`coachRefuses`), Text in `hireStaff` und `StaffView.tsx:192`. Die Regel kennt die oberste Liga nicht.
- **Beispiel:** Startwelt 2027, Ligaschnitt 11,6. Ein freier Trainer mit Können 16 sagt einem Erstligisten ab. Eine stärkere Liga gibt es nicht. Tritt in 2 von 4 Startwelten auf. Der Test nutzt Können 15 und sieht es nicht.
- **Vorschlag:** In der obersten Liga keine Absage; Testfall mit Können 16 dazu.

**2. Die Krisen-Zeile (O-117) kann ohne jede Wirkung grün werden**
- **Stelle:** `data/src/lab/analyse.ts:773` (`crisisAfter`) und die Zeile „danach keine neue oder höchstens halb so schwere Krise“.
- **Beleg:** Beide Läufe sind **ohne** die neuen Änderungen gerechnet:

| Ziel ab 70 % | alle Ligen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|---|
| S5-L5 | **72,7 (grün)**, 125 von 172 | 80 | 79 | 68 |
| S5-L6 | **63,3 (unter Ziel)**, 119 von 188 | 58 | 69 | 62 |

- **Folge:** 71 % in S5-L7 beweist nichts, 66 % widerlegt nichts (Zufall rund ± 7). Der Mittelwert verdeckt außerdem Liga 3. Die 67 % im Zeilentext sind anders gezählt (ohne Saison 2); mit der gebauten Zeile sind es 68 %.
- **Vorschlag:** Ziel lassen. In die Zeile Fallzahl und Werte je Liga schreiben (Information). Vorher festhalten: etwa 61 bis 75 % heißt „Wirkung nicht nachweisbar“. Dann zählen auch Zahl der Krisen je Liga und „schwer danach wieder schwer“ (S5-L5 29 %, S5-L6 45 %).

**3. Rund drei von zehn Krisen in Liga 3 fehlen in der Zeile**
- **Stelle:** `analyse.ts:781`, `if (!w) continue`: Wer in die Regionalliga absteigt, hat keine Folgesaison und fällt still heraus.
- **Beleg:** S5-L5 35 von 134 Krisen in Liga 3 (20 davon schwer), S5-L6 42 von 132 (19 schwer).
- **Beispiel:** Stürzt ein Verein so tief, dass er absteigt, verschwindet der schlimmste Fall. Steigen mehr Krisenvereine ab, kann die Quote sogar besser aussehen.
- **Vorschlag:** Zahl dieser Vereine daneben ausgeben, ohne Ziel.

**4. Geld in Liga 3: Die neuen Kosten sieht der Lauf nicht**
- **Stelle:** `core/src/club/coachChange.ts:31` (`coachCandidates`), `data/src/lab/measures.ts:61` zählt Abfindungen nur in der Saison. Die Wirkungstabelle nennt die Sommer-Abfindungen selbst „nicht geprüft“, dabei öffnet O-117 genau diesen Weg.
- **Größenordnung:** Heute rund 0,8 Sommerwechsel je Welt und Saison in Liga 3. In S5-L6 kamen dort rund 2,8 Vereine je Welt und Saison für einen Wechsel infrage, standen aber am 31. Juli im Minus. Das ist die Obergrenze für zusätzliche Wechsel, weil Abstand und Sparstufe noch bremsen.
- **Beispiel:** Umsatz 1,9 Mio. €, Konto −38 T€. Die Tilgung im Jahr beträgt rund 13 T€, eine Abfindung rund 14 T€ (Schnitt in der Saison). Ein Wechsel kostet also etwa ein Jahr Tilgung.
- **Grün trotz Fehler:** Transfersperren könnten sich versiebenfachen und blieben im Ziel. Umgekehrt ist „Absteiger in Sparstufe 2“ schon rot und nach Schicht 6 verschoben; eine neue Verschlechterung würde leicht dort abgelegt.
- **Vorschlag:** Abfindung und Zahl der Sommerwechsel je Liga ausgeben, dazu wie viele Vereine dabei im Minus waren. Liga 3 gegen diese Werte lesen, nicht nur nach Ampel:

| Liga 3, 12 Saisons | S5-L5 | S5-L6 | Ziel |
|---|---|---|---|
| Vereinsmonate Sparstufe 1 oder höher | 39,2 % | 38,1 % | höchstens 40 |
| Vereinsmonate Sparstufe 2 oder höher | 6,8 % | 7,2 % | höchstens 10 |
| Konto im Minus am Saisonende | 16,5 % | 14,5 % | höchstens 20 |
| Transfersperre | 1,6 % | 1,3 % | höchstens 10 |
| Absteiger im 1. Jahr in Sparstufe 2 | 13,6 % | 27,3 % | höchstens 20 |

**5. Zu lange Euphorie ist schon rot, und O-117 schiebt weiter nach oben**
- **Stelle:** `lead/trust.ts` (Aufträge), `flow/economy.ts:331` (kein Abzug auf dem Tilgungspfad). Vorstandsvertrauen geht mit 30 % in die Führungslage ein (`config/calm.ts`).
- **Beleg (Liga 1 / 2 / 3):** Phasen ab 40 Wochen S5-L5 21,6 / 14,6 / 11,5 %, S5-L6 14,9 / 17,1 / 17,8 % (Ziel höchstens 10). Ab 60 Wochen 12,9 / 6,8 / 6,8 und 10,1 / 5,4 / 9,2 % (höchstens 5).
- **Folge:** Rot bleibt rot; eine Verschlechterung fällt an der Ampel nicht auf. Die Werte sind nur vorläufig akzeptiert.
- **Vorschlag:** Diese Werte als Vergleich in die Wirkungstabelle. Liegt eine Liga über beiden Läufen, wird sie Matthias einzeln vorgelegt.

## Kann warten

6. **Vorstand ohne Mäzen (A-122), Tilgungsformel (A-133):** Der Lauf wird dazu wohl nichts zeigen. S5-L6 hatte 0 ausgestiegene Mäzene (415 Vereinssaisons) und 0 Sanierungsfälle. Grün heißt hier „kein Fall“. A-133 wirkt erst ab Schulden von rund 74 % des Umsatzes.
7. **Anträge (O-108), `club/requests.ts:13`:** Gibt auch Geld frei, wenn der Spieler kam und in derselben Saison wieder ging. Außerdem sinkt „Anträge vom Umsatz“ schon durch die neue Zählung; nicht mit S5-L6 vergleichen.
8. **5-Sterne-Talente (O-130), `lab/squads.ts:123`:** Die Erklärung passt zum Code, denn nur Ausländer ab Stärke 13 bekommen die Klausel. Wer so geht, verlässt aber weiter das Spiel und zählt nicht mehr. Zahl der 5-Sterne-Abgänge über die Klausel als Information ausgeben.
9. **„Aufträge erfüllt“:** S5-L6 hat dafür keine Werte. Der neue Auftrag „Saisonziel erreichen“ wäre dort in 46 bis 51 % der Fälle erfüllt worden. Rund 50 % zeigen also nur, dass der Auftrag leichter ist (vorher 21 %).

## Reichen 4 × 12?

Ja für Geld, Tore und Zahl der Krisen. Knapp für O-117 (rund 180 Fälle, ± 7). Zu wenig für schwere Krisen (rund 60, ± 12) und Absteiger in Liga 3 (44, ± 13). Kein größerer Lauf nötig, wenn diese Zeilen als grob gelesen werden.

## Nicht geprüft

- **Verein des Managers:** Auftrag, Absage und Texte im Browser; nur am Code gelesen.
- **Regression gegen die Schichten 2 bis 4:** Dafür braucht es den Lauf. Der Basis Schicht 4 fehlen die Zeilen aus `schicht3.md` (Krisen, Euphorie, Moral).
- **Der Einzelfall O-130:** nicht nachgespielt, das wäre eine Simulation.
- **Förderspieler (O-111):** Folge im Einzelnen nicht verfolgt; mit rund 0,1 verliehenen Spielern je Verein in Liga 1 und 0 in Liga 3 fast ohne Gewicht.
- **2-1-2 (A-137):** nur gelesen; Wirkung auf Strafen und Frische nicht nachgerechnet.
- **`check:full`:** nicht gelaufen, steht vor dem Zusammenführen an.
