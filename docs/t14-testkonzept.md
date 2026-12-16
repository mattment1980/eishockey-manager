# T-14 Testkonzept – Test- und Kalibrierrunde für das ganze Spiel

Stand: 16.12.2026 · Konzept-Chat T-14 mit Matthias · **in Arbeit, Schicht für Schicht** · Laufplan folgt in `docs/t14-laufplan.md`.

**Ziel:** eine Runde für das ganze Spiel. Danach gilt: „Jetzt ist es fertig“ – spielfähige Version R-1. Jede Schicht wird einmal geprüft, eingestellt und eingefroren, von unten nach oben.

**Umfang:** alles bis P-25 (online), P-23 Vereinsprestige (im Bau, ohne Spielwirkung). P-11 Taktik ist in Release 2; ausgenommen sind B22 und B23, die in Schicht 2 gehören.

**Schichten:** 1 Fundament · 2 Einzelspiel · 3 Zustand · 4 Saison und Liga · 5 Kader und Markt · 6 Wirtschaft · 7 Mehrjahres-Welt · 8 Anzeige · 9 Oberfläche · 10 Spielgefühl · 11 Architektur.

**Je Schicht sieben Punkte:**
1. Fragen
2. Kennzahlen und Zielwerte
3. Messung
4. Stellschrauben
5. Einfrieren
6. Abbruchregel
7. Einsortieren

---

## Teil A – Vor der Runde (Paket P-27 „Vorarbeit T-14“)

**Regel für die Zuordnung:**
- **Vor der Runde:** Fehler, der die Startwelt, die Engine oder die Kader falsch macht. Sonst misst schon Schicht 1/2 falsch.
- **Am Anfang einer Schicht:** Logikfehler, der erst weiter oben wirkt („erst Fehler, dann Zahlen“).
- **Parallel:** Oberfläche ohne Wirkung auf die Rechnung.

### A1 Fehler, die Messungen verfälschen → P-27

| Nr. | Eintrag | Befund am Code (Konzept-Chat, ohne Simulation) | verfälscht | Größe |
|---|---|---|---|---|
| V1 | **B-25 + O-57** Verein ohne spielfähigen Kader | Zwei Wege führen zum gleichen Fehler: Nachrücker in Liga 3 und KI-Verein nach Entlassungen. Tests nehmen ihn heute aus (`t10.test`, `season.test`). Die Dauerprüfungen kennen keine Mindestbesetzung. | Tabellen, Serien, Stärkekurve im Welt-Lauf, Auf-/Abstieg | M |
| V2 | **B-21** Strafe auf der Strafbank | `penCheck` (`engine/k08/game.ts`) prüft nicht, ob der Spieler schon sitzt. Die Unterzahl-Einheit (`pkUnit`) kommt aus dem Matchplan, ohne Abgleich mit der Strafbank. Bei 4 gegen 4 (`adv` = 0) laufen die normalen Fünferreihen samt Bestraftem. **Der Bestrafte spielt also wahrscheinlich weiter** (nicht gemessen). | Überzahl, Strafen, Tore, Stärkekurve | S–M |
| V3 | **O-62** Stärke über Potenzial | `generator.ts` (Potenzial um Z. 321) setzt das Potenzial aus der Zielqualität q, ab 23 Jahren q + 0–4. Die Gesamtstärke entsteht danach aus den Einzelwerten mit Rauschen und den Gewichten von `overall`. Das sind zwei Maßstäbe. Akademie und K-18 sichern schon „Potenzial ≥ Stärke + 4–6“. `capToPotential` sperrt dann bei 46 % der Spieler jedes Wachstum. Das Potenzial lesen Marktpreis, Bewertung, Scouting und Jugend. | Markt (5), Entwicklung und Drift (7) | S |

**Regel für V3:** Das Potenzial wird nach den Einzelwerten bezogen auf die Gesamtstärke gesetzt, wie in der Akademie. Das ist eine Begriffsregel, keine Hilfsgröße.

**Nicht vorher:** O-60 (Schlusslicht Liga 1 chancenlos) ist kein Fehler. Er wird in Schicht 2 (Stärkekurve in der Saison, O-51 E17) und in Schicht 4 (Spreizung der Startwelt) behandelt, nach V1.

### A2 Schalter

- **P23.ON bleibt bis zum Vergleich mit/ohne P-23 (T-15)** in Schicht 6/7. Danach wird er abgebaut (A-56), als reiner Umbau mit gleichem Fingerabdruck. So hat es Matthias am 16.12.2026 im P-23-Bau-Chat entschieden.
- **P12.ON (A-53)** bleibt bis zum Vergleich mit/ohne P-12 in Schicht 3. Danach Abbau, ebenfalls als reiner Umbau.
- Die Kalibrierung läuft mit beiden Schaltern **an**. Der Abbau ändert den Fingerabdruck nicht, die Kalibrierung bleibt gültig.
- **A-55** (totes Feld `condition.fitness`) geht mit dem Schemabruch von P-23.

### A3 Werkzeuge → P-27 (nur Labor, Fingerabdruck gleich)

| Nr. | Werkzeug | Grund |
|---|---|---|
| V6 | `scripts/t12` vom Zweig `engine-vollpruefung` nach `main` holen und an P-26/P-25 anpassen | Stand 14.12., vor P-26 und P-25; Werkzeug für Schicht 1–3 |
| V7 | Dauerprüfungen in `lab/probe.ts` ergänzen: Mindestbesetzung je Position (mindestens 2 Torhüter), Ligagröße je Liga, Tabelle passt zu den Ergebnissen, Prestigebauten nie auf Kredit (P-23, Regel der KI) | Jeder Lauf fängt V1 dann selbst. P-23 hat vor dem Deploy nur einen Rauchtest. |
| V8 | Test Speichern → Laden → Weiterspielen: an mehreren Punkten sichern, über `exportWorldJson`/`importWorldJson` laden, weiterspielen; Ergebnis gleich wie durchgehend | Die Rundreise ist heute nur an der Startwelt geprüft. |
| V10 | Labor-Option `--neutral`: Mannschaften im Spiel-Labor mit neutralem Zustand (Fitness, Form, Moral, Chemie mit Wirkung 1,0; Tank im Spiel bleibt) | Messgrundlage Schicht 2 (E2.1) |
| V9 | Affentest: Manager-Verein ruft je Tag zufällige Eingaben aus `commandList` mit gültigen und ungültigen Werten auf, Dauerprüfungen nach jedem Tag | `eingaben.test` prüft Vereinszugehörigkeit und Plan, keine Spannen. |

### A4 Nicht vorher

- **Oberfläche aus P-24** (B-16, B-17, B-18, B-19, B-20, B-22, B-24, A-52): parallel in P-24 bzw. in Schicht 9. **Pflicht vor Schicht 10**, vor allem B-16 und B-19.
- **A-46** Förderspieler-Statistik: ist Logik, denn die Saisonnote steuert die Entwicklung im Sommer (S-23). Entscheidung am Anfang von Schicht 5.

---

## Schicht 1 – Fundament (entschieden 16.12.2026)

Schicht 1 prüft **Regeln**, nicht Werte. Wert-Exploits gehören in ihre Schicht: dominante Taktik → 2, billige Spieler mit unsichtbaren Werten → 8, „nur Gehälter“ → 6.

### 1 Fragen

- **F1 Wiederholbarkeit:** Ist jedes Spiel und jede Saison bitgleich? Geprüft über Speichern/Laden, Worker, Windows/Linux und den Live-Weg.
- **F2 Stabilität:** Läuft die Welt über viele Saisons ohne Absturz, Hänger, NaN und ohne Regelverstoß? Dazu gehört P-23 über mehrere Saisons.
- **F3 Eingaben:** Weisen alle rund 85 Eingaben Unsinn mit Meldung ab, ohne dass der Spielstand kaputtgeht?
- **F4 Regel-Exploits:** Bringt eine Eingabe Geld, Stärke oder Punkte ohne Ursache dahinter?
- **F5 Messgrundlage:** Wie groß sind Rauschgrenze und Rechenzeit auf dem neuen Stand?

### 2 Kennzahlen und Zielwerte

| Kennzahl | vorhanden | Ziel |
|---|---|---|
| K1 Bitgleichheit | T-12 1.1 (alter Stand) und Fingerabdruck; neu: V8 | 100 % |
| K2 Abstürze, Hänger, NaN | T-12 1.2/1.3 (Engine, alter Stand), Dauerprüfungen (Welt) | 0 |
| K3 Dauerprüfungen | 10 in `lab/probe.ts`, dazu neu V7 | 0 Verstöße |
| K4 Eingaben | `eingaben.test`; neu: V9 | Unsinn → Meldung, Welt unverändert |
| K5 Regel-Exploits | fehlt | je Sonde „kein Exploit“ oder bewusst angenommen |
| K6 Rauschgrenze | T-12 1.5 (alter Stand) | nur zur Information |
| K7 Rechenzeit, Spielstandgröße | `perf-check`, O-49 | nur zur Information; bewertet in Schicht 11 |

**Exploit-Sonden (K5):**
- Kaufen und gleich wieder verkaufen
- Entlassen und neu verpflichten
- Vertragsangebote mit Extremwerten
- Ticketpreis 0 bzw. Höchstwert
- Förderlizenz hin und zurück
- Zusatzaktionen wiederholen
- Bau abbrechen und Erstattung kassieren (Halle und Prestigebauten)
- Prestigebau verfallen lassen und billig renovieren
- Coaching-Wechsel im Spiel ohne Grenze
- ~~Laden plus kleine Änderung~~ – hingenommen (E1.1)

### 3 Messung

| Lauf | Werkzeug | Größe | Dauer |
|---|---|---|---|
| M1 Engine-Fundament | T-12-Kette Phase 1 (1.1–1.3, 1.5) | ≈ 0,5 Mio. Spiele | Laptop ≈ 30 min |
| M2 Rauchlauf Welt | `simlab` mit Dauerprüfungen, `--sichern 1,2` | 8 Welten × 3 Saisons (E1.2) | Laptop ≈ 3 min |
| M3 Speichern/Laden | V8 | 1 Welt | Cloud ≈ 3 min |
| M4 Affentest | V9 | 4 Welten × 3 Saisons | Laptop ≈ 10 min |
| M5 Exploit-Sonden | am Standbild aufrufen (wie T-10 B6) | – | Cloud, Minuten |
| M6 Plattform | Fingerabdruck Laptop gegen Cloud | – | Minuten |

M2 ist zugleich der breite Rauchtest von P-23.

### 4 Stellschrauben

Keine. In dieser Schicht werden nur Fehler behoben. Eine Korrektur, die den Fingerabdruck ändert, verschiebt alle Schichten darüber. Deshalb ist Schicht 1 abgeschlossen, bevor Schicht 2 das erste Mal misst.

### 5 Einfrieren

- K1–K4 grün.
- Jede Exploit-Sonde erledigt oder einer Schicht zugeordnet.
- Fingerabdruck als Basis gespeichert, Git-Tag `t14/schicht-1`.
- Die Dauerprüfungen bleiben danach in jedem Lauf an.

### 6 Abbruchregel

Aus jeder oberen Schicht geht es zurück nach Schicht 1, wenn:
- eine Dauerprüfung anschlägt,
- ein Absturz oder Hänger auftritt,
- gleiche Läufe sich unterscheiden,
- ein Regel-Exploit auftaucht (auch beim Spielen in Schicht 10).

Dann: beheben, Kurzprüfung (Tests + M2, ≈ 10 min). Neu gemessen wird ab der betroffenen Schicht, und nur, wenn sich der Fingerabdruck geändert hat.

### 7 Einsortiert

- T-12 Phase 1 wiederholen und Phase 5 (Eingabewege, Rest von B8, Exploits).
- B-25 und O-57, falls P-27 sie nicht vollständig erledigt.
- O-49: messen hier, bewerten in Schicht 11.
- A-44 → Schicht 11.

**Annahme zur Zuordnung der T-12-Phasen:** Phase 5 → Schicht 1, Phase 6 und 7 → Schicht 3, Phase 8 → Abschluss Schicht 2/3.

### Entscheidungen

- **E1.1** Laden plus kleine Änderung ergibt ein anderes Ergebnis: **hingenommen**, kein Exploit. Neu ansehen, wenn mehrere Spielstände (Multiplayer o. Ä.) kommen.
- **E1.2** Rauchlauf **8 Welten × 3 Saisons**. Er ist ein Rauchtest; seltene Fehler fängt zusätzlich der lange Mehrjahreslauf (Schicht 7), weil die Dauerprüfungen dort mitlaufen.
- **E1.3** Affentest wird gebaut, als V9 in P-27.

## Schicht 2 – Einzelspiel (entschieden 16.12.2026)

**Ausgangslage** (Labor, Liga 1, Spieltag 39, nach P-26 E15; Welt aus E17):

| Kennzahl | heute | Ziel | Richtung |
|---|---|---|---|
| Tore/Spiel | 6,60 | 5,6–6,0 | runter |
| 10+ Tore | 14,8 % | ≤ 7 % | runter |
| Verlängerung | 15,0 % | 20–25 % | rauf |
| Heimsiege | 54,2 % | 55–60 % | leicht rauf |
| 3+ Tore Unterschied (Welt) | ≈ 44 % | 33–39 % | runter |
| Ein-Tor-Spiele (Welt) | ≈ 35 % | 41–47 % | rauf |

Die Hebel ziehen in dieselbe Richtung: weniger Tore und eine flachere Kurve bringen mehr enge Spiele und mehr Verlängerungen.

**Vier Blöcke in fester Reihenfolge:**

- **2a Spielerwerte:** Wirkung je Wert und Position (Sturm, Abwehr, Torhüter), normale Schwankung und Extreme.
- **2b Taktik:** einebnen (B22), tote Wahlen (B23), Eingespieltheit über 90 (B24, Rest O-50).
- **2c Stärkekurve:** Favorit +1/+3, Abnahmetest Abwehr (B21 nachprüfen).
- **2d Torniveau und Spielbild:** zuletzt, weil `THR` heikel ist (B15) und 2b das Torniveau verschiebt.

### 1 Fragen

- **2a:** Welche Werte wirken groß, klein oder gar nicht, je Position? Passt das zur Eishockey-Logik?
- **2b:** Gibt es eine Taktik oder Kombination, die immer gewinnt? Welche Wahl bleibt ohne Folge?
- **2c:** Wie stark entscheidet die Kaderstärke ein Spiel? Kann die Abwehr ein Spiel gewinnen?
- **2d:** Sieht ein Spiel aus wie DEL? Gemeint sind Torzahl, Spannung, Verlängerung, Heimvorteil und Überzahl.

### 2 Kennzahlen und Zielwerte

- **Vorhanden** (`analyse.ts`): Tore, 10+, Verlängerung, Heim, Ein-Tor, 3+, Fangquote, Torhüterwechsel, 6+ Gegentore, p1, p3.
- **Neu:**
  - Einfluss je Spielwert (2a);
  - beste Option und Kombination gegen den Standard (2b);
  - Abnahmetest Abwehr 48–52 % (2c);
  - Überzahlquote 17–22 %, Strafminuten 6–9 je Team, Tore ins leere Tor 0,3–0,5 (2d; bisher nur in `kalibrierung.md`).
- **E2.2 Stärkekurve – zwei Zielwerte:**
  - **Welt** (reale Kennzahl, Saison mit Zustand): p1 **66–68 %**. Das ist bewusst etwas steiler als die bisherigen 64–66 %.
  - **Labor nominell:** Arbeitsziel = Welt-Ziel minus Abstand nominell/real. Bei heute rund 4 Punkten Abstand sind das etwa 62–64 %.
  - Endgültig wird das Labor-Ziel, sobald Schicht 3 den Abstand festlegt.
  - Zu beobachten in Schicht 4: Top 4 gegen Bottom 4 (74–80 %) bei Welt-p1 um 68 %. Laut E17 lag es dort bei 82–85 %; der Rest hängt an der Spreizung der Startwelt.
- **E2.5 DEL-Recherche:** Vor 2d werden die Bänder mit drei DEL-Hauptrunden bestätigt (ohne Simulation). Mehrere Zielwerte stammen noch aus der alten Engine (10+, Ein-Tor, 3+).
  - Anker: DEL 2024/25, Letzter 51 Punkte in 52 Spielen (0,98 je Spiel), Erster 113 Punkte.

### 3 Messung (Laptop, Werkzeug T-12 nach P-27)

- **E2.1:** Das Labor misst mit **neutralem Zustand**: Fitness, Form, Moral, Chemie mit Wirkung 1,0. Der Tank im Spiel bleibt, er gehört zur Engine.
  - Labor-Option `--neutral` = V10 in P-27.
  - Grund: Sonst verstellt jede Einstellung in Schicht 3 rückwirkend das Labor.

| Lauf | Größe | Dauer |
|---|---|---|
| M2a Spielerwerte: 22 Feldspielerwerte × Sturm/Abwehr + 7 Torhüterwerte; Stufen ±10 %, ±1 Streuung, ×0,5, ×2, Extrem | ≈ 300 Varianten × 10.000 Spiele | ≈ 2 h |
| M2b Taktik-Matrizen wie Phase 4, danach 2–3 Einstellrunden | 4,4 Mio., dann je ≈ 1 Mio. | ≈ 2 h 40 + 2 × 40 min |
| M2c/d Raster Stärkekurve und Torniveau, wie P-26 E15 | 20–40 Einstellungen × 20.000 × 4 Welten | ≈ 45 min |
| M2e Kontrolle: 3 Ligen, Saisonstart und Spieltag 39 | `simlab spiel` | Cloud ≈ 20 min |

**Haltepunkte:** nach 2a (Tabelle zu den Werten), nach 2b (Taktik-Vorschlag), nach 2c/d (Einstellung zur Freigabe).

### 4 Stellschrauben und was sie darüber verschieben

| Block | Stellschrauben | verschiebt |
|---|---|---|
| 2a | `K08_W.*`, Gewichte der Bedrängnis | Anzeige (8), Marktpreise (5), KI-Kader |
| 2b | Taktik-Tabellen, `THR_point`/`slot`/`netFront` | Torniveau (2d) |
| 2c | `K_G`, `K08.K`, `PRESS.K` | Tabelle, Serien, Top 4 (4) |
| 2d | `THR`, `TSCALE`, `T_CLEAR`, leeres Tor, `HOME_K`, `PEN` | Spielbild in der Welt (3/4) |

**Entscheidungen zu den Blöcken:**

- **E2.3 Einfluss-Klassen**, gemessen bei +1 Streuung des Werts:
  - groß ≥ 3 Punkte Siegchance;
  - klein 1–3 Punkte;
  - kein < 1 Punkt (Messgenauigkeit).
  - Vor der Messung legt Matthias je Wert ein **Soll** fest. Nachgestellt wird nur, wo Soll und Ist auseinanderliegen.
- **E2.4 Taktik:**
  - Keine Option mehr als +1,5 Punkte über dem Standard, die beste Kombination höchstens +3 (heute +15,2).
  - Konter über Kreuz bleiben.
  - Tote Wahlen bleiben für R-1 stehen; P-11 ordnet sie neu.
  - Den Deckel `FAM_DZ_MAX`/`TRAP_MAX` ohne Deckel messen. Wird es ohne ihn nicht absurd, fällt er weg (keine Hilfsgröße).

### 5 Einfrieren

- Alle Labor-Ziele erfüllt: Liga 1–3, Saisonstart und Spieltag 39, neutral.
- Abnahmetest 48–52 %.
- Taktik flach nach E2.4.
- Tabelle zu den Werten mit dem Urteil von Matthias.
- `check:params` gespeichert, Git-Tag `t14/schicht-2`.

### 6 Abbruchregel

- **Zurück nach 1:** Absturz, Regelverstoß, Engine-Fehler.
- **Aus 3/4 zurück nach 2:** Wenn ein Ziel in der Welt nur mit Engine-Stellschrauben erreichbar ist. Schicht 3/4 drehen nur Zustand und Liga.
  - Dann 2c/2d neu; 2a/2b bleiben, solange ihre Stellschrauben nicht berührt werden.

### 7 Einsortiert

- **Hierher:**
  - B19/B20 (messen in 2a, Anzeige in Schicht 8);
  - B21 nachprüfen;
  - B22, B23, B24, O-43, O-42;
  - Rest von O-50;
  - Labor-Teil von O-51;
  - O-60 (2c, dazu 4);
  - T-12 Phase 8 (Nachprüfung P-26).
- **Weiter nach Schicht 3:** Saison-Teil von O-51, O-45 (Würfeltabelle), O-56, A-54.
- **Bleibt bei P-11:** B16 (Verlängerung als Münzwurf).

### Reihenfolge der Schichten (E2.6)

Die Marktpreise hängen an der angezeigten Stärke. Deshalb läuft **Schicht 8 Anzeige direkt nach Schicht 2**: Sie braucht nur die Wirkung je Wert aus 2a. Die Nummern bleiben, damit die Verweise im Backlog stimmen.

**Ausführung:** 1 → 2 → 8 → 3 → 4 → 5 → 6 → 7 → 10 → 11. Schicht 9 läuft daneben.

---

## Schicht 8 – Anzeige (entschieden 16.12.2026; läuft direkt nach Schicht 2, E2.6)

**Ausgangslage:**
- P-26 E16 hat die Anzeige für Angriff und Einsatz an die Wirkung angeglichen und den Torhüteranteil von 0,25 auf 0,17 gesenkt.
- Offen sind der Torhüter selbst und alles, was 2a neu misst.
- Die Gesamtstärke (`overall`) steckt an über 30 Stellen: Markt, Bewertung, Scouting, KI-Kader, Auto-Aufstellung, Stadion-Nachfrage, Entwicklung.

**E8.1 Die Anzeige ist eine Einschätzung, keine exakte Formel** (Matthias: „Die Anzeige muss nicht alles zeigen, was am Ende rechnet. Das würde es zu einfach machen.“). Die KI nutzt dieselbe Einschätzung. Wer die Einzelwerte versteht, findet gezielt günstige Spieler. Das ist Können, kein Fehler. Drei Leitplanken:

1. **Die Summe stimmt.** +1 Anzeigepunkt ist im Schnitt wirklich +1. Sonst sind Favoritenanzeige und p1 bedeutungslos.
2. **Kein großer Wert ist unsichtbar.** Ein Wert mit großem Einfluss (E2.3) zählt spürbar.
3. **Halb bis doppelt.** Je Wert zählt die Anzeige höchstens doppelt und mindestens halb so viel, wie der Wert wirkt.

**Grundsatz:** 2a legt fest, was ein Wert bewirken **soll** (Soll nach E2.3). Die Anzeige folgt innerhalb der Leitplanken. Die Anzeige wird nie verbogen, damit etwas passt.

**Trade-off:** Die Favoritenanzeige streut etwas. p1 wird dadurch, gemessen an der Anzeige, etwas flacher.

**Zwei Teile:**
- **Teil 1** direkt nach Schicht 2.
- **Teil 2** (Vorschau am Spieltag) im ersten Welt-Lauf von Schicht 3.

### 1 Fragen

1. **Spielerstärke:** Hält die Stärke eines Spielers je Wert und Position die Leitplanken ein?
2. **Mannschaftsstärke:** Zeigt die Stärke einer Aufstellung, was sie bringt? Gemeint sind Torhüteranteil und das Gewicht der Plätze.
3. **Torhüter:** Innen passt es nicht. `puckPlaying`/`reboundControl` wirken, zählen aber nicht. `positioning`/`glove`/`blocker` zählen, wirken aber kaum. Muss das die Engine lösen (Soll) oder die Anzeige?
4. **Löcher:** Gibt es Werte oder Spielertypen, die man wegen der Anzeige **systematisch** billig einkaufen kann? Das wäre eine Verletzung der Leitplanken. Gewollte Unterschiede sind kein Exploit.
5. **Vorschau** (Teil 2): Gewinnt der „klare Favorit“ der Vorschau deutlich öfter als der „leichte“?

**Nicht hier:** Potenzial und Scouting-Genauigkeit (Schicht 5), Texte ohne Engine-Zahlen (Schicht 9).

### 2 Kennzahlen und Zielwerte

Alle Vergleiche laufen bei +1 Streuung des Werts, in Punkten Siegchance (wie 2a).

| Nr. | Kennzahl | vorhanden | Zielwert | Stand E16 (vor 2a) |
|---|---|---|---|---|
| K8.1 | Summe Feldspieler bzw. Torhüter: Anzeige gegen Wirkung | Werkzeug T-12 Phase 3 A | 0,9–1,1 | Feld 1,06 ✓ · Torhüter 1,10 ✓ |
| K8.2 | Je Wert mit großem/kleinem Einfluss: Anzeige gegen Wirkung | ja | 0,5–2,0 | Verstöße nur beim Torhüter (`puckPlaying`, `reboundControl` 0; `positioning` ≈ 7×, `glove` ≈ 10×, `reflexes` ≈ 2,5×) |
| K8.3 | Werte ohne Einfluss | ja | höchstens wie ein „kleiner“ Wert | ✓ |
| K8.4 | Plätze in der Aufstellung (Torhüter, Reihe 1–4, Paar 1–3) | Phase 3 B/C | 0,5–2,0 je Platz | Torhüter 1,4 ✓ · Star Reihe 1: 0,53 (knapp) |
| K8.5 | **neu:** Wirkung je 100.000 € Gehalt je Spielertyp (Schütze, Spielmacher, Arbeiter, Abwehr, Torhüter) | fehlt | bester Typ ≤ 1,5× des schlechtesten | – |
| K8.6 | **neu (Teil 2):** Siegquote je Stufe der Vorschau | fehlt | stimmig je Stufe; Bänder nach Schicht 3 | – |

**Begründung K8.5:** Schnäppchen sind gewollt, ein ganzer Spielertyp, der alle anderen ersetzt, nicht. Auch echte Ligen haben unterschätzte Typen, aber keine, die alle anderen ersetzen.

### 3 Messung

Die Anzeige ändert die Engine nicht, deshalb wird das meiste gerechnet statt simuliert.

| Lauf | Wozu | Wie | Dauer |
|---|---|---|---|
| M8a Plätze | K8.4 | Varianten wie T-12 Phase 3 B/C, **in die Kette von M2a gehängt** | Laptop + 20 min |
| M8b Anzeige gegen Wirkung | K8.1–K8.3 | aus M2a; nach jedem Vorschlag für neue Gewichte neu rechnen | Cloud, Sekunden |
| M8c Preis je Spielertyp | K8.5 | am Standbild (Start, nach Saison 2 aus dem Rauchlauf von Schicht 1): Marktgehalt gegen Wirkung (Werte × Wirkung je Wert aus 2a) je Typ; neues kleines Skript | Cloud, Minuten |
| M8d Gegenprobe Stärkekurve | Nebenwirkung | p1/p3 im Labor neu, weil sich Auto-Aufstellung und Maßstab ändern | Laptop ≈ 20 min |
| M8e Vorschau (Teil 2) | K8.6 | im ersten Welt-Lauf von Schicht 3 mitschreiben (Stufe der Vorschau und Ergebnis je Spiel) | – |

**Summe:** etwa 40 Minuten Laptop. Die Werkzeuge für M8c und M8e werden zu Beginn der Schicht gebaut, die sie braucht (nur Labor, nicht in P-27).

### 4 Stellschrauben

| Stellschraube | Wirkt auf |
|---|---|
| `OVERALL_W` (`config/engine.ts`): Gewichte je Position C, W, D, G; Spanne 0–3; Summe bleibt | K8.1–K8.3, K8.5 |
| `TEAM_GOALIE_SHARE` (0,17) | K8.4 |
| Eiszeitanteile in der Mannschaftsstärke (`LINEUP`) | K8.4 |

**Nicht hier:** die Engine. Sagt das Soll, die Engine liegt falsch, geht es zurück nach 2a.

**Was sich darüber verschiebt:**
- **2:** Auto-Aufstellung und Maßstab für p1, deshalb M8d.
- **5:** Gehälter, Marktwert, KI-Kaderbau, Scouting.
- **6:** Stadion-Nachfrage.
- **7:** Entwicklung, Akademie, Jugend. Das Potenzial aus P-27 V3 ist auf `overall` bezogen und passt bei jeder neu erzeugten Welt automatisch.
- **3:** kaum betroffen.

**Faustregel:** Gewicht zwischen Werten verschieben, ohne die Summe zu ändern, lässt die Stärkekurve gleich. Es ändert nur, wer stark aussieht und was er kostet.

### 5 Einfrieren

**Teil 1 ist bestanden, wenn:**
- K8.1–K8.4 im Zielband liegen;
- K8.5 ≤ 1,5× an beiden Standbildern;
- die Gegenprobe M8d p1/p3 um höchstens 1 Punkt verschiebt (sonst 2c kurz nachstellen);
- Matthias die Gewichte je Position angesehen hat und sie sich nach Eishockey anfühlen.

**Gesichert wird:** `check:full --save`, Git-Tag `t14/schicht-8`.

**Danach sind die Anzeige-Gewichte für Schicht 5–7 gesperrt.**

**Teil 2:** Der klare Favorit gewinnt deutlich öfter als der leichte. Es ändern sich nur die Schwellen der Vorschau, das ist reine Darstellung.

### 6 Abbruchregel

**Zurück nach unten:**

| Befund | zurück nach |
|---|---|
| Leitplanke verletzt, und das Soll sagt: die Engine liegt falsch (z. B. `glove` soll groß wirken) | 2a, danach 2c/2d kurz nachprüfen |
| M8d verschiebt p1/p3 um mehr als 1 Punkt | 2c |
| Regelverstoß, Absturz | 1 |

**Aus höheren Schichten zurück nach 8:**
- **Schicht 5:** Ein Spielertyp ist systematisch zu billig oder teuer, und die Ursache ist die Anzeige. Abgrenzung: Gleiche Anzeige bringt je Typ deutlich verschieden viel. Liegt es dagegen am Preis an sich (Alter, Vertrag, Herkunft), löst Schicht 5 es selbst.
- **Schicht 7:** Die KI baut über Jahre nur einen Typ auf.
- **Schicht 10:** Matthias merkt, dass die Stärke „lügt“. Zurück nach 8 nur, wenn eine Leitplanke verletzt ist. Sonst ist es die gewollte Tiefe aus E8.1.
- **Teil 2:** Trifft die Vorschau nicht, ändern sich nur ihre Schwellen.

### 7 Einsortiert

- **T-13:** Der Teil „Anzeige-Gewichte aus P-26 E16“ wird hier erledigt. Der Rest von T-13 ist die ganze Runde (Umgang mit den alten T-Einträgen am Ende).
- **B19-Rest:** Torhüter-Gewichte.
- **B20-Rest:** Torhüteranteil, Gewichte der Plätze.
- **E16 „Nicht gebaut, zur Entscheidung“.**
- **Nicht hier:**
  - A-46 → Schicht 5;
  - A-16 (Spielertyp im Profil) bleibt bei K-03 (Release 2);
  - O-51 → Schicht 2/3.

---

## Vorgemerkt für spätere Schichten

- **Schicht 6/7 (P-23-Test, 16.12.2026):**
  - O-63: Langzeitmessung des Vereinsgeländes über mindestens 15 Saisons, Bericht `p23.md` aus `simlab`, Zielwerte in `data/lab/analyse.ts`.
  - T-15: Vergleich der Wirtschaft mit/ohne P23.ON auf gleichen Welten.
  - Danach A-56: Schalter abbauen.
  - Für den Laufplan: der Mehrjahreslauf läuft gepaart, einmal mit und einmal ohne P23.ON. Schicht 4 liest aus demselben Lauf.
