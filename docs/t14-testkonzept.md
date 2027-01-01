# T-14 Testkonzept – Test- und Kalibrierrunde für das ganze Spiel

Stand: 16.12.2026 · Konzept-Chat T-14 mit Matthias · **in Arbeit, Schicht für Schicht** · Laufplan und Fahrplan in `docs/t14-laufplan.md`.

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

## Abgleich mit dem Stand nach P-27 und P-23 (16.12.2026, 23:50)

**Online:** P-27 (`release/v1.49`) und die P-23-Kachelbilder (`release/v1.50`). Teil A ist vollständig erledigt. Neue Basis: `check:full --save`, Würfeltabelle neu geeicht.

### Was P-27 an Werkzeugen geliefert hat

| Werkzeug | Ort | Folge für die Runde |
|---|---|---|
| T-12-Kette auf `main`, mit `--neutral` | `scripts/t12/kette.ts` | L1–L8 sofort nutzbar |
| `--neutral` für `simlab spiel` | `scripts/simlab-spiel.ts` | Messgrundlage Schicht 2 steht (nicht für `eichen`) |
| Dauerprüfungen Mindestbesetzung (`ROSTER_MIN` 12/6/2), Vereinszahl, Tabelle aus Spielen, Prestigebau auf Kredit | `lab/probe.ts` | laufen in jedem Welt-Lauf mit |
| Rundreise Speichern/Laden, alle Ligen, fünf Punkte | `tests/rundreise.test.ts` (in `check:full`) | **Schicht 1, M3 erledigt** – läuft künftig bei jedem `check:full` |
| Affentest | `scripts/affentest.ts` | erster Bericht liegt vor, Befunde unten |

### Neue Befunde und wohin sie gehören

| Eintrag | Inhalt | Schicht | Änderung am Konzept |
|---|---|---|---|
| **B-26** | Eingaben prüfen ihre Werte nicht; der Spielstand lässt sich danach nicht mehr laden | 1 | **erster Schritt von Schicht 1** |
| **B-27** | NaN in den Finanzen nach Akademie-Eingaben | 1 | wie B-26 |
| **B-28** | Absturz bei ungültigen Werten (`setStadiumOptions`, `setBrake`) | 1 | wie B-26 |
| **A-57** | Eingaben ohne Wirkung und ohne Meldung | 1 | wie B-26 |
| **O-64** | Tabellenrechnung stürzt bei einem Verein außerhalb der Liga ab; kommt im Spiel nicht vor | 4 | robust machen, wenn Schicht 4 dort arbeitet |
| **O-65** | Kabine kippt (über 20 Wechselwünsche, Ruhe −91). Seit P-27 darf die KI unter der Mindestbesetzung keine Unruhestifter mehr abgeben, sie bleiben im Kader. | 3 | Frage 4 (Spiralen), K3.8 |
| **O-66** | Stärke-Drift 0,17 → 0,25 (Liga 3 0,32); Wechsel nach unten (Stärke ≥ 12,5, unter 30) 3,0 je Sommer statt ≤ 1. Ältere Spieler können seit P-27 V3 wieder wachsen. | 7 | Frage 1 (Drift) |
| **O-67** | Schwache Liga-3-Vereine am Rand, eine Insolvenz in 4 Welten | 6 | Frage 1 (Ergebnis je Liga) |

**Zu B-26 bis A-57 (Schicht 1):**
- Sie betreffen nur Eingaben des Managers. Die KI nutzt diese Wege nicht, deshalb verfälschen sie **keine** Welt- oder Labor-Messung. Der Fingerabdruck bleibt gleich, wenn nur ungültige Werte abgewiesen werden.
- **Vorgehen:** Der Runde-Chat behebt sie als ersten Schritt von Schicht 1 (zusammen etwa Größe M). Ausnahme von der Regel „ab M ein Bau-Chat“, weil sie den Spielstand schützen und nichts an der Kalibrierung ändern.
- Nachweis: Affentest erneut, ohne Befunde.
- Die Labor-Läufe von Schicht 2 (L2 ff.) dürfen schon parallel laufen.

### Weitere Hinweise aus P-27

- **Neue Ausgangslage Schicht 2/3** (`check:full`, Welt, Startwert 4242):
  - Tore 5,86 je Spiel;
  - Heimsiege 53,3 % (Ziel 55–60);
  - Verlängerung 15,4 % (Ziel 20–25);
  - Überzahl 17,3 %.
  - Labor Liga 1: Tore 6,44.
  - Die Richtung aus Schicht 2 (weniger Tore, flachere Kurve, mehr enge Spiele) gilt unverändert.
- **Liga 3 ist am steilsten:** Top 4 gegen Bottom 4 88,9 % (Ziel 74–80). Das ist der größte Brocken für Schicht 4 (Spreizung) und 2c.
- **Lizenzstrafe greift jetzt** (Befund aus V8): Startvereine zahlten vorher nie Lizenzstrafe. Jahresüberschuss Liga 1 3,1 → 2,9 %. Gehört zu Schicht 6 (Frage 1) und 4 (Auflagen).
- **Luft bis zum Potenzial** (5–35 je Jahr unter 24, sonst 0–4) steht als feste Zahl in `data/generator.ts`, nicht in `config/`. Sie ist der naheliegende Hebel für O-66 in Schicht 7. Vor dem Drehen nach `config/` holen (reiner Umbau, Fingerabdruck gleich).
- **A-55** (totes Feld `condition.fitness`) kam mit dem Schemabruch von P-23 nicht mit. Neu: mit dem nächsten Schemabruch in P-24 oder in Schicht 11.
- **Schicht 9 kann jetzt starten:** Die Oberflächen von P-23 sind mit allen Bildern online.
- **P-24 (Oberfläche) ist noch nicht begonnen.** Pflicht vor Schicht 10. Kann ab sofort parallel zur Runde laufen (Art „Oberfläche“, keine Spiellogik). Das ist der einzige Punkt, der die Runde am Ende aufhalten könnte.

---

## Arbeitsweise der Runde (Matthias 16.12.2026)

- **Iterativ, Schicht für Schicht.** Die Zielwerte in diesem Konzept sind **Richtwerte zur Orientierung**, keine festen Abnahmekriterien.
- **Freigabe durch Matthias,** sobald er mit den Werten einer Schicht zufrieden ist. Die Punkte „Einfrieren“ beschreiben, was dann gesichert wird.
- **Nach jeder Freigabe ein Wechselwirkungs-Check:**
  - ein kurzer Querschnittslauf, 8 Welten × 6 Saisons, ≈ 10 min;
  - Ampel aller Kennzahlen gegen den Stand vor der Schicht;
  - kurzer Bericht, was sich in welchen Schichten verschoben hat;
  - erst dann die nächste Schicht.
- **Regressionsprüfung (Matthias 25.12.2026):**
  - Jede freigegebene Schicht hat eine **eingefrorene Kennzahlen-Basis** (`docs/t14-daten/basen/schichtN.csv`, die `ziele.csv` ihres Abschlusslaufs).
  - Vor jeder Freigabe und vor jedem Paket mit Spielwirkung wird auf denselben Welten gegen **alle Basen der darunterliegenden Schichten** verglichen; Bericht nach Schichten gegliedert.
  - „Verschoben“ heißt: Ampel schlechter oder Wert außerhalb der Messungenauigkeit gegenüber der Basis – auch wenn die Zeile noch im Band liegt.
  - Verschiebt sich eine untere Schicht, entscheidet Matthias: neue Basis oder zurück.
  - Nachholen (A-89): Nach Schicht 3 und 4 lief kein Wechselwirkungs-Check; die Regressionsprüfung gegen die Freigabe von Schicht 4 ersetzt sie und ist Pflicht **vor dem Merge von K-22**.
- **Jeder Testschritt höchstens 2 Stunden Rechenzeit** auf dem Laptop, damit Ursachen schnell getestet werden können. Größere Messungen werden geteilt.
- **Ein langer Lauf erst ganz am Ende** (Abschluss, siehe `docs/t14-laufplan.md`).
- **Ausführung:** 1 → 2 → 8 → 3 → 4 → 5 → 6 → 7 → 11 → **Engine Freeze** (Ende T-14); Schicht 9 läuft daneben. Schicht 10 geht in die Testreihe T-17 nach den Oberflächen-Paketen; der lange Lauf läuft erst danach, parallel zur Testreihe (Matthias 01.01.2027, siehe „Engine Freeze und Ende von T-14“ unten). Schicht 11 vor 10, damit das Spielgefühl mit der fertigen Fassung getestet wird (Matthias 30.12.2026); nach Schicht 10 kurze Nachkontrolle Architektur im Abschluss.

## Prüfen und Kalibrieren je Schicht (Projektanweisung D, Matthias 19.12.2026)

- **Abnahme gegen Standard-Überwachung (Matthias 28.12.2026):** Die Abnahme einer Schicht prüft nach ihrer Abdeckungsliste und damit deutlich mehr als die Standard-Überwachung (`docs/t14-messgroessen.md`, je Mechanik zwei bis drei Größen mit Ampel). Die Standard-Überwachung läuft bei jedem Lauf mit und ist die Grundlage der Regressionsprüfung; nach der Freigabe einer Schicht wacht nur noch sie über deren Werte.

Gilt für Schicht 2 (nachgezogen) und **Pflicht vor den Schichten 3–7** und jedem Paket mit Kalibrierung.

1. **Abdeckungsliste vor dem ersten Lauf** (`docs/t14-daten/abdeckung-schichtN.md`, Vorbild `abdeckung-schicht2.md`): jede Zeile ein Mechanismus mit Stellschrauben (jede Gruppe in `config/`) oder eine Zahl, die der Spieler sieht. Jede Zeile hat eine Kennzahl mit DEL-/DEL2-Band oder Matthias' Entscheidung „ohne Ziel“. Ohne vollständige Liste wird nicht gerechnet.
2. **Bänder vor dem ersten Lauf** recherchieren (`docs/t14-daten/statistik-del.md`) und in `data/lab/analyse.ts` eintragen.
3. **Gegenprüfung:** ein frischer Begleit-Chat, der nicht kalibriert, prüft die Liste mit der Frage „Was fehlt?“ (Vorbild `docs/t14-abdeckung-pruefauftrag.md`); Funde einarbeiten, Matthias entscheidet offene Punkte.
4. **Laufbudget** vorher mit Matthias festlegen; wer es überschreitet, fragt.
5. **Ein Lauf misst alles:** ein Standardbericht über alle Zeilen der Liste (Statistik-Bericht im Welt-Lauf, Spiel-Labor für die L-Zeilen); keine einzelnen Kennzahlen nachlaufen.
6. **Ergebnistabelle nach jedem Standardbericht** (Wunsch Matthias 19.12.2026) – im Chat und als `docs/t14-daten/<Lauf>/ergebnis.md`:
   - eine Tabelle je Kette bzw. Thema der Abdeckungsliste (Querbezüge zusammen);
   - Spalten **Prüfkriterium · Soll (L1 / L2 / L3) · Liga 1 · Liga 2 · Liga 3 · Vorschlag**;
   - Ampel hinter jedem Wert: 🟢 im Band, 🟡 knapp daneben, 🔴 deutlich daneben (Regel `ampel` in `analyse.ts`);
   - Vorschlag je Zeile kurz: halten / beobachten / folgt aus … / Stellschraube … / erst Code bzw. Messung prüfen / andere Schicht;
   - zum Schluss die Zeilen „ohne Ziel“ (Plausibilität, Summenregeln), der Abschnitt **„Nicht geprüft“** und die Reihenfolge der nächsten Schritte.
7. **Freigabe** nennt auch die Lücken; „grün“ heißt nur: alle Zeilen grün oder bewusst ohne Ziel.
8. **Lücke nach der Freigabe:** Ursache benennen, Abdeckungslisten der betroffenen und aller folgenden Schichten ergänzen, dann genau einmal zurückspringen.

---

## Teil A – Vor der Runde (Paket P-27 „Vorarbeit T-14“)

**Stand 16.12.2026:** V1–V3 und V6–V10 in P-27 gebaut, geprüft und gemessen (Ergebnisse `CHANGELOG.md` P-27); online seit 16.12.2026 (`release/v1.49`). Werkzeuge: `docs/simlab.md` (T-12-Kette, Affentest, `--neutral`), Rundreise-Test in `check:full`. Neue Befunde für die Schichten: B-26–B-28, A-57 (Schicht 1), O-64 (4), O-65 (3), O-66 (7), O-67 (6).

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
- **A-55** (totes Feld `condition.fitness`) ist mit P-23 nicht mitgekommen; jetzt mit dem nächsten Schemabruch in P-24 oder in Schicht 11.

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

- **Zuerst B-26, B-27, B-28, A-57** (Eingaben robust, Befunde des Affentests; siehe Abgleich oben).
- T-12 Phase 1 wiederholen und Phase 5 (Eingabewege, Rest von B8, Exploits).
- B-25 und O-57, falls P-27 sie nicht vollständig erledigt.
- O-49: messen hier, bewerten in Schicht 11.
- A-44 → Schicht 11.

**Annahme zur Zuordnung der T-12-Phasen:** Phase 5 → Schicht 1, Phase 6 und 7 → Schicht 3, Phase 8 → Abschluss Schicht 2/3.

### Entscheidungen

- **E1.1** Laden plus kleine Änderung ergibt ein anderes Ergebnis: **hingenommen**, kein Exploit. Neu ansehen, wenn mehrere Spielstände (Multiplayer o. Ä.) kommen.
- **E1.2** Rauchlauf **8 Welten × 3 Saisons**. Er ist ein Rauchtest; seltene Fehler fängt zusätzlich der lange Mehrjahreslauf (Schicht 7), weil die Dauerprüfungen dort mitlaufen.
- **E1.3** Affentest wird gebaut, als V9 in P-27.
- **E1.4** (Matthias 17.12.2026) Eingaben robust nach **Variante c**: Jede Eingabe prüft ihre Werte selbst, in ihrem Teilsystem, und meldet Ungültiges; dazu in `runCommand` nur ein Absturz-Netz (Absturz → Meldung, Welt unverändert). Begründung: Regel am Ort der Eingabe (ein Ort je Thema), das Netz fängt Übersehenes; eine Schemaprüfung nach jeder Eingabe wäre zu teuer und bleibt in Affentest und Tests. Eine Meldung bekommen nur wirklich ungültige Werte; „nichts zu tun“ bei gültigem Wert bleibt still.
- **E1.5** (Matthias 17.12.2026) In der Nacht 16./17.12. nur L1 (Welt-Rauchlauf und Prüfkette Phase 1); Nacht 1 mit L2 + L3 erst, wenn die Varianten-Listen zu Beginn von Schicht 2 stehen. Der große Affentest (M4) läuft nach der Reparatur.
- **E1.6** (Matthias 17.12.2026) A-59 nach **Variante a**: Die Playoff-Prämie bewertet der Spieler nach der Chance des Vereins, das Viertelfinale zu erreichen (wie Titel- und Finalprämie, P-09 F5), statt mit festen 40 %. Bau in einem Bau-Chat auf Zweig `t14-a59` (von `t14-runde`), Wirkung auf den Markt wird in Schicht 5 gemessen. Präzisiert im Bau-Chat (Matthias 17.12.2026): Die Prämie gilt für die Playoff-Teilnahme (erste Runde nach den Pre-Playoffs, in der Oberliga also das Achtelfinale; Playdowns zählen nicht), daher eine gemeinsame Chancentabelle `FINE.PLAYOFF_CHANCE` für alle Ligen; Abschlag wie Titel/Finale `FINE.BONUS_RISK` 0,6, `UTILITY.BONUS_PLAYOFF_RISK` entfällt.

### Ergebnis (bereit für H1)

- **1a Bestandsaufnahme Affentest** (17.12.2026, `docs/t14-laeufe.md`): siehe Backlog B-26–B-30, A-57. Neu gegenüber P-27: Absturz `setBusiness`, Ausländergrenze überschritten (B-29), NaN an Spielern (B-30).
- **1b Reparatur** (17.12.2026, Zweig `t14-runde`, noch nicht online): Wertprüfung in rund 45 Eingaben nach E1.4, Absturz-Netz in `runCommand`; Regelfehler B-29 (Ausländergrenze in der Ersatzsuche, traf auch den Manager), B-31 (KI erkennt Abgänge in der Aufstellung nicht), B-32 (Notfall-Freigabe unter die Mindestbesetzung). Einzelheiten CHANGELOG.
- **1c Nachweis:** Affentest ohne Absturz, ohne Format- und NaN-Fehler; Tests grün; Fingerabdruck nur „Manager Folge“ geändert (B-29) → neue Basis (`check:full --save`). Die KI-Welt ist bitgleich, L1 bleibt gültig.
- **L1** (17.12.2026, 1 h 52 min, `docs/t14-laeufe.md`):

| Kennzahl | Ergebnis | Ampel |
|---|---|---|
| K1 Bitgleichheit | 600/600 je Liga (gleicher Startwert, mit/ohne Aufzeichnung, Web-Worker-Kopie, 1 gegen 4 Worker), Spieltag-Weg 366/366, zwei Engine-Welt-Läufe 8 × 3 zeilengleich | grün |
| K2 Abstürze, Hänger, NaN | Grenzfälle: kein Hänger, kein Absturz (Ablehnungen mit Meldung wie gewollt); Welt ohne Absturz; Affentest nach 1b ohne Absturz und NaN | grün |
| K3 Dauerprüfungen | Welt 8 × 3 ohne Befund; Affentest nach P-28 (6 Läufe) ohne Befund – O-68 beim Manager jetzt Hinweis, kein Fehler (Lösung a2) | grün (nach P-28) |
| K4 Eingaben | ≈ 45 Eingaben mit Wertprüfung, Meldung statt still (Zweig `t14-runde`) | grün (nach Deploy) |
| K5 Regel-Exploits | alle 9 Sonden „kein Exploit“ oder behoben: A-59 Playoff-Prämie nach Chance, Sonde 6 Termine je Woche in `core` und Werbedreh-Wartezeit, A-58 kein Ergebnis von außen (P-28) | grün (nach P-28, Deploy offen) |
| K6 Rauschgrenze | Siegchance ±1,22 / 0,80 / 0,52 Punkte (Spiegel, L1/L2/L3); Tore ±0,05 | Info |
| K7 Rechenzeit, Spielstand | Labor ≈ 40–45 s je 10.000 Spiele (13.12.: 24–29 s), Welt 8 × 3 ≈ 16 min, Spielstand ≈ 8 MB | Info (O-69) |

- **Exploit-Sonden (M5, am Code; Sonde 3 gerechnet):** 1 Kaufen/Verkaufen – keine Ablöse im Spiel, nur vereinslose Spieler: kein Exploit · 2 Staff entlassen/neu verpflichten – Abfindung 50 % der Restlaufzeit: kein Geldgewinn · **3 Vertragsangebote – Exploit A-59** (Playoff-Prämie ohne Chance bewertet) · 4 Ticketpreis 0/Höchstwert – Preise auf 1–500 € begrenzt, Wirkung auf Nachfrage → Schicht 6 · 5 Förderlizenz hin und zurück – offen (Regeln K-18) · 6 Zusatzaktionen – Einzelgespräch 3 je Spieler und Saison, Kurz-Lager 2 je Saison begrenzt, Rest offen · 7 Bau abbrechen – keine Eingabe zum Abbrechen; Stilllegen und Wiedereröffnen kostet Gebühr: kein Exploit · 8 Prestigebau verfallen lassen – Renovierung = ausgelassener Unterhalt + 50 %: kein Exploit · 9 Reihenwechsel im Spiel ohne Grenze – Oberfläche, → Schicht 2/10 · dazu A-58 (Testspiel-Ergebnis von außen).
- **M6 Plattform** (17.12.2026, P-28): Laptop (Windows, Stand `t14-runde` 293f05c) rechnet alle 7 Teile des Fingerabdrucks gleich wie die Cloud → K1 auch über Plattformen grün.
- **Ausgangswerte für Schicht 2** (Labor, nicht neutral): +1 Stärkepunkt 70,7–75,2 % (Spiegel), Liga-Szenario 68,1–72,6 %; Tore L1 6,45–6,59; Verlängerung 14,8–18,7 %; Einzelheiten `docs/t14-daten/L1/pruefkette-phase1.md`.
- **H1-Punkte als Paket P-28** (Wunsch Matthias 17.12.2026, Bau-Chat auf `t14-runde`, `docs/p28-bauanleitung.md`); danach Freigabe und Wechselwirkungs-Check im Runde-Chat.
- **P-28 Nacharbeit** (17.12.2026, Zweig `t14-runde`, Entscheidungen Matthias): A-59 gebaut (Prämie ab erster Playoff-Runde, `PLAYOFF_CHANCE` × 0,6); B-32 Grenze auch für die Sanierungs-Auflösung, Meldung mit Weg; O-68 Lösung a2 (Meldung, Platz als frei, Vorwarnung, Hinweis statt Fehler; echter leerer Platz → A-61); O-70 regelgerecht (nur Prüfregel); O-71 Torhüter-Tank ≥ 0; A-58 `core` rechnet selbst; Sonden 5, 9 ohne Befund, Sonde 6 behoben (Werbedreh-Erlös → A-60, Schicht 6); O-69 Laufplan neu (≈ 40 h). Nachweis: Affentest 4 × 300 (eine Liga) + 2 × 80 (alle Ligen) ohne Absturz und Befund, `check:full` Fingerabdruck gleich der Basis, M6 grün. Einzelheiten CHANGELOG „P-28 Nacharbeit H1“.
- **H1** (17.12.2026): Schicht 1 **freigegeben** (Matthias, 11:37). Wechselwirkungs-Check Q1 (Welt 8 × 6, 35 min): Dauerprüfungen ohne Befund, keine Wechselwirkung; über 6 Saisons sichtbar und schon einsortiert: Stärke-Drift +0,55 (Schicht 7), Jahresüberschuss Liga 1 4,9 % (Schicht 6), Top 4 gegen Bottom 4 86–92 % (Schicht 2/4). Deploy von Schicht 1 vorgezogen: **online seit 17.12.2026** (`main` f27650a = Stand `t14/schicht-1`; Git-Tags sind über den Zugang des Chats gesperrt, daher Commit-Kennung; Rücksprung `release/v1.51`).

## Schicht 2 – Einzelspiel (entschieden 16.12.2026)

> **Stand 17.12.2026:** Nacht 1 vorbereitet (`docs/t14-laufplan.md`). Deploy der Korrekturen des UI-Chats (Schicht 9) nach H2 (Matthias 17.12.2026).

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
- **2b Taktik:** einebnen (B22), tote Wahlen (B23), Eingespieltheit über 90 (B24, Rest O-50), Offenheit und Bilanz der Spielstile gegen DEL (O-76).
- **2c Stärkekurve:** Favorit +1/+3, Abnahmetest Abwehr (B21 nachprüfen).
- **2d Torniveau und Spielbild:** zuletzt, weil `THR` heikel ist (B15) und 2b das Torniveau verschiebt.

### 1 Fragen

- **2a:** Welche Werte wirken groß, klein oder gar nicht, je Position? Passt das zur Eishockey-Logik?
- **2b:** Gibt es eine Taktik oder Kombination, die immer gewinnt? Welche Wahl bleibt ohne Folge? Verschiebt ein Spielstil Tore für und gegen in DEL-Größe (offen/geschlossen), ohne die Bilanz zu kaufen?
- **2c:** Wie stark entscheidet die Kaderstärke ein Spiel? Kann die Abwehr ein Spiel gewinnen?
- **2d:** Sieht ein Spiel aus wie DEL? Gemeint sind Torzahl, Spannung, Verlängerung, Heimvorteil und Überzahl.

### 2 Kennzahlen und Zielwerte

- **Vorhanden** (`analyse.ts`): Tore, 10+, Verlängerung, Heim, Ein-Tor, 3+, Fangquote, Torhüterwechsel, 6+ Gegentore, p1, p3.
- **Neu:**
  - Einfluss je Spielwert (2a);
  - beste Option und Kombination gegen den Standard (2b);
  - je Spielstil gegen eine gemischte Liga: Offenheit (Tore für + gegen) und Bilanz (für − gegen) (2b, O-76);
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
| M2a-1 Spielerwerte Sturm (22 Werte) + Torhüter (7 Werte); Stufen ±10 %, ±1 Streuung, ×0,5, ×2, Extrem | ≈ 175 Varianten × 10.000 Spiele | ≈ 1 h 15 |
| M2a-2 Spielerwerte Abwehr (22 Werte) + Plätze (M8a) | ≈ 170 Varianten × 10.000 Spiele | ≈ 1 h 15 |
| M2b-1/-2 Taktik-Matrizen wie Phase 4, in zwei Hälften | je ≈ 2,2 Mio. Spiele | je ≈ 1 h 30 |
| M2b-3 Einstellrunden Taktik (je Lauf 2 Runden) | je ≈ 1 Mio. | je ≈ 40 min |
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
  - **E2.7** (Matthias 17.12.2026, nach Nacht 1): Das Soll gilt als **Rangfolge**, nicht als feste Punktzahl. Nachgestellt wird durch **Umverteilen** der vorhandenen Wirkung (Werte ohne Soll-Wirkung geben ab, große Werte bekommen), nicht durch mehr Gesamtwirkung; die Stärkekurve bleibt über `K` steuerbar. Die Klassen gelten als **Anteil an der Summe der Wirkungen** der Position: groß ≥ 1/10, klein 1/30–1/10, kein darunter (Ist Nacht 1: Sturm 23,6 · Abwehr 9,2 · Torhüter 7,5 Punkte). Befund und Ursachen: `t14-daten/L2-L3/ist-gegen-soll.md`, `ursachen.md`.
  - **E2.8** (Matthias 17.12.2026): Statt nur Zahlen nachzustellen, wird die Engine umgebaut: Primärwerte im Zweikampf, Kopf-/Charakterwerte als Modifikatoren, eigene Aufgaben; eine Rechenart mit einem Stärkeregler `K` und eine Wirkungskarte je Wert (Paket **P-29**, `docs/p29-bauanleitung.md`). Schicht 2a pausiert bis dahin; Nacht 1 dient als Messung „vorher“ und wird danach mit den gleichen Variantenlisten wiederholt.
  - **E2.9** (Matthias 18.12.2026, 07:10): Nach P-29 erst herantasten statt groß messen. Nacht 1b rechnet nur den Sturm-Teil (L2a) als breite Gegenprobe der Wirkungskarte; Torhüter, Abwehr und Plätze entfallen (Listen auf dem Laptop als `*.voll.json` gesichert). Danach Schleife: Änderung → Wirkungskarte (Cloud, Sekunden) → bei Zweifel kleine Probe (`wirkungskarte-probe.ts`, Cloud, Minuten); eine große Messung erst zum Einfrieren von Schicht 2a.
  - **E2.10** (Matthias 18.12.2026): **Pass öffnet den Schuss.** Nach gewonnener Pass-Szene (Querpass, Pass in den Slot, Pass an die blaue Linie) zählt der Passgeber mit Passen (Mod. Spielintelligenz) zur Hälfte in der Bedrängnis des Schützen (`DUELS.PASS_OPEN` 0,5). Passen im Kreisen nicht. Karte: Passen Sturm 2,7 → 5,9 %, Abwehr 4,3 → 6,3 % (Soll groß ≥ 10 % bleibt offen). Gebaut auf `t14-runde`.
  - **E2.11** (Matthias 18.12.2026): Soll Bully Sturm groß → klein (Bully nur Scheibenbesitz, nur Center; bleibt als Anteil unter 3,3 %, hingenommen). Bedrängnis Schütze (`press.att`) Puckführung 0,4 · Beweglichkeit 0,3 · Laufen 0,3 (vorher 0,5 · 0,5): Karte Laufen 8,1 → 11,5 %, Beweglichkeit 9,0 → 6,8 %. Gebaut auf `t14-runde`.
  - **E2.12** (Matthias 18.12.2026): Bedrängnis Deckender (`press.def`) Stellungsspiel 0,4 · Stockcheck 0,3 · Körpercheck 0,3 (vorher 0,6 · 0,4). Karte: Sturm Stellungsspiel 10,3 → 7,9 % (klein), Körpercheck 1,7 → 5,2 %; Abwehr Stellungsspiel 21,5 → 17,0 %, Stockcheck 13,8 → 11,5 %, Körpercheck 1,7 → 8,6 %. Gebaut auf `t14-runde`.
  - **E2.13** (Matthias 18.12.2026): Blockduell im Maßstab der Torchance (`K_G` statt `K`). Karte: Schüsse blocken Abwehr 0,6 → 1,4 % (Soll groß, bleibt deutlich darunter – Block verhindert nur einen Schuss von ≈ 0,06 Toren). Gebaut auf `t14-runde`.
  - **E2.14** (Matthias 18.12.2026): Torhüter – Abpraller-Duell im Maßstab `K_G`; nach Quer-/Slotpass Reflexe 0,55 · Beweglichkeit 0,2 · Seite 0,25, Nachschuss Reflexe 0,6 · Beweglichkeit 0,2 · Seite 0,2. Karte: Abpraller 3,8 → 10,0 %, Beweglichkeit 11,9 → 6,5 %; alle Torhüterwerte im Soll. Gebaut auf `t14-runde`.
  - **E2.15** (Matthias 18.12.2026): Passen nachgezogen – `PASS_OPEN` 0,6; Kreisen Puckführung 0,3 · Beweglichkeit 0,2 · Laufen 0,2 · Passen 0,3. Karte: Passen Sturm 7,1 %, Abwehr 6,4 %; Puckführung Sturm 9,0 % (Trade-off). Gebaut auf `t14-runde`.
  - **E2.16** (Matthias 18.12.2026): **Schicht 2a vorläufig „OK“, nicht eingefroren.** Stand `t14-runde` bac62e9, belegt durch die Wirkungskarte und Teilmessungen (Nacht 1b Sturm, Probe 1, Probe 2). Bekannte Reste: Passen (Sturm ≈ 8–9 % gemessen, Abwehr 6 %), Puckführung/Schussgenauigkeit Sturm knapp unter groß, Abwehr Spielintelligenz/Körpercheck knapp, Abwehr Schussgenauigkeit zu groß (Karte), Schüsse blocken, Ausdauer (→ Schicht 3, O-73), Bully hingenommen. Eingefroren wird erst Schicht 2 als Ganzes (2a–2d) nach einer vollständigen Messung aller Werte; dann auch `simlab eichen` und `check:full --save`.
  - **E2.17** (Matthias 18.12.2026, ersetzt das Taktik-Ziel aus E2.4): **Stein-Schere-Papier statt Einebnen.** Eine Taktik darf den Standard deutlich schlagen – sonst wären die Entscheidungen des Trainers wirkungslos. Geprüft wird in einer Kreuztabelle (Angriffswahl gegen die Abwehrwahl, die ihr begegnet): (1) kein Allesbesieger – jede Option hat mindestens einen Konter unter 50 %; (2) kein Totalausfall – keine Option verliert gegen alles; (3) Vorteil je Zelle höchstens ± 8 Punkte Siegchance (halber Wert von +1 Stärkepunkt ≈ 16); (4) Torniveau getrennt in 2d. Paare: Aufbau × Forecheck-System und -Intensität, Einstieg × Gap und Forecheck-System, Angriffszone × Abwehrzone, Überzahl × Unterzahl, Tempo × Tempo, Härte × Härte. Erst Kurzlauf (1.000 Spiele je Zelle) für ein Gefühl.
  - **E2.18** (Matthias 18.12.2026): Konter eingebaut – Manndeckung gegen das Spiel über die blaue Linie (`K08_DZ_SC.man.linie` 0,2), Tempo gegen aggressiven Forecheck im Aufbau (`K08.TEMPO_FC`), Über-/Unterzahl-Formationen stärker gespreizt (`ST_MASTERY` 1,5). Einstieg gegen Gap bleibt. Härte = mehr gewonnene Zweikämpfe gegen mehr Strafen (so gewollt, wirkt schon).
  - **E2.19** (Matthias 18.12.2026): Taktik wirkt über zwei Wege – die Formation selbst (feste Vorteile der Tabellen) und die provozierten Duelle, die zum Kader passen. Zielbild etwa **50/50**; so kann ein bei den Werten unterlegener Gegner über die Taktik ausgleichen (Obergrenze je Zelle ± 8 nach E2.17). Prüfung des Kader-Anteils: Messung „Kader-Profil gegen Taktik“ in 2b.
  - **E2.20** (Matthias 18.12.2026): **Passiver Forecheck kontert den Steilpass** (`K08.BO_INT.stretch.passive` +0,45; Kreuztabelle 2: Steilpass gegen passiv 60 %). Vorgehen Schicht 2b Schritt für Schritt: erst die reine Kreuztabelle kalibrieren, danach die Wechselwirkung mit den Kadern (E2.19).
  - **E2.21** (Matthias 18.12.2026): Tempo gegen aggressiven Forecheck gespreizt (`TEMPO_FC` langsam +0,3, hoch −0,3) – Kette langsam > hoch > aggressiv > langsam; passiver Forecheck macht die neutrale Zone dicht (`NZ_INT` passiv +0,2, aggressiv −0,2 auf den Einstieg des Gegners).
  - **E2.22** (Matthias 18.12.2026): **Schicht 2b vorläufig „OK“** (Stand `t14-runde` fb59c69): Kreuztabelle nach Stein-Schere-Papier, Grenzzellen Steilpass/2-1-2 59 % und Slot/Mann 58 % in der Schlussmessung prüfen. Kader gegen Taktik: Angriffszone ≈ 50/50; Spielaufbau und Tempoteam bleiben bis P-11 (A-63). Weiter mit 2c/2d.
  - **E2.23** (Matthias 18.12.2026): Torniveau über die Spielzeit je Spielzug – `K08.TSCALE` 0,9 → 1,0 (weniger Spielzüge, Schüsse 31 → 28). Liga 1: 5,92 Tore, Verlängerung 19,9 %, 1 Tor Unterschied 41,7 %, 10+ 8,5 %; Liga 2/3 jetzt knapp unter dem Torziel.
  - **E2.24** (Matthias 18.12.2026): Kein Parameter nur für eine Liga. Modifikatoren zählen gegen das **eigene Niveau des Spielers** (Durchschnitt seiner Primärwerte) statt gegen den festen Nullpunkt 140, der in tiefen Ligen wie ein versteckter Liga-Parameter wirkte. Danach verhalten sich alle drei Ligen gleich (Tore 5,9–6,1, Schüsse ≈ 28, +1 Stärkepunkt 63–64 %).
  - **E2.25** (Matthias 18.12.2026): Abseits ebenfalls gegen das eigene Niveau des Puckführers statt fester 140 (`t14-runde` 3eab43b). Damit hängt keine Duellrechnung mehr am Liga-Niveau; nur der Aussetzer des Torhüters nutzt noch den festen Bezug (dort konstant, ohne Spielerwert).
  - **E2.26** (Matthias 18.12.2026): Torniveau 5,7–6,4 je Spiel ist in allen Ligen in Ordnung; kein weiterer Eingriff über die Spielzeit. **Korrektur (Matthias 18.12.2026, 21:08):** 10+-Ziel bleibt bei höchstens 7 % (Liga 1) bzw. 8 % – heute 3–4 Punkte zu viele, bei passender Torzahl. Gesucht ist ein Hebel gegen die Streuung, nicht gegen das Torniveau.
  - **E2.27** (Matthias 18.12.2026): Stärkekurve 63–64 % (Ziel 64–66) wird nicht über die Engine nachgezogen. Ursache ist die Anzeige (`OVERALL_W` zählt Kopfwerte absolut, die Engine seit E2.24 gegen das eigene Niveau). Lösung in Schicht 8 (Leitplanke „Summe stimmt“), danach Kurve neu messen. Bis dahin gilt die Kurve als „gegen die alte Anzeige gemessen“.
  - **E2.28** (Matthias 18.12.2026): Spielstand-Effekt – wer mit 3+ Toren führt, spielt langsames Tempo und nimmt Einsatz nur im Angriff heraus, die Abwehr bleibt voll; das Anrennen des Zurückliegenden bleibt („soll Spaß machen“). Liga 1: 10+ 10,9 → 8,9 %, Verlängerung 20,1 %, 1 Tor Unterschied 43,9 % (`t14-runde` 16ebeb2, Daten `t14-daten/L2c/hebel1.md`). **O-73** war ein Messfehler im Test (totes Feld `condition.fitness`), erledigt. Strafen `PEN` 0,0145: 6,9 Strafminuten je Team. 10+ bleibt knapp über dem Ziel (8,9 gegen 7 %) → mit E2.5 (DEL-Werte) prüfen.
  - **E2.5 erledigt** (Matthias 18.12.2026): DEL-Bänder in einem anderen Chat bestätigt; die Zielwerte bleiben, wie sie sind.
  - **E2.29** (Matthias 18.12.2026, O-50): Deckel der Abwehrform und der Falle (1,2) entfernt – griffen ab Eingespieltheit 88, in gespielten Saisons bei allen Teams (89–97), Taktikfuchs ohne Wirkung. Skala gestreckt (`FAM_DZ_SPAN`, `TRAP_SPAN` 40 → 44): Eingespieltheit 93 = 1,2 wie bisher. Prüfung im gebündelten Lauf.
  - **E2.30** (Matthias 18.12.2026, 22:16): 10+-Spiele akzeptiert, Ziel höchstens 10 % in allen Ligen (heute ≈ 9 %). Bully mit kleiner Wirkung akzeptiert (E2.13). Beides kein offener Rest mehr.
  - **E2.31** (Matthias 19.12.2026): Abwehr und Torhüter schlank gemessen (`t14-daten/L2c/abwehr-tw.md`, Karte–Messung r = 0,77 / 0,89, Spitze stimmt). Blocken: in der Bedrängnis `press.def` je 0,25 Stellungsspiel, Stockcheck, Körpercheck, Blocken (Karte Abwehr-Blocken 1,4 → 6,9 %), Soll Abwehr-Blocken groß → klein. Torhüter-Nervenstärke `M_G` 0,6 → 0,3 (gemessen 11 %, die Karte unterschätzt sie ≈ × 2; erwartet ≈ 5 %). Prüfung im gebündelten Lauf (`t14-runde` a7f23d7).
  - **E2.32** (Matthias 19.12.2026): Bündellauf ausgewertet (`t14-daten/L2d/buendel.md`): Ligen im Ziel, Taktik ±0,5 Tore (O-76 erledigt), B21 52,1 %, Kopfspieler ohne Lücke, Spitzenwerte aller Positionen wie Soll. Trap-Systeme (leftWingLock, 1-3-1) hatten keinen Konter → `K08.TRAP_DUMP` −0,1 → −1,0: Dump and Chase schlägt die Trap (54,4 / 55,6 %), sonst ohne Wirkung. Nebenwirkung Liga 1: Tore 6,12 → 6,24, 10+ 9,7 → 10,2 % (Grenze 10).
  - **E2.33 Schicht 2 eingefroren** (Matthias 19.12.2026, `t14-runde` 0c982e1): Würfeltabelle neu geeicht (+1 Stärkepunkt 61,5 / 59,8 / 60,8 %), `check:full --save` grün (688 Tests, neue Fingerabdruck- und Kennzahlen-Basis). Bewusste Reste: Stärkekurve über die Anzeige (Schicht 8), Schlusslicht Liga 1 (O-60, Schicht 4), Verlängerung Münzwurf (B16, P-11). Neu für Schicht 3: Welt hat weniger Tore als das neutrale Labor (O-79, Kennzahlen 2,78 je Team); Auslastung Liga 1 87 % (Schicht 6).
  - **E2.34** (Matthias 19.12.2026): Zielen auf die schwächere Torhüterseite (`K08.AIM`) zählt gegen das eigene Niveau des Schützen statt gegen den festen Bezug 140 (`K08.ATTR_REF` entfällt); Zahlen aus `play.ts` nach `config/k08.ts` (`t14-runde` 5baa9d9). Wirkung im Standardbericht Schicht 2.
  - **E2.35** (Matthias 19.12.2026): Stärkekurve wird in Schicht 2 gelöst (statt Schicht 3, E8.5): `DUELS.K` 0,028 → 0,035 und `K_G` 0,08 → 0,10 (×1,25). Labor +1 Punkt ≈ 65 % (L1/L3), Nebenwirkungen klein (`t14-daten/S2std/k-szenarien.md`). Rückfall ×1,20, falls im gemeinsamen Welt-Lauf verschiedene Meister < 4 oder Top 4 > 80 %. Schicht 8 rechnet danach Karte und Gewichte neu.
  - **E2.36** (Matthias 19.12.2026) Schuss-Kette: `BLOCK` 0,12 → 0,135, `COUNT_XG` 0,075 → 0,05 (nur Zählung, DEL zählt jeden Schuss). Mehr ungefährliche Schüsse (`THR` −0,01/−0,02 mit `SHOT_BASE` für gleiche Tore) als Variante im gemeinsamen Lauf; Rückfall: Band Schüsse aufs Tor L2/L3 auf DEL-Band.
  - **E2.37** (Matthias 19.12.2026) Punkte-Kette: neue Stellschrauben `K08.D_SHOOT_IN` 0,3 (Verteidiger schießt außerhalb des Linienspiels, vorher feste 0,5) und `K08.ENTRY_CHAIN` 2 (Spielaufbau bleibt für Vorlagen in der Kette, vorher fest 1). Varianten 0,4 bzw. 1.
  - **E2.38** (Matthias 19.12.2026) Bullys: `FREEZE` 0,3 → 0,4; `PUCK_STOP` 0,09 als Variante; `ICING` bleibt (Aufbau in 2b geeicht).
  - **E2.39** (Matthias 19.12.2026) Eiszeit: Anteile nach `config/engine.ts` `LINEUP.SHARES`, standard Sturm 0,31/0,29/0,23/0,17; Verteidiger 0,38/0,34/0,28 als Variante. Mediane strukturell ohne Ziel (12 F/6 D je Spiel, DEL oft 13/7) → I-Eintrag 13. Stürmer/7. Verteidiger.
  - **E2.40** (Matthias 19.12.2026) Überzahl: `PP_ADV` 0,10 → 0,12; `PEN` 0,0154 als Variante. Kleine Strafen bleiben gelb: es fehlen gleichzeitige Strafen (4 gegen 4) → I-Eintrag, neue Mechanik.
  - **E2.41** (Matthias 19.12.2026, gemeinsamer Lauf S2b): übernommen `PUCK_STOP` 0,09 (Bullys 59) und Verteidigeranteile 0,38/0,34/0,28 (Top-3 25,6 min); verworfen `THR`-Varianten (10+ steigt), `PEN` 0,0154, `K` ×1,20, `D_SHOOT_IN` 0,4. Ergebnistabelle `t14-daten/S2b/ergebnis.md`.
  - **E2.42** (Matthias 19.12.2026): Scorer-Spitze Liga 1 (Top 10 62, 50+ 14, 20+ 22) zu hoch, Liga 2/3 im Band – Engine rechnet in allen Ligen gleich, Ursache vermutlich Kaderverteilung Liga 1 → Befund akzeptiert, **Schicht 4/5** prüft (Zeile in deren Abdeckungsliste, O-Eintrag). Überzahl-Einheiten 0,6/0,4 nur nach `config/` (Umbau).
  - **E2.43** (Matthias 19.12.2026): Ballkette für Vorlagen läuft im Besitz weiter (`keepChain`): Aufbau und zurückeroberter Einwurf hängen an statt zurückzusetzen; Vorlagen 1,57 → 1,60–1,61. Gilt auch im Live-Spiel.
  - **E2.44** (Matthias 19.12.2026): `MISS` 0,37 → 0,33, `SHOT_BASE` 0,06 → 0,055, `PUCK_STOP` 0,09 → 0,08 (Schnellprüfung 4 Welten × 1 Saison, dann Abrundung): Schüsse aufs Tor 28 → 29,5–29,7, Schussquote 10,9 → 10,3–10,6 %, Fangquote 89,5 → 89,9–90,1 %, Bullys 59.
  - **E2.45** (Matthias 19.12.2026): **Schicht 2 freigegeben** mit Abschlusslauf `t14-daten/S2final/ergebnis.md` (Stand d08d464, Basen 632c392, `check:full` grün, Würfeltabelle neu geeicht). Gelbe Zeilen bewusst akzeptiert (10+ L1/L2, Fangquote, Schüsse aufs Tor/Blocks L2/L3, Vorlagen, PP-Anteil L1, Torjäger, Top 4 L1). Nicht gelöst: Scorer-Spitze L1 → Schicht 4/5 (O-83), kleine Strafen → I-61, B-34 → Schicht 8 Teil 2. Kreuztabelle 5 (`L2b/kreuz5.md`): Stein-Schere-Papier erhalten, Grenzzellen 58/59 % wie zuvor.
  - **Deploy Schicht 2** (Matthias 19.12.2026): online 07:45 (`main` 9ee2407, Rücksprung `release/v1.52`); Abbau Schalter `P29` (A-62) online 08:45 (`main` b77d1b9, Rücksprung `release/v1.53`, Fingerabdruck gleich). Weiter mit Schicht 8 Teil 1 nach dem Deploy des UI-Chats.
  - **Wechselwirkungs-Check Q2** (19.12.2026, Welt 8 × 6, `docs/t14-daten/Q2/`): ohne Befund, keine Wechselwirkung in Wirtschaft, Zuschauern, Jugend und Drift. Spielbild der Welt jetzt im Ziel (vorher rot: 10+ L1 11,4 → 7,9 %, Verlängerung 17 → 21 %, 1 Tor Unterschied 36 → 44 %, 3+ Tore 45 → 34 %, Top 4 gegen Bottom 4 92 → 75 %, Erster minus Letzter 2,0 → 1,2 P/Sp.). Stärkekurve an der Anzeige 60–62 % (Ziel 64–66, Schicht 8). Neu gelb: Fangquote 90,0 % (Ziel 90,2–91) → Schicht 8/3. O-79 entschärft: Tore der Welt L1 5,83 im Ziel.
- **E2.4 Taktik:**
  - Keine Option mehr als +1,5 Punkte über dem Standard, die beste Kombination höchstens +3 (heute +15,2).
  - Konter über Kreuz bleiben.
  - Tote Wahlen bleiben für R-1 stehen; P-11 ordnet sie neu.
  - Den Deckel `FAM_DZ_MAX`/`TRAP_MAX` ohne Deckel messen. Wird es ohne ihn nicht absurd, fällt er weg (keine Hilfsgröße).
  - **Spielstile gegen DEL (O-76, Vorschlag, mit Matthias festlegen):** Ein Stil verschiebt die Tore je Spiel (für + gegen) gegenüber Standard um höchstens ≈ ±0,3–0,5 (DEL: echte Streuung der Offenheit ≈ 0,2–0,3; heute 5,3–7,0) und bringt gegen eine gemischte Liga höchstens ≈ ±0,1 Tore Bilanz (heute −0,39 Schnell bis +0,21 Offensiv). Offen und geschlossen soll es geben, Vorteile nur gegen passende Gegner. Messen mit Standard-Taktik als Basis bzw. ≥ 8 Welten, weil die zugelosten Stile das Torniveau einer Liga verschieben. Daten: `t14-daten/taktik/spielstile-gegen-del.md`.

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
  - B22, B23, B24, O-43, O-42, O-76;
  - Rest von O-50;
  - Labor-Teil von O-51;
  - O-60 (2c, dazu 4);
  - T-12 Phase 8 (Nachprüfung P-26).
- **Weiter nach Schicht 3:** Saison-Teil von O-51, O-45 (Würfeltabelle), O-56, A-54.
- **Bleibt bei P-11:** B16 (Verlängerung als Münzwurf).

### Reihenfolge der Schichten (E2.6)

Die Marktpreise hängen an der angezeigten Stärke. Deshalb läuft **Schicht 8 Anzeige direkt nach Schicht 2**: Sie braucht nur die Wirkung je Wert aus 2a. Die Nummern bleiben, damit die Verweise im Backlog stimmen.

**Ausführung:** 1 → 2 → 8 → 3 → 4 → 5 → 6 → 7 → 11 → Engine Freeze. Schicht 9 läuft daneben; Schicht 10 wandert in T-17 (Matthias 01.01.2027).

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
| K8.6 | ~~Siegquote je Stufe der Vorschau~~ | entfällt (E3.11, 19.12.2026): Favorit = stärkerer Kader, nominell | – | – |

**Begründung K8.5:** Schnäppchen sind gewollt, ein ganzer Spielertyp, der alle anderen ersetzt, nicht. Auch echte Ligen haben unterschätzte Typen, aber keine, die alle anderen ersetzen.

### 3 Messung

Die Anzeige ändert die Engine nicht, deshalb wird das meiste gerechnet statt simuliert.

| Lauf | Wozu | Wie | Dauer |
|---|---|---|---|
| M8a Plätze | K8.4 | Varianten wie T-12 Phase 3 B/C, **in die Kette von M2a gehängt** | Laptop + 20 min |
| M8b Anzeige gegen Wirkung | K8.1–K8.3 | aus M2a; nach jedem Vorschlag für neue Gewichte neu rechnen | Cloud, Sekunden |
| M8c Preis je Spielertyp | K8.5 | am Standbild (Start, nach Saison 2 aus dem Rauchlauf von Schicht 1): Marktgehalt gegen Wirkung (Werte × Wirkung je Wert aus 2a) je Typ; neues kleines Skript | Cloud, Minuten |
| M8d Gegenprobe Stärkekurve | Nebenwirkung | p1/p3 im Labor neu, weil sich Auto-Aufstellung und Maßstab ändern | Laptop ≈ 20 min |
| ~~M8e Vorschau (Teil 2)~~ | K8.6 | entfällt (E3.11) | – |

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

### Ergebnis Teil 1 (läuft, 19.12.2026)

**Ausgangslage M8b** (Cloud, `scripts/t14-anzeige.ts`; Wirkung = Bündellauf ±1 Streuung, Anzeige = Verschiebung `teamStrength` × 11,5 Punkte je Stärkepunkt; Liga 1, Startwelten 2026–2029): Summe aller Positionen 1,02 ✓, aber Sturm 0,83, Abwehr 1,43, Torhüter 1,26. Je Wert grobe Verstöße: Sturm Einsatz zählt am meisten (≈ 22 % der Anzeige) bei Wirkung 0, Spielintelligenz 0,21, Kraft 0,10, Passen 0,18, Körper-/Stockcheck 0, Beweglichkeit 3,2; Abwehr Einsatz und Nervenstärke 0; Torhüter Beweglichkeit und Abpraller 0, Fang-/Stockhand zählen ohne Wirkung.

**Befund zu E2.27:** Die Labor-Stärkekurve hängt nicht an den Anzeige-Gewichten – sie wird gemessen, indem alle Werte gleich angehoben werden (Faktor für +1 Stärkepunkt mit/ohne Kopfwerte in der Anzeige 1,0764 / 1,0772). Die Gewichte wirken nur in der Welt (ungleiche Kader: trifft die Favoritenanzeige?).

- **E8.2** (Matthias 19.12.2026) **Grundstärke = einfache Formel aus der Wirkungskarte:** Gewicht = Anteil des Werts an der Wirkung der Position in % ÷ 10, alle Gewichte neu (Spielstände egal). Die reale Stärke (Form, Moral, Fitness) kommt aus der Simulation. Karte dafür erweitert: Center und Flügel getrennt (`KARTE_CW=1` → `t14-daten/wirkungskarte-cw.json`), 3.000 Spiele, **Disziplin** über Strafen × Tore je Überzahl (Karte Sturm 5,0 % / Abwehr 8,5 %, gemessen 5,2 / 10,7 %). Ausdauer zählt nicht (Tank = Zustand). Ergebnis: innerhalb jeder Position alle großen/kleinen Werte bei halb bis doppelt, außer Kraft Sturm 0,41 und Einsatz Abwehr 0,29 (beide im Messrauschen, Karte klein). Rangfolge je Position fast gleich (Spearman 0,986–0,996), höchstens 1,1 Stärkepunkte Verschiebung; Ø Gesamtstärke Flügel −0,24, Center −0,15, Abwehr −0,10, Torhüter +0,07.
- **E8.3** (Matthias 19.12.2026) **Anteile in der Mannschaftsstärke aus der Karte:** Torhüter `TEAM_GOALIE_SHARE` 0,17 → 0,13, Verteidiger neu `TEAM_DEF_SHARE` 0,33 der Feldspieler (vorher fest 40 % nach Kopfzahl). M8b danach: Sturm 0,95 ✓, Torhüter 0,98 ✓, Abwehr 1,25 (Messrauschen ± 2,6 Punkte bei 5,5) → Gegenprobe M8a.
- **E8.4** (Matthias 19.12.2026) **Center bleibt Two-Way-Center:** Spielintelligenz und Passen zählen beim Center weniger als beim Flügel, weil er zusätzlich Bullys nimmt und in der eigenen Zone deckt (Abwehr-Szenen ≈ 6× so oft wie ein Flügel); je Spieler wirken sie gleich viel (0,012 / 0,013). Angriffsszenen bekommt der Beste der drei Stürmer (`pickRole`), der Center spielt den Slotpass in 29 % der Fälle (je Flügel 35 %). Playmaker-Rolle für den Center → A-65 (P-11); danach Karte und Gewichte neu (Sekunden).
- **E8.5** (Matthias 19.12.2026) Stärkekurve (Labor 61,5 %, Welt an der Anzeige 60–62 % laut Q2) wird in **Schicht 3** entschieden: erst Welt-p1 mit der neuen Anzeige messen, dann nur falls nötig `K`.

Gebaut auf `t14-runde` 43a675b (alle Tests grün; Test A-58 prüft jetzt in der Hauptrunde, am Tag 60 war der Manager-Verein schon aus den Playoffs).

- **E8.6** (Matthias 19.12.2026) **M8a und M8d entfallen:** Die Karte ist die Grundlage (E8.2), M8a wäre nur Gegenprobe; die Labor-Kurve hängt nicht an den Gewichten, die Kurve entscheidet Schicht 3 (E8.5). Gegenprobe der Plätze läuft bei Bedarf im Welt-Lauf von Schicht 3 mit.
- **Würfeltabelle** neu geeicht (Cloud, `t14-runde` ec0be89; nur Mess-Werkzeug, das Spiel rechnet immer mit der Engine): +1 Stärkepunkt an Kadern von Spieltag 39 Liga 1/2/3 61,5 → 62,5 %, 59,8 → 60,7 %, 60,8 → 61,9 % – die neue Anzeige sagt den Sieger besser voraus.
- **M8c Preis je Spielertyp (K8.5)** (Cloud, `scripts/t14-preis.ts`, 2 Welten, Start und nach 1 Saison): Stürmer gegen Verteidiger 0,96–1,12 ✓; **Torhüter 1,5–2,3× Wirkung je €** ✗ (Stammtorhüter = 13 % der Mannschaft, Feldspieler ≈ 5 %, Preis bei gleicher Anzeige etwa gleich).
- **E8.7** (Matthias 19.12.2026) Torhüter-Preis wird im **Markt in Schicht 5** gelöst (Gehalt/Nachfrage nach Wirkung je Position), nicht in der Anzeige (E8.1) → **O-80**.
- **Freigabe Teil 1** (Matthias 19.12.2026): Gewichte aus der Karte, Anteile 58/29/13, Eichung. **Eingefroren** (`t14-runde` 341cb09): `check:full --save` grün (688 Tests, neue Fingerabdruck- und Kennzahlen-Basis; einzige Kennzahl außerhalb: Auslastung Liga 1 86,7 %, wie vorher → Schicht 6). Git-Tag `t14/schicht-8` konnte nicht gepusht werden (Server 403), Bezug ist der Commit. Offen: Q-Check nach Schicht 8, Deploy (gebündelt nach 2 + 8). Teil 2 (Vorschau) mit Schicht 3. **Pausiert** (Matthias 19.12.2026, 11:00): zurück nach Schicht 2 (Nachtrag). Danach weiter mit Schicht 8: Ändert der Nachtrag die Engine, Wirkungskarte und Gewichte neu rechnen (`KARTE_CW=1 pnpm tsx scripts/wirkungskarte.ts 3000 1`, dann `scripts/t14-gewichte.ts`, Sekunden), `simlab eichen`, dann Q-Check.
- **Nach Schicht 2 (online 19.12.2026, `main` 0181560):** Schicht 8 Teil 1 ist mit online gegangen. Der Q-Check entfällt: Der Abschlusslauf von Schicht 2 (`t14-daten/S2final/ergebnis.md`, 4 × 6) lief schon mit den neuen Gewichten – Siegchance +1 Stärkepunkt an der Anzeige (Welt) 64,4 / 63,2 / 65,3 %, +3 85,6 / 83,4 / 86,9 % (vorher 60–62 %).
- **E8.8** (Matthias 19.12.2026): Karte auf der Engine nach Schicht 2 neu gerechnet (Cloud): Gewichte verschieben sich wenig (größte: Abwehr Schussgenauigkeit 0,62 → 0,44, Antizipation 0,97 → 1,10, Blocken 0,63 → 0,75; Flügel Schussgenauigkeit 0,89 → 1,00), Spieler ≤ 0,3 Stärkepunkte, Rangfolge gleich (0,999–1,000); Torhüter 13 %, Abwehr 33 → 31 %. **Nachzug erst am Ende von T-14** (einmal nach allen Engine-Änderungen, Schicht 11) → A-70. Bis dahin gelten die Gewichte vom 19.12. vormittags.
- **Schicht 8 Teil 1 abgeschlossen.** Offen: Torhüter-Preis → Schicht 5 (O-80); Teil 2 (Vorschau, B-34) mit Schicht 3; Nachzug A-70.

---

## Schicht 3 – Zustand (entschieden 16.12.2026)

**Ausgangslage:**
- P-22: Moral führt, dann Form und Chemie, Fitness wie vorher. Top gegen normal ≈ 1,25 Stärkepunkte, top gegen schwach ≈ 2,5.
- P-25: Fitness = Kondition × Frische, Zielwerte in `analyse.ts`.
- P-12: Moral über Kabine und Ruhe im Verein, Zielwerte R21/R23 beschlossen, aber nicht in `analyse.ts`.
- Schicht 3 ist die erste Schicht mit ganzen Saisons. Hier zeigt sich der Abstand nominell/real (E2.2).

### 1 Fragen

1. **Größe:** Wirkt der Zustand je Größe wie geplant?
2. **Verteilung:** Ist der Top-Zustand selten? Pendelt die Moral?
3. **Abstand nominell/real:** Wie groß, woher (Zustand oder Engine)? Daraus folgt das Labor-Ziel aus E2.2.
4. **Spiralen:** Gibt es Abwärtsspiralen ohne Ausweg (O-52, O-53)? Wie sind Kippen (R21) und Euphorie (R23)? Wie sieht es mit und ohne P-12 aus?
5. **Belastung:** Lohnt Steuerung? Vielspieler (O-59), Staff-Skala (O-61), Tank (A-54).
6. **Würfeltabelle:** Rechnet sie wie die Engine (O-45)? Eichung hier.
7. **Spielbild in der Welt:** Welcher Teil der Abweichungen (O-56) kommt aus dem Zustand?
8. **Vorschau:** Schicht 8, Teil 2.

### 2 Kennzahlen (Richtwerte)

| Nr. | Kennzahl | Richtwert | Herkunft |
|---|---|---|---|
| K3.1 | Wirkung je Größe, top gegen normal | Moral 0,36 · Form 0,24 · Chemie 0,24 · Fitness 0,16 · Torhüter 0,25; Summe 1,1–1,4; je Größe ±30 %; Moral bleibt die größte | P-22 E1/E2 |
| K3.2 | Top gegen schwach | 2,0–3,0 | P-22 E1 |
| K3.3 | Team-Spieltage mit Top-Zustand (Fitness und Moral oben) | ≤ 10 % | neu, P-22 „Top ist selten“ |
| K3.4 | Kabinenstimmung, Extreme > +80 / < −80 | ≤ 5 % der Team-Wochen | R21 |
| K3.5 | Beziehungen, Fanlieblinge, Events | R21 (einige Freundschaften, 1–2 Feindschaften, 0–2 beste Freunde; 0–2 Fanlieblinge; 1–3 Events im Monat) | R21 |
| K3.6 | **Abstand p1 real (Welt) minus nominell (Labor neutral)** | **2–4 Punkte** → Labor-Ziel = 66–68 minus Abstand (bei 3: 63–65 %) | neu |
| K3.7 | Woher der Abstand kommt (Zustand gegen Saisonverlauf) | nur Information | O-51 |
| K3.8 | Kippende Vereine je Liga und Saison | 1–2; gut gebaute < 10 %; > 70 % bis zur nächsten Saison zurück | R21 |
| K3.9 | Euphorie | kommt vor, hält selten eine ganze Saison | R23 |
| K3.10 | Längste Niederlagenserie je Liga und Saison | ≤ 15 (DEL-Recherche) | neu, O-52 |
| K3.11 | Mit/ohne P-12 (K3.8–K3.10, Heim, Verlängerung) | nur Information | O-52/53/56 |
| K3.12 | P-25-Zielwerte | wie `analyse.ts` | P-25 |
| K3.13 | Wert der Steuerung: gut gesteuert gegen schlecht geführt | 0,3–0,5 Stärkepunkte | P-25 F32 (+0,26 / −0,20) |
| K3.14 | Vielspieler (Ø Eiszeit > 25 min) | wächst über Saisons ≤ 10 % | O-59 |
| K3.15 | Würfel gegen Engine: p1, Top 4, Punkteabstand | ≤ 1 Punkt | O-45 |
| K3.16 | Spielbild in der Welt | wie `analyse.ts` (nach DEL-Recherche) | ✓ |
| K3.17 | ~~Vorschau je Stufe (K8.6)~~ | entfällt: Favorit = stärkerer Kader, nominell (Matthias 19.12.2026, E3.11) | – |

Die Zielwerte aus R21/R23 kommen in der Runde nach `analyse.ts` (Rest von T-07).

### 3 Messung

| Lauf | Wie | Größe | Dauer |
|---|---|---|---|
| M3a Labor Größe | neutral, je Größe top/schwach gesetzt; alles top gegen normal/schwach | ≈ 17 × 20.000 | ≈ 15 min |
| M3b Welt-Basis | 8 Welten × 6 Saisons, alle Messfühler | 48 WS | ≈ 6 min |
| M3c ohne P-12 | gleiche Welten, P12.ON aus | 48 WS | ≈ 6 min |
| M3d ohne Zustandswirkung | gleiche Welten, Wirkung des Zustands 0 | 8 × 3 | ≈ 3 min |
| M3e ohne Steuerung | KI rotiert und schont nicht | 4 × 2 | ≈ 2 min |
| M3f Würfeltabelle | `simlab eichen`, danach Würfel gegen Engine gepaart | Eichung + 4 × 3 | ≈ 15 min |
| M3g Einstellrunden | M3b neu (M3a nur bei geänderter Größe) | 2–3 Runden | je ≈ 10 min |

**Laufbudget** (E3.12, 19.12.2026): erster Durchgang M3a–M3f ≈ 55 min + höchstens 3 Einstellrunden, zusammen ≈ 1,5 h Laptop und höchstens 4 Starts; Einzelheiten und Abdeckungsliste in `docs/t14-daten/abdeckung-schicht3.md`.

**Werkzeuge zu Beginn** (nur Labor):
- `--zustand` (Erweiterung von V10);
- R21/R23-Messfühler aus `p12-rauchtest`/`p12-diagnose` in den Bericht von `simlab`;
- Vielspieler aus `p25-rauchtest`;
- Varianten „Zustand 0“ und „KI ohne Steuerung“.

### 4 Stellschrauben

| Gruppe | Stellschrauben |
|---|---|
| Größe im Spiel | `STATE`, `TANK`, `MOOD` (`playerState.ts`) |
| Dynamik Moral und Kabine | `MORALE`, `MORALE_MIDDLE`, `CHEM`, `REL`, `REL_MATRIX`, `CABIN`, `CALM`, `PSYCHE`, `P12` |
| Dynamik Form | `FORM_EXP`, `COND` |
| Belastung | `LOAD`, `COND`, Verletzungen |
| Würfeltabelle | Eichung (`calibration.json`) |

**Nicht hier:** Engine-Hebel (→ Schicht 2), Anzeige (gesperrt seit Schicht 8).

**Zielkonflikt Größe gegen Abstand:** Nicht die Größe senken, sondern die **Kopplung von Erfolg und Zustand** bremsen. Das sind die Bremsen aus R23 und `FORM_EXP`.
- Beispiel: Ein Spitzenteam mit 8 Siegen in Folge gewinnt kaum Form, ein Außenseiter mit derselben Serie viel.
- Ursache und Wirkung, keine Hilfsgröße.

**Verschiebt:**
- 2: nichts, das Labor ist neutral (Ausnahme Würfeltabelle);
- 8 Teil 2: Schwellen der Vorschau;
- 4: Serien, Spreizung, Top 4;
- 5: Vertragsgespräche, Wechselwünsche, Staff-Preise;
- 6: Zuschauer, Kosten der Belastung;
- 7: Entwicklung, Karrieren.

**Am Haltepunkt 1 mit Daten entscheiden:**
- O-61 Staff-Skala: (a) Generator mit Staff 15–20 oder (b) Wirkungen auf die vorhandene Spanne beziehen;
- A-54 nur, wenn K3.13 zu klein ist;
- P12.ON abbauen nach M3c (A-53).

### 5 Einfrieren (nach Freigabe)

- Labor-Ziel aus K3.6 festlegen, 2c kurz nachstellen falls nötig (geplant, E2.2).
- Würfeltabelle neu geeicht; K3.17-Bänder festgelegt (Schicht 8 Teil 2 erledigt).
- Danach P12.ON abbauen als reiner Umbau (`check:full --umbau`).
- **Gesichert:**
  - R21/R23 und K3.x nach `analyse.ts`;
  - `calibration.json`;
  - `check:full --save`;
  - Spielstände nach Saison 6 (`--sichern 6`);
  - Git-Tag `t14/schicht-3`.
- **Gesperrt** für Schicht 4–7: Größe (`STATE`, `TANK`, `MOOD`) und Kopplung (`FORM_EXP`, Kabine, `CALM`).

### 6 Abbruchregel

**Aus Schicht 3 zurück:**
- **nach 2d:** Spielbild in der Welt verfehlt, und es ist **auch ohne Zustandswirkung** (M3d) daneben;
- **nach 2c:** Labor außerhalb „66–68 minus Abstand“;
- **nach 2/1:** Zustand wird im Spiel falsch angewandt (wie B-21) bzw. Absturz;
- **nach 8 Teil 2:** nur die Schwellen der Vorschau.

**Aus höheren Schichten zurück nach 3:**
- **4:** Serien, Kippen oder Euphorie häufen sich, und die Ursache ist die Kopplung, nicht die Spreizung;
- **5:** Wechselwünsche explodieren über die Moral;
- **6:** Kosten der Belastung sprengen kleine Etats;
- **7:** Moral oder Form driften über Jahre;
- **10:** Zustand fühlt sich unwichtig oder dominant an.

Beim Rücksprung nur M3b und die Einstellrunden neu, M3a nur bei geänderter Größe. Danach Schicht 4 ab dem gesicherten Stand.

### 7 Einsortiert

- **Hierher:**
  - T-12 Phase 6 und 7;
  - O-51 (Saison-Teil);
  - O-52, O-53, O-54, O-56, O-65;
  - A-53;
  - O-59, O-61;
  - A-54;
  - Rest von A-49;
  - O-45;
  - T-07 (Teil Ruhe im Verein);
  - Schicht 8 Teil 2.
- **Anderswo:**
  - O-34 → 6;
  - A-32 → 5;
  - A-47, A-52, B-24 → 9.

---

## Schicht 4 – Saison und Liga (freigegeben und online 23.12.2026)

### 1 Fragen

1. **Tabelle:**
   - Sieht die Tabelle aus wie DEL? Gemeint sind Punkteabstand Erster–Letzter, Top 4 gegen Bottom 4, Meistervielfalt.
   - Hat das Schlusslicht noch Chancen (O-60)?
2. **Playoffs:** Gewinnt der Favorit eine Serie so oft wie in der DEL? Kann ein Außenseiter durchkommen (Zielbild P-22)?
3. **Auf- und Abstieg:**
   - Wie viele Wechsel gibt es je Saison und Liga?
   - Stimmen Ligagrößen, Nachrücker, neue Vereine und Zwangsabstieg (Rest von B-25)?
   - Hält ein Aufsteiger die Klasse (O-34)?
4. **Auflagen:** Wie oft greifen Aufstiegslizenz (Kontostand ≥ 0, Gehälter ≤ 105 % des Rahmens), Hallen-Standard, U23-Mindeststandard (K-18) und die Prestige-Erwartung (P-23, Liga 1)? Greifen sie spürbar, aber nicht willkürlich?
5. **Startwelt:** Ist die Spreizung der Stärke je Liga richtig? Ein Verein darf in Saison 1 nicht fast in jeder Welt chancenlos sein (O-60, Tübingen).

### 2 Kennzahlen (Richtwerte)

| Kennzahl | Richtwert | Herkunft |
|---|---|---|
| Punkte/Spiel Erster minus Letzter (`ppgSpread`) | 0,9–1,6 | ✓; DEL 2024/25: 2,17 − 0,98 = 1,19 |
| Top 4 gegen Bottom 4 (`top4`), Anteil Verlängerung (`top4Ot`) | 74–80 % · 15–25 % | ✓ |
| Verschiedene Meister in 10 Saisons (`champs`) | 3–6 | E4.1; DEL 3 in 9 Saisons, DEL2 6 (`t14-daten/saison-del.md`) |
| **Schlusslicht: Punkte je Spiel** | ≥ 0,7 in 7 von 10 Saisons | E4.2; DEL Median 0,96, in 3 von 10 Saisons unter 0,8 |
| Längste Niederlagenserie | ≤ 15 (wie K3.10) | neu |
| **Playoff-Serien, die der Schlechter-Platzierte gewinnt** | 20–35 % | neu, in der DEL-Recherche bestätigen |
| Aufsteiger hält die Klasse (`promoSurvive`) | Liga 1 60–80 %, Liga 2 70–90 % | ✓ |
| Zwangsabstiege je Welt und 10 Saisons | ≤ 1 | ✓ |
| **Lizenz verweigert** je Liga und Saison | kommt vor, selten (0–1) | neu |
| **Auf-/Abstiege je Saison** wie im Ligaformat, Ligagrößen immer 14/14/12/14 | genau | neu, zusätzlich Dauerprüfung V7 |

### 3 Messung

| Lauf | Größe | Dauer |
|---|---|---|
| M4a Welt ab Start | 8 Welten × 10 Saisons, alle Messfühler | ≈ 8 min |
| M4b Auflagen am Standbild | Lizenz, Hallen-/U23-Standard, Prestige-Erwartung je Verein an den Ständen nach Saison 3 und 6 aufrufen (wie T-10 B2) | Cloud, Minuten |
| M4c Spreizung der Startwelt | 2–3 Varianten des Generators, 4 × 4 gepaart | je ≈ 3 min |
| M4d Einstellrunden | M4a neu | je ≈ 8 min |

### 4 Stellschrauben

- Spreizung der Startwelt (Generator `data`);
- `LICENCE` (`config/season.ts`);
- Mindeststandards Halle (`venue.ts`) und U23 (`young.ts`/`youth.ts`);
- Prestige-Erwartung (`grounds.ts`).

**Nicht hier:** Engine (2), Zustand (3).

**Verschiebt:** 5 (Markt der Aufsteiger), 6 (Einnahmen je Liga, Insolvenzen), 7.

### 5 Einfrieren (nach Freigabe)

`check:full --save`, Stände nach Saison 10 sichern, Git-Tag `t14/schicht-4`.

### 6 Abbruchregel

- Tabelle zu steil, obwohl die Spreizung stimmt: **2c** (wenn der Labor-Wert zu hoch ist) bzw. **3** (wenn der Abstand zu groß ist).
- Serien und Spiralen aus der Kopplung: **3**.
- Absturz, falsche Ligagröße: **1**.

### 7 Einsortiert

- Rest von B-25 (in P-27 behoben, nachkontrollieren);
- O-64;
- O-60 (mit 2c);
- O-34;
- Zielbild Außenseiter aus P-22;
- DEL-Recherche (Playoffs, Serien): erledigt, `t14-daten/saison-del.md` (22.12.2026), Bänder dort in Abschnitt 4.

### 8 Entscheidungen

Abdeckungsliste (22.12.2026, alle Zeilen entschieden, Gegenprüfung offen; ersetzt die Richtwerte in Abschnitt 2): `docs/t14-daten/abdeckung-schicht4.md`.

- **E4.1** (Matthias 22.12.2026): Verschiedene Meister in 10 Saisons **3–6** (statt ≥ 4). DEL hatte 3 in 9 Saisons, DEL2 6; 3 ist in Ordnung.
- **E4.2** (Matthias 22.12.2026): Schlusslicht **≥ 0,7 Punkte je Spiel in 7 von 10 Saisons** (statt immer ≥ 0,8). Die DEL hat immer wieder ein abgeschlagenes Schlusslicht (2025/26: 0,50).
- **E4.3** (Matthias 22.12.2026): Das Ziel aus E4.1 gilt **nur für Liga 1**; Liga 2 und 3 ohne Ziel, weil der Meister dort aufsteigt und den Titel nicht verteidigen kann.
- **E4.4** (Matthias 22.12.2026): **Liga 3 bekommt die Bänder der Liga 2** für Tabelle und Playoffs, als Designziel und je Staffel gemessen; keine Oberliga-Recherche.
- **E4.5** (Matthias 22.12.2026): **Niederlagenserien:** längste Serie der Liga je Saison im Schnitt 9–13 (Liga 1) bzw. 8–13 (Liga 2 und 3); eine Serie über 17 bzw. 22 höchstens in 1 von 10 Saisons; Neulinge aus der Regionalliga im Schnitt ≥ 0,7 Punkte je Spiel. Ersetzt „≤ 15“ aus Abschnitt 2.
- **E4.6** (Matthias 22.12.2026): **Startwelt (O-60):** der schwächste Verein höchstens 1,5 Stärkepunkte unter dem Ligaschnitt; derselbe Verein höchstens in der Hälfte der Welten Letzter der Saison 1.
- **E4.7** (Matthias 22.12.2026): **Auflagen selten, aber spürbar:** je Liga steigt in 10 Saisons 0–2 Mal der Meister mangels Lizenz nicht auf; Halle und Akademie je Saison und Liga 0–2 Vereine mit Strafe; Prestige-Erwartung hier ohne Ziel (Eichung Schicht 6/7). Kommt eine Verweigerung nie vor: melden.
- **E4.8** (Matthias 22.12.2026): **Saisonziel** erreichen 40–60 % der Vereine; **Jobgefahr** (Vertrauen unter 35 am Saisonende) 5–15 % der Vereine; **Chancen-Tabelle der Prämien** auf Stärkerang 1–4 höchstens 5 Prozentpunkte neben der Messung, sonst gemessene Werte eintragen. Eine Änderung der Zielränge wirkt auf Schicht 3 zurück und wird vorher vorgelegt.
- **E4.9** (Matthias 22.12.2026): **Ohne Ziel, nur Plausibilität:** Außenseiter mit besserem Zustand in Serien, durchgereichte Absteiger, Reihenfolge bei Punktgleichheit, Länge der Playoff-Serien, Auszeichnungen und Jahrbuch.
- **E4.10** (Matthias 22.12.2026): **Jobgefahr** wird **nach der Saisonbilanz** gemessen (Vertrauen unter 35 = Ultimatum), Ziel **10–25 %** der Vereine. Ersetzt die 5–15 % aus E4.8; passt zu E3.62 (Überschlag 10 / 23 / 27 %). Der Wert der letzten Spielwoche bleibt Information. (Gegenprüfung L1)
- **E4.11** (Matthias 22.12.2026): **Playoff-Erfolg nach gespielter Runde** (Gegenprüfung F3): Die erste Playoff-Runde zählt in jeder Liga gleich; das Achtelfinale der Liga 3 steht dem Viertelfinale der Liga 1 und 2 gleich. Saisonziele in Liga 3 heißen damit Achtel-, Viertel- und Halbfinale. Die Namen der Ziele kommen aus einer Quelle und sagen, was gewertet wird (oberstes Ziel in Liga 1 und 2 = Finale; „Viertelfinale“ ohne „direkt“). Aus Lauf 4 nachgerechnet: Rang 1–2 / 3–4 / 5–6 in Liga 3 27 / 20 / 35 → 48 / 46 / 77 % (Liga 1: 36 / 46 / 79 %). Ändert das Spielverhalten (Vertrauen in Liga 3) – Bau auf `t14-runde`.
- **E4.12** (Matthias 22.12.2026): **Chancen-Tabellen der Prämien** (Gegenprüfung L12): In Schicht 4 nach dem Kalibrieren die gemessenen, geglätteten Werte eintragen, Toleranz auf Rang 1–4 **10 Prozentpunkte**; im langen Endlauf (16 × 25) **5 Punkte**. Liga 3 mit zwei Staffeln und einem Titel (C6, L9) berücksichtigen. Ändert die Toleranz aus E4.8.
- **E4.13** (Matthias 22.12.2026): **Playdowns der Liga 2 ohne Ziel**, nur Plausibilität (Gegenprüfung F1): Der Letzte steigt am häufigsten ab, jeder Platz 11–14 kommt vor. Lauf 4 (56 Saisons): 13 / 27 / 23 / 38 %; der schlechter Platzierte gewinnt 45 % der Serien.
- **E4.14** (Matthias 22.12.2026): **Startwelt (Gegenprüfung L3, L4, O-98):** Der schwächste Verein liegt im Mittel der Welten höchstens 1,5 und in keiner Welt mehr als 2,0 Stärkepunkte unter dem Schnitt seiner Staffel (schärft E4.6). Der Abstand Stärkster–Schwächster wird über das **Geld** gesteuert, Etat bzw. **Gehaltsrahmen**, nicht über die Kaderstärke; der Stärkeabstand ist Information. Grenzwert: siehe E4.15.
- **E4.15** (Matthias 22.12.2026): **Gehaltsrahmen in der Startwelt** höchstens **3,5 : 1** (reichster gegen ärmster Verein), in allen Ligen gleich. Heute etwa 4,3 / 3,5 / 5–6 (`t14-daten/etats-del.md`, O-98). Verschiebt Schicht 6, dort nachprüfen.
- **E4.16** (Matthias 22.12.2026): **Nachrücker beim Aufstieg (Gegenprüfung F4, F5):** Reihenfolge Meister → zweiter Finalist → danach nach den Punkten der Hauptrunde; der **erste Verein, der die Lizenzkriterien erfüllt**, steigt auf. Dieselbe Reihenfolge und dieselbe Lizenzprüfung gelten für Nachrücker nach einem Zwangsabstieg. Ersetzt „tiefste Playoff-Runde, dann Platz“. Auslegung des Runde-Chats: Der sportliche Absteiger kann nie aufsteigen; Liga 3 nach Punkten je Spiel (Nord 44, Süd 52 Spiele); erfüllt niemand die Kriterien, bleibt wie bisher der Absteiger der Liga darüber drin. Ändert das Spielverhalten.
- **E4.17** (Matthias 22.12.2026): **Neue Vereine (F7):** rund 40 weitere echte Städte für Neulinge ergänzen (reicht etwa 35 Saisons); Rückkehrer aus der Regionalliga als Idee nach R-1. **Saisonende (F9):** Playoff-Kalender bleibt (Pre-Playoffs ab 19.03., Finale Liga 1 bis 21.04.–16.05., Liga 3 bis 28.05.; DEL 2025/26 Hauptrunde bis 15.03., Finale ab 24.04.), aber kein Termin der Sommerpause liegt vor dem letzten Spiel aller Ligen. **Aufstiegslizenz (F10):** Anzeige „erfüllt / gefährdet, weil …“ auf der Finanzseite für Liga 2 und 3.
- **E4.18** (Matthias 22.12.2026): **Weitere Chancen-Tabellen (F2)** `OUTLOOK` (Auf-/Abstieg) und `CALC.PLAYOFF_REACH`/`PLAYOFFS` wie E4.12: gemessene Werte nach dem Kalibrieren eintragen, Toleranz 10 Punkte, im Endlauf 5; Etat der KI in Schicht 6 nachprüfen. **Ohne Ziel, nur Plausibilität:** Auftrag und Planungsnote des Vorstands (F8), Ruhmeshalle (B-d), Neulinge halten die Klasse (L11, Lauf 4: 50 von 112), Datum des Wechselschlusses (L20), Stärke der ersten Reihe gegen den Rest (L26).
- **E4.19** (Matthias 22.12.2026): **Laufbudget:** kein festes Budget für Schicht 4, Matthias entscheidet vor jedem Lauf. **Lauf 1** als ein Nachtlauf mit vier Ständen (8 × 11: online · s4-regeln · dazu s4-startwelt · dazu s4-favoriten, ≈ 2 h 45), auf Wunsch von Matthias über der 2-Stunden-Grenze.
- **E4.20** (Matthias 22.12.2026): **Lauf 1 ausgewertet** (`t14-daten/S4-l1/auswertung.md`): Regeln (E4.11, E4.16) und flachere Startwelt (E4.14, E4.15) fest auf `t14-runde`; Favoriten-Variante `MOOD.REACT_UP` 12 verworfen (bleibt 19). In Schicht 4 noch zu lösen: Saisonziele, arme Neulinge der Liga 3, Prämientabelle. **Verschoben:** Reiche Vereine nutzen ihren Gehaltsrahmen nicht (Rang 1 nur 55 %; O-58, O-27) mit Nachmessung der Playoff-Überraschungen (33 / 36 / 34 %) und der Titelchance → Schicht 5; Liga 2 und 3 holen Liga 1 ein (Abstand Liga 1 zu 2 in zehn Jahren 2,5 → 1,7; O-66) → Schicht 7.
- **E4.21** (Matthias 22.12.2026): **Saisonziele nach Kaderrang** strenger (Variante B): Meisterschaft Rang 1–2, Halbfinale 3–5, Viertelfinale 6–8, Pre-Playoffs 9–11, Klassenerhalt ab 12 (vorher 3–4 / 5–6 / 7–10 / ab 11). Rechnerisch aus Lauf 1 erreichen 59 / 63 / 58 % ihr Ziel (Band 40–60). Im nächsten Lauf mitprüfen: Jobgefahr, Trainerwechsel, Etatplanung, Sponsoren.
- **E4.22** (Matthias 22.12.2026): **Zielplätze** passend zu E4.21 (`PLAN.GOAL_PLACE`): Halbfinale 3 → 4, Viertelfinale 6 → 8; die übrigen bleiben (2 / 10 / 12). Sonst würde ein verfehltes Ziel doppelt bestraft (monatlich und in der Saisonbilanz).
- **E4.23** (Matthias 22.12.2026): **Neulinge aus der Regionalliga** bekommen Hallen mit **2.000–2.800 Plätzen** (vorher 1.500–2.300; `NEWCOMER_HALL`). Die Halle trägt Einnahmen, Gehaltsrahmen und Kader; aus Lauf 1 hochgerechnet fallen Neulinge unter 0,7 Punkten je Spiel von 36 auf 19 %. Im nächsten Lauf mitprüfen: Abstieg etablierter Vereine, Schlusslicht (A4), Neulinge (A17).
- **E4.24** (Matthias 22.12.2026): **Prämientabelle:** gemessene, geglättete Werte aus Lauf 1 eingetragen (Titel 30 / 19 / 12 / 9 %, Finale 46 / 36 / 24 / 21 %, Playoffs 95 / 90 / 85 / 85 %). Spielen mehrere Staffeln um einen Titel, wird die Titel- und Finalchance **durch die Zahl der Staffeln geteilt** (eine Regel für alle Ligen, keine eigene Tabelle für Liga 3); die Playoff-Chance bleibt. Aufstiegschance der Klauseln 18 / 7 / 3 % (E4.18). `CALC.PLAYOFF_REACH` folgt nach dem Bestätigungslauf (Lauf 1: mehr Playoff-Heimspiele als geplant). Nach Schicht 5 nachziehen.
- **E4.25** (Matthias 22.12.2026): **Saisonbilanz:** Wer das Saisonziel um genau eine Stufe verfehlt, verliert **3 statt 7** Punkte Vertrauen (`BOARD.NEAR_MISS`); ab zwei Stufen und bei einem Abstieg bleibt es beim vollen Abzug. Anlass: Jobgefahr 15 / 26 / 30 % nach den strengeren Saisonzielen (Lauf 2), gerechnet danach 14 / 25 / 28–29 %. Im nächsten Welt-Lauf nachmessen.
- **E4.26** (Matthias 22.12.2026): **Band A11 Liga 3:** „Hauptrunden-Erster wird Meister“ **30–60 %** (vorher 10–40 % aus der DEL2). Liga 3 hat zwei Staffeln und damit zwei Erste; gemessen im Schnitt der fünf Stände 47 %.
- **E4.27** (Matthias 22.12.2026): **Playoff-Einnahmen im Etat der KI** (`CALC.PLAYOFF_REACH`) werden erst in **Schicht 6** nachgezogen, nicht in Schicht 4 (Abweichung von E4.18). Gemessen in Lauf 2: 0,75 / 0,84 / 0,65 / 0,61 (heute 0,63 / 0,68 / 0,53 / 0,45); Plan je Verein 541 / 225 / 136 T€ gegen Ist 639 / 284 / 159 T€. Grund: ändert die Wirtschaft, Liga 3 liegt beim Verlust an der Grenze (51 %, Ziel höchstens 50). → A-84

---

## Schicht 5 – Kader und Markt (läuft über K-22; Ablauf: `docs/t14-laufplan.md`, Tabelle „Reihenfolge“ ab K22-B)

**Pausiert** (Matthias 23.12.2026): Die Logiken von Budget, Kader und Markt werden erst neu gebaut (K-22, `docs/ki-ueberarbeitung-leitfaden.md`). Danach wird die Abdeckungsliste angepasst und hier geprüft.

Abdeckungsliste (Fassung 2 nach K-22, 24.12.2026, Entscheidungen E1–E13 offen; ersetzt nach der Gegenprüfung die Richtwerte in Abschnitt 2): `docs/t14-daten/abdeckung-schicht5.md`.

Entscheidungen:

- **E5.1** (Matthias 23.12.2026): **Gehaltsrahmen anders ziehen.** Ein Verein, der seinen Rahmen ausschöpft, darf dadurch nicht ins Minus laufen („Das soll ja nicht so sein“). Wie genau, ist offen; Zahlen und Ursachen: Abdeckungsliste C1. Ändert das Spielverhalten und wirkt auf Schicht 6.
- **E5.2** (Matthias 23.12.2026): **Kein getrennter Topf für Einmalgeld.** Das gab es schon: Bis O-30 B (11.12.2026) durfte Einmalgeld keine Mehrjahresverträge tragen, und die reichen Vereine horteten Millionen (Mittel Liga 1 2,7 → 14,5 Mio. €, `p09-bauvermerke.md` Nr. 23). Einmalgeld bleibt im Rahmen. Offen: wie die KI es tatsächlich ausgibt (O-58).

### 1 Fragen

1. **Preise:**
   - Stimmt das Gehaltsniveau je Liga und Segment, etwa junge Deutsche gegen beste Jahre, Ausländer?
   - Kauft mehr Gehaltsrahmen spürbar Stärke (O-27)?
2. **Rahmen und freies Geld:**
   - Nutzen die Vereine ihren Rahmen?
   - Bringt die KI freies Geld in den Kader? Reiche Vereine ohne Erfolg sollen in den Sport investieren (O-58).
   - Ersetzt die KI Stammspieler, die in der Saison gehen, und gibt sie nur mit Ersatz frei (O-90, Matthias 22.12.2026)? Nach der Änderung Krisen je Liga aus Schicht 3 nachmessen.
3. **KI-Kader:**
   - Größe und Positionen (Rest von O-57);
   - Spielertypen über die Jahre (K8.5);
   - eigene Spieler verlängern statt Vereinslose vorzuholen (A-32 beobachten).
4. **U23 und Förderlizenz:**
   - Drei Reihen gegen Platzhalter (O-33);
   - Förderspieler zählen bei beiden Vereinen (A-46, Entscheidung zu Beginn);
   - vereinslose junge Deutsche (O-47).
5. **Staff-Markt:** Preise, falls die Staff-Skala in Schicht 3 geändert wurde (O-61).
6. **Nachmessen aus Schicht 4 (erster Welt-Lauf):** Jobgefahr nach E4.25 (Ziel 10–25 %, Lauf 2 vorher 15 / 26 / 30 %), gekippte Vereine ohne neue Krise in Liga 3 (51 %, Ziel ab 70). Nach der Änderung an den Gehaltsrahmen: Playoff-Überraschungen (A8), Titelchance und Prämientabelle (A27), Scorer-Spitze (A15). Dazu Würfeltabelle neu eichen: Die Eichung vom 23.12.2026 auf der neuen Startwelt lag bei klaren Siegen (3+ Tore) einer Liga mit 29,6 % unter der Testgrenze von 30 %; klären, ob Zufall oder Folge der ausgeglicheneren Startwelt.

### 2 Kennzahlen (Richtwerte)

| Kennzahl | Richtwert | Herkunft |
|---|---|---|
| Gehaltsrahmen ausgeschöpft (`budgetUse`) | 90–100 % | ✓ |
| Personalkosten-Anteil | 55–65 % | ✓ |
| Marktpreise je Liga, Gehalt Spitze (`sal9`) | wie Bericht `simlab` | ✓ (Bänder in der Runde setzen) |
| **Rücklagen reich und erfolglos:** Vereine mit Polster > 30 % vom Umsatz ohne Playoffs in 2 Saisons | selten (≤ 5 % der Vereine) | neu, O-58 |
| **Rahmen +15 % kauft Stärke** | ≥ +0,3 Stärkepunkte in Liga 1 | neu, O-27 (heute +0,02 bis +0,29) |
| **Auflösungen in der Saison ohne Ersatz** (Stammspieler, bei freiem Rahmen) | offen: vor dem ersten Lauf mit Matthias festlegen | neu, O-90 |
| Vereinslose junge Deutsche mit Stärke 9–11 | ≤ 2 je Welt | neu, O-47 (heute 6,8) |
| Verlängerungen eigener Spieler je Welt und Saison | ≈ Stand vor B-12 (≈ 290) | neu, A-32 |
| Preis je Spielertyp über die Saisons (K8.5) | ≤ 1,5× | Schicht 8 |

### 3 Messung

| Lauf | Größe | Dauer |
|---|---|---|
| M5a Welt | 8 × 10 (oder ab Stand Saison 3), alle Messfühler | ≈ 8 min |
| M5b Strategie-Lauf | `nur-gehaelter`, `standard`, `plus-nachwuchs`, `kontrolle` (A-06, T-10 D6), 3 × 8 | ≈ 15 min |
| M5c Wertansatz der KI | am Standbild: Auswahlwert, Marktgehalt, Stärke, Typ (wie T-10 B1/B2) | Cloud, Minuten |
| M5d Rahmen +15 % | `simlab verein`, gepaart | ≈ 5 min |
| M5e Einstellrunden | M5a neu | je ≈ 8 min |

### 4 Stellschrauben

- `market.ts` (Preise, Segmente);
- Gehaltsrahmen und Einmalgeld (`economy.ts`);
- Schwellen der KI (Zusatzplätze +1,0 → z. B. 0,5, Sommertausch, laufende Verträge ersetzen; O-58);
- `young.ts`/`youth.ts` (K-18);
- `agents.ts`.

**Nicht hier:** Anzeige-Gewichte (gesperrt, sonst zurück nach 8).

**Verschiebt:** 6 (Personalkosten, Polster), 7 (Jugend, Drift), 4 (Spreizung über Jahre).

### 5 Einfrieren (nach Freigabe)

`check:full --save`, Git-Tag `t14/schicht-5`.

### 6 Abbruchregel

- Ein Spielertyp ist systematisch zu billig, und die Ursache ist die Anzeige: **8**.
- Wechselwünsche über die Moral: **3**.
- Absturz: **1**.

### 7 Einsortiert

- O-58, O-27, O-47, O-33, O-90;
- A-46 (Entscheidung zu Beginn);
- A-32 (beobachten; Lösung bleibt bei P-14);
- A-06 (Strategie-Lauf, Hebel Ticketpreise/Kaderpolitik);
- Rest von O-57;
- T-07 (Teil Ausland).

---

## Schicht 6 – Wirtschaft (geplant)

**Wird nach K-22 neu aufgesetzt** (Matthias 25.12.2026). K-22 ersetzt große Teile der Wirtschaftslogik der KI; die Fragen, Kennzahlen und Stellschrauben unten sind Stand vor K-22 und gelten nur noch als Ausgangspunkt.

- **Aus dem Aufräumen des Backlogs (Matthias 28.12.2026):** A-33, O-139, O-141, A-90, O-104, A-91, O-135 – bei jedem zuerst prüfen, ob er nach K-22 und der Code-Analyse noch Sinn macht, sonst schließen. Für „Nicht geprüft“ vormerken: Ausstieg des Mäzens und Sanierung kommen in den Läufen kaum vor und sind nur durch Tests abgesichert (O-134).
- **Designziele statt DEL (Matthias 28.12.2026):** DEL- und DEL2-Werte zur Wirtschaft sind kaum belastbar; keine neue Recherche. Die Ziele legt Matthias als Designziele fest, vorhandene Werte (`t14-daten/etats-del.md`) nur als grobe Orientierung. Startprompt: `docs/t14-schicht6-startprompt.md`.
- **Vor Schicht 6: vollständige Code-Analyse** aller für die Wirtschaft relevanten Stellen (Einnahmen, Kosten, Plan und Überschuss-Töpfe der KI, Bauen, Zuschauer und Ticketpreise, Lizenz, Eskalation, Sanierung und Insolvenz, P-23). Ergebnis je Stellschraube: wirkt / ohne Wirkung mit K-22 / neu; dazu Wirkungstabelle (Wert → Stelle → Folge → Kennzahl) und Geldfluss (wo Geld entsteht oder verschwindet). Erst danach die Abdeckungsliste, DEL-Bänder und Gegenprüfung wie in Schicht 5.
- **Erster Befund am Code (`k22-ki`, nur die Schaltstellen gelesen):**
  - *Entfällt mit K-22:* Einmalgeld (`lead.oneOff`), Winter-Aufstockung (`businessSurplus`), Sponsorenerfolg über `MARKET_VALUE.SUCCESS` (ersetzt durch `GOAL_STEP`/`GOAL_MAX`), alte Baulogik der KI für Halle und Geschäftsstelle (`venueAi`) und für P-23 (`groundsAi`); gebaut wird aus den Überschuss-Töpfen (`SURPLUS_SHARE`).
  - *Neu und wirtschaftlich wirksam, in Schicht 5 nur gemessen:* Überschuss-Töpfe, Sponsorenspreizung 0,5, Mäzen nach Bedarf, Reserve aus dem Stresstest, `ONE_OFF_YEARS`, `BUILD_RATE`, Dynastie.
  - *Unverändert:* Zuschauer und Ticketpreise (nur die Planung rechnet anders), Kosten, Lizenz und Strafen, Eskalation (`HYSTERESIS`), Sanierung und Insolvenz, Preise, Unterhalt und Erwartung von P-23 (`grounds.ts`).
- **P-23 und T-15 neu denken:** Was die Vereine bauen, hängt jetzt am Prestige-Topf; für den Vergleich mit gegen ohne P-23 klären, welcher Schalter was abschaltet.
- **Was Schicht 5 schon misst** (Überschuss, Verlust, Minus, Krisen am Geld, Spreizung, Finanzplan; Abdeckungsliste Schicht 5 A47, K12, K13, K18, K23, A7), wird in Schicht 6 nur nachgeprüft (Regressionsprüfung) und hier eingestellt; die Stellschrauben dafür sind Schicht 6 vorbehalten (Abdeckungsliste Schicht 5, Abschnitt D).

**Pflicht am Ende dieser Schicht:** Schalter der Schicht 3 abbauen (A-78, E3.68, Matthias 22.12.2026).

### 1 Fragen

1. **Ergebnis je Liga:** Jahresüberschuss, Polster, Verlust, Minus, Insolvenzen.
2. **Eskalation:** Flattern zwischen Stufe 1 und 2 in Liga 3 (O-48), mehr Stufe 2 und Transfersperren mit K-18 (O-34).
3. **Geldsenke P-23:**
   - Was bauen die Vereine über 15 Saisons? Was kostet der Unterhalt?
   - Wann greift der Vertrauensabzug (O-63)?
   - Wie ändert sich die Wirtschaft mit gegen ohne P-23 (T-15)?
4. **Investitionen:** Zahlen sich Halle, Geschäftsstelle und Akademie aus (Rest von O-35)?
5. **Zuschauer:** Auslastung je Liga.
6. **Geldfluss:** Wo entsteht oder verschwindet Geld in der Welt? Das ist der Hilfsgrößen-Verdacht.
7. **Neugründungen in Liga 3:** Laufen sie mindestens 3 Jahre ohne große Probleme (O-32)?
8. **Nachwuchsspieler im Kader (O-89, Matthias 22.12.2026):** Wie viele hat jeder Verein, vor allem Absteiger? Ursachen: Staffkosten nach dem Abstieg, Abgänge, `SQUAD.SLOT_RESERVE`.
9. **Wirtschaft und Krisen (E3.57, Matthias 22.12.2026):** Liga 1 soll wirtschaftlich etwas schwieriger werden (Überschuss in Lauf 4 5,4 %, Ziel 1–3 %). Danach nachmessen: Hängen Krisen auch in Liga 1 am Wirtschaften (Lauf 4: vorher in einer Eskalationsstufe 3 gegen 1 %, Liga 2 38 gegen 7 %, Liga 3 62 gegen 29 %)? Kippende Vereine je Liga 1–2? Warum sind Krisenvereine schon vorher klamm?
10. **Playoff-Einnahmen im Etat (A-84, E4.27):** `CALC.PLAYOFF_REACH` auf die gemessenen Werte setzen und die Wirkung auf Überschuss und Verluste messen.

### 2 Kennzahlen (Richtwerte)

| Kennzahl | Richtwert | Herkunft |
|---|---|---|
| Jahresüberschuss in % vom Umsatz (`result`) | 1–3 % | ✓ |
| Vereine mit Verlust / im Minus | ≤ 50 % / ≤ 25 % | ✓ |
| Insolvenzen und Zwangsabstiege je Welt und 10 Saisons | ≤ 1 | ✓ |
| Polster | ≤ 20 % | T-08 |
| Auslastung (`fill`) | Liga 1 78–86 · Liga 2 74–82 · Liga 3 68–76 % | ✓ |
| **Flattern:** Vereinssaisons mit ≥ 5 Wechseln Stufe 1/2 | ≤ 3 % | neu, O-48 (heute 11 %) |
| **P-23:** Bausumme Viertelfinalist ≈ 3 Mio. €, Dauermeister ≈ 15 Mio. €, Unterhalt ≈ 1,8 Mio. €/Saison; Unterhalt ≤ 10 % des Gehaltsrahmens der Spitze; in Liga 2/3 kein Abzug | Konzept K-19 | neu, O-63 |
| **T-15:** Kontostand Liga 1 mit/ohne P-23 | Polster der Spitze sinkt merklich, Insolvenzen gleich | neu |
| **Nachwuchsspieler je Verein** nach dem Sommer (Verträge zu 12.000 €), je Liga; Absteiger getrennt | offen: vor dem ersten Lauf recherchieren und mit Matthias festlegen (Probe 22.12.: L1/L2/L3 2,2/4,7/11,5; Absteiger in Liga 3 17,4) | neu, O-89 |
| Geldfluss: Geld, das ohne Buchung entsteht oder verschwindet | 0 | T-10 Stufe 0.6 |

### 3 Messung

| Lauf | Größe | Dauer |
|---|---|---|
| M6a Welt mit P-23 gegen ohne (T-15), 15 Saisons wegen Erwartung und Legenden | 8 × 15 je Variante | ≈ 2 × 10 min |
| M6b Finanz-Diagnose | `finanz-diagnose`, `betrieb-report`, `stadion-report` auf M6a | Cloud, Minuten |
| M6c Eskalation am Standbild | Saisonrisiko × Restsaison gegen `LEAD.HYSTERESIS` (O-48) | Cloud |
| M6d Einstellrunden | 8 × 10 | je ≈ 8 min |

M6a ist zugleich der erste Blick auf Schicht 7.

### 4 Stellschrauben

- `economy.ts`, `sponsors.ts`, `stadium.ts`, `venue.ts`, `business.ts`;
- `lead.ts` (`HYSTERESIS`), `board.ts`;
- `grounds.ts` (P-23: Preise, Unterhalt, Erwartung).

**Verschiebt:** 5 (Rahmen), 7 (Stadion, Akademie).

### 5 Einfrieren (nach Freigabe)

Danach **P23.ON abbauen (A-56)** als reiner Umbau, Fingerabdruck gleich. `check:full --save`, Git-Tag `t14/schicht-6`.

### 6 Abbruchregel

- Personalkosten aus dem Markt: **5**.
- Kosten der Belastung: **3**.
- Absturz oder Buchung geht nicht auf: **1**.

### 7 Einsortiert

- O-48, O-34, O-67;
- Lizenzstrafe seit P-27 aktiv (Nachkontrolle);
- O-63, T-15, A-56;
- O-35 (Rest Investitionen);
- O-32 (Nachkontrolle);
- O-89 (Nachwuchsspieler je Verein);
- A-06 (Teil Ticketpreise);
- T-07 (Teil Stadion).

---

## Schicht 7 – Mehrjahres-Welt (geplant)

### 1 Fragen

1. **Drift:** Steigt oder fällt die Stärke der Welt über 15 Saisons (O-31)? Plateau oder Dauertrend? Welche Ursache: Nachwuchs, Raumausbau, Entwicklung, Potenzial nach P-27?
2. **Jugend:** Kommen genug gute junge Deutsche nach? Lohnt die Akademie? Wirken die Kooperationen (K-18)?
3. **Stadion und Gelände:** Ausbau und Auslastung über die Jahre; Ruhmeshalle und Legenden ab Saison 11 (P-23).
4. **Gefüge:** Dynastien, Meistervielfalt, Altersstruktur, Gleichschritt der KI (alle bauen zugleich).
5. **Spielertypen über die Jahre:** Baut die KI nur einen Typ auf (Schicht 8)?

### 2 Kennzahlen (Richtwerte)

| Kennzahl | Richtwert | Herkunft |
|---|---|---|
| Stärke-Drift (`strDrift`) | −0,5 bis +0,5 je Liga, Welt ±0,2 | ✓ / O-31 |
| Verschiedene Meister in 10 Saisons | 3–6 | E4.1 |
| Durchschnittsalter | ≈ 26–27 | Basis 26,7 |
| **Eigengewächse im Kader Liga 1** | 15–25 % | neu, T-07 Jugend |
| **Gute junge Deutsche (U23, Stärke ≥ Ligaschnitt)** je Saison | stabil, kein Trend | neu, T-07 |
| **Stadion:** Anteil Vereine mit Ausbau in 15 Saisons; Auslastung bleibt im Band | Ausbau kommt vor, Auslastung ✓ | neu, T-07 Stadion |
| P-23 über 15 Saisons | wie Schicht 6 | O-63 |

### 3 Messung

| Lauf | Größe | Dauer |
|---|---|---|
| M7a Welt | 8 × 15 (Basis aus M6a nach Freigabe 6) | ≈ 10 min |
| M7b Ursachen der Drift | 3 Varianten (Nachwuchs halbiert, Raumausbau aus, Entwicklung −10 %), je 4 × 15 gepaart | ≈ 3 × 5 min |
| M7c Einstellrunden | 8 × 15 | je ≈ 10 min |

### 4 Stellschrauben

`development.ts`, `training.ts`, `youth.ts`, `young.ts`, `youthFund.ts`, Akademie, `stadium.ts`, Generator.

**Verschiebt:** über die Jahre alles. Deshalb kommt der Wechselwirkungs-Check hier mit 8 × 15.

### 5 Einfrieren (nach Freigabe)

`check:full --save`, Git-Tag `t14/schicht-7`.

### 6 Abbruchregel

- Drift aus dem Markt: **5**.
- Moral- oder Formdrift: **3**.
- Gleichschritt nach Spielertyp: **8**.

### 7 Einsortiert

- O-31 (T-09), O-66;
- Wirkung von O-62 über Jahre (Luft bis zum Potenzial vorher nach `config/`);
- T-07 (Teile Jugend, Stadion);
- O-63 (Legenden);
- aus dem Aufräumen des Backlogs (Matthias 28.12.2026): O-85 (Ligen rücken zusammen), I-44 (KI baut die Akademie nach Ertrag; erst prüfen, ob sich die Akademie lohnt), I-73 (im Ausland geparkte, vereinslose Spieler entwickeln sich normal), A-46 (Förderspieler-Statistik bei beiden Vereinen), O-33 (drei Reihen gegen Platzhalter).

---

## Schicht 9 – Oberfläche (erledigt 19.12.2026, läuft neben 2–7)

**Ziel:** Alle Seiten und Menüs (51 Ansichten, 34 Seiten-Touren) mit dem Blick eines kritischen Game-UI-Designers prüfen.

**Start:** ab sofort möglich (P-23 mit allen Bildern online, 16.12.2026).

### Vorgehen

1. **Spielstände für die Zustände:** aus den Läufen der Runde sichern. Gebraucht werden:
   - Saisonstart, Saisonmitte, Wechselfrist, Playoffs, Sommer (jede Phase);
   - Krise und Euphorie;
   - Manager in Liga 1 und Liga 3;
   - leerer Kader nach Abgängen.
2. **Bildschirmfotos aller Ansichten** in diesen Zuständen, am großen Bildschirm und in Handybreite. Über den eingebauten Browser der Desktop-App: Vorschau oder veröffentlichte Seite, Spielstand laden.
3. **Prüfliste:**
   - Konsistenz des TV-Looks (`aufbau.md`), Typografie, Abstände, Farben;
   - leere und Fehler-Zustände;
   - Tooltips und Seiten-Touren;
   - Texte ohne Engine-Zahlen;
   - Lesbarkeit auf dem Handy;
   - Bedienwege: Wie viele Klicks bis zur häufigen Entscheidung?
4. **Befundliste nach Schwere** (stört das Spiel / sieht unfertig aus / Feinschliff). Matthias entscheidet, was vor R-1 kommt.

### Einsortiert

- B-16, B-17, B-18, B-19, B-20, B-22, B-24, A-52 (P-24, Pflicht vor Schicht 10);
- A-47 (Symbole im TV-Look).

### Rechenzeit

Keine. CSS-Änderungen mit Bildschirmfotos vorher/nachher (`CLAUDE.md`).

---

### Ergebnis (19.12.2026)

- **Gefunden 61, behoben 59, verworfen 2, verschoben 0.** Je Stufe: A 7/7 behoben, B 16 behoben und 1 verworfen (UI-022, Bild lud nur verzögert), C 36 behoben und 1 verworfen (UI-055, Fehllesung). Liste mit Ursache, Fotos und Status: `docs/t14-ui-befunde.md`.
- **Ausgeliefert** mit dem Deploy vom 19.12.2026 (Zweig `t14-ui-fix`, Rücksprung `release/v1.54`); `check:full --umbau` mit Fingerabdruck gleich der Basis nach H2. Backlog B-16 … B-20, B-22, B-24, A-47, A-52 erledigt.
- **Zusätzlich auf Wunsch von Matthias:** Handy-Leiste mit vier direkten Reitern (Woche, Kader, Reihen, Verein) und Knopf „Mehr“ in der Mitte (UI-041).
- **Zweiter Durchgang:** alle 34 Seiten-Touren am PC, auf dem Handy und in der Sommerpause gestartet; Sommer 22 Tage echt gespielt – die Feier öffnet einmal (UI-050 kein Fehler).
- **Offen für Schicht 10:** Tour-Schritte, die nur in bestimmten Lagen ein Ziel haben (Finanzkrise, Abgang, Kabinenhinweise, Kooperationspartner), beim Spielen beobachten; Eiszeit hat je Titelgeschichte nur ein Bild (gleiche Geschichte zweimal hintereinander = gleiches Titelbild).

## Schicht 10 – Spielgefühl (verschoben in die Testreihe T-17, Matthias 01.01.2027)

- Läuft nicht mehr in T-14, sondern als Teil der großen Testreihe T-17 nach P-16, P-15, P-31, P-24 und A-93 – mit der fertigen Oberfläche. Inhalt unten gilt unverändert.

- **Matthias spielt** eine Saison und einen Sommer (T-05). Vorschlag: einmal als Favorit in Liga 1 und einmal als Außenseiter in Liga 2 oder 3.
- **Leitfragen:**
  - Sind Entscheidungen spürbar?
  - Sind Taktik, Zustand und Markt nachvollziehbar?
  - Lohnt das Hinschauen auf die Einzelwerte (E8.1)?
  - Ist der Sommer zu lang oder zu kurz?
  - Gibt es zu viele Meldungen?
  - Macht es Spaß?
- **Eindrücke** als O-Einträge. Claude ordnet jeden Eintrag einer Schicht zu. Ein Rücksprung nur, wenn die Ursache eindeutig in einer freigegebenen Schicht liegt.
- Rechenzeit: keine (nur der Teil, den Matthias spielt).

### Claude spielt als Manager (T-16, Matthias 24.12.2026)

Beschlossen: Claude spielt in Schicht 10 selbst Karrieren, z. B. einen Verein von Liga 3 in Liga 1 führen. Die Einzelheiten unten sind ein **Vorschlag** und werden zu Beginn der Schicht mit Matthias geklärt.

- **Ablauf:** Claude bekommt an festen Punkten einen Lagebericht (Kader, Geld, Tabelle, Markt, Ruhe) und entscheidet über die Befehlsliste (`runCommand`). Danach rechnet das Spiel bis zum nächsten Entscheidungspunkt.
- **Zwei Rollen:** „normaler Manager“ (sieht nur, was die Oberfläche zeigt, nutzt kein Wissen aus Code und Formeln) und „Experte“ (sucht gezielt Lücken).
- **Fragen:** Ist der Weg von Liga 3 in Liga 1 machbar, und wie lange dauert er? Lässt sich die KI aushebeln? Welche Entscheidungen sind egal oder immer gleich?
- **Vergleich:** derselbe Verein in derselben Welt, geführt von der KI.
- **Ergebnis je Karriere:** Manager-Tagebuch (Absicht, Folge, Auffälligkeiten) sowie Startwert, Code-Stand und Befehle zum Nachspielen. Befunde als O- oder B-Einträge.
- **Reihenfolge:** erst eine Probesaison in Liga 3 (reichen Lagebericht und Befehle?), dann ganze Karrieren. Vor dem langen Endlauf, weil Befunde noch Werte ändern können.
- **Grenzen:** Spielspaß beurteilt nur Matthias. Wenige Karrieren sind Einzelfälle, keine Statistik. Die Bedienung wird nur stichprobenartig im Browser geprüft.
- **Rechenzeit:** offen, nach der Probesaison schätzen. Vor jedem Lauf fragen.

### 10 Einsortiert

- T-16 Strategie-Entwurf: `docs/t16-strategie.md` (Oberliga in 20 Jahren an die Spitze; vier Rollen).
- O-107 (Verdacht Schlupfloch Manager beim Mäzen; mit einem Manager-Verein prüfen, T-16; Matthias 28.12.2026).

---

## Schicht 11 – Architektur und Struktur (geplant, nach Schicht 7; letzte Schicht von T-14, Matthias 01.01.2027)

- **Warum vor 10:** Schicht 10 testet mit der fertigen Fassung – Schalter weg, toter Code weg, Anzeige-Gewichte nachgezogen (A-70, B-34, O-96), sodass die Anzeige beim Probespielen stimmt. Korrekturen aus Schicht 10 werden im Abschluss kurz nachkontrolliert (Architekturtest, Schalterliste, `check:full --umbau` für reine Umbauten).

- **Neutraler Prüf-Chat** nach dem Muster der Architektur-Reviews 1–5.
- **Prüfliste:**
  - Architekturtest ohne Ausnahmen, Bereiche und Importrichtung;
  - Zahlen nur in `config/`, Inhalte als Daten, Befehlsliste;
  - Schalter abgebaut (P12, P23; `AST_VIS`-Rest);
  - toter Code (`stellschrauben-inventur`);
  - Leitplanken App/Multiplayer/Länder;
  - `aufbau.md` und `parameter.md` aktuell;
  - Laufzeit von `check:full` und einer Saison (O-49).
  - **Testsuite aufräumen (A-97, Matthias 25.12.2026):** jeden Test einordnen (behalten, in die Bereichsdatei verschieben, zusammenlegen, umschreiben, löschen); Dateien nach Paket (`p09`, `k18`, `b13`, `t10`, `z5` …) in die 21 Bereiche umordnen; Tests auf abgelösten Code (K-22, Schalter-Abbau) mit einem Abdeckungslauf finden; übersprungene Migrations-Tests löschen.
  - **Simulationsberichte zusammenlegen (A-154) und Labor-Code neu ordnen (A-155)** (Matthias 30.12.2026): erst die rund 15 Einzelberichte unter `details/` zu einem, dann `data/lab` und `scripts/simlab*.ts` je Bereich an einen Ort; Kennzahlen eines vorhandenen Laufs vorher und nachher gleich.
- **Korrekturen nur als reiner Umbau** mit gleichem Fingerabdruck (`check:full --umbau`), damit die Kalibrierung gültig bleibt.
- **Einsortiert:** A-44, A-06 (Umzug `data/lab` nach `packages/sim`), O-49, A-55 (falls nicht in P-24 erledigt), A-97; Reste aus P-10: A-08 (feste Zahlen), A-38, A-41, A-51, A-68 (Aussetzer Torhüter), A-53 (Schalter P12.ON); aus Schicht 8: A-70 (Anzeige-Gewichte nachziehen), O-96 (Schwellen Topform/Formtief), B-34 (Torhüterstärke in der Anzeige).

---

## Engine Freeze und Ende von T-14 (Matthias 01.01.2027)

1. **T-14 endet nach Schicht 11** mit der Freigabe durch Matthias: **Engine Freeze**. Gesichert werden `check:full --save` (Fingerabdruck = Freeze-Basis), `calibration.json`, Richtwerte in `analyse.ts`, Basen aller Schichten, Deploy auf „Deploy“.
2. **Freeze-Regel:** P-16, P-15, P-31, P-24 und A-93 ändern den Fingerabdruck nicht – jedes Paket besteht `check:full --umbau`. Bugfixes mit Spielwirkung und Befunde aus der Testreihe **brechen den Freeze nur mit Matthias' Ja**; dann Regressionsprüfung gegen alle Basen und neue Freeze-Basis.
3. **Große Testreihe T-17** nach den Oberflächen-Paketen: Spielgefühl (frühere Schicht 10), Claude-Karriere (T-16), O-107, Affentest, KI als Spieltester, Matthias selbst.
4. **Langer Lauf parallel zur Testreihe:** 16 Welten × 25 Saisons, alle Messfühler, über Nacht auf dem Laptop. Er zeigt Plateau oder Dauertrend, späte Effekte (Legenden, Förderverträge) und seltene Fehler – auf dem Stand, der an Tester geht. Bricht die Testreihe den Freeze, wird er danach wiederholt.
5. **Finale Abnahme R-1:** Bericht des langen Laufs gegen alle Richtwerte, Regression gegen die Freeze-Basis, Nachkontrolle Architektur (Architekturtest, Schalterliste, `check:full --umbau`), Freigabe durch Matthias. Gesichert: `sim-ergebnisse/grundlage-r1/`, Git-Tag `baseline/r1` (über den Chat-Zugang gesperrt, sonst Commit-Kennung), `kalibrierung.md`. **Deploy R-1.**

---

## Rollen und Übergaben

| Wer | Macht | Übergabe |
|---|---|---|
| **Runde-Chat** (einer, Startprompt `docs/t14-startprompt.md`) | Messen, Auswerten, Vorschläge nach Schema, Stellschrauben drehen, kleine Fehler (Größe S) selbst beheben, Wechselwirkungs-Check, Doku | Zweig `t14-runde`; hält die Zeile „Spiellogik“ im Arbeitsstand; Haltepunkte an Matthias |
| **Bau-Chat** (bei Bedarf) | Logik- und Engine-Änderungen ab Größe M (z. B. Torhüter-Engine aus 2a, Regeln der KI aus 5) | eigener Zweig von `t14-runde`, Rückgabe per Merge; der Runde-Chat pausiert die betroffene Schicht |
| **UI-Chat** (Schicht 9, Startprompt `docs/t14-schicht9-startprompt.md`) | Bildschirmfotos, Befundliste, CSS- und Ansichts-Korrekturen | eigener Zweig, keine Spiellogik; Zustände aus den Spielständen der Runde |
| **Prüf-Chat** (neutral) | zweimal: nach Schicht 2 + 8 (Engine-Stand) und als Schicht 11 | liest nur, Bericht nach `docs/` |
| **Begleit-Chat** (Startprompt `docs/t14-begleit-startprompt.md`) | Gespräche außerhalb der Läufe: Stand erklären, Ergebnisse einordnen, Entscheidungen vorbereiten; rechnet nicht, ändert keinen Code | Ablage `docs/t14-begleitung.md`, die der Runde-Chat vor jeder Schicht liest |
| **Matthias** | Soll je Spielwert (E2.3), Freigaben je Schicht, Schicht 10 spielen, Urteil Schicht 9, „Deploy“ | – |

**Deploy gebündelt:**
- nach Schicht 2 + 8;
- nach 3 + 4;
- nach 5–7;
- am Abschluss.

Vorher jeweils der Rücksprungzweig `release/vX`.

---

## Alte T-Einträge (entschieden 16.12.2026: geschlossen, „aufgegangen in T-14“)

| Eintrag | Geht auf in | Vorschlag |
|---|---|---|
| T-05 Playtesting | Schicht 10 | schließen („aufgegangen in T-14“) |
| T-06 Gesamtlauf 8 × 15 | Abschluss | schließen |
| T-07 Zielwerte Jugend, Stadion, Ruhe, Ausland | Schichten 3, 5, 6, 7 | schließen |
| T-09 Stärke-Drift | Schicht 7 | schließen |
| T-12 Engine-Vollprüfung Phase 5–8 | Schichten 1, 2, 3 | schließen; Bericht und Aktionsliste bleiben als Grundlage |
| T-13 Tuning-Runde | ganze Runde, Anzeige in Schicht 8 | schließen |
| T-15 Vergleich mit/ohne P-23 | Schicht 6 | bleibt als Teilschritt unter T-14 |

Die zugehörigen Beobachtungen hängen ab 16.12.2026 an T-14, mit der Schicht im nächsten Schritt.

**Einschwingen (Matthias 20.12.2026, E3.30):** In allen T-14-Auswertungen wird Saison 1 ausgeklammert – die Startwelt ist nicht im Gleichgewicht (Moral 62 gegen 45–50 ab Saison 2). Läufe planen deshalb eine Saison mehr ein; Drift-Kennzahlen vergleichen die letzte mit der zweiten Saison.
