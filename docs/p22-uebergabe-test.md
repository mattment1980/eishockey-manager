# P-22 Übergabe an den Test: Zustand im Spiel

Stand: 12.12.2026 · vom Bau-Chat für den Test-Chat · Zweig `p22-engine-feinschliff` · Konzept `docs/zustand-im-spiel.md` · Bau `docs/p22-bauanleitung.md` · Testplan `docs/p22-testprotokoll.md`

Diese Datei ist die verbindliche Grundlage für den Test. Sie sagt, was gebaut ist, wie man es misst und was zu prüfen ist.

## 1 Auftrag an den Test-Chat

1. **Rolle:** unabhängige Prüfung. Du hast den Code nicht gebaut. Glaube dieser Übergabe nichts, was du am Code oder an Läufen prüfen kannst.
2. **Einstieg:** `main` holen, `docs/arbeitsstand.md` und `docs/uebergabe.md` lesen, dann diese Datei, `docs/zustand-im-spiel.md` und `docs/p22-testprotokoll.md`. Arbeitszweig für Code ist `p22-engine-feinschliff`.
3. **Arbeitsstand:** Trage dich in `docs/arbeitsstand.md` als „Spiellogik“ für P-22 (Test) ein. Der Bau-Chat steht dort nur noch als „Doku“ (pausiert bis nach Lauf 3, dann Schritt 9). Sofort nach `main`.
4. **Arbeitsweise mit Matthias:** wie in den Projektanweisungen. Vor jedem Lauf fragen, Plan nennen, Laufzeit schätzen. Zwischen den Läufen entscheidet Matthias. Entscheidungen nach Schema Situation → Complication → Solution → Recommendation.
5. **Was du ändern darfst:** nur Startwerte in `packages/core/src/config/playerState.ts` und `packages/core/src/config/k08.ts` (benannte Stellschrauben), Zielwerte in `packages/data/src/lab/analyse.ts` nur nach Matthias' Vorgabe, dazu Doku. Jede Änderung eines Werts mit Kommentar am Wert (alt → neu, Anlass) und einer Zeile im `CHANGELOG.md`.
6. **Was du nicht änderst:** Logik. Findest du einen Fehler in der Umsetzung, beschreibe ihn genau (Konstellation, erwartet, gemessen, Datei/Zeile wenn bekannt) und gib ihn über Matthias an den Bau-Chat zurück.
7. **Ohne Ausnahme:** keine Hilfsgrößen (kein Deckel, kein Ausgleich, der Werte in einem Korridor hält). Erscheint einer nötig, Matthias fragen. Kein Code nach `main` ohne Matthias' „Deploy“.
8. **Ergebnis:** je Lauf ein kurzer Bericht an Matthias (Zielgrößen Z1–Z10 mit Ampel, Befunde, Empfehlung für den nächsten Schritt). Am Ende Startwerte, die Z1–Z10 einhalten, und eine Liste offener Befunde für den Backlog.
9. **Halt nach Lauf 3 (Matthias 12.12.2026):** Du testest die Läufe 1–3 des Testprotokolls. Danach hältst du an und gibst eine **Rückmeldung für den Bau-Chat** (Abschnitt 9). Der Bau-Chat baut dann Schritt 9 (Würfeltabelle) auf dem Stand deiner Startwerte. Erst danach bekommst du P-22 für Lauf 4 (Saisonlauf, Eichen) zurück. Vor der Rückmeldung trägst du dich aus `docs/arbeitsstand.md` aus (bzw. auf „Doku“), damit der Bau-Chat wieder „Spiellogik“ übernehmen kann.

## 2 Was gebaut ist (Schritte 1–8 von 9)

| Schritt | Inhalt | Ort |
|---|---|---|
| 1 Eine Quelle | Zustandsfaktor je Feldspieler: Bereitschaft (Fitness und Moral, halb Schnitt, halb schwächeres Glied) × Größe + Form additiv. Torhüter (T-1): Bereitschaft und Form verschieben seine Tagesform im Exponenten der Torchance (`goalieShift`), seine Werte bleiben reine Fähigkeiten. Engine und Anzeige „aktuell“ nutzen dieselbe Rechnung | `base/playerState.ts`, `config/playerState.ts` (`STATE`) |
| 2 Schätzung des Trainers | Raster 0,5/0,3/0,2/0,1 nach Taktik+Motivation (Chef ⅔, Co ⅓), Grenzen 65/80/105 (Matthias, Variante A). Aufstellung und Anzeige mit der Schätzung, Engine mit dem echten Zustand | `coachGrid`, `estimatedRating`, `lineup/lineup.ts` |
| 3 Tank | Tank je Spieler: Verbrauch auf dem Eis nach Ausdauer, ein Teil bleibt bis Spielende, Rest erholt sich auf der Bank, in der Drittelpause, in der Auszeit; Torhüter je Schuss. Mannschaftsabzug `FATIGUE` nur noch mit Schalter aus | `engine/k08/tank.ts`, `TANK` |
| 4 Spielmoral | ohne Speicher: Ausgangsmoral + Rückenwind − Lawine + Reaktion auf Gegenwind (ab `MOOD.HIGH` „Jetzt erst recht“, unter `MOOD.LOW` Einbruch; seit T-6 57/37). Charakterzüge über Tabelle `MOOD.TRAIT_SHIFT`, Leader/Kapitän auf dem Eis, Motivator. Mit Schalter an entfallen Aufholen, Moral, Leader, Motivator, Momentum-Bonus im Mannschaftsdruck | `engine/k08/mood.ts`, `MOOD` |
| 5 Chemie, Eingespieltheit | Mechanik unverändert, alle Zahlen benannt | `config/k08.ts` (Abschnitt „Zusammenspiel“) |
| 6 Labor | `$teamB`, Teilgruppen, Eiszeit, Zustand normal verteilt (`$spread`), `--basis`, Variantenlisten, neue Kennzahlen; Engine zählt vom Zustand entschiedene Duelle | `packages/sim/src/match/`, `scripts/simlab-spiel.ts`, `docs/simlab.md` |
| 7 Markierung, Texte | Grund je vom Zustand entschiedenem Duell (`moral`, `muede`, `trotz`, `einbruch`) und große Momente (`zustand`: trotz ab 2 Toren Rückstand, einbruch ab 3, muede im Schlussdrittel bei Verlust ≥ 8 und Tank ≤ 90 der Reihe) im Szenenprotokoll, nur mit `keepEvents`, ohne Zufall; höchstens 3 Tickerzeilen je Spiel (`tk.zustand.*`). Ergebnisse unverändert. Schwellen sind Darstellung, kein Testgegenstand | `engine/k08/play.ts`, `mood.ts`, `media/commentary/`, Schwellen `COMMENTARY.STATE_*` |
| 8 Symbole | 🔥/🧊 Form, 😀/☹️ Moral, 💪/🛏️ Fitness bei eigenen Spielern (Kaderliste, Aufstellung, Hover- und Spielerkarte); Schwellen `STATE.FLAG_*`, Moral = `MOOD.HIGH/LOW` | `conditionFlags`, `components/Badges.tsx` |

| 9 Würfeltabelle | Gewürfelte Spiele und Eichung rechnen mit der Tagesstärke `dayStrength` (Zustand vor dem Spiel aus derselben Quelle wie Engine und Anzeige, Torhüter über die Tagesform); `YOUNG.LINE_COST` unverändert (Neumessung Lauf 4). Die Tabelle selbst ist noch nicht neu geeicht (Lauf 4, O-45) | `lineup/lineup.ts` (`dayStrength`), `sim/match/quick.ts`, `sim/match/teams.ts` (`dayStrengthOf`), `play.ts` (`dayGap`) |

**Schalter:** `P22.ON` (Standard `true`). In einer Variante: `{"P22.ON": false}` = Engine und Anzeige wie vor P-22. Mit Schalter aus rechnet die Engine bitgleich wie vor P-22 (Test `tests/p22aus.test.ts`, 8 Spiele gegen den Stand f80c8ae). **Im Labor:** Die Mannschaften werden einmal gebaut und allen Varianten mitgegeben, ihre Aufstellungen entstehen mit Schalter an (Trainer-Schätzung). `{"P22.ON": false}` vergleicht also gepaart nur die Engine bei gleichen Aufstellungen – für Z9a richtig so.

## 3 Abweichungen vom Konzept und Festlegungen des Bau-Chats

| Punkt | Festlegung | Begründung |
|---|---|---|
| Größe nach unten | `READY_DOWN` = `READY_UP` = 0,052 | nur so kommt „top gegen schwach“ auf ≈ 2,5. Fitness allein schwach kostet damit ≈ 0,34 statt heute ≈ 0,45 Punkte |
| Werte außerhalb der Bezugswerte | lineare Verlängerung, kein Deckel (Fitness 80 = −1,5) | keine Hilfsgrößen |
| Torhüter (T-1, Matthias 12.12.2026) | Tagesform = Zufall (σ `STATE.G_DAYFORM_SD` 0,11, einmal je Spiel) + `G_FORM_SHIFT` 0,10 × Formskala + `G_READY_SHIFT` 0,05 × Bereitschaft (je oben/unten getrennt); neu gerechnet je Schuss (Tank) und bei Änderung der Spielmoral. `K08.GFORM_SD` 0,15 gilt nur noch mit Schalter aus. Anzeige „aktuell“ und Schätzung: Verschiebung × 20 / `K_G` in Torhüterpunkten (0,10 ≈ +2,9 in der Anzeige) | Befund T-1: über die Werte wirkte der Zustand nur ≈ 0,05–0,11 statt ≈ 0,25 Stärkepunkte |
| Ohne Co-Trainer | sein Drittel zählt 0 | Ursache und Wirkung |
| „Nervenstark“ | gibt es nicht; Gegenstück ist Nervenbündel (−10). Big Game wirkt weiter nur im Duell | Bestätigung durch Matthias steht aus |
| Gegenwind „klar stärkerer Gegner“ | voll ab 1,5 Stärkepunkten Abstand (nominell) | wie bisher `MOR_UD_GAP` |
| Lawine | ab 4 Toren Rückstand −8 Moralpunkte je Tor ab dem vierten; Gegenwind durch Rückstand zählt dann nicht mehr | Konzept 5.2 |
| Rechengenauigkeit | Werte eines Spielers neu ab Tankänderung 0,2 bzw. Spielmoral 0,5 (`TANK.REFRESH_STEP`, `MOOD.REFRESH_STEP`) | Rechenzeit; Matthias: 0,2 bleibt |
| Tank-Verbrauch | 0,8 statt 1,0 je Eisminute | an 6 berechneten Spielen auf Z8 eingestellt |
| Leader-Ansage | „X treibt seine Mannschaft an.“ (ohne Mechanik-Wort) | keine Engine-Begriffe im Ticker |

**Rechenzeit (Z10):** mit Schalter an ≈ +20 % je Spiel (≈ 10,0 statt 8,2 ms auf dem Cloud-Rechner, echte Mannschaften).

## 4 Stellschrauben (alle im Labor-Katalog, Gruppe „Zustand im Spiel (P-22)“)

- **Bezugswerte** `STATE.REF_FITNESS|REF_FORM|REF_MORALE.{weak,normal,top}` = 85/95/99, 35/50/65, 35/60/85
- **Bereitschaft und Form** `STATE.READY_W_MORALE` 0,36, `READY_W_FITNESS` 0,16, `READY_MIN_MIX` 0,5, `READY_UP` / `READY_DOWN` 0,052, `FORM_UP` / `FORM_DOWN` 0,024
- **Torhüter (T-1)** `STATE.G_FORM_SHIFT_UP/DOWN` 0,10, `G_READY_SHIFT_UP/DOWN` 0,05, `G_DAYFORM_SD` 0,11, `G_READY_W_*` 0,5/0,5, `G_READY_MIN_MIX` 0,5; `K08.GFORM_SD` 0,15 nur noch für Schalter aus
- **Trainerraster** `STATE.GRID_FROM.0–2` 65/80/105, `GRID_HEAD_SHARE` ⅔
- **Tank** `TANK.DRAIN_PER_MIN` 0,8, `PERM_SHARE` 0,25, `STAMINA_K` 0,15, `BENCH_TAU` 90 s, `BREAK_KEEP` 0,2, `TIMEOUT_KEEP` 0,5, `G_PER_SHOT` 0,12, `REFRESH_STEP` 0,2 (Neuberechnung bei jeder neuen Aufstellung der Einheiten und in der Auszeit, siehe Kommentar)
- **Spielmoral** `MOOD.HIGH` 70, `LOW` 50, `REACT_UP/DOWN` 10, `TAILWIND` 10, `HEAD_DEFICIT_FULL` 3, `HEAD_PK_PER_MAN` 0,5, `HEAD_GAP_FULL` 1,5, `BLOWOUT_FROM` 4, `BLOWOUT_PER_GOAL` 8, `TRAIT_SHIFT.kaempfer` 10, `TRAIT_SHIFT.nervenbuendel` −10, `SHIFT_LEADER` 5, `SHIFT_MOTIVATOR` 5
- **Zusammenspiel** `K08.CHEM_K` 0,08, `MISFIT` 0,15, `MISM_RATE` 0,25, `MISM_PTS` 3, `MISM_FAM_REF` 75, `FAM_DZ_SPAN` 40, `TRAP_SPAN` 40
- **Deckel aus der Zeit vor P-22 (prüfen, siehe 6)** `K08.MISM_CAP` 0,4, `FAM_DZ_MAX` 1,2, `TRAP_MAX` 1,2, `MISFIT_MIN` 0,02
- **Weitere aus dem Testprotokoll** `K08.K` (Schärfe der Duelle, Hebel für Z9a), `K08.FORM_SD` 0,1 (Team-Tagesform)

## 5 So setzt man die Konstellationen im Labor

Die Mannschaften am Saisonstart (`--tag 0`) haben Fitness ≈ 100, also schon „top“. **Deshalb jede Zelle vollständig setzen**, auch für „normal“. Bausteine (für `$team` bzw. `$teamB`):

| Stufe | Werte |
|---|---|
| normal | `{"fitness":95,"morale":60,"form":50,"chemistry":65,"familiarity":65}` |
| top | `{"fitness":99,"morale":85,"form":65,"chemistry":90,"familiarity":90}` |
| schwach | `{"fitness":85,"morale":35,"form":35,"chemistry":35,"familiarity":35}` |
| nur Torhüter | `"goalieState":{"form":65}` (wirkt nach den Werten für alle) |
| nur erste Reihe | `"firstLine":{"morale":35}` („unzufriedener Star“) |
| Eiszeit kopflastig | `"shares":{"f":[0.4,0.35,0.25,0],"d":[0.45,0.4,0.15]}`; vier Reihen = `{"f":[0.25,0.25,0.25,0.25],"d":[0.34,0.33,0.33]}` |
| Außenseiter −1,5 Punkte | `"skaters":0.85` (Faustregel 10 % ≈ 1 Punkt; vorher im Spiegel messen und ggf. nachstellen) |

Beispiele:
```
# Basis „beide normal“, Variante „A top“ – gepaart
pnpm simlab spiel spiegel1 '{"key":"A-top","$team":{TOP},"$teamB":{NORMAL}}' --basis '{"$team":{NORMAL},"$teamB":{NORMAL}}' --n 6000

# Viele Zellen in einem Durchgang: JSON-Datei mit einer Liste
pnpm simlab spiel spiegel1 lauf1-zellen.json --basis lauf1-basis.json --n 6000 --kerne 8 --name p22-lauf1-l1

# Stärkewirkung im Ligaschnitt bei normal verteiltem Zustand (Z9a)
pnpm simlab spiel liga1 '{"key":"an","$spread":{"morale":[60,10],"form":[50,12],"chemistry":[65,10],"seed":1}}' '{"key":"aus","P22.ON":false,"$spread":{"morale":[60,10],"form":[50,12],"chemistry":[65,10],"seed":1}}' --n 6000
```
`{TOP}` und `{NORMAL}` stehen hier für die Bausteine oben. In Dateien liegen die Varianten im Code-Ordner auf dem Laptop.

Kennzahlen (alle in `docs/simlab.md`): `winA`, `diffA`, `pd1A`–`pd3A` (gepaart), `come2`, `trail2`, `t3trail`, `tankTop`, `tank4`, `stateShare` (ohne Intervall), Liga zusätzlich `p1` (Stärkewirkung), `ge10`, `goals`, `ot`, `one`, `home`. Streuung der Form und Chemie für `$spread` vorher aus einem Lauf mit `--tag 39` bestimmen (Testprotokoll Lauf 3).

## 6 Zusätzlich prüfen: die vier Deckel (Wunsch Matthias 12.12.2026, Backlog O-50)

Vier Werte im Zusammenspiel sind Deckel bzw. Untergrenzen aus der Zeit vor der Regel „keine Hilfsgrößen“. Frage: Übersteuern sie die P-22-Einstellungen?

| Wert | heute | greift |
|---|---|---|
| `K08.FAM_DZ_MAX` | Abwehrform höchstens Faktor 1,2 | ab Eingespieltheit 88, **also bei „top“ (90)** |
| `K08.TRAP_MAX` | Falle höchstens 1,2 | ab Eingespieltheit des Forechecks 88, **also bei „top“** |
| `K08.MISM_CAP` | Mismatch-Chance höchstens 0,4 | bei großem Unterschied der Spielintelligenz |
| `K08.MISFIT_MIN` | Fehlbesetzung mindestens 2 % | bei sehr hoher Eingespieltheit und Spielintelligenz |

Vorgehen: In Lauf 1 die Zellen „Chemie/Eingespieltheit top“ und „alle top“ zusätzlich mit allen vier Deckeln aus rechnen (`{"K08.FAM_DZ_MAX":10,"K08.TRAP_MAX":10,"K08.MISM_CAP":1,"K08.MISFIT_MIN":0}`, gepaart gegen dieselbe Zelle mit Deckeln). Ändert sich `winA` sichtbar, übersteuert ein Deckel; dann einzeln eingrenzen und Matthias vorlegen (Entfernen ist eine Logik-Entscheidung, keine Startwert-Änderung).

## 7 Ablauf auf dem Laptop

Wie in der Projektnotiz `laptop-rechnen.md` (Claude-Projekt), Teil C:
1. `device_request_folder_access` für `~/Documents/phm`.
2. Code-Stand holen mit `Z=p22-engine-feinschliff` (Schritt 3 der Notiz), Ordnername notieren. Platz beachten (≈ 16 GB frei); alte Code-Ordner löscht Matthias.
3. Variantendateien in den Code-Ordner schreiben, `simlab-ordner.txt` und `simlab-auftrag.txt` setzen (z. B. `spiel spiegel1 lauf1-zellen.json --basis lauf1-basis.json --n 6000 --kerne 8 --name p22-lauf1-l1`).
4. Matthias startet `_simlab.bat` (oder per Computer-Steuerung nach seiner Freigabe). Fortschritt: `tail -5 $HOME/mnt/phm/simlab.log`.
5. Ergebnisse mit `device_stage_files` holen (`sim-ergebnisse/<name>/bericht.md`, `ergebnis.json`, `dashboard.html`).

Vorher ein Probelauf mit wenigen Spielen (`--n 200 --welten 1 --kerne 2`), um Dateien und Aufruf zu prüfen.

## 8 Bekannte Grenzen

- Moral pendelt in Saisons um 60 (K-01 fehlt), daher zeigen vor allem Spiegel-Läufe mit gesetzten Werten die Wirkung.
- Form gegen Erwartung fehlt noch; Formgewicht bewusst vorsichtig.
- `stateShare` zählt nur Duelle im Angriff (Szenen im Ballbesitz), nicht Bullys und Schüsse.
- Spielmoral und Tank wirken auf Feldspieler je Szene, beim Torhüter je Szene (Spielmoral) bzw. je Schuss (Tank).

## 9 Rückmeldung nach Lauf 3 (Vorlage)

Als eigene Datei `docs/p22-rueckmeldung-lauf3.md` auf `main` (reine Doku) und kurz an Matthias:

1. **Stand der Startwerte:** jede geänderte Stellschraube alt → neu, mit Anlass; Commit auf `p22-engine-feinschliff`.
2. **Zielgrößen Z1–Z10:** Wert, Ampel, Lauf.
3. **Befunde an den Bau:** Fehler in der Umsetzung (Konstellation, erwartet, gemessen, Datei/Zeile), je mit Dringlichkeit (vor Schritt 9 nötig / später).
4. **Deckel (O-50):** greift welcher, wie stark, Empfehlung.
5. **Für Schritt 9 wichtig:** gewählte Einstellung für die Würfeltabelle; ob `K08.K` geändert wurde; Streuung des Zustands, mit der Lauf 4 rechnen soll.
6. **Offen für Lauf 4:** was dort zusätzlich zu prüfen ist.

## 10 Änderungen nach Beginn des Tests

| Datum | Befund | Änderung | Folge für den Test |
|---|---|---|---|
| 13.12.2026 | **Freigabe Test** (`docs/p22-rueckmeldung-lauf4.md` Abschnitt 15, Code `90600bb`) | Keine Code-Änderung. Bau: `main` geholt (nur Doku), `pnpm check:full --save` (neuer Fingerabdruck), Backlog (P-22 Phase erledigt, T-12 Engine-Vollprüfung mit O-42/O-45/O-50/O-51, A-49 → P-25), CHANGELOG-Abschnitt P-22, Rücksprungzweig `release/v1.40`. Dabei ein Test angepasst: `k18.test.ts` (Pflichtwert unter der Lizenzschwelle) – seit T-7 (`LINE_COST` 0,07) kann der Gewinn aus mehr Eiszeit für die ersten drei Reihen den Abschlag aufwiegen, die Alternative „drei Reihen“ ist dann so gut wie die vierte Reihe und der Pflichtwert 0. Betrifft nur Vereine unter der Lizenzschwelle der Akademie (in der Startwelt keiner); Mechanik mit altem Abschlag weiter geprüft | Test abgeschlossen; Deploy auf Matthias' „Deploy“ |
| 13.12.2026 | **T-9 Duellschärfe und Torhüter-Müdigkeit** (Welt-Lauf T-8 8 × 3, Abschnitte 11, 13, 14; Matthias Variante A) | Reine Parameteränderung: `K08.K` 0,030 → 0,028; `STATE.G_READY_SHIFT_DOWN` 0,05 → 0,025 (`G_READY_SHIFT_UP` 0,05 und `REF_FITNESS` 95 bleiben). `K08.K` wirkt auch ohne P-22, deshalb behält der Pfad „aus“ 0,030 über `P22.OFF_K` (Feld `Game.k`); `p22aus` bitgleich grün. Hinweis: Labor-Varianten auf `K08.K` wirken nur noch mit P-22 an. `check:params engine/playerState` grün: Tore je Team 3,16 → 3,12, Verlängerung 18,4 → 20,2 % (im Ziel), Heimsiege 54,6 → 55,8 %; neue Basis. `pnpm simlab eichen`: +1 Stärkepunkt 68,5 / 66,4 / 67,2 % (Steigung 0,78 / 0,68 / 0,72; T-7: 0,69 / 0,64 / 0,66 – Eichung nach T-8 und T-9 zugleich, die Tagesstärken haben sich mit T-8 verschoben) | Spiel-Labor Liga 1–3 gegen P-22 aus; bei Bedarf Welt 8 × 3. Danach Freigabe für `check:full --save` und Merge |
| 13.12.2026 | **T-8 Feldspieler-Erwartung gegen den Gegner** (Abschluss-Test, Befund A-1: Liga-1-Spitze Form ≈ 40, Note stärkstes Drittel −0,30) | `expectedGame(p, minutes, gap, teamStr, oppDef)`: q = Offensivwert − Abwehrwert der gegnerischen Feldspieler (`lineupDefense`, Mittel der Aufstellung) − `OFF_REF` (−0,5 = üblicher Stürmer; gemessen −0,41 … −0,48 in allen Ligen). Grundwerte und Steigungen per Poisson-Anpassung an 4 Welten jede gegen jede (Saisonstart + Tag 26), dann Grundwert −2 %, Steigung −0,02 wegen der Begrenzung ±2: `PTS60_F/D` 1,74/0,84, `PTS_Q_F/D` 0,05/0,07, `XG60_F/D` 0,72/0,235, `XG_Q_F/D` 0,08/0,08. `PTS_GAP/XG_GAP/PM_GAP/WIN_K` unverändert. Diagnose (`scripts/p22-diagnose-form.ts`, übernommen nach Beschreibung): beide Zeitpunkte zusammen Liga 1 +0,039/+0,004/+0,015, Liga 2 −0,006/−0,012/+0,006, Liga 3 +0,004/−0,013/−0,036 (schwach/mittel/stark); Tag 26 allein Liga 1 +0,045/+0,025/−0,026, Liga 3 stark −0,038; Saisonstart Liga 1 stark rechnerisch ≈ +0,056 (knapp über dem Band, Streuung ≈ ±0,01). Torhüter unverändert. `check:params playerState` grün, `zustand`, `p22aus`, Architektur grün, neue Basis | Bestätigung: Zustand über die Saison (`p22-abschluss-zustand.ts`) – Feldspieler-Form Liga 1 stärkste 3 soll ≈ 50 sein; Spiel-Labor Liga 1–3 gegen P-22 aus |
| 13.12.2026 | **T-7 Torhüter-Maßstab, LINE_COST** (Rückmeldung Lauf 4, Befunde 1 und 2, Nachtrag Prüflauf Fangquote) | 1) Torhüter-Note = (erwartete Gegentore − Gegentore) × `FORM_EXP.GA_W` 0,8 + Siegteil. **Abweichung vom Auftrag (Matthias: Variante B):** Das xG in der Statistik enthält den Torhüter (Wert, Tagesform, Aussetzer); damit wäre die Note im Mittel immer 0. Deshalb führt die Engine je Torhüter ein neues Feld `xgaNominal`: Torchance jedes Schusses aufs Tor mit seinem **Nennwert** – ohne Tagesform, Aussetzer mit seiner Wahrscheinlichkeit, leeres Tor zählt nicht, nur mit P-22 an. Über viele Spiele Gegentore / erwartet 1,01 / 0,98 / 1,00. `SV_REF/SV_Q/SV_G_REF/SV_GAP/SV_W` entfallen, Katalog `FORM_EXP.GA_W` (0,4–1,5). 2) „Normal fit“ bleibt 95 (Matthias 13.12.: Fitness-Steuerung kommt später). 3) `YOUNG.LINE_COST` 0,07 in allen Ligen. Prüfung: `scripts/p22-goalie.ts` (übernommen), 4 Welten, Tag 39: Form 54,8 / 54,1 / 53,9, Verschiebung Ø −0,003 / −0,005 / −0,004 – das Gefälle zwischen den Ligen ist weg, die Form liegt einheitlich ≈ 4 über 50 (Ziel 47–53 knapp verfehlt; die Verschiebung ist trotzdem ≈ 0, weil Fitness und Moral sie ausgleichen). `check:params playerState/engine` grün, Architektur, `p22aus` grün, neue Basis. `pnpm simlab eichen` gelaufen (Steigung 0,69 / 0,64 / 0,66) | Bestätigung: Prüfskript, Spiel-Labor Liga 1–3, dann Welt-Lauf 8 × 10 gegen P-22 aus. Ziel: Tore L1/L2 höchstens +0,1, 10+ nicht über aus, Fangquote 90,2–91, knappe Spiele wie in Lauf 4. Bitte die Form ≈ 54 mit ansehen (Ursache vermutlich Siegteil oder Rückkopplung, nicht gemessen) |
| 12.12.2026 | **Schritt 9 Würfeltabelle** (Matthias: nach T-6) | Neue Funktion `dayStrength(plan, byId)` in `lineup/lineup.ts`: wie `teamStrength` (gemeinsame Rechnung, Gewichtung 3 : 1), jeder Spieler mit `effectiveRating` – Feldspieler über den Zustandsfaktor, Torhüter über die Tagesform (T-1); Schalter aus = `teamStrength`. Das gewürfelte Spiel (`quick.ts`) nimmt die Tagesstärke minus `threeLinesCost`; `pnpm simlab eichen` misst `d` jetzt aus der Tagesstärke der tatsächlich aufgestellten Mannschaften je Spiel (Job-Feld `dayGap`), die übrigen Labor-Läufe und die Kennzahl Stärkewirkung bleiben nominell. Die Engine („klar stärkerer Gegner“) bleibt nominell. `YOUNG.LINE_COST` unverändert. Eiszeit im gewürfelten Spiel folgt den Reihenanteilen – kopflastige Aufstellungen geben den ersten Reihen mehr Minuten, damit greift die Überlastung (T-3) auch dort. Tank und Spielmoral bildet das Würfeln nur im Mittel über die Eichung ab | Lauf 4: zuerst `pnpm simlab eichen` (O-45), dann Welt-Läufe mit `--spiele wuerfel`; Neumessung `YOUNG.LINE_COST`; die alte Tabelle passt nicht mehr (Hinweis beim Laden) |
| 12.12.2026 | **T-6 Startwerte** (Rückmeldung Lauf 3, Abschnitt 9; Entscheidung Matthias) | Übernommen wie vorgegeben: `K08.FORM_SD` 0,045, `CHEM_K` 0,045, `TRAIL_OFF/TRAIL_DEF/LEAD_RELAX` 0,05/0,015/0,04, `STATE.READY_UP/DOWN` 0,043/0,027, `READY_W_MORALE` 0,41, `READY_MIN_MIX` 0,44, `FORM_UP/DOWN` 0,020, `G_FORM_SHIFT_UP/DOWN` 0,076, `G_DAYFORM_SD` 0,13, `MOOD.HIGH/LOW` 57/37 (Symbole mit; Spanne im Katalog jetzt 45–85 bzw. 25–60), `REACT_UP/DOWN` 19/11, `TAILWIND` 4. `K08.K` bleibt 0,030. Pfad aus über `P22.OFF_FORM_SD`/`OFF_CHEM_K` weiter bitgleich. `check:params engine`/`playerState` grün, neue Kennzahlen-Basis (Tore je Team 3,09, Verlängerung 18,6 % ⚠ Ziel 20–25, Heimsiege 53,0 %) | Lauf 4 auf diesen Werten; Verlängerungen bleiben bei O-42 |
| 12.12.2026 | **T-5 Spielstand-Effekt** (Nachtrag 8: die knappen Spiele fehlen unabhängig von der Stärkewirkung – Spiele laufen davon, weil mit P-22 nur Überzahl und Heimvorteil im Mannschaftsdruck bleiben) | Mannschaftsdruck getrennt in Angriff (`pushOff`) und Abwehr (`pushDef`); alle Duelle rechnen Angreifer `pushOff` − Verteidiger `pushDef` (auch die verzögerte Strafe). Mit Schalter an: je Tor Rückstand (höchstens `PUSH_MAX` 3) +`K08.TRAIL_OFF` 0,03 im Angriff und −`TRAIL_DEF` 0,015 in der Abwehr; je Tor Führung ab `LEAD_RELAX_FROM` 3 −`LEAD_RELAX` 0,02 in beiden; für alle Mannschaften, unabhängig von der Moral (`scoreEffect`). Mit Schalter aus beide Werte gleich, alter Pfad bitgleich (`p22aus`). Ticker: „wirft alles nach vorne“ ab 2 Toren Rückstand, „schaltet zurück“ ab 3 Toren Führung (`tk.spielstand.*`, höchstens `COMMENTARY.SCORE_LINES` 2 je Spiel). Katalog, Parameterkarte | Kurzer Spiegel-Lauf stellt `TRAIL_OFF`, `TRAIL_DEF`, `LEAD_RELAX` gegen die Ligazahlen ein (1 Tor 38–45 %, Verl. 19–24 %, 3+ 35–41 %), danach Lauf 3 erneut (10+ Tore nicht über heute, Stärkewirkung ≈ 64–67 %) |
| 12.12.2026 | **T-4 Form gegen Erwartung** (Rückmeldung Lauf 3: Stärkewirkung Saison 74,4 % gegen verteilt 69,6 %, die Form verstärkt sich selbst) | `training/condition.ts`: Leistungsnote nach dem Spiel = Σ (tatsächlich − erwartet) × Gewicht – Punkte 0,7, xG 0,8, Plus/Minus 0,15, Sieg gegen die Siegerwartung 0,25; Torhüter: Fangquote gegen erwartete Fangquote (Torhüterwert, Stärkeabstand) × 25 + Sieg. Erwartung in `training/expectation.ts` (`expectedGame`, `winExpectation`, öffentlich, auch für P-12) aus Offensivwert, gespielten Minuten und Stärkeabstand (Teamstärke der Aufstellungen, Anzeigepunkte). Raten an 120 berechneten Spielen der Testwelt eingestellt: mittlere Leistung je Gruppe −0,06 … +0,08 (vorher starke Stürmer +0,56, schwache −0,22); Siege 120 gegen 120,0 erwartet. Zug zur Mitte, Rauschen, Beständigkeit und der alte Deckel ±2 unverändert. Nur mit Schalter an. Stellschrauben `FORM_EXP` im Katalog | Wiederholung Lauf 3 (Ziel: Stärkewirkung Saison − verteilt < 2 Punkte); Stars schwanken mehr als vorher (hohe Erwartung), dämpfbar über die Gewichte |
| 12.12.2026 | **T-3 Überlastung nach dem Spiel** (Matthias: drei Reihen im einzelnen Spiel ≈ ausgeglichen ist gewollt – 52 % gegen vier Reihen, +0,15; der Preis kommt in den folgenden Spielen) | `training/condition.ts`: Fitnessverlust nach dem Spiel = (Minuten × `COND.DRAIN_PER_MIN` + `COND.OVERLOAD_PER_MIN` 1,5 × max(0, Minuten − Schwelle)) × Ausdauerfaktor; Schwelle nach Stammposition `OVERLOAD_FROM_F` 23 / `OVERLOAD_FROM_D` 26 Minuten (`isDefensePos`); Torhüter nicht. Nur mit Schalter an (aus: Zuschlag 0, bitgleich). Engine, Tank und Spiel-Labor unverändert. Katalog und `docs/parameter.md` | Wirkung erst in Welt-Läufen: Lauf 4 (Saisonlauf) zusammen mit der Neumessung von `YOUNG.LINE_COST` (`scripts/eichung-drei-reihen.ts`); Ziel: über eine Saison holen drei Reihen nicht mehr Punkte als vier (K-18: 1,59 gegen 1,51 je Spiel) |
| 12.12.2026 | **T-2 zurückgenommen** (Matthias, nach Lauf 2d: die Zone ändert Z7 nicht – kopflastig +0,41 ohne, +0,38 bis +0,49 mit Zone; Vielspieler verlieren nur ≈ 6–7 Punkte, die Zone ab 8 wird kaum erreicht, das Verletzungsrisiko greift damit auch nicht) | A1, A2, A3 und B ganz zurück (Code wie Stand `07c204f`, Fingerabdruck mit Schalter an über 8 Spiele gleich): keine Erschöpfungszone, Neuberechnung wieder nur bei neuer Aufstellung der Einheiten und in der Auszeit, „müde Beine“ wieder mit `COMMENTARY.STATE_TIRED_PTS` 8 und `STATE_TIRED_MAX` 90, kein `INJ.EXHAUST_K`, kein `tankLoss`. Behalten: `tests/p22aus.test.ts` baut seine Welt selbst. Kommentar zu `TANK.REFRESH_STEP` korrigiert. Entscheidung D (Verbrauch hoch) ebenfalls hinfällig | Z7 weiter in Lauf 2e; dabei `YOUNG.LINE_COST` (K-18 1m) nach P-22 neu messen (`scripts/eichung-drei-reihen.ts`) |
| 12.12.2026 | T-2 Müdigkeit (kopflastig schlägt vier Reihen um +0,25 bis +0,4) | A1 Erschöpfungszone für Feldspieler: wirksame Fitness = Fitness vor dem Spiel − Verlust − `TANK.EXH_K` × (Verlust − `TANK.EXH_FROM`)², der Tank selbst bleibt der echte Verlust; A2 Werte auf dem Eis werden auch nach jeder Zeitbuchung neu gerechnet (Schwelle `REFRESH_STEP`); A3 „müde Beine“ im Ticker = Reihe in der Erschöpfungszone (Verlust ≥ `EXH_FROM`) und Tank ≤ `COMMENTARY.STATE_TIRED_MAX` 90 (die frühere Obergrenze von Matthias bleibt, `STATE_TIRED_PTS` entfällt); B Verletzungsrisiko × (1 + `INJ.EXHAUST_K` × Verlust über `EXH_FROM` am Spielende) – die Engine liefert dafür `tankLoss` im Ergebnis (die Fitness vor dem Spiel ist beim Würfeln der Verletzungen schon heruntergesetzt). Rechenzeit gegen Schalter aus jetzt ≈ +30 % (Schwelle 0,2) bzw. ≈ +20 % (0,5). Hinweis zu Ursache 2 des Befunds: Die Werte wurden schon bei jeder neuen Aufstellung der Einheiten neu gerechnet (alle paar Sekunden), A2 schließt nur die Lücke in langen Angriffen | Lauf 2d siebt Verbrauch, Restanteil, Bankerholung, `EXH_FROM`, `EXH_K` (und bei Bedarf `REFRESH_STEP`); B erst in Lauf 4 (nur Spiele der Engine, nicht gewürfelte) |
| 12.12.2026 | T-1 Torhüter-Zustand (Lauf 1: top +0,05 / +0,11 statt ≈ 0,25 Punkte) | Wirkweg über die Tagesform statt über die Werte (siehe Abschnitt 3); alte Stellschrauben `G_FORM_UP/DOWN`, `G_READY_UP/DOWN` entfallen | Torhüter-Zellen aus Lauf 1 neu messen; Lauf 2 siebt `G_FORM_SHIFT_*`, `G_READY_SHIFT_*`, `G_DAYFORM_SD` |
