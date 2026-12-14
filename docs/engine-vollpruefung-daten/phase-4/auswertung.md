# T-12 Phase 4 – Auswertung: Taktik, Stein-Schere-Papier, B21

Spielcode `main` 32530aa; Werkzeug Branch `engine-vollpruefung` 072fdc6 / Nachlauf a0fb274 (`check:full --umbau`: Fingerabdruck gleich). Laptop 14.12.2026 11:28–14:10 (162 min), 911 Varianten, ≈ 4,4 Mio. Spiele, keine Fehler, keine Hänger. Liga 1, Spieltag 39, 4 Welten; je Spiel eine geprüfte Seite. **Damit nur die Taktik zählt:** geprüfte Seite (in den Matrizen auch der Gegner) mit Eingespieltheit 90 für jede Option und ohne taktikwechselnde Coaching-Regeln („Torhüter raus“ bleibt). Gepaart über die Rohdaten (gleiche Spiele) gegen den Bezug „Eingespieltheit 90, eigene Taktik“ (A0, Siegchance 49,3 %). Messgenauigkeit ≈ ±1 Punkt (A, C, D), ±1,4 (Matrizen). Rohdaten `phase4.jsonl.gz`, gepaarte Auswertung `auswertung4.json`.

## 1 Jede Option gegen das Feld (Teil A)

Punkte Siegchance gegenüber der eigenen Taktik; die Gegner spielen ihre KI-Taktik.

| Einstellung | Optionen (beste zuerst) |
|---|---|
| `forecheck` | leftWingLock +2,7 · 1-3-1 +2,2 · 1-2-2 −1,7 · 2-1-2 −1,9 |
| `forecheckIntensity` | aggressive +1,8 · normal −0,6 · passive −4,1 |
| `breakout` | stretch +1,1 · boards −0,3 · short −0,9 · carry −1,3 · d2d −1,6 |
| `entry` | dump +1,1 · auto +0,4 · controlled −1,4 |
| `offensiveZone` | netFront +3,0 · cycle +1,9 · point +1,1 · slot −3,1 |
| `defensiveZone` | swarm +0,7 · zone −0,1 · man −0,8 |
| `gap` | tight +0,5 · medium −0,1 · loose −1,5 |
| `tempo` | slow +3,3 · normal +1,4 · high −1,3 |
| `physicality` | fair +0,5 · normal +0,3 · hard −1,1 |
| `pp` | umbrella +0,0 · spread −0,5 · overload −1,1 |
| `pk` | diamond +0,3 · aggressive +0,3 · box +0,0 |
| `Eingespieltheit` | 100 −1,0 · 50 −2,9 · 0 −4,2 |

Tempo „slow“ +3,3 (Torniveau −0,66), Angriffszone „netFront“ +3,0, Forecheck „leftWingLock“ +2,7, „1-3-1“ +2,2; am schlechtesten Intensität „passive“ −4,1, „slot“ −3,1. Eingespieltheit 0 kostet −4,2, 50 −2,9; **100 ist schlechter als 90** (−1,0 ± 0,8, Abschnitt 6).

## 2 Stein-Schere-Papier (Teil B)

Siegchance der Zeilen-Option (geprüfte Seite) gegen die Spalten-Option (Gegner), beide eingespielt (90).

**`forecheck`** – **dominiert**: leftWingLock und 1-3-1 schlagen oder halten jede Option; kein Kreis

| | 1-2-2 | 1-3-1 | 2-1-2 | leftWingLock | Mittel |
|---|---|---|---|---|---|
| **1-2-2** | 48,8 | 45,5 | 50,0 | 45,7 | 47,5 |
| **1-3-1** | 52,7 | 48,8 | 54,1 | 48,9 | 51,1 |
| **2-1-2** | 49,7 | 46,3 | 48,9 | 45,9 | 47,7 |
| **leftWingLock** | 53,2 | 49,6 | 54,4 | 49,8 | 51,7 |

**`forecheckIntensity`** – **dominiert**: aggressive gewinnt gegen alles (gegen passive 57 %)

| | aggressive | normal | passive | Mittel |
|---|---|---|---|---|
| **aggressive** | 49,3 | 52,3 | 57,3 | 53,0 |
| **normal** | 46,0 | 50,0 | 53,2 | 49,7 |
| **passive** | 42,6 | 47,0 | 49,8 | 46,5 |

**`breakout`** – schwach: boards und stretch leicht vorn; kein Kreis

| | boards | carry | d2d | short | stretch | Mittel |
|---|---|---|---|---|---|---|
| **boards** | 50,4 | 52,2 | 52,3 | 52,3 | 49,4 | 51,3 |
| **carry** | 49,0 | 49,8 | 49,9 | 49,4 | 46,8 | 49,0 |
| **d2d** | 48,2 | 51,1 | 50,8 | 48,8 | 47,1 | 49,2 |
| **short** | 49,2 | 50,3 | 50,4 | 49,4 | 47,7 | 49,4 |
| **stretch** | 49,9 | 52,9 | 52,1 | 51,6 | 49,5 | 51,2 |

**`entry`** – leicht dominiert: dump; controlled am schlechtesten

| | auto | controlled | dump | Mittel |
|---|---|---|---|---|
| **auto** | 49,6 | 51,3 | 49,1 | 50,0 |
| **controlled** | 47,9 | 51,1 | 47,4 | 48,8 |
| **dump** | 51,1 | 52,8 | 49,5 | 51,1 |

**`offensiveZone`** – **dominiert**: netFront ≥ jede Option, slot verliert gegen alles

| | cycle | netFront | point | slot | Mittel |
|---|---|---|---|---|---|
| **cycle** | 50,0 | 48,9 | 50,6 | 54,3 | 51,0 |
| **netFront** | 50,6 | 50,3 | 51,3 | 55,4 | 51,9 |
| **point** | 48,6 | 48,3 | 50,8 | 53,7 | 50,3 |
| **slot** | 45,1 | 43,6 | 46,2 | 50,0 | 46,2 |

**`defensiveZone`** – ohne Wirkung (alle 49–51 %)

| | man | swarm | zone | Mittel |
|---|---|---|---|---|
| **man** | 50,0 | 49,0 | 48,9 | 49,3 |
| **swarm** | 50,7 | 50,0 | 49,6 | 50,1 |
| **zone** | 49,3 | 50,3 | 49,4 | 49,7 |

**`gap`** – schwach: tight leicht vorn, loose hinten

| | loose | medium | tight | Mittel |
|---|---|---|---|---|
| **loose** | 49,2 | 47,8 | 48,8 | 48,6 |
| **medium** | 51,2 | 49,7 | 49,7 | 50,2 |
| **tight** | 52,7 | 50,3 | 49,8 | 50,9 |

**`tempo`** – **dominiert**: slow gewinnt gegen alles (gegen high 54,5 %)

| | high | normal | slow | Mittel |
|---|---|---|---|---|
| **high** | 49,2 | 47,6 | 44,1 | 46,9 |
| **normal** | 52,6 | 49,6 | 47,5 | 49,9 |
| **slow** | 54,5 | 51,7 | 48,9 | 51,7 |

**`physicality`** – ohne Wirkung

| | fair | hard | normal | Mittel |
|---|---|---|---|---|
| **fair** | 48,8 | 51,4 | 49,7 | 50,0 |
| **hard** | 49,3 | 50,2 | 48,7 | 49,4 |
| **normal** | 49,7 | 50,0 | 50,1 | 49,9 |

**`breakout×forecheck`** – **echte Konter**: stretch gegen 2-1-2 56,7 %, gegen 1-3-1 45,5 %; boards gegen 1-2-2 53 %

| | 1-2-2 | 1-3-1 | 2-1-2 | leftWingLock | Mittel |
|---|---|---|---|---|---|
| **boards** | 53,0 | 47,7 | 48,3 | 48,3 | 49,3 |
| **carry** | 48,8 | 47,7 | 50,2 | 49,3 | 49,0 |
| **d2d** | 48,0 | 45,9 | 52,2 | 47,1 | 48,3 |
| **short** | 49,7 | 48,1 | 49,3 | 47,0 | 48,5 |
| **stretch** | 51,7 | 45,5 | 56,7 | 46,8 | 50,1 |

**`offensiveZone×defensiveZone`** – **echte Konter (Kreis)**: slot schlägt Mann (55 %) und verliert gegen Zone (47 %); cycle verliert gegen Mann (46 %), schlägt Zone/Schwarm; netFront schlägt Zone (54 %); point schlägt Schwarm (53 %)

| | man | swarm | zone | Mittel |
|---|---|---|---|---|
| **cycle** | 45,8 | 51,7 | 51,9 | 49,8 |
| **netFront** | 49,5 | 49,2 | 54,2 | 51,0 |
| **point** | 50,6 | 53,3 | 50,5 | 51,5 |
| **slot** | 55,4 | 48,7 | 46,8 | 50,3 |

**`pp×pk`** – ohne Wirkung (alle 49–51 %)

| | aggressive | box | diamond | Mittel |
|---|---|---|---|---|
| **overload** | 49,4 | 48,7 | 49,5 | 49,2 |
| **spread** | 50,7 | 49,3 | 50,2 | 50,1 |
| **umbrella** | 48,8 | 49,8 | 49,2 | 49,3 |

**`entry×gap`** – schwach: controlled gegen tight 46,9 %

| | loose | medium | tight | Mittel |
|---|---|---|---|---|
| **auto** | 51,4 | 49,4 | 50,1 | 50,3 |
| **controlled** | 50,6 | 48,8 | 46,9 | 48,8 |
| **dump** | 51,3 | 51,3 | 51,3 | 51,3 |

**`entry×forecheck`** – **Konter**: controlled gegen 1-3-1 42,8 %, gegen leftWingLock 44,3 %; dump neutral (50–51 %)

| | 1-2-2 | 1-3-1 | 2-1-2 | leftWingLock | Mittel |
|---|---|---|---|---|---|
| **auto** | 51,3 | 46,8 | 50,9 | 47,3 | 49,1 |
| **controlled** | 50,8 | 42,8 | 51,3 | 44,3 | 47,3 |
| **dump** | 51,0 | 51,2 | 50,3 | 50,1 | 50,7 |

**Urteil Stein-Schere-Papier:** Innerhalb einer Einstellung gibt es kaum Kreise; viermal schlägt eine Option alle anderen (Tempo slow, Intensität aggressive, Angriffszone netFront, Forecheck leftWingLock/1-3-1). Echte Konter entstehen nur über Kreuz (Angriffszone gegen Abwehrzone, Spielaufbau und Zoneneintritt gegen Forecheck). Abwehrzone, Gap, Härte sowie Über- und Unterzahlformation wirken für sich kaum (B23). Die Matrizen sind sauber: gespiegelt ergeben sie zusammen 100 (z. B. aggressive gegen passive 57,3 / passive gegen aggressive 42,6).

## 3 B21 – Warum die Abwehr wenig zählt (Teil C)

Abwehr-Profil = `defPositioning`, `stickChecking`, `anticipation`, `shotBlocking` ×1,25; Torschuss = `shotAccuracy` ×1,25. Gepaart gegen dieselbe Einstellung ohne Profil.

| Einstellung | Abwehr-Profil | Gegnerschüsse | Gegentore | Torschuss | Torniveau der Einstellung |
|---|---|---|---|---|---|
| heute | +5,7 | −5,0 | −0,49 | +6,8 | +0,01 |
| Abwehrzone zone | +5,5 | −4,9 | −0,47 | – | +0,02 |
| Abwehrzone man | +5,0 | −4,1 | −0,47 | – | +0,13 |
| Abwehrzone swarm | +6,4 | −5,9 | −0,57 | – | −0,12 |
| Gap tight | +5,7 | −4,9 | −0,49 | – | +0,02 |
| Gap loose | +7,1 | −5,3 | −0,55 | – | +0,03 |
| Forecheck leftWingLock passiv | +5,7 | −4,6 | −0,48 | – | −0,18 |
| LOSE_PTS ×1,5 | +6,2 | −4,9 | −0,52 | +7,0 | −0,17 |
| LOSE_PTS ×2 | +5,0 | −4,9 | −0,51 | +7,3 | −0,19 |
| LOSE_PTS ×3 | +5,8 | −4,9 | −0,52 | +7,1 | −0,20 |
| MAX_DEF_WINS 2 | +5,9 | −4,6 | −0,49 | +7,0 | −0,38 |
| MAX_DEF_WINS 1 | +6,3 | −3,9 | −0,43 | +7,7 | −1,36 |
| T_LOSE −0,6 | +5,6 | −5,0 | −0,49 | +6,6 | −0,05 |
| T_LOSE −0,3 | +5,7 | −4,5 | −0,50 | +7,8 | −0,03 |
| MAX_DEF_WINS 2 + LOSE_PTS ×2 | +5,6 | −4,6 | −0,46 | +6,9 | −0,59 |
| MAX_DEF_WINS 2 + T_LOSE −0,6 | +5,2 | −4,6 | −0,48 | +7,6 | −0,24 |

- Die Abwehr wirkt **nur über die Zahl der Gegnerschüsse** (−16 %, in jeder Einstellung gleich); die Trefferquote der Gegner bleibt (10,7 → 10,9 %). Der Torschuss wirkt auf Zahl (+3 Schüsse) **und** Quote (10,8 → 11,5 %).
- **Die Duellregeln verschieben das Gewicht nicht** (Profil +5,0 bis +6,3 in jeder Variante, im Rauschen): Sie treffen beide Abwehrreihen gleich und verkleinern nur das Spiel (bis −1,4 Tore bei `MAX_DEF_WINS` 1). Weg (a) aus B21 ist widerlegt.
- **Abwehrtaktiken** ändern den Wert des Profils kaum (Gap loose +7,1, sonst +5,0 bis +6,4).
- Ursache im Code (`play.ts` Z. 140): Die Torchance hängt am Vorsprung aus den Szenen (`SHOT_DANGER × over`, Abwehr und Angriff gleichberechtigt) und am Duell Schütze gegen Torhüter (`K_G`, ohne Feldspieler der Abwehr); das zweite wiegt heute viel mehr. **Abnahmetest** (Matthias 14.12.2026): gleiche Gesamtstärke, Profile über Kreuz → ausgeglichen; gemessen im Nachlauf (Abschnitt 7).

## 4 Reihentaktik, Matchups, Regeln, Kapitän (Teil D)

| Änderung | Siegchance | Strafminuten |
|---|---|---|
| Reihentaktik Reihe 1 Slot, Reihe 4 Mann | −1,0 | −0,12 |
| Reihentaktik alle Reihen netFront | +3,0 | +1,77 |
| Matchup Reihe 4 gegen Top-Reihe | −3,1 | +0,06 |
| Matchup Reihe 1 und Paar 1 gegen Top-Reihe | +1,4 | −0,05 |
| Coaching-Regeln keine | −0,1 | −0,00 |
| Coaching-Regeln Standard | +0,9 | −0,01 |
| Kapitän keiner | −0,0 | −0,00 |
| Kapitän beste Führung | +0,0 | +0,00 |

Die Checking-Reihe gegen die gegnerische Top-Reihe **kostet** 3,1 Punkte (Reihe 4 bekommt mehr Eiszeit, ihre Abwehr wiegt das nicht auf – passt zu B21). Kapitän und Coaching-Regeln wirken im einzelnen Spiel nicht.

## 5 Taktik-Tabellen (Teil E)

162 Werte (ohne `K08.OT_STYLE`, nicht wählbar, I-52; ohne `K08.TEMPO.*` = 0). Geprüfte Seite spielt die zugehörige Option; gepaart gegen dieselbe Option ohne Änderung. Einstufung: **6 Hebel, 9 normal, 28 schwach, 119 ohne Wirkung** (Einstufung je Wert in `E-klassen.json`).

- **Hebel:** die Schussschwellen je Angriffszone `K08.THR_point`, `THR_slot`, `THR_netFront`, `K08_TACTIC.cycle.0` (×0,75: +5 bis +8 Punkte, +1,1 bis +1,3 Tore) – über die Taktik wird das Torniveau gesteuert, heikel wie B15.
- **Normal:** `K08.BLOCK_POINT`, `K08.BLOCK_SWARM`, `K08_PP_TAC.spread.0`, `K08.PEN_TACTIC.hard`, `K08_BO_FC.boards.2-1-2`, `K08_BO_FC.carry.1-2-2` u. a.
- **Ohne Wirkung:** 119 Einträge, vor allem Szenen-Feinheiten je Abwehrzone (`K08_DZ_SC`), je Unterzahl (`K08_PK_SC`) und Gewichte in `K08_TACTIC` und `K08_BO` – wie die Gewichte in Phase 2: einzeln unsichtbar.
- `K08.TEMPO.*` = 0: Uhr steht, Spiel endet nie (zu B13).

## 6 Nebenbefunde

- **Eingespieltheit 100 schlechter als 90** (−1,0 ± 0,8): Über 88 ist der Abwehr-Faktor gedeckelt (`FAM_DZ_MAX` 1,2), und die Szenen-Risiken der Abwehrzone steigen mit; nicht sicher über dem Rauschen – Bestätigung in Phase 5 (B24).
- KI-Teams spielen nur einen Teil der Optionen (kein Manndecken, kein d2d/carry, Überzahl immer umbrella, Unterzahl immer box).

## 7 Nachlauf: B21-Abnahmetest und beste Taktik

Laptop 14.12.2026 14:55–15:17 (21 min), 27 Varianten, 0,54 Mio. Spiele.

**Abnahmetest B21** – geprüfte Seite Abwehr ×1,25 / Sturm ×0,75 (`defPositioning`, `stickChecking`, `anticipation`, `shotBlocking` gegen `shotAccuracy`, `shotPower`, `puckHandling`, `passing`), Gegner umgekehrt; ausgeglichen = 50 %. Dazu je Einstellung Stärkekurve (Favorit +1, heute 68,4 %) und Torniveau (heute 6,61 Tore, 14,8 % Spiele mit 10+ Toren).

| `SHOT_DANGER` | `K_G` | Abwehr-Team gewinnt | Favorit +1 | Tore | 10+-Spiele |
|---|---|---|---|---|---|
| ×1 (heute) | ×1 | **40,4 %** | 68,4 % | 6,65 | 14,8 % |
| ×1 | ×0,75 | 42,1 % | 66,3 % | 6,56 | 14,2 % |
| ×1 | ×0,5 | 43,6 % | 62,4 % | 6,51 | 13,8 % |
| ×1,5 | ×1 | 41,3 % | 69,2 % | 7,88 | 28,4 % |
| ×1,5 | ×0,5 | 44,7 % | 62,9 % | 7,78 | 26,9 % |
| ×2 | ×1 | 41,9 % | 70,0 % | 9,11 | 41,7 % |
| ×2 | ×0,5 | 45,2 % | 63,2 % | 8,97 | 40,3 % |
| ×3 | ×1 | 43,0 % | 70,9 % | 11,47 | 65,3 % |
| ×3 | ×0,5 | **46,0 %** | 63,7 % | 11,32 | 64,2 % |

- **Heute verliert das Abwehr-Team deutlich (40 : 60)** – der Befund B21 ist im Abnahmetest bestätigt.
- **Weg 1 (nur Regler) reicht nicht.** `K_G` ×0,5 bringt +3 Punkte, macht aber das Spiel zufälliger (Favorit +1: 68 → 62 %). `SHOT_DANGER` hilft wenig (+1 bis +3) und treibt das Torniveau stark (×2: 9 Tore; das müsste über `THR` zurückgeholt werden, B15). Selbst die stärkste Kombination erreicht nur 46 % – bei 11 Toren je Spiel.
- **Folge:** Für ein ausgeglichenes Spiel muss die Abwehr selbst in die Torchance eingehen (Weg 2, Bedrängnis) – eine Engine-Änderung.

**Beste und schlechteste Taktik-Kombination** (aus Teil A, eingespielt, gegen das Feld):

| Kombination | Siegchance | Tore für | Tore gegen |
|---|---|---|---|
| beste: slow / aggressive / netFront / leftWingLock / dump / stretch / swarm / tight / fair, PP umbrella, PK diamond | **+15,2** | +0,11 | −1,00 |
| schlechteste: high / passive / slot / 2-1-2 / controlled / d2d / man / loose / hard, PP overload, PK box | **−14,9** | −0,29 | +1,06 |
| beste gegen beste (beide Seiten) | 49,8 % | | |

Die Vorteile addieren sich: Die beste Kombination bringt so viel wie ein Stärkeunterschied von fast einem ganzen Punkt (+15 Punkte Siegchance ≈ 0,75 Stärkepunkte). Spielen beide Seiten sie, ist es wieder 50 : 50 – es gibt keinen Konter (B22).

