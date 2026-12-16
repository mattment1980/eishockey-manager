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

---

## Vorgemerkt für spätere Schichten

- **Schicht 6/7 (P-23-Test, 16.12.2026):**
  - O-63: Langzeitmessung des Vereinsgeländes über mindestens 15 Saisons, Bericht `p23.md` aus `simlab`, Zielwerte in `data/lab/analyse.ts`.
  - T-15: Vergleich der Wirtschaft mit/ohne P23.ON auf gleichen Welten.
  - Danach A-56: Schalter abbauen.
  - Für den Laufplan: der Mehrjahreslauf läuft gepaart, einmal mit und einmal ohne P23.ON. Schicht 4 liest aus demselben Lauf.
