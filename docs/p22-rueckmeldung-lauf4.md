# P-22 Rückmeldung Lauf 4 (Test-Chat, 13.12.2026)

Stand: Code `5aa0384` (Zweig `p22-engine-feinschliff`, T-6 und Schritt 9), `K08.K` 0,030. Gerechnet auf dem Laptop von Matthias.
Vorgänger: `docs/p22-rueckmeldung-lauf3.md` (Läufe 1–3c). Übersicht aller Läufe als Präsentation: siehe Abschnitt 9.

## Kurzfassung

- **P-22 verändert Wirtschaft, Infrastruktur und Kaderentwicklung nicht.** Im Welt-Lauf (8 Welten × 15 Saisons, P-22 an gegen aus) unterscheidet sich keine Kennzahl zu Finanzen, Hallen, Fans, Stärke-Drift oder Meistervielfalt.
- **Die Spiele sind enger geworden, wie gewollt.** Spiele mit 3+ Toren Unterschied: −2,3 Punkte in Liga 1 und −2,9 in Liga 3. Spiele mit einem Tor Unterschied sind in Liga 1 und 2 im Zielbereich.
- **Ein Problem bleibt: zu viele Tore in Liga 1 und 2.** Gegenüber P-22 aus: +0,34 bzw. +0,39 Tore je Spiel, 10+ Tore +2,7 bzw. +3,5 Punkte. Die Fangquote der Torhüter fällt dabei um 0,6 bzw. 0,5 Punkte. Ursache: Torhüter oder T-5, siehe Befund 1. Die Grundchance je Schuss (`SHOT_BASE`) ist **nicht** der richtige Hebel.
- **Drei Reihen holen über die Saison nicht mehr Punkte als vier** (+0,03 ± 0,04 je Spiel, nicht unterscheidbar). Das Ziel von T-3 ist erreicht. Der Abschlag `YOUNG.LINE_COST` ist mit 0,2–0,3 jetzt zu groß; gemessen wurden ≈ 0,03–0,13.
- Fitness vor dem Spiel −0,7, jeder Zehnte −2 (Überlastung T-3). Verletzungen unverändert.
- **Rechenzeit** P-22 an gegen aus: gleich (Z10 grün).

## 1 Was gerechnet wurde

| Teil | Aufbau | Ergebnis-Ordner |
|---|---|---|
| Spiel-Labor | Liga 1–3, Mannschaften nach 39 Spieltagen, „Saison“ und „verteilt“, je 6.000 Spiele; Varianten `SHOT_BASE` 0,055 / 0,0525 / 0,050, `K` 0,027 und Kombinationen | `p22-l4-liga{1,2,3}-{saison,verteilt}`, `p22-l4z-liga{1,2,3}` |
| Drei Reihen über die Saison | 3 Welten × 2 Saisons, 36 Testvereine mit drei Reihen gegen dieselben mit vier | `p22-l4-drei-*.txt` |
| Neumessung `LINE_COST` | `scripts/eichung-drei-reihen.ts spiegel` mit Saison-Fitness aus dem Drei-Reihen-Lauf (Stürmer 88,2 gegen 91,0; Verteidiger 88,5 gegen 88,4), 6.000 Spiele × 4 Welten je Liga | `p22-l4z-linecost.txt` |
| Welt-Lauf | 8 Welten × 15 Saisons, alle Spiele mit der Engine; Basis P-22 an gegen `{"P22.ON":false}` | `p22-l4-welt` |

Nicht gemacht: `pnpm simlab eichen` (Würfeltabelle). Der Welt-Lauf rechnet mit der Engine, die Würfeltabelle wird dafür nicht gebraucht. Das Eichen steht vor dem Merge noch aus (siehe Abschnitt 8).

## 2 Zielgrößen (Stand nach Lauf 4)

| Ziel | Stand | Ampel |
|---|---|---|
| Z1–Z8 | unverändert gegenüber Lauf 3c (keine Änderung an diesen Stellschrauben) | wie Lauf 3c |
| Z9a Stärkewirkung „verteilt“ (Spiel-Labor) | L1 70,2 · L2 68,2 · L3 67,8 % (Ziel 62–65, nicht darunter) | gelb: zu hoch, nicht zu niedrig |
| Z9a im Welt-Lauf (+1 Stärkepunkt) | L1 65,7 · L2 66,6 · L3 68,4 % (P-22 aus: 64,6 / 64,2 / 66,8) | L1 grün, L2/L3 gelb |
| Z9b 10+ Tore „nicht schlechter als heute“ | Welt: L1 11,3 (aus 8,6) · L2 13,1 (aus 9,6) · L3 11,8 (aus 11,6) | **rot** L1/L2, grün L3 |
| Z9c Tore | Welt: L1 6,11 (aus 5,77) · L2 6,37 (aus 5,98) · L3 6,14 (aus 6,17) | gelb |
| Z9c Verlängerung | Welt: L1 19,4 · L2 18,6 · L3 17,6 % (aus 19,6 / 19,2 / 17,5) | gelb, nicht P-22 → O-42 |
| Z9c Ein-Tor-Spiele | Welt: L1 41,8 · L2 41,2 · L3 38,6 % (aus 41,6 / 42,0 / 37,7) | grün, L3 rot wie ohne P-22 |
| Z9c Heimsiege | Welt: L1 55,5 · L2 55,6 · L3 55,0 % | grün |
| Z10 Rechenzeit | Welt-Lauf je Welt ≈ 1.950 s an gegen ≈ 2.010 s aus | grün |

Zum Vergleich: Die Spiel-Labor-Mannschaften „nach 39 Spieltagen“ haben ≈ 0,8 Tore mehr als die Welt (L1 basis 6,96 gegen 6,11). Für das Torniveau zählt deshalb der Welt-Lauf. Das Spiel-Labor zeigt nur die Richtung einer Stellschraube.

## 3 Befunde an den Bau

### Befund 1 – Mehr Tore mit P-22, weil die Torhüter schlechter halten (Liga 1 und 2)

- **Situation:** Im Welt-Lauf hat P-22 in Liga 1 +0,34 und in Liga 2 +0,39 Tore je Spiel, 10+ Tore +2,7 / +3,5 Punkte. Gleichzeitig sinkt die Fangquote um 0,60 / 0,50 Punkte. Das ist **in allen 8 Welten** so. Liga 3 ist unverändert (Fangquote +0,14, nicht unterscheidbar).
- **Größe:** Bei etwa 60 Schüssen je Spiel kosten 0,6 Punkte Fangquote ≈ 0,36 Tore. Die gesunkene Fangquote erklärt also den ganzen Anstieg.
- **Complication:** Ein globales `SHOT_BASE` trifft nicht alle Ligen (Spiel-Labor):

| `SHOT_BASE` | L1 Tore / 10+ | L2 Tore / 10+ | L3 Tore / 10+ |
|---|---|---|---|
| heute | 6,96 / 19,3 | 6,07 / 10,3 | 6,16 / 12,1 |
| 0,055 | 6,55 / 15,6 | 5,65 / 7,5 | 5,67 / 8,1 |
| 0,0525 | 6,17 / 11,7 | 5,41 / 5,9 | 5,58 / 8,2 |
| 0,050 | 5,98 / 10,6 | 5,19 / 4,5 | 5,42 / 7,0 |

  Ein Wert, der Liga 1 richtig stellt, macht Liga 2 und 3 zu torarm. Liga 3 hat P-22 gar nicht verändert, würde aber mitgesenkt. Das wäre ein Ausgleich an der falschen Stelle.
- **Zwei Ursachen sind am Code möglich** (nicht gemessen, deshalb ein kurzer Prüflauf nötig):
  1. *Torhüter-Verschiebung im Mittel negativ.* `goalieShift` rechnet die Bereitschaft gegen `STATE.REF_FITNESS` normal **95** und `REF_MORALE` normal 60. Liegt der typische Torhüter am Spieltag darunter, hält er „im Normalzustand“ schlechter als vor P-22. Bei den Feldspielern hebt sich das auf (Angriff und Abwehr sinken gleich), beim Torhüter nicht.
  2. *Spielstand-Effekt T-5.* Wer zurückliegt, greift stärker an (`TRAIL_OFF` 0,05) **und** verteidigt schlechter (`TRAIL_DEF` 0,015). Das gibt Tore in beide Richtungen und senkt die Fangquote, weil gefährlichere Schüsse kommen.
- **Solution:**
  - A: Prüflauf Spiel-Labor Liga 1 und 2 (≈ 8 Min.) mit drei Varianten: `G_READY_SHIFT_*` = 0; `G_FORM_SHIFT_*` = 0; `TRAIL_DEF` = 0. Zusätzlich die mittlere Verschiebung `goalieShift` je Spiel ausgeben (Bau: kleine Kennzahl im Labor).
  - B: `SHOT_BASE` je Liga – nicht empfohlen, das wäre eine Hilfsgröße.
  - C: Globales `SHOT_BASE` 0,0525 – nicht empfohlen, weil Liga 2/3 dann zu torarm werden.
- **Recommendation: A.** Zeigt sich Ursache 1, ist die saubere Lösung, den Bezugspunkt „normal“ beim Torhüter auf den typischen Spieltagszustand zu setzen. Das ist keine Hilfsgröße: Ein normaler Torhüter hält dann wie vor P-22. Zeigt sich Ursache 2, kann `TRAIL_DEF` sinken und dafür `TRAIL_OFF` leicht steigen, damit die knappen Spiele bleiben.

### Befund 2 – Abschlag für drei Reihen (`YOUNG.LINE_COST`) ist jetzt zu groß

- **Situation:** Gemessen mit der Saison-Fitness aus dem Drei-Reihen-Lauf (Spiegel, 6.000 Spiele × 4 Welten je Liga):

| Liga | Siege drei Reihen | Stärkeabstand nominell | wirkt in der Engine | Abschlag gemessen | heute `LINE_COST` |
|---|---|---|---|---|---|
| 1 | 52,1 % | +0,15 | +0,12 | **0,03** | 0,30 |
| 2 | 50,4 % | +0,16 | +0,02 | **0,13** | 0,24 |
| 3 | 51,5 % | +0,13 | +0,09 | **0,03** | 0,20 |

  Messfehler je Liga ± 0,08 (95 %).
- **Complication:** Mit 0,2–0,3 unterschätzen Würfeltabelle und Anzeige drei Reihen. Die KI und der Spieler bekommen also ein falsches Bild. Der wahre Preis der drei Reihen liegt jetzt über die Saison in der Fitness (T-3), nicht mehr im einzelnen Spiel.
- **Solution:** A einheitlich 0,07 (Mittel, Unterschiede zwischen den Ligen liegen im Messfehler); B je Liga wie gemessen; C lassen.
- **Recommendation: A, 0,07 für alle Ligen.** Kommentar am Wert: „P-22 Lauf 4, Spiegel mit Saison-Fitness“. Danach `pnpm simlab eichen` (siehe Abschnitt 8).

### Befund 3 – Drei Reihen über die Saison: Ziel von T-3 erreicht

- Punkte je Spiel: vier Reihen 1,459, drei Reihen 1,491 → +0,032 ± 0,042 (nicht unterscheidbar). K-18 vor P-22: +0,08.
- Je Liga: L1 +0,05, L2 +0,06, L3 −0,01.
- Fitness der Stürmer 91,0 → 88,2 (−2,9; K-18: −2,1), Verteidiger gleich (88,4 / 88,5). Verletzungen +0,5 je Verein und Saison (Basis 22,9).
- Keine Änderung nötig.

### Befund 4 – Stärkewirkung leicht über Ziel, Duellschärfe bleibt

- **Situation:** Im Welt-Lauf hebt P-22 die Stärkewirkung um 1,1 (L1), 2,4 (L2) und 1,6 (L3) Punkte. „Top 4 gegen Bottom 4“: L1 84,2 % (aus 80,9) und L3 84,2 % (aus 81,9) – rot (Ziel 74–80). Punkte Erster minus Letzter in Liga 3: 2,21 (Ziel 0,9–1,6), aber auch ohne P-22 2,10.
- **Complication:** `K` 0,027 senkt die Stärkewirkung im Spiel-Labor nur in Liga 1 verlässlich (70,7 → 68,3 %). In Liga 2 und 3 liegt der Unterschied im Rauschen. Matthias will die Duellschärfe nicht als Hebel (Saisonbeginn: starke Mannschaften sonst zu schwach).
- **Recommendation:** `K` bleibt 0,030. Zuerst Befund 1 lösen: weniger Torhüter-Ausreißer heißt auch weniger hohe Siege der Starken. Danach Stärkewirkung im Welt-Lauf neu ansehen. Liga 3 (große Spreizung) ist ein Thema der Ligastruktur, nicht von P-22.

### Befund 5 – Verlängerungen (O-42) nicht durch P-22

- Verlängerungen im Welt-Lauf mit und ohne P-22 gleich (L1 19,4 / 19,6; L2 18,6 / 19,2; L3 17,6 / 17,5). Bleibt bei O-42.

## 4 Wirtschaft, Infrastruktur und Teams über 15 Saisons

Mittel über 8 Welten, **P-22 an / aus**, Saison 1 → Saison 15:

| Liga | Stärke Ø | Streuung Stärke | Sitzplätze | Komfort | Ausstattung (Summe) | Fans | Umsatz (Mio. €) | Gehälter (Mio. €) | Kontostand (Mio. €) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 12,62 → 12,75 / 12,66 → 12,77 | 1,05 → 0,74 / 1,04 → 0,74 | 8.250 → 8.595 / 8.758 | 1,43 → 2,27 / 2,28 | 13,4 → 16,5 / 16,8 | 64,8 → 68,7 / 69,2 | 14,8 → 17,1 / 17,4 | 6,6 → 7,5 / 7,7 | 3,0 → 17,3 / 19,0 |
| 2 | 10,02 → 10,95 / 10,09 → 10,93 | 0,75 → 0,50 / 0,73 → 0,51 | 4.036 → 4.847 / 4.704 | 1,00 → 1,46 / 1,51 | 6,7 → 8,8 / 8,8 | 50,9 → 62,4 / 61,3 | 5,2 → 6,4 / 6,2 | 2,0 → 2,5 / 2,3 | 1,1 → 2,6 / 2,6 |
| 3 | 8,42 → 9,30 / 8,46 → 9,45 | 1,16 → 1,44 / 1,15 → 1,14 | 2.915 → 3.107 / 3.188 | 1,00 → 1,07 / 1,06 | 1,4 → 2,7 / 2,8 | 45,0 → 49,1 / 50,7 | 2,5 → 2,5 / 2,6 | 0,8 → 0,8 / 0,9 | 0,5 → 1,0 / 1,1 |

- **Kein Unterschied durch P-22** bei Finanzen, Hallen, Fans, Kaderstärke, Meistervielfalt (L1 6,8 verschiedene Meister in 10 Saisons), Insolvenzen, Sanierungen. Alle Unterschiede sind „nicht unterscheidbar“.
- **Auffällig, aber nicht P-22** (gleich mit und ohne, für die zuständigen Pakete):
  - Kontostand Liga 1 wächst von 3 auf 17–19 Mio. € (Median 31 % vom Umsatz, Ziel 5–20) → P-23 Geldsenken.
  - Gehaltsrahmen L1 nur zu 72 % genutzt, Jahresüberschuss L1 5,9 % (Ziel 1–3) → P-23.
  - Weltschnitt der Stärke +0,8 über 15 Saisons (Ziel ±0,2), Liga 2/3 je ≈ +0,9 → Spielerentwicklung/K-18.
  - Fitness vor dem Spiel 83–85 (Ziel 88–92), jeder Zehnte unter 73–77 (Ziel 80–85), schon ohne P-22 rot → P-12/Fitnesssteuerung.
  - Auslastung der Hallen in allen Ligen über Ziel.
  - Aufsteiger hält die Klasse: mit P-22 L1 61,6 % (aus 50,9), L2 76,1 % (aus 63,7). Richtung gut, aber nicht unterscheidbar.

## 5 Deckel (O-50)

Unverändert zu Lauf 3: Keiner der vier alten Deckel greift. Sie können mit dem Abbau des Schalters entfallen.

## 6 Empfehlungen an den Bau (Reihenfolge)

1. **Prüflauf Torniveau** (Befund 1, Variante A): Kennzahl „mittlere Torhüter-Verschiebung je Spiel“ ins Labor, dann 3 Varianten in Liga 1 und 2. Erst danach entscheiden, ob der Bezugspunkt des Torhüters oder `TRAIL_DEF` geändert wird. **Kein `SHOT_BASE`.**
2. **`YOUNG.LINE_COST` 0,07** in allen Ligen (Befund 2).
3. `pnpm simlab eichen` (Würfeltabelle neu, Schritt 9) nach 1 und 2.
4. Bestätigung: ein Welt-Lauf 8 × 10 (≈ 30 Min. auf dem Laptop), P-22 an gegen aus. Ziel: Tore L1/L2 höchstens +0,1 gegen aus, 10+ nicht über aus, Fangquote im Ziel 90,2–91.
5. `K08.K` bleibt 0,030. Verlängerungen → O-42.

## 7 Verworfene Wege in Lauf 4

- `SHOT_BASE` global oder je Liga als Antwort auf die Torflut: trifft nicht die Ursache (Befund 1).
- `K` 0,027: wirkt nur in Liga 1 verlässlich, Duellschärfe als Hebel ist von Matthias ausgeschlossen.

## 8 Offen

- Würfeltabelle eichen (`pnpm simlab eichen`) nach der Änderung von `LINE_COST`.
- Spiel-Labor-Mannschaften „nach 39 Spieltagen“ haben ≈ 0,8 Tore mehr als die Welt. Für spätere Torniveau-Fragen den Welt-Lauf nehmen oder das Szenario angleichen (Labor-Thema, nicht P-22).

## 9 Präsentation

Zusammenfassung aller Läufe 1–4 als HTML-Präsentation (Artifact „P-22 Zustand im Spiel – Testergebnisse“, privat für Matthias).

## 10 Nachtrag 13.12.2026 früh: Prüflauf Fangquote (Befund 1)

Spiel-Labor Liga 1 und 2, „Saison“ (nach 39 Spieltagen), je 6.000 Spiele × 4 Welten, gepaart. Fangquote = 1 − (Tore − Empty-Net) / Schüsse. Ordner `p22-l4p-liga{1,2}`.

| Variante | L1 Tore | L1 10+ | L1 Fangquote | L2 Tore | L2 10+ | L2 Fangquote |
|---|---|---|---|---|---|---|
| P-22 (basis) | 6,96 | 19,3 | 89,07 | 6,07 | 10,3 | 90,69 |
| Torhüter: Bereitschaft wirkt nicht (`G_READY_SHIFT_*` 0) | 6,76 | 17,2 | 89,46 | 5,83 | 8,7 | 91,02 |
| Torhüter: Form wirkt nicht (`G_FORM_SHIFT_*` 0) | 6,45 | 14,3 | 89,88 | 5,99 | 9,3 | 90,71 |
| Spielstand: Abwehr bleibt (`TRAIL_DEF` 0) | 6,82 | 17,6 | 89,22 | 5,95 | 9,4 | 90,76 |
| P-22 aus | 6,24 | 12,1 | 90,38 | 5,71 | 6,9 | 91,27 |

Zustand der Stammtorhüter nach 39 Spieltagen (Welten 2026 und 2027, Rechnung mit `goalieShift`):

| Liga | Fitness | Form | Moral | Verschiebung Ø | davon negativ |
|---|---|---|---|---|---|
| 1 | 88,4 | **41,7** | 64,5 | **−0,065** | 23 von 28 |
| 2 | 86,9 | 53,2 | 66,3 | −0,012 | 15 von 28 |
| 3 | 88,6 | **59,2** | 67,3 | **+0,026** | 21 von 52 |

Eine Verschiebung von −0,065 bedeutet ≈ 6–7 % mehr Gegentore.

**Lesart:**
- **Hauptursache: die Form der Torhüter (T-4).** In Liga 1 liegt die Form der Torhüter im Mittel bei 42 (normal 50), in Liga 3 bei 59. Ohne Formwirkung fallen in Liga 1 0,51 Tore weniger. Das ist der größte Teil der Lücke von 0,72 zu P-22 aus. Das Gefälle über die Ligen passt zu Welt-Lauf, Liga 3 unverändert: Dort heben die gut geformten Torhüter den Rest auf.
  - Vermutete Ursache: T-4 misst den Torhüter an einer erwarteten Fangquote aus seinem Torhüterwert und dem Stärkeabstand. In Liga 1 sind die Schützen besser. Deshalb bleiben die Torhüter dort fast immer unter der Erwartung, ihre Form sinkt, und sie halten noch schlechter. In Liga 3 läuft es umgekehrt.
- **Zweite Ursache: die Bereitschaft der Torhüter.** Die Torhüter haben am Spieltag eine Fitness von 87–89. Gemessen wird sie aber gegen „normal = 95“. Ohne diese Wirkung fallen 0,20 (L1) bzw. 0,24 (L2) Tore weniger. Bei den Feldspielern hebt sich derselbe Abzug auf, beim Torhüter nicht.
- **Spielstand-Abwehr (T-5) ist ein kleiner Teil:** 0,12–0,14 Tore. Sie bleibt, weil sie die knappen Spiele trägt.

**Situation → Complication → Solution → Recommendation**
- **Situation:** P-22 bringt in Liga 1 und 2 ≈ 0,35 Tore je Spiel zu viel (Welt-Lauf). Grund ist die Fangquote.
- **Complication:** Die Ursache ist nicht die Schusschance, sondern zwei Maßstäbe des Torhüters: Seine Form wird an einer Erwartung gemessen, die die Stärke der Schützen nicht kennt, und seine Fitness an einem Normalwert, den am Spieltag kaum ein Torhüter erreicht.
- **Solution:**
  - A1 (Form): Die Leistungsnote des Torhüters in `training/condition.ts` misst er an den Chancen, die er tatsächlich hatte: erwartete Gegentore aus dem xG der Schüsse gegen ihn minus tatsächliche Gegentore. Das ersetzt die Erwartung aus Torhüterwert und Stärkeabstand. Ursache und Wirkung: Ein Torhüter, der so viele Tore bekommt, wie seine Schüsse erwarten lassen, bleibt in Form 50.
  - A2 (Bereitschaft): „Normal“ der Fitness (`STATE.REF_FITNESS.normal`, heute 95) auf den Spieltagszustand setzen, den das Spiel als gesund anstrebt (Ziel Fitness 88–92, also ≈ 90). Das gilt dann für alle Spieler. Bei den Feldspielern verschiebt es nur das Niveau beider Seiten gleich.
  - B: `SHOT_BASE` – verworfen, siehe Befund 1.
- **Recommendation: A1 und A2.** A1 ist der wichtigere Schritt: Er erklärt den Unterschied zwischen den Ligen und lässt sich am Code prüfen. Mittlere Torhüter-Form je Liga nach 39 Spieltagen soll danach bei ≈ 50 liegen. A2 ist eine Entscheidung für Matthias: Was gilt als „normal fit“? Erwartung nach beiden Schritten: Liga 1 ≈ 0,6 Tore weniger im Labor, damit nahe an P-22 aus. Danach Bestätigung im Welt-Lauf (Abschnitt 6, Punkt 4).

Prüfskript `scripts/p22-goalie.ts` (Zustand der Stammtorhüter je Liga) liegt nur auf dem Laptop. Es kann für die Bestätigung in den Bau übernommen werden.

## 11 Nachtrag 13.12.2026 morgens: Bestätigung T-7 (Code `c46b8b8`)

T-7 umgesetzt: Torhüter-Form gegen erwartete Gegentore beim Nennwert, `LINE_COST` 0,07, Würfeltabelle neu. `REF_FITNESS` bleibt 95 (Matthias). Ordner `p22-t7-*`, Prüfskript `scripts/p22-goalie.ts`.

**Torhüter nach 39 Spieltagen** (4 Welten): Form L1 54,8 · L2 54,1 · L3 53,9 (vorher 41,7 / 53,2 / 59,2); mittlere Verschiebung −0,003 bis −0,005 (vorher −0,065 / −0,012 / +0,026). Das Gefälle über die Ligen ist weg.

**Spiel-Labor** (an / aus, 6.000 Spiele): Tore L1 6,45 / 6,24 (Lücke vorher 0,72), L2 5,94 / 5,71 (0,36), L3 6,31 / 5,86. Liga 3 zeigt jetzt die gemeinsame Restlücke, weil der Formbonus ihrer Torhüter entfallen ist.

**Welt-Lauf 8 Welten × 10 Saisons, P-22 an / aus:**

| Kennzahl | Liga 1 | Liga 2 | Liga 3 | vor T-7 (an − aus) |
|---|---|---|---|---|
| Tore je Spiel | 5,96 / 5,89 (+0,07, n. u.) | 6,22 / 5,97 (**+0,25**) | 6,26 / 6,10 (+0,15, n. u.) | +0,34 / +0,39 / −0,03 |
| 10+ Tore % | 10,5 / 9,5 (n. u.) | 12,0 / 9,6 (**+2,4**) | 12,8 / 10,9 (n. u.) | +2,7 / +3,5 / +0,2 |
| Fangquote | 90,24 / 90,45 | 90,40 / 90,78 | 90,41 / 90,74 | −0,60 / −0,50 / −0,14 |
| Ein-Tor-Spiele % | 41,6 / 41,6 | 41,6 / 42,0 | 38,0 / 37,9 | gleich |
| 3+ Tore Unterschied % | 35,2 / 38,2 | 34,9 / 37,2 | 40,4 / 42,1 | P-22 enger |
| Verlängerung % | 19,0 / 19,6 | 18,7 / 19,3 | 17,1 / 17,5 | gleich (O-42) |
| Siegchance +1 Stärkepunkt % | 66,6 / 64,6 | 66,6 / 64,0 | 69,5 / 66,8 | +1,1 / +2,4 / +1,6 |
| Top 4 gegen Bottom 4 % | 84,1 / 81,0 | 81,1 / 77,3 | 85,5 / 82,0 | ähnlich |
| Fitness vor dem Spiel | 84,4 / 85,2 | 82,7 / 83,5 | 83,0 / 83,6 | gleich |

n. u. = nicht unterscheidbar. Wirtschaft, Verletzungen, Meistervielfalt und Stärke-Drift: wie in Lauf 4 ohne Unterschied.

**Lesart:**
- T-7 wirkt: Die Fangquote liegt in allen Ligen im Ziel 90,2–91. Liga 1 ist beim Torniveau erledigt.
- Restlücke ≈ 0,15–0,25 Tore, am größten in **Liga 2, wo die Spieler am wenigsten fit sind** (82,7). Das passt zur zweiten Ursache aus Abschnitt 10: Die Bereitschaft des Torhüters wird gegen Fitness 95 gemessen, im Prüflauf ≈ 0,2 Tore.
- Die Stärkewirkung liegt jetzt 2–2,7 Punkte über P-22 aus: L1 66,6 (Ziel 64–66, knapp darüber), L3 69,5 (rot). Ein Grund: Starke Liga-1-Teams verloren vorher über die Form ihre Torhüter, das fällt jetzt weg.

**Situation → Complication → Solution → Recommendation**
- **Situation:** Liga 1 passt. Liga 2 hat 0,25 Tore und 2,4 Punkte 10+ Spiele zu viel, Liga 3 0,15 Tore (nicht unterscheidbar).
- **Complication:** „Normal fit“ = 95 bleibt (Entscheidung Matthias). Damit hält der typische Torhüter weiter etwas schlechter, als er ohne P-22 halten würde, und zwar umso mehr, je weniger fit die Liga ist.
- **Solution:**
  - A: Die Bereitschaft des Torhüters wirkt nach unten schwächer: `STATE.G_READY_SHIFT_DOWN` 0,05 → 0,025. Ein müder Torhüter bleibt schwächer, nur weniger stark. Normal bleibt 95.
  - B: „Normal fit“ doch auf ≈ 90 (Abschnitt 10, A2), für alle Spieler.
  - C: So lassen. Liga 2 bleibt gelb (6,22, Ziel 5,7–6,1).
- **Recommendation: A.** Es hält die Entscheidung zu 95, trifft genau die gemessene Ursache und ist eine reine Stellschraube (`pnpm check:params playerState`). Erwartung: Liga 2 ≈ −0,1 bis −0,15 Tore. Bestätigung mit Spiel-Labor Liga 1–3 (≈ 5 Min.). Der Welt-Lauf ist erst nach weiteren Änderungen wieder nötig.
- **Stärkewirkung:** jetzt kein Hebel ziehen. Erst nach A erneut messen; Liga 3 bleibt ein Thema der Ligastruktur (Spreizung schon ohne P-22 gelb).

## 12 Abschluss-Test 13.12.2026 (Protokoll `docs/p22-testprotokoll-abschluss.md`, Code `c46b8b8`)

### A Zustand über die Saison (4 Welten, Spieltag 13 / 26 / 39 / 52)

| Spieltag | Liga | Torhüter-Form Ø | 10 % unter | Anteil < 40 | Team-Moral Ø (schwächste 3 / stärkste 3) | Feldspieler-Form Ø (schwächste 3 / stärkste 3) | Teams Moral < 40 |
|---|---|---|---|---|---|---|---|
| 13 | 1 | 54,2 | 36,6 | 12,5 % | 60,3 (54,7 / 66,6) | 47,3 (49,8 / 42,4) | 0 von 56 |
| 26 | 1 | 54,9 | 38,2 | 12,5 % | 62,6 (56,6 / 70,6) | 45,6 (49,7 / 39,7) | 0 von 56 |
| 52 | 1 | 54,7 | 39,3 | 10,7 % | 64,5 (54,9 / 72,6) | 46,2 (49,6 / 41,5) | 0 von 56 |
| 52 | 2 | 57,2 | 45,3 | 5,4 % | 63,0 (54,6 / 69,6) | 49,8 (51,4 / 48,2) | 0 von 56 |
| 52 | 3 | 52,0 | 39,6 | 10,6 % | 61,6 (52,1 / 72,8) | 52,4 (54,0 / 52,5) | 1 von 104 |

Volle Tabelle: Laptop `p22-ab-zustand.txt`.
- **Torhüter:** kein Formloch. Mittel 52–57 in allen Ligen und Spieltagen, Anteil unter 40 stabil 5–16 %. Erfüllt.
- **Moral:** keine Abwärtsspirale. Die Moral der Schwächsten bleibt über die Saison bei ≈ 52–57, höchstens 1 Team unter 40. Erfüllt.
- **Neuer Befund A-1, Form der Feldspieler in Liga 1:** Die stärksten Teams haben durchgehend nur ≈ 40–42 Form, Liga 1 im Mittel 45–47; Liga 2/3 ≈ 50. Gleiches Muster wie beim Torhüter vor T-7: Die Erwartung der Feldspieler (`expectedGame` aus Offensivwert und Stärkeabstand) kennt die Stärke der Gegner nicht, starke Liga-1-Spieler bleiben deshalb unter ihr. Wirkung klein (Form 40 ≈ −1,3 % auf die Spielwerte) und bremsend, nicht verstärkend. **Vorschlag:** nach dem Merge als eigener Punkt (A, Prio B): Erwartung der Feldspieler wie beim Torhüter aus der Engine beim Nennwert (z. B. erwartetes xG und Plus/Minus mit Nennwerten). Kein Blocker.

### B Messpunkte Z1–Z8 (Spiegel Liga 1, 6.000 Spiele, Basis beide normal)

| Ziel | Zelle | Ergebnis | Ziel | Ampel |
|---|---|---|---|---|
| Z1 | alle top gegen normal | 70,4 % | ≈ 67 % | gelb (leicht hoch) |
| Z2 | alle top gegen alle schwach | 85,2 % | ≈ 81 % | gelb (leicht hoch) |
| Z3 | Moral+Fitness / Form / Chemie / Torhüter top (Siege über 50 %) | +9,5 / +5,1 / +3,8 / +3,5 Pp. | ≈ 7,8 / 3,6 / 3,6 / 3,8 Pp. | grün, Form etwas stark |
| Z4 | fit top + Moral schwach / Moral top + müde | 44,2 / 49,6 % | unter der Summe | grün |
| Z5 | Außenseiter top gegen Favorit normal | 44,2 % (normal: 21,7 %) | etwa ausgeglichen | gelb |
| Z6 | Aufholen nach 2 Toren Rückstand, Moral 85 / 40 | 20,4 / 10,2 % | klarer Unterschied | grün |
| Z7 | kopflastig gegen vier Reihen, ein Spiel | 55,9 % (P-22 aus 51,2 %) | ≈ ausgeglichen im Spiel, Preis über die Saison | gelb: im Spiel +0,4 Punkte; über die Saison nicht unterscheidbar (Lauf 4: +0,03 je Spiel) |
| Z8 | Tank Vielspieler / vierte Reihe | −6,0 / −1,8 | −5 bis −8 / −1 bis −2 | grün |

### C Stärkewirkung „verteilt“ (Z9a, Spiel-Labor nach 39 Spieltagen, an / aus)

| | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| +1 Stärkepunkt | 70,1 / 67,4 % | 68,5 / 65,8 % | 66,7 / 66,1 % |
| Tore | 6,65 / 6,24 | 5,99 / 5,71 | 6,19 / 5,86 |

Nicht unter 62 % (Ziel erfüllt), aber über 65 %, schon ohne P-22 (Labor-Mannschaften). P-22 legt 0,6–2,7 Punkte drauf. Zusammen mit Z1/Z2 leicht hoch: Stärke zählt mit P-22 etwas mehr als gewünscht. Entscheidung Matthias steht (keine Duellschärfe); Beobachtungspunkt für die Engine-Vollprüfung.

### D Welt mit gewürfelten Spielen (8 × 10) gegen Engine-Welt (`p22-t7-welt`)

- Gleich (im Rahmen der Streuung): Finanzen, Gehaltsrahmen, Meistervielfalt, Stärke-Drift, Heimsiege, Aufsteiger, Insolvenzen; Liga 1 auch sportlich (+1 Punkt 66,2 gegen 66,6 %).
- Abweichend in **Liga 2 und 3**: Stärke wirkt beim Würfeln schwächer (+1 Punkt 63,6 gegen 66,6 % bzw. 66,8 gegen 69,5 %; Top 4 gegen Bottom 4 74,5 gegen 81,1 % bzw. 81,6 gegen 85,5 %; Spreizung Erster − Letzter 1,19 gegen 1,50 bzw. 1,95 gegen 2,17). Liga 1 Tore beim Würfeln 6,35 gegen 5,96.
- Folge: Die Würfeltabelle wird nur im Labor genutzt (`--spiele wuerfel`, Wirtschaftsfragen), nicht im Spiel. Für P-22 kein Blocker. **Offener Punkt Labor (O-45):** Eichung Liga 2/3 nach der Welt nachziehen, z. B. Eichung mit Mannschaften aus Welt-Läufen statt Spiel-Labor-Szenario.

### E Playoffs und Abstürze (vorhandene Welt-Läufe, an / aus)

| | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Meister: Hauptrundenplatz Ø (8 × 15) | 2,75 / 2,84 | 2,90 / 2,96 | 3,60 / 4,53 |
| Meister: Hauptrundenplatz Ø (8 × 10, T-7) | 2,85 / 2,59 | 2,89 / 3,01 | 4,22 / 3,92 |
| Absturz (2 Saisons in Folge ≥ 4 Plätze), 8 × 10 | 0,4 / 0,1 % | 0,9 / 0,6 % | 3,2 / 3,3 % |

Playoff-Überraschungen wie ohne P-22. Abstürze in Liga 1 selten (3 gegen 1 Fall in 800 Vereinssaisons) – kein Hinweis auf Spiralen über Saisons.

### F Trainerqualität bei der Aufstellung (4 Welten, Spieltag 26 und 52)

Je Verein Aufstellung der KI mit jedem Schätzraster, bewertet mit dem wahren Tageszustand, gegen die Aufstellung mit perfekter Kenntnis:
- Bei ≈ 80 % der Vereine ändert das Raster die Aufstellung.
- Verlust an Tagesstärke: gröbstes Raster 0,5 ≈ **0,003–0,005 Stärkepunkte**, eigenes Trainerteam ≈ 0,000–0,003. 1 Stärkepunkt ≈ 15 Prozentpunkte Siegchance; das Trainerteam ist bei der Aufstellung also praktisch ohne Wirkung (unter 0,1 Pp.).
- Grund: Der Zustand verschiebt einen Spieler um 1–2 %; die Reihenfolge bestimmen fast immer die Werte.
- **Folge:** Soll das Trainerteam beim Zustand spürbar zählen, braucht es einen stärkeren Weg (gezielt schonen und rotieren) → Fitnesssteuerung in P-12. Für P-22 kein Blocker.
- Hinweis: Die Messung auf dem Laptop (`_p22-abschluss-trainer.bat`) lieferte kein Ergebnis; dieselbe Rechnung lief im Cloud-Arbeitsbereich (Skript `p22-abschluss-trainer.ts`, nicht im Repo).

### Gesamturteil

**P-22 ist aus Testsicht bereit für den Merge**, sobald der Bau `pnpm check:full --save` gelaufen hat. Kein Blocker offen.

Offene Punkte für das Backlog (nach dem Merge):
1. Feldspieler-Erwartung beim Nennwert (Befund A-1), Prio B.
2. Würfeltabelle Liga 2/3 (O-45, Labor), Prio C.
3. Trainerteam und Zustand: Schonen/Rotieren (P-12).
4. Stärkewirkung leicht über Ziel (Z1, Z2, Z9a) und Z7 im Einzelspiel: Beobachtung für die Engine-Vollprüfung.
5. Restlücke Tore Liga 2 (+0,25, Abschnitt 11), bewusst so gelassen (Matthias 13.12.2026).
6. Unverändert: Verlängerungen (O-42), Geld Liga 1 (P-23), Fitnessniveau (P-12).

## 13 Bestätigung T-8 (Code `1dc0809`, 13.12.2026 vormittags)

T-8: Erwartung der Feldspieler für Punkte und xG gegen den Abwehrwert der gegnerischen Feldspieler (`lineupDefense`) statt gegen einen festen Bezug; Grundwerte und Steigungen neu eingestellt.

**Diagnose** (`scripts/p22-diagnose-form.ts`, 4 Welten, Saisonstart und Spieltag 26, jede gegen jede): mittlere Note je Feldspieler-Spiel in allen Ligen und Stärke-Dritteln −0,036 bis +0,039 (vorher Liga-1-Spitze −0,30, Liga 3 +0,10 bis +0,13). Erfüllt (Ziel ±0,05).

**Zustand über die Saison** (4 Welten): Feldspieler-Form in allen Ligen und Spieltagen 48,7–50,9; die stärksten 3 und die schwächsten 3 je Liga gleich (z. B. Liga 1 Spieltag 26: 49,8 / 50,3; vorher 39,7 / 49,7). Torhüter unverändert 52,6–54,7. Moral wie vorher, keine Spirale (höchstens 1 Team unter 40). Erfüllt.

**Spiel-Labor nach 39 Spieltagen** (an / aus; in Klammern T-7):

| | Tore | 10+ % | Ein-Tor % | +1 Stärkepunkt % | Top 4 gegen Bottom 4 % | Fangquote |
|---|---|---|---|---|---|---|
| Liga 1 | 6,71 (6,45) / 6,24 | 16,9 (14,2) / 12,1 | 34,1 (36,2) / 36,5 | 72,2 (70,6) / 67,4 | 90,4 (88,4) / 87,0 | 89,7 (89,9) / 90,4 |
| Liga 2 | 6,04 (5,94) / 5,71 | 10,0 (9,3) / 6,9 | 40,7 (40,3) / 41,9 | 69,3 (68,3) / 65,8 | 79,2 (80,3) / 78,7 | 90,7 (90,8) / 91,3 |
| Liga 3 | 6,26 (6,31) / 5,86 | 11,9 (12,4) / 9,0 | 37,5 (38,3) / 39,8 | 68,6 (68,9) / 66,1 | 91,4 (86,3) / 86,0 | 90,4 (90,4) / 91,1 |

**Lesart:**
- T-8 wirkt wie gewollt: Die Form hängt nicht mehr an Liga oder Teamstärke.
- **Nebenwirkung Liga 1:** Die Spitze verliert keine Form mehr. Dadurch zählt Stärke dort mehr (+1 Stärkepunkt +1,6 Punkte, Top 4 gegen Bottom 4 +2,0) und es fallen mehr Tore (+0,26, 10+ +2,7 Punkte). Die alte Formschwäche der Starken hatte Stärkewirkung und Tore in Liga 1 verdeckt. Liga 2 und 3 kaum verändert.
- Das Labor übertreibt das Torniveau in Liga 1 (≈ +0,5 gegen die Welt, Lauf 4/T-7). Maßgeblich ist der Welt-Lauf.

**Situation → Complication → Solution → Recommendation**
- **Situation:** Ursache A-1 ist behoben. In Liga 1 steigen Stärkewirkung und Tore im Labor.
- **Complication:** Die Stärkewirkung lag schon vorher leicht über Ziel (Welt T-7: Liga 1 66,6 %, Ziel 64–66). Das frühere Argument gegen die Duellschärfe (zu Saisonbeginn, wenn die Form sich noch nicht entwickelt hat, wären die Starken zu schwach) gilt jetzt nicht mehr: Die Form ist über die ganze Saison für Starke und Schwache gleich, Saisonbeginn und -ende verhalten sich gleich.
- **Solution:**
  - A: Welt-Lauf 8 × 10 gegen P-22 aus (≈ 45 Min.), dann entscheiden.
  - B: sofort `K08.K` 0,030 → 0,028 und dann Welt-Lauf.
  - C: so lassen.
- **Recommendation: A.** Erst die Welt messen; liegt die Stärkewirkung Liga 1 dort über 67 % oder Tore Liga 1 über 6,1, dann `K` in einem kleinen Schritt senken (Labor: −0,003 ≈ −2,4 Punkte in Liga 1) und nur Liga-Labor zur Bestätigung.

## 14 Welt-Lauf T-8 (8 Welten × 3 Saisons, 13.12.2026 vormittags)

Basis = Code `1dc0809` (T-8), Variante `K08.K` 0,028. P-22 aus und T-7 aus `p22-t7-welt` (gleiche Welten, Saisons 1–3; Pfad „aus“ bitgleich). Kennzahlen aus den Rohdaten je Spiel; Siegchance +1 Stärkepunkt per logistischer Anpassung, Fangquote = Paraden / (Paraden + Gegentore). Streuung: Tore ≈ ±0,1, Prozentwerte ≈ ±1–2.

| Liga 1 | aus | T-7 | T-8 | T-8 mit K 0,028 |
|---|---|---|---|---|
| Tore | 6,04 | 6,18 | 6,39 | 6,38 |
| 10+ % | 10,4 | 11,9 | 13,5 | 13,6 |
| Ein-Tor % | 40,3 | 39,3 | 38,8 | 39,3 |
| Top 4 gegen Bottom 4 % | 83,9 | 87,4 | 89,8 | 87,2 |
| +1 Stärkepunkt % | 64,8 | 67,3 | 67,7 | 67,4 |

| Liga 2 | aus | T-7 | T-8 | T-8 mit K 0,028 |
|---|---|---|---|---|
| Tore | 5,97 | 6,23 | 6,43 | 6,32 |
| 10+ % | 9,9 | 12,5 | 14,1 | 12,6 |
| Ein-Tor % | 42,0 | 40,8 | 39,2 | 40,8 |
| Top 4 gegen Bottom 4 % | 80,0 | 83,5 | 84,2 | 83,8 |
| +1 Stärkepunkt % | 65,5 | 68,0 | 68,9 | 67,6 |

| Liga 3 | aus | T-7 | T-8 | T-8 mit K 0,028 |
|---|---|---|---|---|
| Tore | 6,03 | 6,25 | 6,16 | 6,16 |
| 10+ % | 10,4 | 12,6 | 12,0 | 11,5 |
| +1 Stärkepunkt % | 66,2 | 68,8 | 68,9 | 67,8 |

**Lesart:**
- T-8 hebt in Liga 1 und 2 Tore (+0,2) und 10+ Spiele (+1,5), Stärkewirkung leicht (Top 4 Liga 1 +2,4). Ursache: Die Spitze spielt jetzt in normaler Form, Spiele werden einseitiger, einseitige Spiele haben mehr Tore.
- `K` 0,028 dämpft die Stärkewirkung (+1 Stärkepunkt −0,3 bis −1,3; Top 4 Liga 1 −2,7) und in Liga 2 die Tore (−0,11, 10+ −1,5); in Liga 1 kaum Wirkung auf Tore.
- Gegen P-22 aus bleiben in Liga 1 und 2 ≈ +0,35 bis +0,45 Tore (Saisons 1–3). Ein Teil davon ist die Torhüter-Bereitschaft (Abschnitt 11).

Entscheidung Matthias offen (siehe Chat): K 0,028 und ggf. `G_READY_SHIFT_DOWN` 0,05 → 0,025.

## 15 Bestätigung T-9 (Code `90600bb`, 13.12.2026 mittags) – Freigabe

T-9: `K08.K` 0,028 (Pfad aus behält 0,030 über `P22.OFF_K`), `G_READY_SHIFT_DOWN` 0,025.

**Spiel-Labor nach 39 Spieltagen** (an; in Klammern T-8; aus unverändert, damit bitgleich bestätigt):

| | Tore | 10+ % | +1 Stärkepunkt % | Top 4 gegen Bottom 4 % | Fangquote |
|---|---|---|---|---|---|
| Liga 1 | 6,57 (6,71) / aus 6,24 | 15,2 (16,9) / 12,1 | 69,3 (72,2) / 67,4 | 87,7 (90,4) / 87,0 | 89,9 (89,7) / 90,4 |
| Liga 2 | 6,02 (6,04) / 5,71 | 9,6 (10,0) / 6,9 | 69,1 (69,3) / 65,8 | 82,9 (79,2) / 78,7 | 90,7 (90,7) / 91,3 |
| Liga 3 | 6,12 (6,26) / 5,86 | 11,3 (11,9) / 9,0 | 67,8 (68,6) / 66,1 | 84,3 (91,4) / 86,0 | 90,6 (90,4) / 91,1 |

**Welt 8 × 3 Saisons** (gleiche Welten und Saisons wie Abschnitt 14):

| | aus | T-8 | T-9 |
|---|---|---|---|
| Liga 1 Tore / 10+ % | 6,04 / 10,4 | 6,39 / 13,5 | **6,24 / 12,3** |
| Liga 1 +1 Stärkepunkt / Top 4 gegen Bottom 4 % | 64,8 / 83,9 | 67,7 / 89,8 | 67,8 / 88,3 |
| Liga 2 Tore / 10+ % | 5,97 / 9,9 | 6,43 / 14,1 | **6,29 / 12,8** |
| Liga 2 +1 Stärkepunkt / Top 4 % | 65,5 / 80,0 | 68,9 / 84,2 | 67,2 / 83,8 |
| Liga 3 Tore / 10+ % | 6,03 / 10,4 | 6,16 / 12,0 | **6,12 / 11,1** |
| Liga 3 +1 Stärkepunkt % | 66,2 | 68,9 | 67,9 |
| Ein-Tor-Spiele L1 / L2 / L3 % | 40,3 / 42,0 / 38,2 | 38,8 / 39,2 / 38,2 | 38,9 / 40,9 / 37,4 |

**Lesart:** T-9 wirkt wie erwartet: Tore −0,10 bis −0,15, 10+ −1 bis −1,3 Punkte, Stärkewirkung Liga 2/3 −1 bis −1,7. Gegen P-22 aus bleiben in den ersten drei Saisons +0,1 bis +0,3 Tore und ≈ +2 Punkte Stärkewirkung; im langen Lauf (T-7, 10 Saisons) war die Lücke in Liga 1 halb so groß wie in den Saisons 1–3. Das ist im Rahmen dessen, was P-22 bewusst ändert (Zustand zählt, Stärke zählt etwas mehr).

**Gesamturteil: P-22 ist aus Testsicht freigegeben** für `pnpm check:full --save` und Merge (Deploy nur auf „Deploy“ von Matthias).

Beobachtungspunkte für die Engine-Vollprüfung (keine Blocker):
1. Tore Liga 1/2 +0,1 bis +0,3 und 10+ +2 bis +3 Punkte gegen P-22 aus (Saisons 1–3).
2. Stärkewirkung ≈ 67–68 % (Ziel 64–66).
3. Verlängerungen 17–18 % (O-42, schon ohne P-22 unter Ziel).
4. Würfeltabelle Liga 2/3 (O-45) nach T-8/T-9 neu geeicht – im nächsten Würfel-Lauf prüfen.
5. Trainerteam und Zustand (Schonen/Rotieren) → P-12.
