# S5-L2a: Ursachen der offenen Punkte (25.12.2026)

Grundlage: Rohdaten S5-L2a (Welt 2026 × 10), dazu die Endwelt des Laufs um eine Saison weitergespielt (eine Welt, eine Saison, nur zum Nachstellen; kein Messlauf). Noch nichts davon ist gebaut.

## Dynastie (O-119)
Die Regel arbeitet richtig. `c-gap` war bei sieben Titeln nur Fünfter bis Neunter nach Kaderstärke und plante mit dem Halbfinale; der Kader für das Titelziel (Stärke rund 13,2 statt 12,6) ist nicht bezahlbar, also keine Dynastie. `c-gap` ist der einzige Verein der Liga 1 mit Left-Wing-Lock, dem Stil ohne echten Konter (O-114). Wahrscheinliche Ursache der Titel ist die Taktik; bewiesen ist das erst mit einem Labortest.

## Taktik (O-114)
Die sechs KI-Stile stehen seit dem Weltaufbau fest. Schätzung aus Kreuztabelle 5 (Wirkungen addiert, kein Messwert), Siegchance im Mittel gegen die fünf anderen Stile:

| Stil | heute | Vorschlag | Änderung |
|---|---|---|---|
| Standard (1-2-2) | 49,7 | 50,4 | Aufbau über D-zu-D, kontrollierter Eintritt, Verkehr vor dem Tor |
| 2-1-2 | 50,9 | 49,6 | Aufbau durch Tragen, Angriff über den Punkt |
| 1-3-1 | 52,3 | 50,1 | Aufbau durch Tragen, Verteidigung im Schwarm, normales Tempo |
| Dump and Chase | 45,7 | 49,8 | keine |
| Left-Wing-Lock | 54,4 | 49,4 | Scheibe tief spielen, Angriff über den Slot |
| Stretch | 47,1 | 50,8 | Scheibe tief spielen |

**Labortest (25.12.2026, Laptop, 31 Paarungen × 3.000 Spiele, Liga 1, neutral, Eingespieltheit 90; je Paarung ± 1,8):** Vorschlag A angenommen und auf `k22-ki` eingebaut.

| Mittel gegen die fünf anderen | alt | neu |
|---|---|---|
| Standard | 49,9 | 48,8 |
| 2-1-2 | 50,2 | 48,6 |
| 1-3-1 | 50,1 | 49,1 |
| Dump and Chase | 49,6 | 52,0 |
| Left-Wing-Lock | 54,7 | 50,9 |
| Stretch | 45,4 | 50,5 |

Siegchance der Zeile gegen die Spalte, neue Mischung:

| | Standard | 2-1-2 | 1-3-1 | Dump | LWL | Stretch |
|---|---|---|---|---|---|---|
| Standard | – | 58,7 | 42,2 | 47,9 | 44,4 | 50,6 |
| 2-1-2 | 41,3 | – | 48,5 | 55,3 | 53,8 | 44,0 |
| 1-3-1 | 57,8 | 51,5 | – | 42,9 | 41,2 | 52,4 |
| Dump | 52,1 | 44,7 | 57,1 | – | 55,1 | 51,3 |
| LWL | 55,6 | 46,2 | 58,8 | 44,9 | – | 49,1 |
| Stretch | 49,4 | 56,0 | 47,6 | 48,7 | 50,9 | – |

Ziel (kein Stil über ± 3 Punkte) erreicht. Einschränkung: Stretch hat keinen deutlichen Konter (47,6 gegen 1-3-1). Nicht geprüft: Liga 2 und 3, die alte LWL-Kombination eines Managers gegen die neuen KI-Stile, Wirkung über ganze Saisons (S5-L2).

Schätzung vor dem Test: im Vorschlag hat jeder Stil mindestens einen Gegner, gegen den er unter 46 % liegt, und einen, gegen den er über 54 % liegt.

## Nachwuchs (O-118)
Am 1. August kürzt der Verein, sobald im Kaderplan mehr als 5.000 € fehlen – ohne auf sein Konto zu schauen. Beispiel aus dem Testsommer: `c-lin` fehlen 5.683 €, auf dem Konto liegen 243.000 €, der Nachwuchs verliert trotzdem 20.000 €; zwei Wochen später sind 49.000 € übrig. In S5-L2a hätte bei 44 von 88 Kürzungen das Geld über der Untergrenze gereicht.

**Entscheidung Matthias (26.12.2026):** Erst deckt das Konto über der Untergrenze die Lücke, dann spart der Nachwuchs. Auf `k22-ki` gebaut. Hochgerechnet aus S5-L2a entfallen 41 von 88 Kürzungen und 41 von 68 Fällen von Ausbau und Kürzung.

## 26. Spieler
Kein Fehler im Markt. Der Kaderplan hat 14 Stürmer, 9 Verteidiger und 2 Torhüter. Hat ein Verein schon einen dritten Torhüter unter Vertrag, füllt er trotzdem alle 25 Plätze: 26, erlaubt sind 27. Nachgestellt im Testsommer: vier von vier Vereinen mit drittem Torhüter enden bei 26. Der Kader der drei Vereine aus dem Lauf passt dazu. Falsch ist die Messzeile.

**Gebaut (26.12.2026):** Die Messzeile prüft jetzt den Austausch selbst: Stehen der alte Spieler und sein Ersatz am 31. Juli beide unter Vertrag?

## Absteiger
- **`c-tue` 2035 (21 Zuteilungen):** Konto −532.000 € unter der Kreditlinie, also Transfersperre; nach dem 28. April keine Unterschrift. Folge der Regel, ein Fall in zehn Saisons.
- **`c-kau` 2029 (13 Zuteilungen):** zwei Ursachen.
  1. *Zu wenig Geld im Maiplan.* Freie Werbeflächen zählen nur halb, werden bis August aber fast immer verkauft. Wer die Liga wechselt, verliert viele Sponsoren auf einmal. Spielerbudget Mai ÷ September: Vereine ohne Ligawechsel 0,99, Aufsteiger 0,82, Absteiger 0,76 (Median). Das Geld kommt erst am 1. August, wenn der Markt leer ist.
  2. *Gebote aus der alten Liga laufen weiter.* Absteiger unterschreiben 0,83 Spieler je Verein ohne Platz im neuen Plan (Vereine ohne Wechsel 0,19), zusammen 8 % des Spielerbudgets. `c-kau` holte so einen Verteidiger für 242.000 €, danach fehlte das Geld für zehn Stürmer.

Nachgerechnet an der weitergespielten Endwelt: Fünf Tage nach dem Maiplan (31. Mai) haben die KI-Vereine ihre freien Flächen vergeben. Ein Plan von diesem Tag trifft das Budget vom 1. August fast genau:

| Verein | Maiplan 26.5. | neu gerechnet 31.5. | 1. August |
|---|---|---|---|
| `c-reg` (Absteiger) | 2,06 Mio. € | 2,61 | 2,61 |
| `c-pei` (Aufsteiger) | 1,57 | 2,50 | 2,42 |
| `c-lin` (Absteiger) | 0,75 | 0,75 | 0,69 |
| `c-gun` (Aufsteiger) | 0,76 | 0,79 | 0,73 |

Nebenbeobachtung: Bei Aufsteigern bleiben Werbeflächen nach dem 1. August leer, deren Vertrag nur für die alte Liga galt (2 von 2 Aufsteigern im Nachstellen).

**Entscheidung Matthias (26.12.2026):** beide Ursachen beheben, `c-tue` bleibt. Auf `k22-ki` gebaut (76e0fdf1): Die KI schließt ihre Sponsorenverträge am selben Tag vor dem Maiplan ab (statt fünf Tage danach den Plan neu zu rechnen) und zieht danach Gebote zurück, für die kein Platz ist oder die mehr kosten, als sie heute bieten würde.

## Wie `c-tue` unter die Kreditlinie rutschte
Konto am Saisonende in T€: 2026 264 · 2027 159 · 2028 −158 · 2029 192 · 2030 10 · 2031 −173 · 2032 −124 · 2033 −371 · 2034 −532 · 2035 −293.

Zusammen landete der Verein 1,37 Mio. € unter seinen Plänen: Spieltag −1,04 Mio., Sponsoren −0,44 Mio., nicht geplantes Personal −0,65 Mio. (2027–2030, mit Punkt 1 behoben), dagegen 0,86 Mio. bei den Spielern gespart; Rest Abfindungen und übrige Kosten. 2032 bis 2034 plante er mit dem Viertelfinale, war aber nur Zehnter bis Zwölfter nach Stärke und wurde 13., 12., 13. Das Muster gilt allgemein: Das untere Tabellendrittel landet im Mittel rund 3 % vom Umsatz unter Plan, das obere 3 % darüber.

Ein Sanierungsfall war es nie (O-120): Geprüft wird, ob der Verein mit den **bestehenden** Verträgen aus dem Minus kommt. Bei `c-tue` liefen jeden Sommer fast alle aus, also hieß die Antwort immer ja.
