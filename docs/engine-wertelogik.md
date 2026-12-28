# Engine – Wertelogik (P-29)

Stand 17.12.2026 · Paket P-29 · Bauanleitung `docs/p29-bauanleitung.md` · Grundlage: `docs/engine-k08.md`, Messung `docs/t14-daten/L2-L3/`.

Ziel: Wie stark ein Spielwert wirkt, lässt sich aus einer Tabelle ausrechnen. Jeder Spielwert hat genau **eine Rolle**:
- **Primär** – kämpft selbst im Duell (feste Paarung je Situation, z. B. Passen gegen Stockcheck).
- **Modifikator** – kämpft nicht selbst, verbessert Primärwerte in bestimmten Situationen: effektiver Wert = Primärwert + m × (Modifikator − Bezugswert).
- **Eigene Aufgabe** – kein Zweikampf, wirkt nur an seiner Stelle.

Die Rolle legt nicht die Stärke fest: Auch ein Modifikator kann „groß“ wirken (Soll `t14-daten/L2-L3/soll.md`), wenn er in vielen Situationen mit großem m vorkommt.

## Entscheidungen

### E1 Rollen der Werte (Matthias 17.12.2026, wie Entwurf)

| Rolle | Feldspielerwerte |
|---|---|
| Primär | Laufen, Beweglichkeit, Puckführung, Passen, Schusskraft, Schussgenauigkeit, Bully, Stellungsspiel, Stockcheck, Körpercheck, Schüsse blocken, Kraft |
| Modifikator | Spielintelligenz, Antizipation, Nervenstärke, Einsatz |
| Eigene Aufgabe | Ausdauer (Tank im Spiel), Disziplin (Strafen), Führung (nur außerhalb des Eises) |

Torhüterwerte: E3.

**Nervenstärke:** Modifikator ist der **Spielwert** `skater.composure` (bzw. `goalie.composure`). Die Grundeigenschaft `psyche.composure` (P-12, Charakter) kommt nicht in die Duell-Tabelle; sie wirkt weiter nur über Charakterzüge (Eiskalt, Big Game, Nervenbündel …) und die Spielmoral (`mood.ts`, Einschüchterung durch einen Psycho) sowie neben dem Eis.

### E1b Charakter und Spielwert koppeln (Matthias 17.12.2026, Variante a)

Befund: Drei Paare aus Grundeigenschaft (P-12) und Spielwert mit gleichem Sinn entstehen heute **unabhängig** voneinander (einziger Zusammenhang: beide steigen mit dem Alter). Beispiel: Star mit Qualität 170 hat Nervenstärke als Spielwert ≈ 170, als Grundeigenschaft aber zufällig 40 („Nervenbündel“).

| Charakter (`psyche`) | Spielwert (`skater`) | heute im Generator |
|---|---|---|
| Nervenstärke `composure` | Nervenstärke `composure` | Qualität + Position + Typ + Zufall, Alter |
| Selbstbeherrschung `selfControl` | Disziplin `discipline` | Zufall um 112 (Torhüter 120) |
| Führungswille `dominance` | Führung `leadership` | Zufall um 70 + Alter (Torhüter 80) |

Entscheidung: **koppeln**. Beide Werte bleiben; der Spielwert wird beim Erzeugen eines Spielers zum Teil aus der Grundeigenschaft abgeleitet und bleibt trainierbar bzw. entwickelt sich wie bisher. Kopplungsanteil benannt in `config/` (Startvorschlag beim Bau); Generator hinter Schalter `P29`; wirkt nur auf neu erzeugte Spieler (neue Welten, Nachwuchs, Markt). Nicht gekoppelt: Einsatz ↔ Ehrgeiz/Professionalität (Matthias 17.12.2026).

### E2 Duell-Tabelle Feldspieler

Arbeitsblatt: Claude-Sheet „P-29 Duell-Tabelle“ (je Situation ein Blatt). Gewichte der Primärwerte je Seite Summe 1; Modifikator „x“ = wirkt, Stärke m nach E4.

**E2.1 Bully** (Matthias 17.12.2026): Center gegen Center, Bully 0,85 + Kraft 0,15, Modifikator Spielintelligenz (Timing). `FO_K` fällt weg. Heimvorteil am Bully (`HOME_FO`, Gast legt den Schläger zuerst aufs Eis) bleibt als Lage-Größe; Größe in Schicht 2a, klein im Verhältnis zum Wert Bully (heute ≈ 20 Bully-Punkte).

**E2.2 Aufbau** (Matthias 17.12.2026): ein Duell Scheibenführender gegen Gegenspieler; beim Steilpass zählt der Passgeber (der Empfänger erst im Konter nach klarem Sieg). `WR_DUEL` im Forecheck fällt weg; Taktik-Zuschläge (Aufbau gegen Forecheck-System, Tempo) bleiben als Lage.

| Wert | Kurz (D) | D zu D | Bande (W) | Steilpass | Tragen | Forecheck | Bandenduell |
|---|---|---|---|---|---|---|---|
| Laufen | | 0,2 | | | 0,5 | 0,3 | |
| Beweglichkeit | | 0,1 | 0,2 | | 0,1 | 0,1 | |
| Puckführung | | | 0,4 | | 0,4 | | |
| Passen | 0,8 | 0,5 | | 0,8 | | | |
| Stellungsspiel | 0,2 | 0,2 | | 0,2 | | 0,1 | |
| Stockcheck | | | | | | 0,3 | 0,2 |
| Körpercheck | | | | | | 0,2 | 0,3 |
| Kraft | | | 0,4 | | | | 0,5 |
| Mod. Spielintelligenz | x | x | | x | x | x | |
| Mod. Antizipation | | | | | | x | |
| Mod. Nervenstärke | | | | x | | | |
| Mod. Einsatz | | | x | | | x | x |

**E2.3 Übrige Situationen** (Matthias 17.12.2026, im Sheet ausgefüllt). Je Spalte ein Spieler in einem Duell: Neutrale Zone 1 gegen 2 oder 3 (Einstieg mit Scheibe, ohne bzw. mit Falle des Gegners) und 4 gegen 5 (Dump-in); Drittel Angriff gegen dieselbe Spalte in Drittel Abwehr (Angreifer der Szene gegen seinen Deckenden); Schuss: Block (Schütze gegen Blocker) → Vorbeischießen → Torhüter (E3), Bedrängnis wirkt auf Vorbeischießen und Torchance; Konter Angreifer gegen Rückwärtsspieler; Verlängerung 3 gegen 3 Angreifer gegen Verteidiger; Penalty Schütze gegen Torhüter (E3).

**Neutrale Zone**

| Wert | Einstieg: Träger | Gap-Verteidiger | Falle: Stopper | Dump-in: Jäger | Dump-in: Verteidiger |
|---|---|---|---|---|---|
| Laufen | 0,4 | 0,4 |  | 0,7 | 0,4 |
| Beweglichkeit | 0,2 |  | 0,3 |  |  |
| Puckführung | 0,4 |  |  |  | 0,3 |
| Stellungsspiel |  | 0,4 | 0,4 |  |  |
| Stockcheck |  | 0,2 | 0,3 |  |  |
| Kraft |  |  |  | 0,3 | 0,3 |
| Mod. Spielintelligenz | x |  |  |  |  |
| Mod. Antizipation |  | x | x | x |  |
| Mod. Einsatz |  |  |  | x | x |

**Drittel Angriff**

| Wert | Ecke | Kreisen | Pass blaue Linie | Pass in den Slot | Querpass | Torraum |
|---|---|---|---|---|---|---|
| Laufen |  | 0,2 | 0,2 |  |  |  |
| Beweglichkeit |  | 0,2 (18.12., vorher 0,3) |  | 0,3 | 0,2 |  |
| Puckführung |  | 0,3 (18.12., vorher 0,5) |  |  |  |  |
| Passen |  | 0,3 (18.12., T-14 E2.15) | 0,5 | 0,7 | 0,7 |  |
| Stellungsspiel |  |  | 0,3 |  | 0,1 | 0,2 |
| Körpercheck | 0,35 |  |  |  |  | 0,2 |
| Kraft | 0,65 |  |  |  |  | 0,6 |
| Mod. Spielintelligenz |  |  | x | x | x |  |
| Mod. Antizipation |  |  |  |  |  | x |
| Mod. Nervenstärke |  |  |  | x |  |  |
| Mod. Einsatz | x |  |  |  |  | x |

**Drittel Abwehr**

| Wert | Ecke | Kreisen | Pass blaue Linie | Pass in den Slot | Querpass | Torraum |
|---|---|---|---|---|---|---|
| Laufen |  | 0,2 | 0,2 |  |  |  |
| Beweglichkeit |  |  |  | 0,2 | 0,2 |  |
| Stellungsspiel | 0,2 | 0,5 | 0,5 | 0,4 | 0,4 | 0,3 |
| Stockcheck |  | 0,3 | 0,3 | 0,4 | 0,4 |  |
| Körpercheck | 0,4 |  |  |  |  | 0,2 |
| Kraft | 0,4 |  |  |  |  | 0,5 |
| Mod. Antizipation |  | x | x | x | x | x |
| Mod. Einsatz | x |  |  |  |  | x |

**Abwehrform**

| Wert | Zone | Mann | Schwarm |
|---|---|---|---|
| Laufen |  | 0,4 |  |
| Stellungsspiel | 0,6 |  | 0,5 |
| Stockcheck | 0,4 |  |  |
| Körpercheck |  | 0,3 |  |
| Schüsse blocken |  |  | 0,5 |
| Kraft |  | 0,3 |  |
| Mod. Antizipation | x |  | x |
| Mod. Einsatz |  | x |  |

**Schuss**

| Wert | Schütze Slot | Schütze Linie | Schütze Netzfront | Schütze Kreisen | Nachschuss | Vorbeischießen | Block: Schütze | Block: Blocker | Bedrängnis: Schütze | Bedrängnis: Deckender |
|---|---|---|---|---|---|---|---|---|---|---|
| Beweglichkeit | 0,2 |  |  |  | 0,2 |  | 0,2 |  | 0,3 (18.12., vorher 0,5) |  |
| Puckführung |  |  | 0,3 | 0,3 |  |  | 0,2 |  | 0,4 (18.12., vorher 0,5) |  |
| Laufen |  |  |  |  |  |  |  |  | 0,3 (18.12., T-14 E2.11) |  |
| Schusskraft | 0,2 | 0,6 |  | 0,3 |  |  |  |  |  |  |
| Schussgenauigkeit | 0,6 | 0,4 | 0,3 | 0,4 | 0,2 | 1 | 0,5 |  |  |  |
| Stellungsspiel |  |  | 0,2 |  | 0,2 |  | 0,1 | 0,3 |  | 0,4 (18.12., vorher 0,6) |
| Stockcheck |  |  |  |  |  |  |  |  |  | 0,3 (18.12., vorher 0,4) |
| Körpercheck |  |  |  |  |  |  |  |  |  | 0,3 (18.12., T-14 E2.12) |
| Schüsse blocken |  |  |  |  |  |  |  | 0,7 |  |  |
| Kraft |  |  | 0,2 |  | 0,4 |  |  |  |  |  |
| Mod. Antizipation |  |  |  |  | x |  |  | x |  | x |
| Mod. Nervenstärke | x | x | x | x |  | x |  |  | x |  |
| Mod. Einsatz |  |  |  |  | x |  |  |  |  |  |

**Lose Scheibe, Konter, Verlängerung**

| Wert | Lose Scheibe (beide) | Konter: Angreifer | Konter: Rückwärts | OT 3:3 Angreifer | OT 3:3 Verteidiger | Penalty: Schütze |
|---|---|---|---|---|---|---|
| Laufen | 0,6 | 0,8 | 0,8 | 0,5 | 0,4 |  |
| Puckführung |  | 0,2 |  | 0,5 |  | 0,5 |
| Schussgenauigkeit |  |  |  |  |  | 0,5 |
| Stellungsspiel |  |  |  |  | 0,3 |  |
| Stockcheck |  |  | 0,2 |  | 0,3 |  |
| Kraft | 0,4 |  |  |  |  |  |
| Mod. Spielintelligenz |  | x |  | x |  |  |
| Mod. Antizipation | x |  |  |  | x |  |
| Mod. Nervenstärke |  | x |  |  |  | x |
| Mod. Einsatz | x |  | x |  |  |  |

**E2.4 Mischung mit der Abwehrform** (Matthias 17.12.2026, Variante b): In jeder Abwehrszene zählt der Deckende zu **70 %** mit den Werten der Szene (Drittel Abwehr) und zu **30 %** mit den Werten seiner Abwehrform (heute 50/50). Anteil benannt in `config/`. Modifikatoren aus beiden wirken. Stein-Schere-Papier der Abwehrform gegen die Szenen (`K08_DZ_SC`) bleibt als Lage.

**E2.5 Vorbeischießen** (Matthias 17.12.2026, Variante b): wird ein Duell Schütze (Spalte „Vorbeischießen“) gegen die **Bedrängnis** durch den Deckenden (Werte der Spalte „Bedrängnis: Deckender“). Freistehend trifft der Schütze fast immer das Tor, eng gedeckt verzieht er öfter. Die mittlere Quote (heute ≈ 37 %) bleibt Lage-Größe je Szene. `MISS` als eigener Faktor fällt weg.

**E2.6 Pass-Einstieg** (Matthias 17.12.2026, Variante a): dritter Weg in der neutralen Zone neben Einstieg mit Scheibe und Dump-in. Bei Einstieg „automatisch“ wird gepasst, wenn der beste Passgeber der Reihe deutlich besser ist als der Träger (Schwelle als Lage-Größe in `config/`); ohne neue Einstellung im Taktikmenü (kommt mit P-11). Duell Passgeber gegen den Abfangenden (Gap-Verteidiger bzw. Stopper der Falle); Ausgänge wie beim Einstieg mit Scheibe.

| Wert | Pass-Einstieg: Passgeber | Pass-Einstieg: Abfangender |
|---|---|---|
| Laufen | 0,2 | |
| Passen | 0,8 | |
| Stellungsspiel | | 0,5 |
| Stockcheck | | 0,5 |
| Mod. Spielintelligenz | x | |
| Mod. Antizipation | | x |

**Wegfallende Sonderkanäle in E2** (Einzelheiten E5): `FO_K`, `WR_DUEL`, `IQ_K`, `STK_K`, `CHK_K`, `SK_RUSH`, `WR_BACK`, `SP_K`, `COMP_K`, `AG_BLOCK`, `BLK_K`, `MISS`; ihre Werte stehen jetzt in der Tabelle. Noch offen für E5: Abseits beim Einstieg (`OFFSIDE_W`: Spielintelligenz 0,6, Laufen 0,4), Icing (`SK_ICING`), Mismatch (E7), Zielen auf die Torhüterseite (E3).

### E3 Torhüter (Matthias 17.12.2026)

Spalten 1–4 und 6: Torhüter gegen den Schützen (Blatt Schuss, „Schütze …“ bzw. „Penalty: Schütze“). **Schussseite** = die Seite, auf die geschossen wird (Fanghand, Stockhand, Tiefe Schüsse; im Torraum immer tief); welche Seite, entscheidet wie heute das Zielen. **Konzentration** = Aussetzer nach langer Ruhe, **Nervenstärke** = knappe Schlussphase, beide als Modifikator (Spielwert des Torhüters, E1). **Puckspiel** kämpft nicht selbst: kleiner Modifikator auf die eigenen Verteidiger im Aufbau und beim Dump-in/Icing (Soll „kein“); `GPUCK`, `GPP_BO`, `ICING_GPUCK` als eigene Faktoren fallen weg.

| Wert | Normaler Schuss | Nach Quer-/Slotpass | Nachschuss | Torraum | Abpraller vermeiden | Penalty | Aufbau | Dump-in/Icing |
|---|---|---|---|---|---|---|---|---|
| Reflexe | 0,3 | 0,55 (18.12., vorher 0,4) | 0,6 (18.12., vorher 0,5) | 0,2 | | 0,4 | | |
| Stellungsspiel | 0,45 | | | 0,5 | | 0,3 | | |
| Beweglichkeit | | 0,2 (18.12., vorher 0,35) | 0,2 (18.12., vorher 0,3) | | | 0,3 | | |
| Schussseite | 0,25 | 0,25 | 0,2 | 0,3 (tief) | | | | |
| Abpraller | | | | | 1,0 | | | |
| Mod. Konzentration | x | x | x | x | x | | | |
| Mod. Nervenstärke | x | x | x | x | | x | | |
| Hilfe-Mod. Puckspiel | | | | | | | x | x |

**Abpraller** (Variante a): Duell Torhüter (Abpraller) gegen die **Schusskraft des Schützen** – harte Schüsse prallen eher ab. Die mittlere Abprallquote bleibt Lage-Größe; `RB_CTRL`/`RB_DANGER` als eigene Faktoren fallen weg. Seit 18.12.2026 rechnet das Abpraller-Duell im Maßstab `K_G` (T-14 E2.14).

### E4 Form der Modifikatoren (Matthias 17.12.2026)

- **Additiv:** effektiver Wert = Σ Gewicht × Primärwert + Σ m × (Modifikator − 140). 140 = `ATTR_REF`, fester Nullpunkt. m ist der Umrechnungskurs vom Modifikator in Punkte des Primärwerts (Beispiel: Passen 150, Spielintelligenz 170, m 0,3 → 159).
- **m je Modifikator und Situation** (jedes „x“ der Tabellen hat ein eigenes Feld), **Start mit einem gleichen Wert je Modifikator:** `config/duels.ts` hält je Modifikator einen Grundwert (7: Spielintelligenz, Antizipation, Nervenstärke, Einsatz; Torhüter Konzentration, Nervenstärke, Puckspiel) und eine anfangs leere Liste von Abweichungen je Situation. Differenziert wird erst, wenn einzelne Szenen nicht gefallen.
- Startwerte der Grundwerte setzt der Bau so, dass die Wirkungskarte das Soll trifft; Feineinstellung in Schicht 2a.

### E5 Heutige Sonderfaktoren (Matthias 17.12.2026)

**(a) Werden Tabelle** (über E2/E3): `FO_K` → Bully · `WR_DUEL` → Forecheck, Lose Scheibe (Mod. Einsatz) · `SK_RUSH`, `WR_BACK` → Konter · `IQ_K`, `STK_K` → Passszenen (Mod. Spielintelligenz, Stockcheck im Duell) · `CHK_K` → Ecke/Torraum · `SP_K`, `COMP_K` → Schütze-Spalten · `AG_BLOCK`, `BLK_K` → Block · `MISS` → Vorbeischießen gegen Bedrängnis · `GPUCK`, `GPP_BO`, `ICING_GPUCK` → Puckspiel als Hilfe-Modifikator · `RB_CTRL`, `RB_DANGER` → Abpraller gegen Schusskraft · `LAPSE`, `NERVE` → Mod. Konzentration/Nervenstärke Torhüter · `PRESS.DEF_W`/`ATT_W` → Bedrängnis-Spalten.

**Neu entschieden:**
- **Bedrängnis** rechnet mit demselben Faktor wie Schütze gegen Torhüter (`K_G`); `PRESS.K` fällt weg.
- **Abseits** beim Einstieg: Spalte „Abseits vermeiden“ gegen einen festen Wert – Laufen 0,5 + Stellungsspiel 0,5 (Startvorschlag), Mod. Spielintelligenz und Antizipation; `OFFSIDE_W` fällt weg. Grundquote und Tempo bleiben Lage.
- **Icing-Rennen**: Duell Stürmer (Laufen 1,0, Mod. Einsatz) gegen Verteidiger (Laufen 1,0, Mod. Einsatz), Puckspiel des eigenen Torhüters als Hilfe-Modifikator; `SK_ICING`-Anteil der Werte und `ICING_SKATE` fallen weg, die Grundquote bleibt Lage.
- **Zielen** auf die schwächere Torhüterseite: Zeile „Zielen“ im Blatt Schuss – Schussgenauigkeit 1,0, Mod. Spielintelligenz; `AIM` mit festen Gewichten fällt weg.

**(b) Bleibt Lage** (kein Spielwert): Heimvorteil (`HOME_FO`, Heim im Duell), Taktik-Zuschläge (`K08_BO_FC`, `TEMPO_RISK`, `FC_INT`, `GAP`, Härte, `K08_DZ_SC`, `K08_PK_SC`), Eingespieltheit (`FAM_DZ_*`, `TRAP_*`), Chemie, Grundquoten (Block, vorbei, Abpraller, Icing, Abseits), Torgefahr der Szene, Überzahl, Form und Druck der Mannschaft, Charakterzüge.

**(c) Bleibt eigene Aufgabe:** Ausdauer (Tank), Disziplin (Strafen).

**Stärkeregler:** `K` für alle Duelle, `K_G` für die Torchance (Schütze gegen Torhüter, Bedrängnis) und seit 18.12.2026 auch für das Blockduell (T-14 E2.13).

### E6 `EDGE` (Matthias 17.12.2026): gestrichen

Heute zählte jeder Wert über dem eigenen Schnitt eines Spielers extra (Schnitt 140, Passen 170 → 185). Das macht die Wirkung eines Werts abhängig von allen anderen Werten des Spielers und ist nicht aus der Tabelle ablesbar. Neu zählt jeder Wert, wie er ist; Spielertypen entstehen nur über ihre Werte (Weltgenerator). Den Verlust an Gesamtwirkung gleicht `K` beim Bau aus.

### E7 Folgestellen (Matthias 17.12.2026)

- **Auswahl des Spielers – eine Regel:** Wer eine Situation bestreitet (Rolle in den Drittel-Szenen, Schütze, Blocker, Träger, Jäger, Forechecker, Konter, Icing-Rennen, Verlängerung …), wird nach dem **effektiven Wert seiner eigenen Spalte** gewählt. `K08_ROLE_W` und `K08_SHOT_W` als eigene Auswahlgewichte fallen weg; Positionsregeln (z. B. blaue Linie = Verteidiger), Charakterzüge (Egoist, opferbereit) und Lage bleiben.
- **Zufall bei der Auswahl:** Fehlbesetzung hängt nur noch an der Eingespieltheit der Taktik (Lage); die Spielintelligenz der Reihe fällt hier weg (sie wirkt als Modifikator in den Duellen). Der feste Zufall (`ROLE_TOP` 0,75) bleibt als Lage. Heute bekommt der passendste Spieler eine Drittel-Szene in rund 60–70 % der Fälle.
- **Mismatch:** Duell beider Seiten aus der **Eingespieltheit ihrer Reihe** (Lage-Wert) mit **Modifikator Spielintelligenz** des beteiligten Spielers (Angreifer bzw. Deckender); heute Spielintelligenz + Passen gegen Spielintelligenz + Antizipation. Rechenart wie alle Duelle.
- **Spielertypen** (`K08_TYPES_*`, Weltgenerator): beim Bau nur prüfen, ob die Typ-Stärken zur Tabelle passen.
- **Gesamtstärke** `OVERALL_W`: in P-29 nicht ändern (T-14 Schicht 8); festhalten, wie sie sich aus der Tabelle ableiten lässt (Wirkungskarte).

### E8 Pass öffnet den Schuss (Matthias 18.12.2026, T-14 E2.10)

Nach gewonnener Pass-Szene (Querpass, Pass in den Slot, Pass an die blaue Linie) geht der Passgeber in die Bedrängnis des Schützen ein: Angriffsseite = (1 − `PASS_OPEN`) × Schütze (`press.att`) + `PASS_OPEN` × Passgeber (`press.pass`: Passen 1,0, Mod. Spielintelligenz); `PASS_OPEN` 0,6 (18.12.2026, zuerst 0,5). Grund: Passen wirkte sonst nur in Pass-Duellen, deren Sieg ≈ 0,05 Tore wert ist, die Bedrängnis wirkt direkt auf die Torchance. Schießt der Passgeber selbst, zählt nur der Schütze.

## Rechenweg (gebaut, P-29 Schritte 1–5)

**Ort:** Tabelle `core/src/config/duels.ts` (`DUEL_TABLE`, `GOALIE_TABLE`, `GOALIE_HELP`, Regler `DUELS`), Rechenweg `core/src/engine/k08/duel.ts`. Bei eingeschaltetem Schalter `P29` liest die Engine Spielwerte nur dort (Test in `tests/engine/engine.test.ts`); Ausnahmen sind die eigenen Aufgaben Ausdauer (Tank) und Disziplin (Strafen).

```
effektiver Wert  = Σ Gewicht × Primärwert + Σ m × (Modifikator − 140)
Duell            = K × (effektiver Wert Angriff − effektiver Wert Abwehr) / 20 + Zufall N(0,1) − Lage
Torchance        = Grundwert × exp(K_G × (Schütze − Torhüter) / 20) × Bedrängnis,  Bedrängnis = exp(−K_G × (Deckender − Schütze) / 20)
Quote (Block, vorbei, Abseits, Abpraller) = Grundquote × 2 × P(Duell > 0)   → bei gleich guten Spielern genau die Grundquote
```

**Beispiel Querpass:** Angreifer Passen 150, Beweglichkeit 140, Stellungsspiel 130, Spielintelligenz 170 → 0,7×150 + 0,2×140 + 0,1×130 + 0,7×30 = 146 + 21 = **167**. Deckender (Szene 70 %, Abwehrform Zone 30 %): Stellungsspiel 145, Stockcheck 140, Beweglichkeit 135, Antizipation 120 → 0,7 × (0,4×145 + 0,4×140 + 0,2×135 − 0,3×20) + 0,3 × (0,6×145 + 0,4×140 − 0,3×20) = 0,7 × 135 + 0,3 × 137 = **135,6**. Vorsprung 31 Punkte → K 0,028 × 31 / 20 = +0,044 im Duell (Siegchance ≈ 52 % statt 50 % vor Lage, Form und Druck).

**Regler (Stand 18.12.2026):** `K` 0,028 (wie vor P-29), `K_G` 0,08, m Spielintelligenz 0,7 · Antizipation 0,3 · Nervenstärke 0,2 · Einsatz 0,3; Torhüter Konzentration 0,07 · Nervenstärke 0,6 (nur knappe Schlussphase) · Puckspiel 0,1; Abwehrform 0,3; Lage `PTS_PER_UNIT` 5, `ICING_RACE` 0,67, `PASS_ENTRY_EDGE` 5; Kopplung `PSYCHE.COUPLE` 0,5 je Paar.

**Auslegungen beim Bau:** Konzentration des Torhüters wirkt als Modifikator in jedem Schuss; die Aussetzer nach langer Ruhe bleiben, ihre Wahrscheinlichkeit hängt nur an der Ruhe. Nervenstärke des Torhüters wirkt wie vorher nur in knappen Schlussphasen (Penalty immer). Penalty rechnet im Maßstab `K_G` (vorher `K_SO`). Wahl der Checking-Reihe und der Verteidigerpaare für Matchups nach dem Mittel der Drittel-Szenen.

## Messung Schritt 5 (Labor Liga 1, Spieltag 39, je 2.000 Spiele, Cloud)

| Stand | +1 Stärkepunkt | +3 Stärkepunkte | 1 Tor Unterschied | 3+ Tore Unterschied | Verlängerung | Tore |
|---|---|---|---|---|---|---|
| vor P-29 (Schalter aus) | 75,2 % | 96,5 % | 31,1 % | 50,0 % | 14,9 % | 6,39 |
| P-29, K 0,028 / K_G 0,049 | 63,3 % | 83,6 % | 39,5 % | 39,4 % | 18,1 % | 6,35 |
| P-29, K 0,06 | 69,3 % | 92,0 % | | 43,6 % | | 6,49 |
| P-29, K 0,10 | 77,3 % | 97,5 % | 26,8 % | 54,6 % | 11,9 % | 7,10 |
| **P-29, K_G 0,08 (gewählt)** | **65,7 %** | **87,5 %** | | 40,0 % | | 6,38 |

Ziel Labor (T-14 E2.2): +1 Stärkepunkt 64–66 %, +3 85–88 %. Die Bauanleitung nannte „Kurve wie heute (≈ 71–75 %)“; heute ist die Kurve aber steiler als das Ziel der Runde – eingestellt auf das Ziel.

**Wirkungskarte** (`scripts/wirkungskarte.ts`, Ausgabe `docs/t14-daten/wirkungskarte.md` auf `t14-runde`): Häufigkeit jeder Situation je Spiel und Position aus dem Szenenprotokoll, Wert einer Situation aus der Tordifferenz bis zur nächsten Unterbrechung (Bully 0,02, Aufbau 0,03, neutrale Zone 0,03, Drittel-Szene 0,05 Tore). Im Soll: Sturm Puckführung, Spielintelligenz groß; Abwehr Stellungsspiel, Stockcheck, Antizipation groß; Torhüter Reflexe, Stellungsspiel groß; die meisten kleinen Werte klein. Abweichungen aus Gewichten und Lage → O-74 (T-14 Schicht 2a).

**Gegenprobe** (`scripts/wirkungskarte-probe.ts`, Mannschaft gegen ihr Spiegelbild, ±20 auf den Wert, je 12.000 Spiele gepaart, 18.12.2026):

| Wert | Karte (Tore je Spiel bei +20) | gemessen | Siegchance gemessen |
|---|---|---|---|
| Sturm Puckführung | 0,157 | 0,129 ± 0,035 | +2,4 Punkte |
| Abwehr Stellungsspiel | 0,125 | 0,090 ± 0,036 | +1,5 Punkte |
| Sturm Passen | 0,033 | 0,057 ± 0,035 | +1,1 Punkte |
| Torhüter Reflexe | 0,083 | 0,053 ± 0,024 | +1,0 Punkte |

Rangfolge stimmt; die Abweichungen liegen unter ≈ 0,6 Punkten Siegchance (Grenze der Bauanleitung ≈ 1 Punkt). Die Karte überschätzt die Werte mit Schuss- und Torhüter-Anteil leicht (Näherung der Torchance), Passen leicht unterschätzt.

## Stand

E1–E7 entschieden (17.12.2026), Schritte 1–5 gebaut (18.12.2026, Zweig `t14-runde`, Schalter `P29` an; Schalter aus: Fingerabdruck gleich der Basis, 688 Tests grün). Gegenprobe erledigt (siehe oben). Offen: `check:full` mit Schalter an und `--save` nach Zustimmung (Test „Tank erste Reihe“ fällt, O-73), `simlab eichen` (Laptop), dann Schicht 2a im Runde-Chat. Abbau des Schalters nach dem Deploy: A-62.
