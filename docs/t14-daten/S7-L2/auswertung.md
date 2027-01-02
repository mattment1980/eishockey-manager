# Lauf S7-L2 – Paket A2, Auswertung

Stand 13da311, 8 Welten × 15 Saisons, Laptop, 2.1.2027 (11:45 bis 14:09). Zwei Stände: **alles** (Option, Ausländerkurve, Superstars) und **ohne Kurve**. Verglichen auf denselben Welten mit Paket A und „online“ aus S7-L1. Alle Zeilen: `vergleich-vier-staende.txt`; Ziele: `monitor.md`.

## 1 Wichtigste Kennzahlen

| Kennzahl | Ziel | online | Paket A | ohne Kurve | alles |
|---|---|---|---|---|---|
| Talente Liga 3 wechseln seitwärts (%) | ≤ 15 | – | 35¹ | 17,8 | 17,1 |
| Talente, nach vier Jahren nicht höher (%) | ≤ 25 | – | 35¹ | 39,0 | 44,0 |
| Ausländer beim Aufsteiger Liga 1 | 7–9 | 6,1 | 5,0 | 5,5 | 6,4 |
| Aufsteiger hält Klasse Liga 1 (%) | 50–80 | 47 | 40 | 48 | 46 |
| Saisons mit abgehängtem Letzten Liga 1 (%) | ohne | 38 | 71 | 64 | 52 |
| Superstars finden Verein (%) | ≥ 67 | – | – | 55 | 74 |
| Superstars mit zwei Bietern (%) | ≥ 50, Stopp 30 | – | – | 16 | 37 |
| Abstand Liga 1–2, letzte minus erste Saison | −0,15 bis 0,2, Stopp −0,3 | −0,35 | −0,10 | −0,22 | −0,34 |
| Spielerbudget genutzt Liga 1 (%) | 92–100, Stopp 90 | 92,0 | 89,7 | 91,5 | 88,7 |
| Rest der vier Reichsten Liga 1 (%) | ≤ 6, Stopp 12,8 | 9,9 | 13,0 | 10,3 | 13,4 |
| Preisdrift Stärke 11–13 (% je Jahr) | −0,5 bis 2 | 0,9 | 2,2 | 1,7 | 2,5 |
| Spieler ab Stärke 13 (letzte ÷ 3. Saison) | 0,85–1,15 | 1,27 | 1,13 | 1,16 | 0,93 |
| Weltschnitt Stärke, Drift | ±0,3 | 0,44 | 0,18 | 0,33 | 0,26 |

¹ alte Messung mit anderen Grenzen, nur grob vergleichbar.

Gerissene Stopps: Abstand Liga 1–2, Budgetnutzung, Rest der Reichen, Festhängen der Talente (Stopp 35).

## 2 Abstand Liga 1 zu Liga 2

Einmaliges Einpendeln, keine laufende Drift: 2,28 (Start) → 1,99 (Saison 7) → 1,97 (Saison 15). Am Geld liegt es nicht, das Verhältnis der Spielerbudgets bleibt (3,35 → 3,48). Liga 1 sinkt von 12,5 auf 12,2, Liga 2 bleibt bei 10,2. Warum Liga 1 sinkt, ist noch nicht belegt (Vermutung: begrenztes Angebot an starken Ausländern).

## 3 Woher das Restgeld in Liga 1 kommt (1. September, ab Saison 4)

Anteile am Spielerbudget; Zerlegung geht rechnerisch auf.

| Baustein | alle Vereine | Vereine mit mehr als 10 % Rest | vier Reichste |
|---|---|---|---|
| im Mai für keinen Platz verplant | 4,3 | 6,1 | 9,0 |
| für offene Plätze verplant, bis 31. Juli nicht ausgegeben | 5,8 | 7,5 | 3,9 |
| unter Vertrag, aber am 1. September nicht mehr da | 6,3 | 8,0 | 7,2 |
| Budget nach Mai geändert | −1,2 | 0,3 | −2,2 |
| im August noch verpflichtet | −3,1 | −3,4 | −3,3 |
| **Rest** | **12,1** | **18,5** | **14,5** |

**Abgänge am 1. August.** Nachgespielter Sommer, 28 Vereine, 2 Welten: 6,4 % des Budgets fallen an diesem Tag weg, davon 3,5 Karriereende (ab 36 Jahren 25 %, ab 38 sicher, auch mit frischem Vertrag) und 3,0 Ausländer, fast alle mit Ausstiegsklausel (35 % Chance ab Stärke 13). Beides wird in `data/src/transition.ts` (`settleContracts`) erst am 1. August gewürfelt; kein Plan der KI kennt das Risiko. Liga-1-Vereine schließen je Saison rund 7 Verträge mit Spielern ab 37.

Vereine mit solchem Abgang (59 %): Rest 13,6 %, 57 % unter 90 % Nutzung. Ohne Abgang: 9,6 %, 37 %. Das ist ein Zusammenhang, kein Beweis für die volle Wirkung.

Die frühere Vermutung „Budget wächst nach Mai“ gilt für Stuttgart (Welt 2031), nicht für die Liga.

## 4 Nicht geprüft

- Regression gegen die Basen der Schichten 4 bis 6.
- Ursache für das Festhängen der Talente und für den Rückgang der Liga 1 um 0,3.
- Abgehängte Letzte in Liga 3 (7 → 23 %), Preis Stärke 9 (0,77).
- Verluste durch Karriereende und Klausel sind nicht als eigene Kennzahl im Lauf; Aufteilung nur aus 28 Vereinen.

## 5 Warum die vier Reichsten im Mai 9 % nicht verplanen (Nachtrag 2.1.2027)

- **Im Mai ist oben nichts mehr frei.** Welt 2031, 20.5.2042: 6 freie Spieler ab Stärke 13 (drei davon Superstars), in Liga 1 sind 56 ab 13,5 unter Vertrag. Vier der 14 Vereine haben mehr als 10 % nicht verplant. Ohne die Regel „kein Spieler weit über seiner Reihe“ sänke ihr Rest nur um 0 bis 5 Punkte.
- **Entschieden wird es im Herbst.** Die vier Reichsten geben von Oktober bis Dezember 29 % ihres Budgets für 5,9 Verlängerungen aus, nur 10,7 % für 1,9 Neuzugänge. Bei 70 % der Verlängerungen sind sie der einzige Bieter, Preis 1,02 × Markt; bei Neuzugängen 14 % und 1,15 ×.
- **Alle Abschlüsse ab Stärke 13,5 in Liga 1, je Welt und Sommer:** 21 Verlängerungen, 15 Neuzugänge; 24 der 36 gehen an die vier Reichsten.
- **Beispiel Stuttgart:** Soll für den linken Flügel der 1. Reihe 14,8, verlängert am ersten Tag mit Pereira (14,0). Zwölf Verlängerungsangebote an einem Tag, damit sind die Plätze belegt, bevor um bessere Spieler geboten wird.
- **Folgerung (Vermutung, nicht gemessen):** Weil jeder zuerst die eigenen Spieler hält, bietet kaum jemand um die Stars der anderen; sie bleiben günstig, und das Geld bleibt liegen.
