# T-14 Schicht 5, Thema 1 – Torhüter in Liga 1 (O-128, O-83), 27.12.2026

Nur gelesen, kein Lauf. Daten: Rohdaten S5-L5 (vier Welten × 12 Saisons, dazu vier Endwelten), Abschlüsse aus S5-L6. S5-L5 und S5-L6 unterscheiden sich nur durch A-124 bis A-129. Skripte: `werkzeug/`.

**Frage:** Kaufen die Vereine schwächere Torhüter, weil gute zu teuer sind, oder planen sie zu wenig ein?

**Antwort: im Mittel keins von beidem.** Die Torhüter sind so stark wie geplant und wie in der Startwelt. Sie erklären nur einen kleinen Teil der hohen Punktzahlen.

## Befund

| Prüfung | Ergebnis |
|---|---|
| Stärkster Torhüter je Verein, Liga 1 | 2026 13,1 · 2030 13,0 · 2034 12,7 · 2037 13,1; Feldspieler gleich (12,5) |
| Abstand zum eigenen Plan (Teamstärke + 0,59) | im Mittel −0,1 (560 Vereinssaisons ab 2028); 11 % liegen mehr als 1 Punkt darunter |
| Preis | Abschlüsse ab Stärke 13 zu 95–98 % des Basispreises bei 1,1–1,4 Bietern: kein überhitzter Markt |
| Fangquote | 0,77 Prozentpunkte je Stärkepunkt; schon in Saison 1 nur 89,8 % (Ziel ab 90,2), danach 89,5 % |
| Tore Liga 1 | Saison 1 6,31, danach 6,2–6,6 |

**Warum war Schicht 4 besser?** Dort stand in Saison 8 im Schnitt 13,6 im Tor, mehr als der heutige Plan vorsieht. Wahrscheinlich, weil Torhüter damals zu billig waren (O-80). Nicht einzeln belegt.

## Zwei Nebenfunde

1. **Der Ersatztorhüter spielt zu fest.** `planFor` (`core/flow/matchday.ts:80`) stellt bei KI-Vereinen in jedem vierten Hauptrundenspiel den zweiten Torhüter auf, egal wie stark oder müde. Die Zahl steht in der Logik statt in `config/`. Dazu kommen Pausen nach Frische (`training/rotation.ts`) und Ausfälle. Zusammen bekommt der Stärkste in Liga 1 nur 68 % der Spiele. Der Zweite ist 2,6 Punkte schwächer und hält 88,3 statt 89,9 %. Auch bei mehr als 3 Punkten Abstand spielt der Stärkste nur 72 %.
2. **Starke Torhüter ohne Verein.** In den vier Endwelten sind Anfang September 15 Torhüter ab Stärke 12,5 frei, unter Vertrag stehen 42. 13 der 15 sind Ausländer. Zwei Drittel der Erstligisten haben 10 oder 11 von 11 Lizenzen belegt. Die Vereine mit freien Lizenzen haben aber keine deutlich besseren Torhüter: Lizenzen allein erklären es nicht.

## Optionen

Größenordnung aus dem Labor des Testchats: Torhüter +0,5 Stärke = −0,17 Tore je Spiel und −1,8 Spieler mit 50+ Punkten. Damit umgerechnet, nicht simuliert.

| | Eingriff | Tore | Spieler mit 50+ (heute 15,6, Ziel 3–10) | Preis |
|---|---|---|---|---|
| A | Torhüter so lassen | 0 | 0 | – |
| B | Ersatztorhüter nach Grund einsetzen: Frische, Abstand zum Ersten, Spieldichte statt fest jedes vierte Spiel | rund −0,1, wenn der Stärkste 80 statt 68 % spielt | rund −1 | wirkt in allen Ligen; Liga 3 hat schon wenig Scorer; Belastung der Ersten steigt |
| C | Vereine planen Torhüter 0,5 stärker (`SLOT_PLAN.OFFSET.G1`) | höchstens −0,17 | höchstens −1,8 | Geld fehlt bei Feldspielern; die freien starken Torhüter brauchen meist eine Lizenz; Wirkung offen |

**Empfehlung: B, nicht C.** B behebt eine starre Regel ohne Grund im Spiel. Vorher fehlt der DEL-Wert, wie viele Spiele der erste Torhüter macht.

**Auch B und C zusammen erreichen das Ziel nicht.** Der größere Hebel muss bei den Scorern liegen: Eiszeit der Reihen, Überzahl, Verteilung der Stars. Das ist der nächste Schritt in Thema 1.

## Nicht geprüft

- Schicht-4-Rohdaten der Torhüter (liegen auf dem Laptop)
- Einzelwirkung des Preises × 1,6 (L64)
- Wirkung von B auf Frische und Verletzungen der Torhüter
- Einsätze der ersten Torhüter in der DEL
