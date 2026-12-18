# Spielstile gegen DEL/DEL2 – Offenheit und Bilanz (O-76)

Stand 18.12.2026, Engine P-29 (`t14-runde` a7a4afe), nur Labor. Zugehörig: T-14 Schicht 2b.

## Frage (Matthias)

Gibt es in der DEL Teams, die bewusst offen spielen (viele Tore für und gegen), und andere, die geschlossen spielen (wenig/wenig)? Dann sind unsere Spielstile begründet. Schlecht wäre ein Stil, der nur Vorteile bringt (viele Tore, wenige Gegentore).

## Begriffe

- **Stärke** = (Tore für − Tore gegen) je Spiel.
- **Offenheit** = (Tore für + Tore gegen) je Spiel.
- **Echte Streuung** = gemessene Streuung ohne den Anteil, den der Zufall bei der Spielzahl allein erzeugt (Poisson, leichte Überstreuung 1,1).

## 1 DEL und DEL2, Hauptrunden 2015/16–2024/25

Daten: `del-del2-2015-2025.csv` (englische Wikipedia, Saisonseiten). 2020/21 (Corona, 38 Spiele, Gruppen) nicht ausgewertet. DEL2 2015/16: Summen für/gegen weichen um 87 Tore ab (vermutlich eine Zeile fehlerhaft), ändert das Bild nicht.

| | DEL | DEL2 |
|---|---|---|
| Team-Jahre | 128 | 126 |
| Tore je Spiel | 5,82 | 6,29 |
| Streuung Stärke | 0,63 | 0,76 |
| Streuung Offenheit gemessen / Zufall | 0,35 / 0,35 | 0,47 / 0,36 |
| **echte Streuung Offenheit** | **≈ 0,2** (aus Wiederholung im Folgejahr) | **≈ 0,25–0,3** |
| Korrelation Tore für ↔ gegen | −0,54 | −0,45 |
| Offenheit wiederholt sich im Folgejahr (gleicher Verein) | r = +0,40 | r = +0,27 |
| Quadranten stark / schwach / offen / geschlossen | 43 / 48 / 16 / 21 | 40 / 40 / 19 / 27 |

Beispiele offen: Iserlohn 2018/19 (162:189), Heilbronn 2018/19 (204:206). Geschlossen: Köln 2016/17 (145:109), Weißwasser 2023/24 (126:123).

**Ergebnis:** Offene und geschlossene Teams gibt es, die Offenheit ist zum Teil ein dauerhafter Stil. Sie ist aber klein (≈ ±0,2–0,3 Tore je Spiel) gegenüber der Stärke (2–3-fach größer).

## 2 Engine: Spielstile in gemischten Ligen

Labor `scripts/_stilbilanz.ts` (lokal, nicht im Repo): 12 Welten, Liga 1–3 zum Saisonstart, jeder gegen jeden, eigene (zugeloste) Stile, ≈ 480 Teams.

| Stil | Tore für | Tore gegen | Offenheit | Bilanz |
|---|---|---|---|---|
| Schnell | 3,29 | 3,68 | 6,97 | −0,39 |
| Offensiv | 3,50 | 3,29 | 6,79 | +0,21 |
| Hart | 3,15 | 3,03 | 6,18 | +0,12 |
| Lock | 3,14 | 2,95 | 6,09 | +0,19 |
| Standard | 2,93 | 2,96 | 5,89 | −0,03 |
| Defensiv | 2,54 | 2,72 | 5,26 | −0,18 |

Alle Teams einer Liga mit demselben Stil (Tore je Spiel, Liga 1): Defensiv 4,51 · Standard 5,57 · Lock 6,14 · Hart 6,18 · Offensiv 7,75 · Schnell 8,73 (92 Konter je Spiel gegen 26 bei Standard).

Echte Streuung je Team (26 Spiele): Offenheit L1 ≈ 0,58, L2 ≈ 0,62; Stärke L1 ≈ 1,0, L2 ≈ 0,66.

**Ergebnis:**
- Richtung stimmt: offene Stile kassieren auch mehr; kein Stil bringt viele Tore ohne Gegentore.
- Offenheit streut 2–3-mal so stark wie in der DEL (Spanne der Stile 1,7 Tore).
- Bilanz je Stil −0,39 bis +0,21: die Wahl des Stils wirkt so stark wie ein großer Teil des echten Stärkeunterschieds. Offensiv ist für alle die beste, Schnell die schlechteste Wahl.

## 3 Vorschlag Zielwerte für Schicht 2b

- **Offenheit:** Ein Stil verschiebt die Tore je Spiel (für + gegen, gegen gemischte Liga) um höchstens ≈ ±0,3–0,5 gegenüber Standard.
- **Bilanz:** Kein Stil im Schnitt mehr als ≈ ±0,1 Tore Bilanz gegen eine gemischte Liga; Vorteile nur gegen passende Gegner (Konter über Kreuz, E2.4).
- Ergänzt E2.4 (beste Option ≤ +1,5 Punkte über Standard, beste Kombination ≤ +3).

## 4 Nebenbefunde (gehören nicht zu 2b)

- **Messung:** Der Tordurchschnitt einer Liga hängt stark davon ab, welche Stile der Weltgenerator zugelost hat (`TACTIC_STYLES`, fest für das ganze Spiel). Bei 4 Welten ist das Rauschen; für Torziele mit Standard-Taktik oder ≥ 8 Welten messen.
- **Liga 1 vs. 2:** Bei gleichem Stil liegt Liga 1 nur 0,05–0,36 Tore über Liga 2. Ein Teil davon kommt aus Abseits und Zielen, die gegen den festen Wert 140 rechnen statt gegen den Gegner (`nz.offside`, `shot.aim`), sowie aus Modifikatoren gegen 140 mit ungleichen m je Seite (Angreifer-Pass-Szenen m-Summe 0,7–0,9, Abwehr 0,3).
- **Stärke Liga 1:** Echte Streuung der Stärke ≈ 1,0 gegen DEL ≈ 0,5 – zu weit gespreizt (passt zu 3+ ≈ 39 %); Liga 2 stimmt (0,66 / 0,67). Gehört zu 2c bzw. Schicht 4 (Spreizung der Startwelt).
