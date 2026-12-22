# T-14 Schicht 4 – Abdeckungsliste „Saison und Liga“ (Entscheidungen fertig, Gegenprüfung offen, 22.12.2026)

Runde-Chat. **Noch nichts gerechnet, kein Code geändert.** Aus dem Code gelesen (Stand `main` b7955143), Bänder aus `saison-del.md`
(Tabelle, Playoffs, Auf-/Abstieg) und `statistik-del.md` (Scorer). Alle Zeilen sind entschieden (Abschnitt E, E4.1–E4.9); die Gegenprüfung durch einen zweiten Chat steht aus.

- **Art:** **DEL** = Band aus echter Statistik (Liga 1 = DEL, Liga 2 = DEL2) · **Design** = beschlossenes Ziel · **genau** = Regel, muss immer stimmen · **ohne Ziel**.
- **Heute** = Lauf 4 aus Schicht 3 mit KI (`S3c-ruhe-l4/mit-ki/`, 8 Welten × 8 Saisons), Liga 1 / 2 / 3; „–“ = nicht im Bericht.
- **Messung:** **B** = steht schon im Bericht · **R** = laut Code aus den Rohdaten eines Welt-Laufs ableitbar, nur Auswertung fehlt · **F** = neuer Messfühler nötig · **S** = Standbild (Startwelt oder gesicherter Stand, ohne Saisonlauf) · **T** = Test am Code.

## A Mechanismen (Stellschrauben-Gruppen)

### A-I Tabelle und Ausgeglichenheit

| # | Mechanismus | Stellschrauben | Kennzahl | Band L1 / L2 / L3 | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A1 | Spreizung der Kaderstärke in der Tabelle | `LEAGUE_SPREAD`, `LEVEL_QUALITY` (`data`), Etat (A12); Engine gesperrt | Punkte je Spiel Erster minus Letzter | 1,0–1,5 / 0,8–1,6 / wie L2 | DEL / DEL2 / Design (E4.4) | 1,43 / 1,20 / 1,62 (L3 falsch gemessen, C1) | B, L3 korrigieren |
| A2 | wie A1 | wie A1; `MOOD.REACT_UP` nur nach O-97 und mit Matthias | Top 4 gegen Bottom 4, Siege | 70–80 / 66–80 % / wie L2 | DEL / DEL2 / Design (E4.4) | 79,7 / 76,0 / 78,4 | B |
| A3 | wie A1 | wie A1 | davon nach Verlängerung/Penalty | 13–23 / 13–25 % / wie L2 | DEL / DEL2 / Design (E4.4) | 17,5 / 18,7 / 17,2 | B |
| A4 | Schlusslicht (O-60) | Spreizung, Etat des Schwächsten (A12), Neulinge (A17) | Punkte je Spiel des Letzten: Anteil Saisons ≥ 0,7 | ≥ 70 % in allen Ligen | Design (E4.2, E4.4) | – | R |
| A5 | Niederlagenserien | wie A4 | längste Serie der Liga, Ø je Saison | 9–13 / 8–13 / wie L2 (DEL Ø 11,0, DEL2 Ø 10,2) | DEL / DEL2 / Design (E4.5) | 12,0 / 10,8 / 14,4 (L3 über beide Staffeln, C1) | B, L3 je Staffel |
| A6 | Ausreißer | wie A4 | Saisons mit einer Serie über 17 / 22 / 22 | höchstens 1 von 10 | Design (E4.5) | größte Serie 22 / 21 / **44** (Emden, 0 Punkte) | R |
| A7 | Stärkekurve (O-97) | Engine gesperrt | Siegchance +1 / +3 Stärkepunkte | 64–66 / 85–88 % | Design (Schicht 2) | 63,2 · 62,5 · 65,1 / 83,5 · 82,3 · 86,7 | B |

### A-II Playoffs und Meister

| # | Mechanismus | Stellschrauben | Kennzahl | Band L1 / L2 / L3 | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A8 | Serien ab Viertelfinale (best of 7; L3 Achtelfinale best of 5) | `LeagueFormat` (`playoffBestOf`, `crossFirstBestOf`), Stärkekurve | Serie gewinnt der schlechter Platzierte | 20–30 / 22–34 % / wie L2 | DEL / DEL2 / Design (E4.4) | – | R |
| A9 | Pre-Playoffs (Platz 7–10, best of 3) | `prePlayoffBestOf` | schlechter Platzierter gewinnt | 40–60 % in allen Ligen | DEL / DEL2 / Design (E4.4) | – | R |
| A10 | Außenseiter mit besserem Zustand (Zielbild P-22) | Zustand (gesperrt) | Anteil gewonnener Serien | ohne Ziel – mit A8 abgedeckt | ohne Ziel (E4.9) | 54 / 55 / 43 % | B |
| A11 | Meister | Etat, Preisgeld, Stärkekurve; L2/L3: Aufstieg | a) Hauptrunden-Erster wird Meister | 3–6 / 1–4 von 10 / wie L2 | DEL / DEL2 / Design (E4.4) | – | R |
| | | | b) verschiedene Meister in 10 Saisons | 3–6 / ohne Ziel / ohne Ziel | Design (E4.1, E4.3) | 4,6 / 7,1 / 7,6 (in 8 Saisons) | B, auf 10 Saisons |

### A-III Startwelt

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A12 | Spreizung der Startwelt | Vereinsvorlage `base` × `LEAGUE_SPREAD` 0,6, `BUDGET_BY_PROFILE`, `SALARY.FIT_SHARE` (`fitClubsToMoney`: Kader nach Geld) | Stärke des Schwächsten gegen Ligaschnitt; Abstand Stärkster–Schwächster je Liga | Schwächster höchstens 1,5 unter dem Schnitt (überschlagen ≈ 30 % Siege ≈ 0,9 Punkte je Spiel, DEL-Median des Letzten 0,96) | Design (E4.6) | – (O-60, 16.12.: Tübingen 10,4–11,4 gegen 12,6) | S |
| A13 | Schwächster immer derselbe | wie A12 | Anteil Welten, in denen derselbe Verein in Saison 1 Letzter wird | höchstens 50 % | Design (E4.6) | – (O-60: „fast jede Welt“) | R |
| A14 | Niveau der Ligen | `LEVEL_QUALITY`, `LEVEL_IMPORTS`, `STRONG_IMPORTS`, `FRESH_LEVELS` | Ø Stärke, Drift | Drift ±0,5 | Design → Schicht 7 | −0,01 / +0,68 / +0,76 | B |
| A15 | Verteilung der Stars (O-83) | Startkader, Importregel, Gehaltsmarkt | Ø Punkte Top 10; 50+ Punkte; 20+ Tore | 47–57 / 57–64 / wie L2 · 3–10 / 8–19 / wie L2 · 12–19 / 18–22 / wie L2 | DEL (Schicht 2) | 59,5 / 60,0 / 55,9 · **12,1** / 11,6 / 8,3 · 19,4 / 19,3 / **16,0** | B; dazu Ø Stärke der ersten Reihe gegen den Rest (S) |

### A-IV Auf- und Abstieg

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A16 | Wechsel nach Ligaformat | `lastPlaceDown`, `playdowns`, `leagueMoves`, `leagueAssignment` | Ligagrößen 14/14/12/14; Wechsel je Saison L1↔L2 1, L2↔L3 1, L3↔Regionalliga 2 (ohne Zwangsabstieg) | genau; weniger nur, wenn niemand eine Lizenz hat | genau | Ligagrößen ohne Befund; Wechsel – | B (Größe), R (Wechsel) |
| A17 | Neulinge aus der Regionalliga (Rest B-25) | `newcomerClub` (Basis 90 ± 3), `SALARY.NEWCOMER_FIT_SHARE`, `AI_MONEY.CUT_KEEP` | Punkte je Spiel im 1. Jahr; Neulinge mit < 0,3 | Ø ≥ 0,7; Anteil < 0,3 nur Information | Design (E4.5) | – (Coburg 0,40, Bamberg 0,23 unter den Beispielen) | R |
| A18 | Aufsteiger hält die Klasse | `PROMOTION.PHASE` 35/70 %, Kader im Sommer | Anteil nach dem 1. Jahr | 60–80 / 80–95 % / – | DEL / DEL2 | 69,6 / 85,7 | B |
| A19 | Durchgereichte Absteiger | `LEAD.RELEGATION_SHARE`, `SQUAD.RELEGATION_CUT`, Abstiegsklauseln | Absteiger steigt im Folgejahr wieder ab bzw. direkt wieder auf | ohne Ziel – Plausibilität: beides kommt vor (DEL2: 1 Durchgereichter) | ohne Ziel (E4.9) | – | R |
| A20 | Zwangsabstieg und Insolvenz | `DEBT`, `restructureFailures` | je Welt und 10 Saisons | ≤ 1 | Design → Schicht 6 | 0 (auch 0 Sanierungsfälle: Mechanismus kommt in 64 Saisons nie vor) | B |

### A-V Auflagen

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A21 | Aufstiegslizenz | `LICENCE` (Konto ≥ 0, Gehälter ≤ 105 % des Rahmens), Gästekabine `ROOMS.AWAY_MIN` | Meister ohne Lizenz je Liga; Grund; niemand hat eine Lizenz | Meister ohne Lizenz 0–2 von 10 Saisons; „niemand“ nur Information; kommt eine Verweigerung nie vor, Matthias melden | Design (E4.7) | – | F (Zahl und Grund); Meister ohne Aufstieg R |
| A22 | Hallen-Auflagen | `ROOMS.LICENCE_ROOMS`, `LICENCE_COMFORT`, `LICENCE_FINE`, Frist 1 Saison | Vereine mit Strafe je Liga und Saison; Aufsteiger, die nach der Frist erfüllen | 0–2 Vereine mit Strafe; Aufsteiger nur Information | Design (E4.7) | – | F |
| A23 | U23-/Akademie-Mindeststandard | `YOUNG.STANDARD_TABLE`, `STANDARD_PENALTY`, `STANDARD_GRACE` | Vereine mit Strafe; unter dem Standard (Information) | 0–2 Vereine mit Strafe | Design (E4.7) | 1,0 / 1,5 (Saisonstart); Strafe 0,02 / 0,05 | B |
| A24 | Prestige-Erwartung (Liga 1) | `GROUNDS.CLAIM_ADAPT`, `LEAGUE_FACTOR`, `TRUST_*` | Vereine über der Toleranz; Vertrauensabzug je Verein | ohne Ziel – Eichung in Schicht 6/7 (O-63) | ohne Ziel (E4.7) | 2,2 %; 0,2 Punkte | B |

### A-VI Saisonziel, Vorstand, Chancen (aus Schicht 3 hierher verwiesen)

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A25 | Saisonziel nach Stärkerang | Ränge 2/4/6/10 (fest in `flow/economy.ts`), `PLAN.GOAL_PLACE` | Vereine, die ihr Ziel erreichen | 40–60 % | Design (E4.8) | – | R |
| A26 | Vertrauen und Jobgefahr | `BOARD_WEIGHTS`, `BOARD.ULTIMATUM_BELOW` 35, `BOARD.FINANCE`, `CHARACTER`, `LEAD.TASK_*`, `LEAD.PLAN_*`, `LEAD.CLAIM_ADAPT`, `PLAN.TRUST_*`, `BOARD_T14` | Vereine unter 35 **nach der Saisonbilanz** (Ultimatum) | 10–25 % | Design (E4.10) | überschlagen 10 / 23 / 27 % (E3.62); letzte Spielwoche 9,4 / 14,0 / 14,1 % | F |
| A27 | Chancen-Tabellen der Prämien | `FINE.TITLE_CHANCE`, `FINAL_CHANCE`, `PLAYOFF_CHANCE` | gemessene Quote je Stärkerang gegen Tabelle (z. B. Stärkster wird Meister: Tabelle 36 %) | Abweichung ≤ 5 Punkte auf Rang 1–4 | Design (E4.8); sonst gemessene Werte eintragen | – | R |

### A-VII Kalender und Fenster

| # | Mechanismus | Stellschrauben | Kennzahl | Band | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A28 | Spielplan | `roundRobins`, `seasonDateOf` (Fr/So), Nord 44 auf 52 Spieltage verteilt | Spiele je Verein 52 / 52 / 44 · 52; Heim und auswärts gleich | genau | genau | Tabelle passt zu den Ergebnissen (ohne Befund) | T |
| A29 | Wechselfristen | Wechselschluss (fest: 58 Tage vor dem letzten Hauptrundenspieltag), `TRANSFER_WINDOW.PLANNING_MONTH` 11 | Termine stimmen mit Anzeige und Regel überein | genau | genau | – | T |
| A30 | Meldung Fenster auf/zu (A-72) | neu, aus den Regeln A29 abgeleitet | Meldung erscheint: Öffnung am Tag, Schließung 2 Wochen vorher und am Tag, als Fenster | genau | Design (Matthias 20.12.) | fehlt | T |
| A31 | Tabellenrechnung robust (O-64) | `standings` | kein Absturz bei Spiel mit Verein außerhalb der Liga | genau | genau | stürzt ab (kommt im Spiel nicht vor) | T |

## B Zahlen und Aussagen, die der Spieler sieht

| # | Ort | Zahl / Aussage | Zeile / Band |
|---|---|---|---|
| B1 | Ligen › Tabelle | Punkte, S/SnV/NnV/N, Tore, Tordifferenz, Formstreifen, Zonen | A1–A6; Rechnung genau (A16, A28). Reihenfolge bei Gleichstand: Tordifferenz, dann Tore – ohne Ziel (E4.9) |
| B2 | Ligen › Playoffs | Baum, Serienstand, Platz, Best-of; Vorschau „nach aktuellem Stand“ | A8, A9, A11; Länge der Serien nicht recherchiert → ohne Ziel (E4.9) |
| B3 | Ligen › Teams, Spieler | Teamstatistik, Scorerlisten | Schicht 2 (A15 für die Spitze); Zuschauerspalten → Schicht 6 |
| B4 | Spieltag, Kopfzeile | „Spieltag x von y“, Phase, Klassenerhalt / Abgestiegen | A16, A28; **Verdacht C2** |
| B5 | Saisonende | Meister, Absteiger, Ergebnis des eigenen Vereins, Banner | A11, A16; **Verdacht C2** |
| B6 | Meldungen | Lizenz verweigert, Nachrücker, Grund | A21 |
| B7 | Meldungen | Aufstieg, Abstieg, Zwangsabstieg, Insolvenz, neue Vereine | A16, A17, A20 |
| B8 | Meldungen, Halle | Auflagen, Frist, Strafe | A22 |
| B9 | Jugend | Mindeststandard mit Erfüllt/Fehlt, Frist | A23 |
| B10 | Vorstand, Übersicht | Saisonziel, Vertrauen, Ultimatum | A25, A26 |
| B11 | Finanzen, Markt | Datum der Wechselfrist | A29, A30 |
| B12 | Saisonrückblick | Auszeichnungen, All-Star-Team, Jahrbuch (Bilanz, längste Siegesserie, höchster Sieg), Platzverlauf | ohne Ziel (E4.9) – folgt aus Tabelle und Statistik |
| B13 | Kaderplanung | Ausländer über dem Limit der neuen Liga | A16; Regel genau (Dauerprüfung Ausländergrenze) |
| B14 | Verträge | Titel-, Final- und Playoff-Prämie | A27 |

## C Funde beim Lesen des Codes

- **C1 Liga 3 wird falsch gemessen.** „Erster minus Letzter“ vergleicht den Besten und Schlechtesten aus **beiden** Staffeln (26 Vereine, `lab/run.ts`), DEL und DEL2 haben 14. Der Wert 1,62 ist dadurch zu hoch. Korrektur: je Staffel rechnen, dann mitteln (nur Messung). Dasselbe gilt für die längste Niederlagenserie (A5). „Top 4 gegen Bottom 4“ rechnet schon je Staffel.
- **C2 Verdacht: falsche Anzeige „Abgestiegen“.** Hat in der Liga darunter niemand eine Lizenz, bleibt der sportliche Absteiger drin (`leagueMoves`). Anzeige am Saisonende und Spieltag, Saisonbilanz des Vorstands und Sponsoren lesen aber `comp.down` und behandeln ihn als Absteiger. Am Code gelesen, nicht nachgestellt; Häufigkeit zeigt A21. Backlog B-36.
- **C3 Meister in Liga 2 und 3 können ihren Titel kaum verteidigen,** weil der Meister aufsteigt. Viele verschiedene Meister folgen also aus der Regel, nicht aus zu viel Zufall (E1).
- **C4 Feste Zahlen in der Logik** (gegen Eckpfeiler B4): Wechselschluss `3 - 61` in `competition/competition.ts`, Ränge des Saisonziels in `flow/economy.ts`, Neulingsstärke `90 ± 3` in `data/transition.ts`. Vorschlag wie A-71: reiner Umbau nach `config/` vor dem ersten Lauf. Backlog A-79.
- **C5 Saison 1** zählt in den Zielzeilen der Tabelle noch mit; nach E3.30 muss sie raus. Ausnahme A12 und A13 (Startwelt). „Verschiedene Meister“ braucht dann 11 Saisons Lauf oder eine Umrechnung.
- **C6 Titelchance in Liga 3 vermutlich doppelt so hoch wie möglich.** `successChance` nimmt den Rang in der eigenen Staffel; Nord und Süd spielen aber um **einen** Titel. Der Stärkste jeder Staffel rechnet mit 36 %, zusammen ergeben beide Staffeln rund 200 % statt 100 %. Bei den Playoffs stimmt es (8 je Staffel). Wird mit A27 gemessen.

## D Nicht in Schicht 4

- Engine und Zustand (`STATE`, `TANK`, `MOOD`, `FORM_EXP`, Kabine, `CALM`) → gesperrt; einzige Ausnahme `MOOD.REACT_UP` (A2).
- Preisgelder, Einnahmen nach dem Aufstieg, Auslastung (89 / 84 / 78 %, über dem Band) → Schicht 6.
- Wechsel des Kaders beim Auf-/Abstieg, Klauseln, Import-Markt → Schicht 5.
- Drift der Ligen, Prestige über viele Jahre → Schicht 7. Aussehen von Tabelle und Baum → Schicht 9.

## E Entscheidungen (alle getroffen, Matthias 22.12.2026)

| # | Frage | Zeilen | Entscheidung |
|---|---|---|---|
| ✓ E1 | Verschiedene Meister in Liga 2 und 3 | A11b | **entschieden (E4.3, 22.12.2026):** 3–6 nur für Liga 1; Liga 2 und 3 ohne Ziel (C3) |
| ✓ E2 | Bänder für Liga 3 (keine Recherche) | A1–A6, A8, A9, A11a | **entschieden (E4.4, 22.12.2026):** Bänder der Liga 2 als Designziel, je Staffel gemessen |
| ✓ E3 | Niederlagenserien und abgeschlagene Vereine | A5, A6, A17 | **entschieden (E4.5, 22.12.2026):** Ø 9–13 (L1) bzw. 8–13 (L2, L3); über 17 bzw. 22 höchstens in 1 von 10 Saisons; Neulinge Ø ≥ 0,7 Punkte je Spiel |
| ✓ E4 | Schwächster Verein der Startwelt (O-60) | A12, A13 | **entschieden (E4.6, 22.12.2026):** höchstens 1,5 Stärkepunkte unter dem Ligaschnitt; derselbe Verein höchstens in der Hälfte der Welten Letzter der Saison 1 |
| ✓ E5 | Wie oft Auflagen greifen | A21–A24 | **entschieden (E4.7, 22.12.2026):** 0–2 Meister in 10 Saisons ohne Aufstieg je Liga; Halle und Akademie je Saison und Liga 0–2 Vereine mit Strafe; Prestige-Erwartung ohne Ziel |
| ✓ E6 | Saisonziel, Jobgefahr, Prämienchancen | A25–A27 | **entschieden (E4.8, 22.12.2026):** 40–60 % erreichen ihr Ziel; Jobgefahr ersetzt durch E4.10; Chancen-Tabelle auf Rang 1–4 höchstens 5 Prozentpunkte neben der Messung |
| ✓ E7 | Zeilen ohne Ziel | A10, A19, B1 (Gleichstand), B2 (Serienlänge), B12 | **entschieden (E4.9, 22.12.2026):** ohne Ziel, nur Plausibilität |

## E2 Gegenprüfung (`abdeckung-schicht4-pruefung.md`, eingearbeitet 22.12.2026)

Alle Funde am Code nachgelesen. Abweichung: **F10** stimmt nur zum Teil – einen allgemeinen Hinweis zur Aufstiegslizenz gibt es vorab im Tutorial (`tutorial/hints.ts`), aber nicht den Stand des eigenen Vereins.

| Fund | Zeile | Ziel |
|---|---|---|
| F1 | Playdowns Liga 2: Absteiger nach Platz 11–14 | ohne Ziel (E4.13) |
| F2, L9, L12 | A27 dazu `OUTLOOK`, `CALC.PLAYOFF_REACH`, `PLAYOFFS`; Finalchance in Liga 3 wie C6 | ≤ 10 Punkte, Endlauf ≤ 5 (E4.12, E4.18) |
| F3, B-a | Erreichte Runde wird in jeder Liga gleich bewertet und richtig benannt | genau, T (E4.11) |
| F4, F5, F6 | Nachrücker; Sonderfälle der Ligazuordnung (Zwangsabstieg in jeder Liga, des Meisters, des Absteigers, zwei zugleich, niemand mit Lizenz) | genau, T (E4.16) |
| F7 | Neue Vereine: Stadt ohne Jahreszahl, keine Dublette | genau, T (E4.17) |
| F8 | Auftrag und Planungsnote (A26) | ohne Ziel (E4.18) |
| F9 | Kein Sommertermin vor dem letzten Spiel aller Ligen | genau, T (E4.17) |
| F10 | Stand der Aufstiegslizenz auf der Finanzseite | Anzeige (E4.17) |
| B-b, B-c, B-f | Karte „Absteiger“ in Liga 3 (zwei Vereine), Archiv, Spielende durch Abstieg/Insolvenz | genau, T |
| L1 | A26 nach der Saisonbilanz | 10–25 % (E4.10) |
| L2–L4, O-98 | A12 je Staffel, Ø ≤ 1,5 und nie über 2,0; Gehaltsrahmen ≤ 3,5 : 1; Stärkeabstand Information | Design (E4.14, E4.15) |
| L5, L8 | A25 je Saisonziel; A27 nach dem Rang der bestmöglichen Aufstellung | gebaut |
| L6 | A22 nur Liga 1 und 2 (Liga 3 ohne Auflagen) | gebaut |
| L11, L20, L26, B-d | Neulinge halten die Klasse, Datum des Wechselschlusses, erste Reihe gegen den Rest, Ruhmeshalle | ohne Ziel (E4.18) |
| L14, L15 | Ausreißer-Serien, „Erster wird Meister“, Klassenerhalt: Zufall ± 7–11 Punkte, Grenzwerte wie Gelb lesen | – |
| L16 | Lauf über 11 Saisons | erledigt |
| L17–L19 | Quelle: Zählweise der DEL-Serien offen; 2020/21 (kürzere Serien, zwei Gruppen) und Saisons mit 15 Teams bewusst in den Spannen | Vermerk |
| L21, L22 | feste Zahlen, Stellschrauben in `data/` | A-79 |
| L23 | C2 trifft auch Archiv, Auftrag, Prestige-Bilanz | B-36 |
| L25 | kein festes Budget | E4.19 |

**Querbezüge (L24):** Startwelt (A12) → A13, A4, A5, A6, A1 · Neulinge (A17) → Schlusslicht der Liga 3 · Stärkekurve (A7) → A8, A9, A11 → A27 → A25 → A26 · Lizenz (A21) → A16, A18, A11b · Rückwirkung auf Schicht 3: A1, A5, A25 → Vertrauen, Trainerwechsel, Ruhe. **Andere Schicht:** Tabelle in Abschnitt 3 der Gegenprüfung gilt.
**Noch offen:** L7 (Aufsteiger erfüllt die Auflagen nach der Frist), L10 (Absteiger in die Staffel seiner Region, Test), Tests zu F6.

## F Werkzeuge (Schritt 2, 22.12.2026, gebaut auf `t14-runde`, nicht auf `main`)

- **Gebaut:** Bänder in `lab/analyse.ts`; Messfühler `lab/league.ts`; Bericht `schicht4.md` je Lauf mit allen Zeilen A1–A27 außer den unten genannten. C1 (Liga 3 je Staffel) und C5 (ohne Saison 1) erledigt. Reiner Umbau, Fingerabdruck gleich.
- **Geprüft** mit Tests an der vorgerechneten Testsaison und an Kunstdaten. **Noch nicht** in einem echten Welt-Lauf gelaufen – kurzer Funktionslauf vor dem ersten Lauf nötig.
- **Definitionen:** Niederlagenserie nur Hauptrunde, jede Niederlage zählt (auch n. V.). Playoff-Serien Liga 3 ab Achtelfinale, gleicher Platz in Nord und Süd zählt nicht. „Hauptrunden-Erster“ in Liga 3 = Erster einer Staffel (zwei Anwärter, Wert daher eher höher als in Liga 2). „Verschiedene Meister“ über Fenster von zehn gezählten Saisons, braucht also 11 Saisons. Saisonziel erreicht = Sportnote der Saisonbilanz mindestens „okay“. Hallenstrafe schließt die Gästekabine ein.
- **Aus Lauf 4 ohne neuen Lauf:** ausgewertet, alle drei Ligen (`S4-vorab/auswertung.md`). Dort nicht enthalten: Lizenzgründe, Strafen der Halle, verschiedene Meister in 10 Saisons.
- **Ohne Messfühler:** A20, A24 (stehen in `ziele.md` und `p23.md`), A10 (`schicht3.md`), A15 „erste Reihe gegen den Rest“ (Standbild), A28–A31 (Tests am Code, Schritt 5).

**Nicht recherchiert:** Oberliga, Länge der Serien, Lizenzverweigerungen und Insolvenzen in DEL/DEL2, Tie-Break-Regeln.
