# T-12 Phase 2 – Auswertung: Stellschrauben der Spielmechanik

Spielcode `main` 32530aa; Werkzeug Branch `engine-vollpruefung` (a1e8bb1 Block 1/2, beab625 Block 3), `check:full --umbau` Fingerabdruck gleich. Basis: Liga 1, Spieltag 39, 4 Welten (2026–2029), 20.000 Spiele – Favorit +1 68,4 %, +2 82,4 %, Heim 56,0 %, 6,61 Tore, 10+-Tore-Spiele 14,8 %. Messung gepaart (gleiche Spiele, nur die Stellschraube anders); Rauschgrenze ≈ ±2 Punkte Siegchance, ±0,1 Tore. Läufe: Block 1 (143 Einzelwerte, 3,9 Mio. Spiele, 177 min), Block 2 (153 Tabelleneinträge, 4,2 Mio., 179 min), Block 3 (637 Varianten, 4,0 Mio., 149 min). Rohdaten `block{1,2,3}.jsonl.gz`.

## 1 Einstufung

| Klasse | Bedeutung | Block 1 | Block 2 | zusammen |
|---|---|---|---|---|
| Hebel | ±25 % bewegt eine Kennzahl um mehr als den ganzen Zielkorridor | 18 | 7 | 25 |
| heikel | schon ±10 % bewegt eine Kennzahl um mehr als den halben Zielkorridor | 14 | 3 | 17 |
| normal | messbar, im Korridor | 54 | 12 | 66 |
| schwach | nur in der Extremleiter messbar | 47 | 71 | 118 |
| ohne Wirkung | in keiner Stufe messbar | 25 | 63 | 88 |
| Plateau | Plateau: ab einem Faktor keine weitere Wirkung | 35 | 18 | 53 |
| bricht | Absturz, Hänger, NaN oder kein Sieger | 2 | 0 | 2 |

Mehrfachnennung möglich. Von 296 Stellschrauben und Tabelleneinträgen: keine bricht im sinnvollen Bereich; zwei bei unsinnigen Werten (B13).

## 2 Torniveau – Rangliste (±25 %)

| Stellschraube | Tore ×0,75 | Tore ×1,25 | 10+-Spiele ×0,75 | bestätigt ×0,75 / ×1,25 | Liga 3 ×0,75 | Saisonstart ×0,75 |
|---|---|---|---|---|---|---|
| `K08.TSCALE` | +2,27 | −1,38 | +24,9 | +2,23 / −1,38 | +2,08 | +2,30 |
| `K08.THR` | +2,22 | −1,50 | +23,7 | +2,24 / −1,53 | +2,02 | +2,28 |
| `K08.T_CLEAR` | +1,83 | −1,00 | +19,8 | +1,88 / −1,00 | +1,95 | +1,83 |
| `K08.MISS` | +1,08 | −1,03 | +10,8 | +1,02 / −1,01 | +1,58 | +1,00 |
| `K08.SHOT_BASE` | −0,88 | +0,85 | −6,9 | −0,86 / +0,82 | −0,76 | −0,86 |
| `K08.BIG_MULT` | −0,64 | +0,62 | −5,3 | −0,64 / +0,65 | −0,56 | −0,72 |
| `K08.SHOT_DANGER` | −0,63 | +0,60 | −5,1 | −0,63 / +0,60 | −0,60 | −0,68 |
| `K08.T_BREAKOUT` | +0,63 | −0,59 | +6,0 | +0,72 / −0,59 | +0,58 | +0,69 |
| `K08.T_BIG` | +0,61 | −0,42 | +5,7 | +0,56 / −0,41 | +0,48 | +0,63 |
| `K08_SCENES.ecke.3` | – | +0,44 | – | +0,00 / +0,44 | +0,00 | +0,00 |
| `K08.MAX_DEF_WINS` | −0,43 | +0,15 | −4,0 | −0,43 / +0,17 | – | – |
| `K08_SCENES.kreisen.3` | −0,42 | +0,34 | −3,3 | −0,38 / +0,39 | −0,37 | −0,41 |
| `K08.COUNTER_PTS` | – | +0,39 | – | −0,21 / +0,40 | – | – |
| `K08.BLOCK` | +0,36 | −0,37 | +2,4 | +0,32 / −0,35 | – | – |
| `K08_SCENES.slotpass.3` | −0,34 | – | −3,8 | −0,32 / +0,28 | – | – |

`K08_SCENES.ecke.3` ×0,75 ändert nichts: der Wert 2 wird ganzzahlig auf 2 gerundet (Werkzeug, kein Befund). Ergebnis: Torwirkungen sind stabil (neue Startwerte, Liga 3, Saisonstart). **Schief** bei `THR`, `TSCALE`, `T_CLEAR`: nach unten fast doppelt so stark wie nach oben (B15).

## 3 Siegchance Favorit +1 – Rangliste (±25 %)

| Stellschraube | Block 1/2 ×0,75 / ×1,25 | neue Startwerte ×0,75 / ×1,25 | Urteil |
|---|---|---|---|
| `K08_SCENES.kreisen.3` | −2,3 / −0,9 | −0,7 / +0,1 | Rauschen |
| `K08.THR` | +1,0 / −2,2 | +1,4 / −1,6 | klein, über Torniveau |
| `K08.K_G` | −2,0 / +1,3 | – | verlässlich (Liga 3 −2,2 / +1,6; Saisonstart −1,9 / +1,1) |
| `K08.T_LOSE` | −2,0 / −0,4 | – | unter Rauschgrenze, nicht wiederholt |
| `K08.TSCALE` | +0,7 / −1,9 | +0,6 / −1,6 | klein, über Torniveau |
| `K08.T_BREAKOUT` | +0,4 / −1,6 | +0,6 / +0,0 | Rauschen |
| `K08.ICING` | −1,6 / −0,5 | – | unter Rauschgrenze, nicht wiederholt |
| `K08.LOSE_PTS` | +0,1 / −1,6 | −0,0 / +0,3 | Rauschen |
| `K08.GPUCK` | −1,6 / −0,9 | – | unter Rauschgrenze, nicht wiederholt |
| `K08.MISM_RATE` | −1,2 / −1,4 | +0,2 / +0,1 | Rauschen |
| `K08.MAX_DEF_WINS` | −0,5 / −1,4 | +0,0 / +0,3 | Rauschen |
| `K08.SHIFT_F` | −0,9 / −1,4 | – | unter Rauschgrenze, nicht wiederholt |

Ergebnis: Die Stärkekurve ist robust. Im Bereich ±25 % bewegt sie verlässlich nur `K08.K_G`; die übrigen Ausschläge bis 2,3 Punkte waren Zufall oder folgen dem Torniveau (mehr Tore → etwas weniger Zufall, `THR`/`TSCALE` +1,4 / −1,6).

## 4 Heikel

`K08.T_BIG`, `K08.T_CLEAR`, `K08.BIG_MULT`, `K08.MISM_RATE`, `K08.ROLE_TOP`, `K08.THR`, `K08.COUNTER_PTS`, `K08.SHOT_BASE`, `K08.SHOT_DANGER`, `K08.MISS`, `K08.CLOCK`, `K08.TSCALE`, `K08.T_BREAKOUT`, `K08.T_NEUTRAL`, `K08.T_SCENE.ecke`, `K08.T_SCENE.slotpass`, `K08_SCENES.slotpass.3`

Fast alle heikel wegen der Spiele mit 10+ Toren (Zielkorridor eng). `K08.CLOCK` ist die Spieldauer, kein Regler.

## 5 Ohne messbare Wirkung – nach Grund

- **nur bei einer Entscheidung des Managers (Auszeit, Torhüter ziehen, Heimrecht beim Bully) – Phase 4/5** (6): `C.AUTO_PULL_EARLY_UNTIL`, `C.AUTO_PULL_LATE_UNTIL`, `K08.MU_HOME`, `K08.TO_AT`, `K08.TO_WINDOW`, `K08.TO_RESET`
- **Rückfallwert, wenn kein Heimvorteil übergeben wird (B17)** (1): `C.HOME`
- **nur Statistik (xG, Vorlagen, Zielwahl der Anzeige)** (6): `K08.AIM`, `K08.QUIET`, `K08.COUNT_XG`, `K08.PATZER_XG`, `K08.AST1`, `K08.AST2`
- **Verlängerung und Penaltyschießen – im Mittel aller Spiele unsichtbar; Block 3 misst sie gezielt (Abschnitt 7)** (22): `K08.OT_MIN`, `K08.T_OT`, `K08.OT_TOP`, `K08.OT_CLUTCH`, `K08.OT_BIG`, `K08.SO_BASE`, `K08.OT_PICK_NOISE`, `K08.OT_SHOT_FROM`, `K08.OT_CLEAR`, `K08.OT_SWITCH`, `K08.SO_GOALIE_W.reflexes`, `K08.SO_GOALIE_W.agility`, `K08.SO_GOALIE_W.composure`, `K08_W.OT.skating`, `K08_W.OT.puckHandling`, `K08_W.OT.hockeyIQ`, `K08_W.OT_D.skating`, `K08_W.OT_D.defPositioning`, `K08_W.OT_D.stickChecking`, `K08_W.SO.puckHandling`, `K08_W.SO.shotAccuracy`, `K08_W.SO.composure`
- **übrige – selten ausgelöst** (2): `K08.RB_DANGER_MIN`, `K08.LATE_SECONDS`
- **Strafarten – nur Statistik und Kommentar (richtig so)** (31): `K08_PEN_KINDS.forecheck.Behinderung`, `K08_PEN_KINDS.forecheck.Haken`, `K08_PEN_KINDS.forecheck.Halten`, `K08_PEN_KINDS.forecheck.Check von hinten`, `K08_PEN_KINDS.einwurf_att.Behinderung`, `K08_PEN_KINDS.einwurf_att.Check gegen die Bande`, `K08_PEN_KINDS.einwurf_att.Ellbogencheck`, `K08_PEN_KINDS.ecke.Halten`, `K08_PEN_KINDS.ecke.Haken`, `K08_PEN_KINDS.ecke.Check gegen die Bande`, `K08_PEN_KINDS.ecke.Hoher Stock`, `K08_PEN_KINDS.ecke_att.Behinderung`, `K08_PEN_KINDS.ecke_att.Halten`, `K08_PEN_KINDS.ecke_att.Check gegen die Bande`, `K08_PEN_KINDS.torraum.Crosscheck`, `K08_PEN_KINDS.torraum.Halten`, `K08_PEN_KINDS.torraum.Haken`, `K08_PEN_KINDS.torraum_att.Torhüterbehinderung`, `K08_PEN_KINDS.torraum_att.Crosscheck`, `K08_PEN_KINDS.torraum_att.Behinderung`, `K08_PEN_KINDS.kreisen.Haken`, `K08_PEN_KINDS.kreisen.Stockschlag`, `K08_PEN_KINDS.kreisen.Halten`, `K08_PEN_KINDS.quer.Haken`, `K08_PEN_KINDS.quer.Beinstellen`, `K08_PEN_KINDS.quer.Stockschlag`, `K08_PEN_KINDS.neutral.Halten`, `K08_PEN_KINDS.neutral.Behinderung`, `K08_PEN_KINDS.neutral.Beinstellen`, `K08_PEN_KINDS.neutral.Haken`, `K08_PEN_KINDS.frei.Halten`
- **Gewichte der Spielwerte im Duell – ändern beide Seiten gleich; Wirkung auf Spielertypen prüft Phase 3** (20): `K08_ROLE_W.techniker.puckHandling`, `K08_SCENES.ecke.1.bodyChecking`, `K08_SCENES.ecke.2.strength`, `K08_SCENES.kreisen.1.skating`, `K08_SCENES.linie.1.shotPower`, `K08_SCENES.quer.2.defPositioning`, `K08_SCENES.torraum.1.strength`, `K08_SCENES.torraum.1.bodyChecking`, `K08_SCENES.torraum.1.workRate`, `K08_SCENES.torraum.2.bodyChecking`, `K08_SHOT_W.slot.agility`, `K08_SHOT_W.netFront.strength`, `K08_SHOT_W.netFront.shotAccuracy`, `K08_SHOT_W.netFront.puckHandling`, `K08_W.BOARDS_D.bodyChecking`, `K08_W.CHASE.skating`, `K08_W.RETRIEVE.skating`, `K08_W.RETRIEVE.puckHandling`, `K08_W.LOOSE.strength`, `K08_W.FO.strength`

## 6 Deckel und Plateaus

Plateau heißt: ab einem Faktor ändert sich nichts mehr. Ursachen:

- **Feste Zahlen in `engine/k08/play.ts`** (B18): Torwahrscheinlichkeit je Schuss höchstens 0,6 (Z. 144, 212, 219); Untergrenze 0,3 für die Faktoren Schusskraft, Nervenstärke (Z. 142, 206, 207), Beweglichkeit und Blocken (Z. 162); Fang-/Stockhand 0,2–0,8 (Z. 182); Bezugswert 140 der Spielwerte. Betroffen u. a. `K08.SP_K`, `K08.COMP_K`, `K08.STK_K`, `K08.AG_BLOCK`, `K08.BLK_K` bei ×10 und mehr.
- **Benannte Deckel in `config/k08.ts`** (O-50): `K08.MISM_CAP`, `K08.FAM_DZ_MAX`, `K08.TRAP_MAX`, `K08.MISFIT_MIN`.
- **Natürliche Sättigung**: Wahrscheinlichkeiten nahe 0 oder 1 (z. B. `THR`, `MISS`, `T_BIG` bei ×10), Schichtlängen über die Drittellänge, Auto-Aufstellung ab Vorsprung 20 (B14).

Alle 53 Werte mit Plateau: `K08.T_BIG`, `K08.T_LOSE`, `K08.BIG_MULT`, `K08.MISM_RATE`, `K08.MISFIT_IQ_REF`, `K08.THR`, `K08.COUNTER_PTS`, `K08.MISS`, `K08.FREEZE`, `K08.RB_OVER`, `K08.RB_XG`, `K08.PP_Q`, `K08.PP_2X`, `K08.CLOCK`, `K08.TSCALE`, `K08.BO_DEEP_PTS`, `K08.RUSH_PTS`, `K08.ENTRY_BIG_PTS`, `K08.ICING`, `K08.PUCK_STOP`, `K08.SK_ICING`, `K08.SK_RUSH`, `K08.STK_K`, `K08.COMP_K`, `K08.RB_CTRL`, `K08.SHIFT_F`, `K08.SHIFT_D`, `K08.SHIFT_PP`, `K08.DELAYED_PTS`, `K08.EN_BO`, `K08.ICING_GPUCK`, `K08.OFFSIDE_TEMPO_EXP`, `K08.DUMP_AFTER_ENTRY`, `K08.KEEP_MISS_PTS`, `K08_COVER.C`, `K08_PEN_KINDS.ecke.Check gegen die Bande`, `K08_PEN_KINDS.ecke.Stockschlag`, `K08_ROLE_W.spielmacher.passing`, `K08_SCENES.kreisen.2.stickChecking`, `K08_SCENES.linie.2.stickChecking`, `K08_SCENES.linie.2.skating`, `K08_SCENES.slotpass.1.hockeyIQ`, `K08_SCENES.slotpass.3`, `K08_SCENES.quer.3`, `K08_SCENES.quer.4`, `K08_SCENES.torraum.3`, `K08_W.FC.skating`, `K08_W.CARRY.skating`, `K08_W.TRAP.stickChecking`, `K08_W.GAP.skating`, `K08_W.CHASE.skating`, `K08_W.CHASE.strength`, `K08_W.FO.hockeyIQ`

## 7 Verlängerung und Penaltyschießen (Block 3)

Gemessen nur in den Spielen, die in der Basis in die Verlängerung gehen (15,7 % aller Spiele, 1.543 je Variante). Bis 60:00 sind beide Spiele bitgleich – die Paarung ist exakt.

| | regulär | Penaltyschießen | Verlängerung 3 gegen 3 |
|---|---|---|---|
| Favorit +0,5–1,5 | 66 % | 60 % | ≈ 52 % |
| Favorit +1,5–2,5 | 81 % | 71–76 % | ≈ 55 % |
| Favorit +2,5 und mehr | 91 % | 79–86 % | ≈ 60 % |
| Heimsieg | 56 % | 49 % | 49 % |

Anteil Penaltyschießen an den Verlängerungsspielen 49–50 %. Was steuert:

| Stellschraube | ×0,75 | ×1,25 | 0 | ×2 | wirkt auf |
|---|---|---|---|---|---|
| `K08.T_OT` | −11,5 | +7,7 | −48,0 | +20,0 | Anteil Penaltyschießen (Punkte) |
| `K08.OT_BIG` | +2,5 | −3,6 | +16,5 | −12,0 | Anteil Penaltyschießen (Punkte) |
| `K08.OT_WIN` | +2,1 | −1,9 | +7,2 | −7,6 | Anteil Penaltyschießen (Punkte) |
| `K08.OT_SHOT_FROM` | −1,1 | +3,3 | −6,8 | +9,4 | Anteil Penaltyschießen (Punkte) |
| `K08.SO_BASE` | −1,4 | +1,4 | −10,5 | +2,8 | Favorit im Penaltyschießen (Punkte) |

Ohne Wirkung auch in den Verlängerungsspielen: `K08.OT_CLUTCH`, `K08.OT_PICK_NOISE`, `K08.OT_TOP`, `K08.OT_CLEAR`, `K08.OT_SWITCH` (nur Verlauf, nicht Sieger), `K08.SO_GOALIE_W.*`, `K08_W.OT.*`, `K08_W.OT_D.*`, `K08_W.SO.*`. Keine Stellschraube hebt den Favoriten in der Verlängerung über 3 Punkte (B16).

## 8 Wechselwirkungen (Block 3 F)

Die 15 stärksten Stellschrauben paarweise, je ×0,75 und ×1,25 (105 Paare × 4 = 420 Varianten, je 5.000 Spiele). Wechselwirkung = gemeinsame Wirkung − Summe der Einzelwirkungen.

- **Tore:** addieren sich (gemeinsame Wirkung im Median 0,99 × Summe). 32 von 392 Paaren über der doppelten Messgenauigkeit, alle zwischen Torhebeln. Größte Verstärkung: `THR` und `TSCALE` beide ×0,75 → +5,31 Tore statt +4,49, 55 % Spiele mit 10+ Toren; `TSCALE`+`T_CLEAR` ×0,75 → +4,62 statt +4,10.
- **Siegchance:** keine Wechselwirkung über dem Rauschen (Mittel +0,6, Streuung 0,9 Punkte).
- **Folge:** Stellschrauben lassen sich einzeln kalibrieren. Vorsicht nur, wenn mehrere Torhebel gleichzeitig nach unten gehen.

## 9 Weitere Messungen

- **Heimvorteil** (Block 1): linear, ≈ +1 Punkt Heimsieg je 0,01 (0,01 → 52,0 %, 0,04 → 56,4 %, 0,1 → 63,5 %, 0,2 → 75,9 %). Heimvorteil 0 → 50,8 % Heimsiege: kein versteckter zweiter Heimvorteil (Block 3).
- **Doppelter Weg** `K08.HOME_K` × Heimvorteil: bitgleiche Spiele (B17).
- **Schalter** (Block 1, bestätigt Block 3): `SCENE_CLOCK` aus → 11,1 Tore (die Szenenuhr trägt das Torniveau); `SHIFTS` aus und Schichtlängen ×0,5/×2 ohne Wirkung auf Ergebnis (B12; Müdigkeit +0,05 bzw. +0,13 Tank ohne Folge); `RB_DIRECT` aus −0,3 Tore.
- **Auto-Aufstellung** `LINEUP.OFF_POSITION_MARGIN`: 20 bis 2.000 gleich (B14).
- **Deckungszuordnung** `K08_COVER`: alle 20 gültigen Zuordnungen ohne Wirkung auf Mannschaftsebene (→ Phase 4).
- **Gegenprobe** Liga 3 und Saisonstart: gleiche Rangfolge; `K08.MISS` wirkt in Liga 3 stärker (×0,75: +1,58 statt +1,08 Tore).

## 10 Befunde aus Phase 2

B12 Schichtwechsel ohne Wirkung (bestätigt) · B13 Schutz gegen unsinnige Werte · B14 Auto-Aufstellung Vorsprung · B15 schiefe Torhebel (bestätigt) · B16 Verlängerung fast Münzwurf · B17 Heimvorteil an zwei Stellen · B18 feste Zahlen in der Logik. Einzelheiten: Befundtabelle in `docs/engine-vollpruefung.md`, Entscheidungen in `docs/engine-vollpruefung-aktionen.md`.

## 11 Nicht geprüft in Phase 2

- Wirkung der Gewichte auf **Spielertypen** (lohnt ein Spezialist?) → Phase 3.
- Taktik, Manndeckung, Entscheidungen des Managers (Auszeit, Torhüter ziehen) → Phase 4/5.
- Müdigkeit und Form im Ergebnis → Phase 6.
- Kippfaktoren: nur 7 Werte verlassen den Zielkorridor auf der Siegchance über einen festen Faktor; aussagekräftiger sind hier die Tor-Ranglisten (Abschnitt 2).
