# Fallende Preise bei Stärke 9 und 10: Ursache und Vorschläge

Stand 31.12.2026 · Prüfchat · Auftrag Matthias („will ich unbedingt abstellen“) · Ergänzt Fund 2, 3 und 6 in `docs/o151-b66-pruefbericht.md`. Kein Spielcode geändert, kein Lauf.

**Wie geprüft:** Code, alle Abschlüsse aus `o151-l1` (4 Stände × 4 Welten × 12 Saisons), dazu je **eine** Planungsrunde (November) auf den 8 gespeicherten Endwelten ohne Spieltag und eine Nachrechnung des Basispreises mit der echten Funktion `adaptBasePrices` aus den aufgezeichneten Abschlüssen. K1 wurde dafür in einer Wegwerf-Kopie außerhalb des Repos ausprobiert.

## 1. Wie der Preis entsteht

Der Basispreis folgt im Jahr zur Hälfte der mittleren Abweichung aller Abschlüsse vom Marktpreis; Abgänge ohne Angebot zählen mit rund −25 %. Er bleibt nur stehen, wenn sich Aufschläge und Abschläge ausgleichen. Seit O-151 hängt auch die Bietgrenze am Marktpreis. Damit gibt es nichts, was einen fallenden Preis wieder hochzieht: Die Abweichung wird bei Stärke 9 und 10 von Jahr zu Jahr schlechter (+2,1 % in Saison 3, −1,2 % in Saison 12).

## 2. Ursachen

Änderung des Basispreises Saison 3 → 12, deutsche Stürmer 24 bis 30:

| Stand | Stärke 9 | Stärke 10 | Stärke 11 |
|---|---|---|---|
| vorher | +13 % | +8 % | +16 % |
| nur Positionen | +6 % | +5 % | +13 % |
| nur Bietregel | +2 % | −7 % | +5 % |
| beides | −10 % | −14 % | +1 % |

**Ursache A, die stärkere: Die Bietregel kürzt auch das normale Mitbieten.** Der Spielraum (rund 0,4 bis 0,5 Punkte) wird mit der Finanzkraft malgenommen. Der mittlere Verein liegt unter 1, bei nüchternen Bietern um 0,5. Aufschlag, den er höchstens mitgeht:

| | Stärke 9 | Stärke 10 |
|---|---|---|
| früher („bis“, +0,5 Punkte) | 48 % | 33 % |
| heute, nüchtern / normal / hitzig | 16 / 33 / 37 % | 11 / 24 / 27 % |

Die Finanzkraft sollte reichen Vereinen einen Vorteil geben. Sie nimmt aber vor allem den übrigen den normalen Spielraum.

**Ursache B: Die Breite ist gesperrt, solange ein Gerüstplatz offen ist** (`planMarket.ts`, `reach`). Bis dahin bekommen auch eigene Spieler für die Breite kein Angebot. In Liga 3 haben nur 14 bis 20 % der Vereine ihr Gerüst bis Saisonende voll; diese verlängern früh rund 4 Spieler, die anderen 1,5 bis 2,4. Die Sperre ist alt. B-66 verschärft sie, weil Spieler fremder Position keinen Gerüstplatz mehr verdecken. Folge bei Stärke 9 und 10 je Welt und Saison:

| | vorher | beides |
|---|---|---|
| frühe Verlängerungen (Oktober bis Februar) | 79 | 59 |
| Neuzugänge im Juli und August | 101 | 139 |
| Abschlüsse mit gesenkter Forderung | 43 % | 55 % |

Früh verlängert bringt 1,02 × Marktpreis, im Sommer mit gesenkter Forderung und einem Bieter 0,91 ×.

**Ursache C, Hintergrund: Es gibt immer mehr Spieler der Stärke 9 und 10** (Saison 3 → 12: vorher +17 %, jetzt +28 %; bekannt als O-99). Bei Stärke 10 finden rund 10 Spieler je Saison keinen Verein. Ein Teil des Rückgangs dort ist deshalb berechtigt.

**Liegendes Geld:** Es ist der eingesparte Aufpreis. In Liga 1 sinken Aufpreise von 6,1 auf 3,7 % des Budgets, das liegende Geld steigt von 4,5 auf 7,6 %. Allein die Bietregel löst das aus (7,6 %; nur Positionen 4,8 %).

**Berichtigung zu Fund 6:** Der feste Vorrang der Position erklärt weniger Verlängerungen nicht allein. In der ersten Planungsrunde auf den Endwelten mit ausgeglichenen Positionen gibt es keinen Rückgang. Der belegte Weg ist die Sperre aus Ursache B.

## 3. Vorschläge

**K1: Eigene Spieler für die Breite dürfen verlängert werden, auch wenn das Gerüst noch offen ist.** Neuzugänge warten weiter. Das „von“ jedes offenen Gerüstplatzes bleibt reserviert.
Probe, eine Planungsrunde, Liga 3 je Welt: eigene Angebote 27 → 46, davon Stärke 9 und 10 25 → 41. Neue Angebote (88) und offene Gerüstplätze (92 → 91) bleiben gleich. Spieler auf fremden Plätzen im Plan 1,3 → 3,5 (von rund 26 Vereinen).

**K2: Finanzkraft gibt beim normalen Mitbieten nur einen Zuschlag, keinen Abzug.** Unter 1 zählt sie als 1. Plan B und Geldgrenzen bleiben. Keine neue Zahl.
Rechnung mit zwei zufälligen Bietern: Die Grenze des Zweiten, die den Preis setzt, steigt bei Stärke 9 von 1,19 auf 1,34 ×, bei 10 von 1,14 auf 1,23 ×, bei 13 von 1,13 auf 1,17 ×.

**Erwartete Wirkung auf den Preis, Saison 3 → 12** (Mittel aus Stürmern und Verteidigern):

| | Stärke 9 | Stärke 10 |
|---|---|---|
| gemessen heute | −10 % | −12 % |
| K1 | −7 % | −10 % |
| K2 | +1 % | −7 % |
| K1 + K2 | +4 % | −5 % |
| K1 + K2, nur halbe Wirkung | −3 % | −9 % |

Die Nachrechnung trifft die Reihenfolge der vier gemessenen Stände, liegt in der Höhe aber bei Stärke 9 meist 3 bis 9 Punkte zu hoch und bei Stärke 10 meist 8 bis 16 zu niedrig. Verwendet ist deshalb nur der Unterschied zum heutigen Stand. Reaktionen der Vereine auf andere Preise fehlen.

**Trade-offs:** Arme Vereine bieten höher mit, der Vorteil der reichen wird kleiner, Liga 3 zahlt etwas mehr. K1 bindet früh Geld in der Breite, das für ein teures Gerüst fehlen kann.

**Verworfen:**

| Idee | Grund |
|---|---|
| Mindestpreis oder Preis festhalten | Hilfsgröße |
| gesenkte Forderungen nicht mitzählen | versteckt echten Überschuss, Preise stiegen wieder ohne Grund |
| Bietregel zurücknehmen | 38 statt 8 Ausreißer über 4× |
| nur K1 | hebt den Preis zu wenig |

## 4. Nicht geprüft

- Ob das liegende Geld unter 5 % fällt. K2 bringt einen Teil zurück, der Rest braucht wohl eine eigene Lösung.
- Wirkung über mehrere Saisons. Dafür braucht es einen Lauf: 4 Welten × 12 Saisons, dieselben Welten, zwei Stände (K1 + K2 und nur K2) gegen `beides` aus `o151-l1`.
- Ursache C. Bestand und Entwicklung der Spieler gehören in Schicht 7.
