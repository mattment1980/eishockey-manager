# P-26 Entscheidungen beim Bau

Stand: laufend, Zweig `p26-engine-korrekturen` · Grundlage `docs/p26-bauanleitung.md`, Aktionsliste `docs/engine-vollpruefung-aktionen.md`.

Matthias hat am 14.12.2026 um 23:34 freigegeben: Claude baut P-26 über Nacht und entscheidet offene Punkte selbst, so wie Matthias entscheiden würde, und prüft dabei streng gegen die Architekturregeln. **Kein Deploy.** Matthias liest die Doku vorher.

Kennzeichnung: **[M]** = Matthias hat entschieden · **[C]** = Claude hat entschieden (bitte prüfen). Jede [C]-Entscheidung hat einen eigenen Commit oder eine eigene Stelle, damit sie sich einzeln zurücknehmen lässt.

## Kurzfassung für Matthias (Stand 15.12.2026, 04:30)

**Rückmeldung Matthias (15.12.2026, 06:50):** E14, E16 und E17 sind in Ordnung. E16 (Anzeige-Gewichte) sieht er sich noch einmal an, wenn alles drin ist (Fitness P-25, Geldsenken P-23) – in der abschließenden Tuning-Runde T-13. P-26 ist online, der Schalter `P26.ON` ist abgebaut (`release/v1.43`, `release/v1.44`).

**Fertig auf dem Zweig `p26-engine-korrekturen` (nicht auf `main`, kein Deploy):** Schritte 0–5 der Bauanleitung. `P26.ON` steht auf **aus**: Das Spiel ist bitgleich zu heute (`check:full --umbau`: 60 Testdateien grün, Fingerabdruck gleich).

**Was P-26 an bewirkt** (gemessen, Liga 1, Spieltag 39, 20.000 Spiele): Abwehr-Team im Abnahmetest **40,4 → 50,4 %** · Favorit +1 67,9 → 68,0 % · Tore 6,65 → 6,60 · 10+-Spiele 15,3 → 14,8 % · Paraden und Schüsse stimmen, kein Tor mehr nach der Sirene.

**Bitte zuerst ansehen (größte Eigenentscheidungen):**
1. **E14 leeres Tor:** B1 allein hätte die Spiele mit 3+ Toren Unterschied um 9 Punkte erhöht. Deshalb gibt es kein Tor ins leere Tor mehr ohne Schuss, und der Torhüter geht etwas später raus.
2. **E16 Anzeige-Gewichte (B19/B20):** Angriff und Einsatz sind an die Wirkung angeglichen. `passing` zählt in der Anzeige jetzt kaum noch, `workRate`, `shotAccuracy` und `agility` viel. Der Torhüteranteil sinkt auf 0,17. Die Torhüter-Gewichte sind nicht angefasst (Engine-Thema, Vorschlag in E16).
3. **E17 Welt-Lauf 8 × 3:** Finanzen, Markt und KI sind unauffällig. Aber die **Stärkekurve über die Saison liegt +4 bis +5 Punkte höher**, und Spiele mit 3+ Toren Unterschied +4 bis +6. `K_G` ist dafür nicht der Hebel. Ich empfehle, das in T-12 Phase 7 mit O-51/O-56 zu klären.

**Für den Deploy (wenn du willst):** `P26.ON` → an, `pnpm simlab eichen`, `pnpm check:full --save`, Rücksprungzweig `release/vX`. Danach Schalter-Abbau (Werte aus `P26` nach `K08`/`OVERALL_W`). Offene Fragen aus Schritt 6: eigener Deploy oder mit P-25, Backlog-Status.

**Nebenbei gefunden:** O-57 (KI-Kader zu klein → Absturz, robust gemacht), A-52 (Disziplin-Text Staff), B-24 (Sportdirektor-Sortierung).

## Übersicht

| Nr. | Schritt | Thema | Wer | Kurz |
|---|---|---|---|---|
| E1 | 0 | Psychologen auf dem Staffmarkt zu schwach | [M] | Motivation ist beim Psychologen Hauptwert; neue Basis für den Fingerabdruck vor Schritt 1 |
| E2 | 1 | B17 Heimvorteil | [M] | Variante (b): `HOME_K` ist der einzige Umrechner, `C.HOME` der Rückfall |
| E3 | 1 | B4 `AST_VIS` | [C] | Schalter bleibt stehen, nur `AST_FILL` entfällt |
| E4 | 1 | B9 Tank nie unter 0 | [C] | eine Regel `tankOf` in `team.ts`; der Durchschnitt für den Kommentar in `mood.ts` bleibt unverändert |
| E5 | 1 | B7 Verlängerung aus dem Ligaformat | [C] | 3 gegen 3 oder volle Besetzung; ohne Penaltyschießen weitere Abschnitte bis zum Tor |
| E6 | 1 | B10 Stempel der Würfeltabelle | [C] | alle Spiele des 1. Spieltags aller Ligen, je als Hauptrunden- und Playoffspiel, statt nur einem Einzelspiel |
| E7 | 1 | B11 Doku-Lücken | [C] | nur die neu sichtbaren Tabellen nachgezogen (Spanne und `parameter.md`); die 98 älteren Lücken bleiben in der Inventur |
| E8 | 2 | B8 Prüfung der Aufstellung | [C] | eine Prüfung `matchplanError` in `lineup`; Abgänge aus dem bisherigen Plan sperren die Eingabe nicht; altes `setMatchplan` entfernt |
| E9 | 3 | Schalter und Werte | [C] | `P26.ON` steht auf aus; die kalibrierten Werte `THR`/`K_G` liegen im Schalterobjekt und gelten nur mit an |
| E10 | 3 | B5 Sirene | [C] | gilt für jedes Drittelende und das Ende der Verlängerung; danach ein Bully an der Mittellinie |
| E11 | 3 | B3 Trainer-Disziplin | [C] | nur der Cheftrainer, Exponentialform um Anzeige 10; Co-Trainer-Zug wirkt halb; Matchup-Geschick auf die Chance |
| E12 | 4 | O-50 Deckel | [C] | `MISM_CAP`, `MISFIT_MIN` gestrichen (greifen nie, bitgleich); `XG_MAX` mit P-26 gestrichen (0,002 %); `FAM_DZ_MAX`, `TRAP_MAX` bleiben (greifen in 81 %, B24) |
| E13 | 4 | Absturz in `sanitizePlan` | [C] | robust gemacht; Ursache (KI-Kader zu klein nach Entlassungen) als Beobachtung ins Backlog |
| E14 | 3/4 | B1 leeres Tor: Folgen | [C] | Tore ins leere Tor nur noch aus Schüssen (`EN_BO`/`EN_CNT` 0), Torhüter raus etwas später (90 s / 150 s statt 100 / 180) |
| E15 | 4 | Kalibrierung | [C] | `PRESS.K` 0,12 · `K_G` 0,049 · `THR` 0,68: alle vier Ziele getroffen (Liga 1, Spieltag 39) |
| E16 | 5 | B19/B20 Anzeige-Gewichte | [C] | Angriff und Einsatz an die Wirkung angeglichen; Abwehr und Torhüter-Gewichte unverändert; Torhüteranteil 0,25 → 0,17 |
| E17 | 6 | Welt-Lauf 8 Welten × 3 Saisons | – | Finanzen, KI und Markt unauffällig; **Stärkekurve über die Saison +4 bis +5 Punkte, Top 4 gegen Bottom 4 +4** – offen für Matthias |

## Einzelheiten

### E1 Psychologen auf dem Staffmarkt [M]
- **Situation:** Seit P-12 stehen Psychologen auf dem Staffmarkt, allerdings mit Motivation 2–4 (Anzeige) für 1.000 € im Jahr. Bei Trainern liegt der Markt bei 6–12.
- **Complication:** In `data/generator.ts staffMember` war Motivation nur bei Trainern und beim Athletiktrainer Hauptwert. Ein Psychologe bekam immer den Nebenwert (≈ 30 ± 10).
- **Solution / Recommendation:** Motivation zählt beim Psychologen als Hauptwert (eine Zeile). Der Markt liegt danach bei 7 / 9 / 11 / 12 für 11.000–92.000 €.
- **Folge:** Der Fingerabdruck ändert sich, die Kennzahlen bleiben alle ±0. Gegenprobe: ohne die Zeile gleich der alten Basis. Matthias wollte die neue Basis vor Schritt 1 (Variante a). Commits `f2bafe5` und `40ca89a`.

### E2 B17 Heimvorteil [M]
Variante (b): `Game.homeEdge()` ist der eine Ort für den Heimvorteil der Partie (`input.homeEdge ?? C.HOME`). `K08.HOME_K` ist der einzige Umrechner in den Zuschlag im Duell. `C.HOME` ist klar als Rückfall benannt, als Bezug für den Zug „Diva“ und als Grundlage der Testspiele. Anzeige und `season` bleiben unberührt, der Fingerabdruck ist gleich.

### E3 B4: `AST_VIS` bleibt [C]
- **Situation:** `AST_FILL` füllte Vorlagen nur auf, wenn `AST_VIS` aus ist. `AST_VIS` steht auf an, also war der Code tot.
- **Complication:** Ohne `AST_FILL` wird auch der Pfad „`AST_VIS` aus“ zu einem alten Prototyp-Rest. Entschieden war aber nur `AST_FILL`.
- **Recommendation:** Nur das streichen, was entschieden ist. `AST_VIS` bleibt und steht als Hinweis für die Aufräumliste unten. Begründung: Bei Aufräumen über die Entscheidung hinaus fragt Matthias sonst gern vorher. Der Schalter kostet nichts.

### E4 B9: Tank nie unter 0 [C]
- **Situation:** Der Tank wurde an drei Stellen gleich gerechnet (`tank.ts tankOf`, `team.ts refreshSkater`, `mood.ts bigMoments`).
- **Complication:** Eine gemeinsame Regel in `team.ts` könnte `mood.ts` nicht nutzen, ohne einen Import-Kreis zu bilden (`team` importiert `mood`). Der Architekturtest verbietet das.
- **Solution:** (a) eine neue Datei nur für `tankOf`; (b) `tankOf` in `team.ts` für Spielstärke und Ausgabe, `mood.ts` bleibt wie es ist; (c) die Grenze in `mood.ts` kopieren.
- **Recommendation:** (b). Die Grenze wirkt dort, wo der Tank die Stärke bestimmt und ausgegeben wird. In `mood.ts` geht der Tank nur als Durchschnitt in den Kommentar ein, und im Spiel fällt er ohnehin nicht unter 0 (Fitness ≥ 40). (c) wäre eine Kopie, (a) eine Datei mit nur einer Zeile.

### E5 B7: Verlängerung aus dem Ligaformat [C]
- **Situation:** Das Ligaformat beschreibt die Verlängerung (`regularOvertime`: Spieler, Minuten, Penaltyschießen; `playoffOvertime`: Spieler, Minuten, bis entschieden). Die Engine las das nicht, sondern nutzte `K08.OT_MIN` und feste 1200 s.
- **Complication:** Die Engine kennt nur 3 gegen 3 (`overtime3`) und volle Besetzung (`play`). Das Format erlaubt aber jede Zahl und auch „kein Penaltyschießen“.
- **Solution / Recommendation:** `otPeriods(Spieler, Minuten, Anzahl)`: Bei höchstens 3 Spielern 3 gegen 3, sonst volle Besetzung mit Sudden Death. Ohne Penaltyschießen folgen weitere Abschnitte bis zum Tor, sonst gäbe es Spiele ohne Sieger. Playoffs ohne „bis entschieden“: ein Drittel, dann Penaltyschießen. Höchstzahl der Abschnitte ist benannt: `K08.OT_PERIODS_MAX` 12 (vorher die feste 16 als Drittel 4–15).
- **Folge:** Alle Ligen nutzen heute dasselbe Format (5 Minuten 3 gegen 3, Penaltyschießen; Playoffs 20 Minuten 5 gegen 5 bis entschieden), deshalb bleibt alles bitgleich. 4 gegen 4 gibt es in der Engine nicht: Das würde unter „volle Besetzung“ laufen. Das ist genannt, aber nicht gebaut.

### E6 B10: Stempel aus dem Spielverhalten [C]
- **Situation:** Entschieden war (b): Der Stempel kommt aus dem Einzelspiel-Fingerabdruck von `check:full`.
- **Complication:** Ein einzelnes Hauptrundenspiel geht nie in die Playoff-Verlängerung und trifft nur wenige Züge und Taktiken. Eine Änderung genau dort bliebe unbemerkt.
- **Recommendation:** Gleiches Prinzip, aber breiter: Prüfsumme über alle Spiele des 1. Spieltags aller Ligen der Kennzahlen-Welt, je als Hauptrunden- und als Playoffspiel. Das dauert etwa 2 s. Geprüft: Mit `THR` 0,71 ändert er sich, nach den reinen Umbauten nicht. Der Stempel in `calibration.json` ist einmal auf den neuen Wert gesetzt (gleiche Engine wie bei der Eichung, Fingerabdruck unverändert).

### E7 B11: Umfang der Doku-Lücken [C]
Die Inventur zählt jetzt 1.708 Stellschrauben (+31 Tabellen, +7 Schalter). Nachgezogen habe ich die neu sichtbaren Tabellen: Spanne im Kommentar (17 Tabellen) und ein Abschnitt in `parameter.md`. Danach ist die Zahl ohne Doku von 118 auf 98 gesunken (vor B11 waren es 100). Die übrigen 98 älteren Lücken stehen in `docs/stellschrauben-inventur.md`. Sie haben mit T-12 nichts zu tun und gehören eher in die Pflege.

### E8 B8: Prüfung der Aufstellung [C]
- **Situation:** Entschieden war (a): `setMatchplan` prüft den Plan und lehnt ihn mit `{ world, error }` ab. Dazu kommen die Regeln aus der Herleitung von T-12.
- **Complication:** (1) Ein gespeicherter Plan kann Spieler enthalten, die inzwischen weg sind (die Engine ersetzt sie am Spieltag). Eine strenge Regel „nur eigene Spieler“ würde dann jede Eingabe sperren, auch eine bloße Änderung der Taktik. (2) Es gab zwei Funktionen `setMatchplan` (alt in `commands.ts`, neu mit Kapitänswechsel in `personnel.ts`).
- **Recommendation:** Es gibt eine Prüfung `matchplanError` in `lineup/lineupRules.ts` neben `planCheck`: Format (Schema), jeder Spieler höchstens einmal in Reihen und Paaren, Eiszeitanteile ≥ 0 und Summe > 0 (keine NaN), kein Torhüter im Feld, nur Spieler des eigenen Einsatzkaders. Ausnahme: Wer schon im bisherigen Plan stand, sperrt nicht. Die eine Eingabe ist `setMatchplanP12`. Sie prüft zuerst und gibt immer `{ world, error? }` zurück. Das alte `setMatchplan` ist entfernt, der Architekturtest prüft jetzt über `runCommand`. Die Engine meldet einen Plan außerhalb des Formats mit Klartext statt `TypeError`. Gültige Pläne bleiben bitgleich.
- **Prüfen:** Ein Torhüter auf einem Feldspielerplatz wird jetzt in der Oberfläche abgelehnt (Meldung über `cmdError`). Falls die Oberfläche das bisher zuließ, sieht der Spieler jetzt eine Meldung.

### E9 Schalter `P26` [C]
`P26.ON` steht auf dem Zweig auf **aus**. So misst jede Prüfung (`check:full --umbau`) gegen die bisherige Basis, und „aus = bitgleich“ ist jederzeit belegt. Die kalibrierten Werte stehen im Schalterobjekt (`P26.THR`, `P26.K_G`) und gelten nur mit Schalter an (Helfer `shotThr()`, `shotKG()` in `base/p26.ts`). Damit ist „P-26 an“ ein einziger Schalter, im Labor wie im Spiel. Beim Abbau wandern die beiden Werte nach `K08.THR` / `K08.K_G`. Mit dem Deploy wird `ON` auf an gestellt, und `check:full --save` schreibt die neue Basis. Das macht Matthias.

### E10 B5: Sirene [C]
„Szene endet mit der Uhr“ gilt an jedem Drittelende (20:00, 40:00, 60:00) und am Ende der Verlängerung. Die letzte Zeit wird gekappt, danach zählen kein Schuss, kein Tor und keine Strafe mehr. Das nächste Drittel beginnt mit einem Bully an der Mittellinie. Vorher lief eine Szene über 20:00 hinaus einfach ins nächste Drittel weiter. Gemessen ohne P-26 (1.200 Spiele): 18 Tore nach 60:00 (1,5 % der Spiele), danach 0.

### E11 B3: Trainer-Disziplin, Disziplinfanatiker, Matchups [C]
- **Disziplin:** Strafwahrscheinlichkeit × exp(−`COACH_DISC_K` × (Disziplin − `COACH_DISC_REF`) / 100), mit `COACH_DISC_K` 0,16 und Bezug 100 (Anzeige 10). Anzeige 18 ergibt × 0,88, Anzeige 4 × 1,10. Das trifft ungefähr die alten Zahlen 0,88 / 1,08, ohne Untergrenze. Es zählt nur der Cheftrainer, wie entschieden. Co-Trainer und Zeugwart zeigen in der Oberfläche auch „Disziplin“, wirken aber nicht: Das ist ein Hinweis für B19 bzw. die Oberfläche.
- **Disziplinfanatiker nur einmal:** War im Aufbau schon so (P-12). Der Co-Trainer-Zug wirkt mit P-26 halb (`DISZ_ASSIST` 0,5, der Zielwert aus P-12), ohne P-26 nicht (bitgleich).
- **Matchup-Stärke:** Chance auf das gewünschte Matchup = `MU_HOME`/`MU_AWAY` + `matchupSkill` des Trainerteams (−0,07 … +0,17). Das wirkt nur für den Manager, weil die KI keine Matchups setzt.
- **Die Zahlen 1,08 / 0,016 / 0,88:** 1,08 ist `K08.PEN_AWAY` (schon in `config/`). 0,016 und 0,88 gibt es im Code nicht mehr. Die Formel für `matchupSkill` ((Taktik − 10) / 60 in `lineup/coaching.ts`) hat noch Zahlen in der Logik, wie die ganze Rechnung der Regelplätze. Das ist nicht Teil von B3 und nicht umgezogen.

### E12 O-50 und B18: Deckel [C]
Gemessen mit P-26 an (Liga 1–3, je 250 Spiele mit Szenenprotokoll; Eingespieltheit über eine Saison, 378 Messungen):

| Deckel | greift | Folge |
|---|---|---|
| `XG_MAX` 0,6 je Schuss | 1 von 43.342 Schüssen (0,002 %) | mit P-26 gestrichen (Pfad „aus“ behält ihn bis zum Abbau) |
| `MISM_CAP` 0,4 | nie: Die Chance ist höchstens `MISM_SHARE` 0,5 × Siegchance; über 0,4 erst bei ≈ 990 Wertpunkten Unterschied | gestrichen, bitgleich |
| `MISFIT_MIN` 0,02 | nie: Die kleinste Fehlbesetzung ist 0,045 (Eingespieltheit 100, Spielverständnis 200) | gestrichen, bitgleich |
| `FAM_DZ_MAX`, `TRAP_MAX` 1,2 | ab Eingespieltheit 88; das sind **81 %** der Vereins-Messungen (Median 91,7) | **bleiben**. Das hängt an B24 (Eingespieltheit 100 < 90) und entscheidet sich in T-12 Phase 5. Hinweis: Die Deckel prägen das Spiel stark, sie sind eher die Regel als die Ausnahme. |

Die Untergrenzen 0,3 (Schusskraft, Nervenstärke, Wendigkeit, Blocken) sind mit P-26 durch die Exponentialform ersetzt: exp(k × (Wert − 140) / 100).

### E13 Absturz in `sanitizePlan` [C]
Mit P-26 an stürzte eine Welt (Startwert 4243) im Januar ab: Zwei KI-Vereine hatten nach Entlassungen zu wenige Spieler. `autoMatchplan` brach ab, und `coverPlan` ließ die Abgänge in den Reihen. `sanitizePlan` sortierte dann Spieler, die es nicht gibt. Behoben: Formationen werden nur noch mit aufgestellten Spielern aus dem Kader gefüllt (bitgleich, Fingerabdruck gleich). Die Ursache (KI-Kader zu klein) ist nicht P-26. Sie steht als Beobachtung im Backlog. Mit P-26 trifft es diese Welt, weil sich die Ergebnisse und damit die Finanzen ändern.

### E14 B1: Folgen des leeren Tors [C]
- **Situation:** Mit B1 ist jeder Schuss aufs leere Tor ein Tor. Vorher wurden 57 % davon „gehalten“.
- **Complication:** Gemessen (Liga 2, gepaart; 1.440 Spiele Liga 1–3): Tore ins leere Tor je Spiel 0,30 → 0,57. Spiele mit 3+ Toren Unterschied steigen um **+9 Punkte** (36 → 46 %, Ziel 33–39, DEL 37,9), Ein-Tor-Spiele fallen um −8 (Ziel 41–47). Nach „Torhüter raus“ fiel vorher in 35,6 % ein Tor ins leere Tor, jetzt in 56 %. Das ist mehr als im echten Eishockey (rund ein Drittel). Die Zerlegung je Regel zeigt: Der Anstieg kommt allein aus B1 (B3, B5, B6, B18 je unter ±0,5 Punkte).
- **Ursache:** Die Engine hat zwei Abkürzungen zum Tor ins leere Tor ohne Schuss (`EN_BO` 0,12 nach gelungenem Aufbau, `EN_CNT` 0,65 nach Konter). Sie waren eingestellt, als die meisten Schüsse aufs leere Tor noch „gehalten“ wurden. Mit B1 zählen sie doppelt.
- **Solution:** (a) so lassen; (b) Abkürzungen kleiner; (c) Abkürzungen auf 0, sodass jedes Tor ins leere Tor aus einem echten Schuss kommt (passt zu B6), dazu die Zeiten für „Torhüter raus“ leicht kürzer; (d) eine Ausgleichsgröße für leere Tore – wäre eine Hilfsgröße, verworfen.
- **Recommendation / gebaut:** (c), mit Schalter an: `EN_BO` 0, `EN_CNT` 0, `PULL1` 100 → 90 s, `PULL2` 180 → 150 s (im Schalterobjekt `P26`). Gemessen (1.440 Spiele, Liga 1–3, Startkader): nach „Torhüter raus“ 39 % ins leere Tor und 13,4 % Ausgleich (vorher 35,6 / 13,5), Tore ins leere Tor 0,36 je Spiel, 3+ Tore 40,6 % (ohne P-26 39,2), Ein-Tor-Spiele 36,5 % (37,9). Torniveau und Stärkekurve stellt danach die Kalibrierung ein (E15).
- **Trade-off:** Lange Befreiungsschläge ins leere Tor gibt es nicht mehr als eigenen Weg; sie stecken jetzt im normalen Schuss des führenden Teams. Die Regel „Torhüter raus“ der KI-Trainer (letzte 2,5 Minuten bei 1–2 Toren Rückstand) bleibt unverändert.

### E15 Kalibrierung Schritt 4 [C]
Werkzeug `scripts/t12` (Phase `b21`, Laptop, Liga 1, Spieltag 39, 4 Welten, je 20.000 Spiele, gepaart). Zwei Runden: Runde 1 mit 37 Einstellungen ohne E14, Runde 2 mit 16 Einstellungen mit E14. Rohdaten auf dem Laptop (`phm\hm-p26-46de26a` und `phm\hm-p26-de3637e`, `t12-ergebnisse/b21/b21.jsonl`).

| Einstellung | Abwehr-Team gewinnt (Abnahme) | Favorit +1 | Tore | 10+-Spiele | leeres Tor | Verlängerung | Heim |
|---|---|---|---|---|---|---|---|
| ohne P-26 (heute) | 40,4 % | 67,9 % | 6,65 | 15,3 % | 0,33 | 15,8 % | 54,6 % |
| **P-26: K 0,12 · K_G 0,049 · THR 0,68** | **50,4 %** | **68,0 %** | **6,60** | **14,8 %** | 0,36 | 15,0 % | 54,2 % |
| K 0,12 · K_G 0,056 · THR 0,68 | 49,7 % | 69,2 % | 6,63 | 15,1 % | 0,37 | 15,0 % | 54,2 % |
| K 0,14 · K_G 0,049 · THR 0,68 | 51,6 % | 68,3 % | 6,58 | 14,8 % | 0,36 | 15,0 % | 54,4 % |
| K 0,14 · K_G 0,07 · THR 0,68 (ohne `K_G`-Ausgleich, ohne E14) | 49,7 % | 71,4 % | 6,87 | 17,2 % | 0,56 | 14,4 % | 54,3 % |

Faustregeln aus dem Raster: `K_G` −0,007 senkt Favorit +1 um ≈ 1 Punkt und hebt den Abnahmetest um ≈ 0,7; `PRESS.K` +0,02 hebt den Abnahmetest um ≈ 1,2 und Favorit +1 um ≈ 0,4; `THR` +0,01 senkt die Tore um ≈ 0,1 und die 10+-Spiele um ≈ 1 Punkt. Genauigkeit ±0,8 Punkte.

**Gewählt:** `PRESS.K` 0,12, `P26.K_G` 0,049, `P26.THR` 0,68. Alle vier Ziele sind getroffen (≈ 50 %, ≈ 68 %, ≈ 6,6, ≈ 15 %). Der Rückfall des Prototyps wird nicht gebraucht. Abbruchgrenzen: Abnahmetest ≥ 48 % ✓, Torniveau innerhalb ±0,3 ✓, 10+-Spiele unter 18 % ✓. Torhüterwert: `K_G` 0,049 sind 70 % von 0,07 (Grenze: Hälfte). Der Preis der Torhüterwerte steht in E16.

**Drei Ligen am Saisonstart** (`pnpm simlab spiel liga1|liga2|liga3`, Cloud, gepaart gegen „aus“):

| Liga | Tore | 3+ Tore Unterschied | Ein-Tor-Spiele | leeres Tor | Favorit +1 | +3 Stärkepunkte |
|---|---|---|---|---|---|---|
| 1 | 6,66 → 6,47 (−0,19) | 41,6 → 44,8 (+3,2) | – | 0,32 → 0,36 | 69,6 → 71,1 | 92,3 → 93,7 |
| 2 | 6,10 → 5,87 (−0,23) | 36,3 → 41,0 (+4,7) | 41,8 → 37,0 (−4,8) | 0,30 → 0,38 | 69,2 → 70,9 | 91,9 → 93,5 |
| 3 | 6,13 → 5,88 (−0,25) | 39,4 → 42,9 (+3,6) | – | 0,31 → 0,36 | 69,5 → 72,0 | 92,2 → 94,4 |

**Offen für Matthias:**
1. Am **Saisonstart** ist die Stärkekurve um 1,5–2,5 Punkte steiler als heute (am Spieltag 39 gleich). Der `K_G`-Ausgleich ist auf Spieltag 39 geeicht. Wer am Saisonstart „wie heute“ will, bräuchte `K_G` ≈ 0,042. Das würde aber den Spieltag 39 auf ≈ 66,5 % senken, also in Richtung O-51 (64–66 %). Ich habe nichts weiter gesenkt.
2. **Spiele mit 3+ Toren Unterschied** liegen weiter +3 bis +5 Punkte höher (Folge von B1, siehe E14). Liga 2 und 3 sind damit über dem Zielband. Hebel wären weniger oder spätere „Torhüter raus“, nicht das Torniveau. Ich empfehle, das zusammen mit O-56 in T-12 Phase 7 zu klären (Heimsiege, Verlängerung).
3. Strafminuten: P-26 ändert sie in keiner Liga messbar (B3 wirkt je Verein, im Schnitt neutral).

### E16 B19/B20: Anzeige-Gewichte [C] – bitte besonders prüfen
- **Situation:** In der Bauanleitung steht für B19 „je Wert entscheidet Matthias, Vorschlag mit Tabelle vorlegen“. Über Nacht hat Matthias mir die Entscheidungen übertragen. Ich habe nach seiner eigenen Regel B19 (c) entschieden: **Angriff und Einsatz → Anzeige angleichen, Abwehr → Engine (B21)**. Alles liegt in einem eigenen Commit (`9119a7c`) und hinter dem Schalter, kann also einzeln zurück.
- **Messung:** Preise je Spielwert mit P-26 an (Laptop, Gruppe A der Phase 3, ×0,9/×1,1 und ×0,75/×1,25, je 10.000 Spiele, Liga 1, Spieltag 39, 4 Welten; Rohdaten `phm\hm-p26-6b38694\t12-ergebnisse\phase3p26`). „Anzeige“ = Änderung der Tagesstärke × 18,8 Punkte Siegchance je Anzeigepunkt (Steigung mit P-26).

| Spielwert | Wirkung im Spiel je +10 % (mit P-26) | Anzeige heute | Anzeige mit P-26 | Behandlung |
|---|---|---|---|---|
| `Feldspieler alle Werte` | +17,95 | +17,36 | +19,02 | Summe |
| `Torhüter alle Werte` | +3,62 | +5,79 | +3,98 | Summe |
| `skater.workRate` | +2,57 | +0,79 | +2,54 | Anzeige angeglichen |
| `skater.shotAccuracy` | +2,29 | +1,40 | +2,32 | Anzeige angeglichen |
| `skater.agility` | +2,16 | +0,00 | +2,18 | Anzeige angeglichen |
| `skater.puckHandling` | +1,84 | +1,54 | +1,76 | Anzeige angeglichen |
| `skater.skating` | +1,69 | +2,05 | +1,66 | Anzeige angeglichen |
| `goalie.puckPlaying` | +1,57 | +0,00 | +0,00 | Torhüter: Engine (unverändert) |
| `skater.stickChecking` | +1,53 | +0,68 | +0,84 | Abwehr: Engine (B21), Gewicht unverändert |
| `skater.defPositioning` | +1,38 | +1,73 | +2,11 | Abwehr: Engine (B21), Gewicht unverändert |
| `skater.anticipation` | +1,05 | +1,38 | +1,48 | Abwehr: Engine (B21), Gewicht unverändert |
| `skater.hockeyIQ` | +0,81 | +1,74 | +0,74 | Anzeige angeglichen |
| `goalie.reboundControl` | +0,81 | +0,00 | +0,00 | Torhüter: Engine (unverändert) |
| `skater.bodyChecking` | +0,68 | +0,38 | +0,56 | Abwehr: Engine (B21), Gewicht unverändert |
| `skater.composure` | +0,62 | +0,44 | +0,65 | Anzeige angeglichen |
| `skater.discipline` | +0,48 | +0,00 | +0,51 | Anzeige angeglichen |
| `goalie.reflexes` | +0,47 | +1,72 | +1,19 | Torhüter: Engine (unverändert) |
| `skater.shotBlocking` | +0,44 | +0,62 | +0,74 | Abwehr: Engine (B21), Gewicht unverändert |
| `skater.shotPower` | +0,31 | +1,12 | +0,32 | Anzeige angeglichen |
| `skater.stamina` | +0,30 | +0,00 | +0,00 | Anzeige angeglichen |
| `goalie.agility` | +0,27 | +0,00 | +0,00 | Torhüter: Engine (unverändert) |
| `skater.passing` | +0,27 | +1,86 | +0,33 | Anzeige angeglichen |
| `goalie.composure` | +0,21 | +0,00 | +0,00 | Torhüter: Engine (unverändert) |
| `skater.faceoffs` | +0,20 | +0,30 | +0,27 | Anzeige angeglichen |
| `goalie.positioning` | +0,17 | +1,83 | +1,21 | Torhüter: Engine (unverändert) |
| `skater.strength` | +0,15 | +1,27 | +0,31 | Anzeige angeglichen |
| `goalie.lowShots` | +0,11 | +0,58 | +0,44 | Torhüter: Engine (unverändert) |
| `goalie.blocker` | +0,07 | +0,51 | +0,40 | Torhüter: Engine (unverändert) |
| `goalie.glove` | +0,04 | +0,59 | +0,43 | Torhüter: Engine (unverändert) |
| `goalie.concentration` | +0,04 | +0,58 | +0,43 | Torhüter: Engine (unverändert) |
| `skater.leadership` | +0,00 | +0,00 | +0,00 | wirkt im Spiel nicht (Kabine) |

Torhüter-Platz G1 ×1,25: Spiel +7,0 Punkte, Anzeige heute +14,5, mit P-26 +9,9 (×0,75: −8,8 / −14,5 / −9,6).

- **Was sich mit B21 geändert hat:** Die Abwehrwerte wirken jetzt. `defPositioning` steigt von 0,42 auf 1,38, `stickChecking` von 0,71 auf 1,53, `anticipation` von 0,38 auf 1,05. Sie liegen damit nahe an der Anzeige (0,7–1,8). Deshalb bleiben ihre Gewichte.
- **Gebaut (`config/p26.ts` `P26_OVERALL_W`):** Für Angriff und Einsatz habe ich die Gewichte in drei bis sechs Schritten so angepasst, dass die Anzeige je Wert die Wirkung trifft. Die Summe bleibt dabei wie heute. Neu sichtbar sind `agility` und `discipline`, die bisher nicht zählten. Stark gewonnen haben `workRate` und `shotAccuracy`. Stark verloren haben `passing` (Center 2 → 0,27), `strength`, `shotPower` und `hockeyIQ`, weil sie im Spiel wenig bewirken. `stamina` und `faceoffs` habe ich als „klein“ gelassen (unter Rauschen). Die Abwehrwerte und alle Torhüter-Gewichte sind unverändert.
- **B20:** Der Torhüteranteil der Mannschaftsstärke sinkt von 0,25 auf 0,17. Im Spiel trägt der Torhüter ein Fünftel der Feldspieler-Wirkung (alle Werte +10 %: 3,6 gegen 18,0 Punkte). Mit 0,17 stimmt das Verhältnis.
- **Nicht gebaut, zur Entscheidung:** Innerhalb des Torhüters stimmt die Anzeige nicht. `puckPlaying` (+1,57) und `reboundControl` (+0,81) wirken am meisten, zählen aber nicht. `positioning`, `reflexes`, `glove`, `blocker` und `concentration` zählen viel und wirken kaum. Nach Regel (c) ist das „Abwehr → Engine“: Die Engine müsste Fangen und Stellungsspiel mehr Gewicht geben. Das ist eine eigene Engine-Änderung mit Kalibrierung (Vorschlag: neues Paket oder T-12 Phase 5). Den Torhüter nur in der Anzeige anzugleichen, ergäbe „der beste Torhüter ist der beste Passgeber“. Das wollte ich nicht ohne Matthias.
- **Folgen:** Angezeigte Stärke, Marktwerte, KI-Kader und die Auto-Aufstellung ändern sich: Spielmacher und Kraftspieler wirken schwächer, Arbeiter, Schützen und Wendige stärker. Welt-Lauf (Cloud, 2 Welten × 2 Saisons, nur Rauchtest): Finanzen unverändert, keine Auffälligkeit in T-10. Die Stärkekurve über die Saison liegt +3 bis +5 Punkte höher (mit B19 etwas mehr als ohne). Der Laptop-Lauf mit 8 Welten × 3 Saisons steht in E17.

### E17 Welt-Lauf mit allem (P-26 an, Laptop, 8 Welten × 3 Saisons, gepaart gegen aus)
Rohdaten `phm\hm-p26-9119a7c\sim-ergebnisse\p26-welt8`, Protokoll `phm\simlab-p26-welt8.log`. T-10-Dauerprüfungen ohne Befund. Finanzen (Jahresüberschuss, Personalkosten, Gehaltsrahmen), Markt, Nachwuchs und KI zeigen keinen messbaren Unterschied. Echte Unterschiede:

| Kennzahl | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt | 68,2 → 72,3 | 67,8 → 73,0 | 68,1 → 72,6 |
| Siegchance +3 Stärkepunkte | 90,8 → 94,7 | 90,3 → 95,2 | 90,7 → 94,9 |
| Top 4 gewinnen gegen Bottom 4 | – | 82,4 → 86,4 | 85,5 → 89,1 |
| Spiele mit 3+ Toren Unterschied | 38,0 → 44,3 | 36,3 → 40,0 | 39,8 → 44,9 |
| Ein-Tor-Spiele | 39,4 → 35,5 | 39,8 → 37,9 | 38,9 → 34,8 |
| Tore | – | – | 6,14 → 5,96 |

**Lesart:** Am Spieltag 39 mit festen Mannschaften (Kalibrierung E15) ist die Stärkekurve wie heute (68,0 %). Über ganze Saisonen liegt sie +4 bis +5 Punkte höher. Gründe: der steilere Saisonstart (E15) und die Ranglisten-Kennzahl „Top 4 gegen Bottom 4“, die nicht an der Anzeige hängt und ebenfalls +4 zeigt. Die stärkeren Teams setzen sich also über die Saison deutlicher durch. Das widerspricht der Vorgabe „Favorit +1 wie heute (≈ 68 %)“ für das ganze Spiel. Das Ziel 64–66 % aus O-51 rückt weiter weg.

**Optionen für Matthias:**
- (a) So lassen: Abwehr wirkt, Kalibrierung am Spieltag 39 stimmt, das Spiel ist über die Saison etwas „gerechter“ für die Stärkeren.
- (b) `P26.K_G` weiter senken. Gemessen mit `K_G` 0,042 im Welt-Lauf: siehe Nachtrag unten. Kosten: Der Torhüter verliert weiter an Wert (0,042 sind 60 % von heute), der Abnahmetest steigt leicht über 50.
- (c) Die Kurve über die Duellschärfe `K08.K` zurücknehmen (wirkt auf alle Duelle, nicht nur auf den Schuss). Nicht gemessen.

Meine Empfehlung: (b) prüfen, wenn der Nachtrag die Kurve um mindestens 2 Punkte senkt und der Abnahmetest unter 52 % bleibt. Sonst (a) und das Thema mit O-51 in T-12 Phase 7 klären.

**Nachtrag `K_G` 0,042** (gleicher Welt-Lauf, Protokoll `phm\simlab-p26-welt8-kg042.log`): Siegchance +1 Stärkepunkt 72,3 / 73,0 / 72,6 → 71,9 / 71,6 / 72,2. Das sind nur −0,4 bis −1,4 Punkte, „Top 4 gegen Bottom 4“ Liga 2 bleibt +3,8. **Ergebnis: `K_G` ist nicht der Hebel. Ich habe 0,049 gelassen (Option a).** Die steilere Saison kommt nicht aus dem Torschuss gegen den Torhüter, sondern eher aus der Bedrängnis (die Abwehrwerte starker Teams wirken jetzt) und aus E14 (mehr klare Siege). Das sollte T-12 Phase 7 zusammen mit O-51 und O-56 klären, mit den Vergleichen „nur B21“ und „nur B1“ im Welt-Lauf.

## Hinweise für später (nicht gebaut)
- `K08.AST_VIS` (Schalter, immer an) als Rest des Prototyps abbauen (E3).
- Im Staff gibt es für den Sportdirektor keine Sortierung (B-24 im Backlog, P-24).
