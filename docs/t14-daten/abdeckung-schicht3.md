# T-14 Schicht 3 – Abdeckungsliste (fertig, 19.12.2026)

Stand 19.12.2026, 22:00, Runde-Chat. Entscheidungen Matthias: E3.1 Zielart „Designziel“ (beschlossene Ziele aus R21/R23, P-25, P-22) zählt wie ein Band; E3.2 **keine DEL-Recherche** für Schicht 3; E3.3 Serien, Krisen und Trainerentlassungen ohne Ziel; E3.4 Tank ohne Ziel (Plausibilität); E3.5 Gegenprüfung durch einen zweiten Chat; E3.6 Verteilung von Form und Moral, Chemie-Verlauf, Charakter und Gegenmittel der KI ohne Ziel (Plausibilität) – ihre Wirkung prüfen A1–A3, A9 (Top-Zustand) und A12/A13; E3.7 (G1, 19.12.) Zugwirkungen: Psycho und Opferbereit einschalten mit den Zielwerten aus `config/` als Designziel (A27 muss grün bleiben), übrige Zugwirkungen ohne Ziel mit Maß „kein Zug stärker als Form 0,24“ (A30); E3.8 (G2, 19.12.) Zahlen von Sommer, Auszeichnungen und Untergrenzen nach `config/` (A-71, reiner Umbau vor dem ersten Lauf); Zustand zum Saisonstart mit Designziel (A31); E3.9 (G3, 19.12.) neue Zeilen A32–A39 und F12-Ziele wie vorgeschlagen; E3.10 (G4, 19.12.) Definitionen Kippen, Zurück, gut gebaut, Euphorie (Abschnitt E); E3.11 (G5, 19.12.) Ziele je Liga, Quellen und Formalien wie vorgeschlagen; Vorschau: Favorit ist, wer den stärkeren Kader hat (nominell), keine Kennzahl (K3.17/K8.6 entfallen); E3.12 (G6, 19.12.) Laufbudget ≈ 1,5 h Laptop, höchstens 4 Starts (Abschnitt H); E3.13 (19.12.) A30 erweitert auf alle P-12-Zugwirkungen im Spiel: Psycho (auch Strafen), Provokateur, Eiskalt, Freigeist, Diva mit den Zielwerten aus dem Zugkatalog (gebaut auf `t14-runde`); E3.14 (20.12.) A7: Abstand Welt minus Labor −1 bis +2 Punkte statt 2–4 (E2.2), weil Form, Moral und Ruhe relativ zur Erwartung entstehen und den Stärkeren nicht systematisch begünstigen (Messung S3a: ≈ 0); E3.15 (20.12.) O-84: Woche ohne Pflichtspiel = Rückkehr zur Mitte wie nach 2 Spielen, halbe Strafe für harte Wochen ohne Spiel; ein Rest-Verlust in der Vorbereitung bleibt gewollt und wird über Moral-Trainingslager und Team-Events der KI im Sommer aufgefangen (P4); E3.16 (20.12.) K3.3 Top-Zustand = Team-Spieltag, an dem die Tagesstärke mindestens 0,6 Stärkepunkte über der Nennstärke liegt (≈ halbes „alles top“), Ziel ≤ 10 %. E3.17 (20.12.) Moral führt: bei vollem Tank wirkt Fitness halb so stark wie Moral (1 : 2), im Spielverlauf darf die Fitness über den Tank übernehmen; gemessen im Spiel-Labor ohne Tankverbrauch, Ziel Fitness ÷ Moral 0,35–0,65 (±30 %). E3.18 (20.12.) Form sprunghafter: Formpunkte je Notenpunkt 4 → 6 (Variante `p3-form-ausschlag`); jede Änderung aus P3–P5 wird einzeln als Variante gegen die Basis gemessen, dazu alle zusammen. Messkorrektur M3a: Moral, Fitness und Form nur der Feldspieler (Torhüter neutral, P-22 Z3). E3.19 (20.12.) Note gegen die Erwartung: eine Note für Anzeige und Form; Leistung minus Erwartung aus den Nennwerten (Eiszeit, Wert gegen den Gegner, Stärkeabstand), wer das Erwartete leistet, bekommt die Mittelnote 3,3; Form = (Mittelnote − Note) × Faktor, linear, ohne eigenen Formzufall, Beständigkeit wirkt weiter; Faktor auf Streuung der Form ≈ 11. Ersetzt die Variante „Ausschlag 6“; Variante `p3-formnote`. E3.20 (20.12.) Torhüter: Verschiebung der Tagesform aus Form und Bereitschaft × 0,7 (Ziel top ≈ +0,25; gemessen 2,9 Stärkepunkte je Einheit Verschiebung statt ≈ 2,0 bei P-22), Variante `p3-torhueter`. E3.21 (20.12.) Umrechnung des Torhüterzustands in Punkte (Anzeige, Schätzung, Tagesstärke, KI-Aufstellung) mit der Schärfe der Engine `DUELS.K_G` statt des toten `K08.K_G` 0,049; Variante `p3-th-umrechnung`, toter Wert wird nach der Entscheidung entfernt. E3.22 (20.12.) Zustand nach unten stärker: `STATE.READY_DOWN` 0,027 → 0,04 (Fitness schwach −0,24 → ≈ −0,36, Moral schwach ≈ −0,41; „alles top gegen alles schwach“ ≈ 2,9 – im gemeinsamen Lauf prüfen), Variante `p3-fitness-unten`. E3.23 (20.12.) Unklare Rollen erzeugen Konflikte (statt Konkurrenz nach Liga-Rang, zu aufwendig): benachbarte Spieler gleicher Position (und Torhüter 1/2) unter 0,5 Anzeigepunkten Abstand reiben sich je Spiel, 0,3 × Ego/Ehrgeiz, in jeder Liga gleich; Regel R27 (`docs/ruhe-im-verein.md` auf `t14-runde`), Variante `p4-rollen` (Reibung 1,0 je Spiel; Probe: unklare Paare +10 → −4, Abneigung 5 → 17, Kabine unverändert). E3.24 (20.12.) Konflikte schlagen auf die Kabine durch: `CABIN.DISLIKE_W` 2 → 8, `ENEMY_W` 4 → 16 (Probe: Kabine min −15 → −35, zerstrittene Vereine −6 → −22, Median +8 → +2), Variante `p4-kabine`; Lager als eigene Mechanik erst, wenn Vereine mit Lagern danach noch nicht kippen. E3.25 (20.12.) KI bucht im Sommer ein eigenes Trainingslager wie der Manager (Teambuilding bei Ø Moral < 52 oder Ruhe < 0, Skandinavien bei Ziel Titel/Halbfinale, sonst zu Hause; 14/7 Tage nach Geld), Variante `p4-ki-lager`; Termine in der Vorbereitung für alle als Konzept K-20. E3.26 (20.12.) Anlässe seltener: Raten aus der Lage × 0,6 (mit Handlung erwartet 2,2–2,9 je Verein und Monat, Ziel 1–3), KI-Pressekonferenz frühestens alle 6 Wochen; Variante `p4-anlaesse`. E3.27 (20.12.) Schärfe der Anlässe × 1/0,6 (psychologische Wirkungen) in derselben Variante: Druck aus den Anlässen bleibt gleich, mehr Druck kommt nur aus der Kabine (`p4-kabine`). E3.28 (20.12.) Eiszeit macht müde: `COND.DRAIN_PER_MIN` 0,7 → 1,0 (Rechnung: Vielspieler ≈ 88 → 83–84 %, Ziel 80–82; vierte Reihe ≈ 94 %), Variante `p5-belastung`; im Lauf Verletzungen Liga 3 (Spieltage mit 4+ Verletzten 9,6 %, Grenze 10) und Stärkekurve mitprüfen. E3.29 (20.12.) Kondition im März (1–3 über Ziel) erst nach dem gemeinsamen Lauf: im Spiel wirkt die Fitness am Spieltag (heute im Ziel), E3.28 senkt sie ohnehin; nachstellen (Punkte je Spiel 2 → 1,5) nur, wenn die Fitness danach noch im Ziel ist. E3.30 (20.12.) Saison 1 wird in allen T-14-Auswertungen ausgeklammert (Einschwingen der Startwelt: Moral startet bei 62, Gleichgewicht ab Saison 2 bei 45–50; „Drift“ misst sonst nur den Fehlstart). Gilt für alle Schichten. E3.31 (20.12.) Frische der Vielspieler (A22, Ziel 80–82 %) wird bei Vereinen mit mittlerem Personal gemessen (Physio und Athletiktrainer 8–14); besseres Personal darf frischer halten (Ursache: Erholung nach Physio und Kondition, Liga 1 ≈ 35 % schneller). Kondition im März bleibt (E3.29). Verbrauch nach Gegnerstärke als Idee I-64. E3.32 (20.12.) Grenze „Spieltage mit 4+ Verletzten“ 10 → 12 %: mehr Verletzte bei mehr Belastung ist gewollt (L3 mit `p5-belastung` 12,2 %), Spiele mit Platzhaltern bleiben selten (≈ 1 je Saison). E3.33 (20.12.) Fitness nach unten: an der Rechnung ändert sich nichts, E3.22 verworfen (traf die Moral mit). 10 Punkte Fitness sind wenig (eine Woche Training): 62 = etwas schlapp (≈ −0,25 Ziel −0,17 bis −0,33), 52 = ziemlich platt (Ziel −0,32 bis −0,58, gerechnet ≈ −0,46); kein Deckel nach unten, vor dem Spiel höchstens Fitness 40 (≈ −5 % auf alle Werte). E3.34 (20.12.) Moral muss hoch gehen können (K3.3 neu gedacht, je Wert einzeln: Moral, dann Form, dann Fitness; gemeinsame Wirkung am Ende): Ziel der Moral-Mitte (Ø Feldspieler eines Vereins) schlecht geführt 40–45, Durchschnitt 60, sehr gut geführt 75–80 (heute 56–64, jeder Treiber nur ±2; Zerlegung `scripts/t14/moral-mitte.ts`); die 2–3 am besten geführten Vereine einer Liga (nicht die Tabellenspitze) haben über Phasen von 4–6 Wochen eine Moral von 75–85. Hohe Moral soll über bessere Noten die Form mitziehen (Spirale bis 1–1,5 Stärkepunkte, Matthias). E3.35 (20.12.) Verteilung der Moral-Mitte auf die Treiber (Spanne im Vereinsschnitt, schlechtester bis bester Fall): Kabine −8 … +8 (größter Treiber, P-22 „Kabinenmanagement“), Trainer −4 … +4, Führungslage (Vorstand, Fans, Finanzen, Mäzen) −4 … +4, Heimkabine −3 … +5, Eiszeit/Rolle −4 … +3 (neu nach oben: wer dauerhaft deutlich mehr Eiszeit bekommt, als die Vertragsrolle verspricht, gewinnt Moral; Plus kleiner als Abzug; kein Ausnutzen, weil Rollenversprechen im Gehaltsmarkt Gehalt ersetzen und die tatsächliche Eiszeit bei der nächsten Verhandlung zählt), Charakter bleibt. Umsetzung nur über Gewichte in `MORALE_MIDDLE` (`config/chemistry.ts`) und `ROOMS.LOCKER_MORALE` (`config/venue.ts`) plus zwei neue Stellschrauben (Punkte je Minute über der Erwartung, Obergrenze); Kabinengewicht gemeinsam mit den P4-Varianten (E3.24) einstellen; stärkere Mitte verschärft auch das Kippen → im gemeinsamen Lauf mit Punkt 5 prüfen. E3.36 (21.12.) Form muss hoch gehen können, bleibt individuell (kein größerer Mannschaftsanteil in der Note, Notenbausteine bleiben): Rücklauf zur Mitte je Spiel 0,10 → 0,04, Formpunkte je Note 4,2 → 2,7 (Variante A nach korrigierter Messung: Mannschaft mit Moral + Fitness top ≈ Form 62, Einzelstreuung unverändert ≈ 12; zuerst „Mitte“ 3,4 gewählt, auf falscher Messung), Variante `p6-form`. Befund Wirkung: Zustand aller Feldspieler zusammen ≈ 0,75 Stärkepunkte (Moral top ≈ +5 Pp, Moral + Fitness top ≈ +9 Pp, alles top ≈ +13 Pp), der Rest des Budgets (≈ 0,5) liegt beim Torhüter → eigener Punkt „Wirkung“ nach der Fitness (Ziel P-22: Topform gegen normal ≈ +1 Stärkepunkt). E3.37 (21.12.) Fitness muss hoch gehen können: Bezugswert „top“ 82 → 78 (= sehr gut geführter Verein mitten in der Saison: Kondition nahe der Grenze × Frische ≈ 95 %; 82 war praktisch die theoretische Höchstgrenze, Testwelten Saisonmitte 57–72); normal 72 und darunter (E3.33) bleiben, Wirkung von „top“ unverändert (E3.17); Variante `p6-fitness`. Erwartung (hochgerechnet): top geführte Mannschaft in guter Phase (Moral ≈ 80, Fitness ≈ 78, Form ≈ 60) gegen normal geführte gleich starke ≈ +0,5 Stärkepunkte nur Feldspieler, ≈ +0,9 mit Torhüter (heute ≈ +0,1). Nächster Punkt: Wirkung (Ziel P-22 ≈ +1,25). E3.38 (21.12.) Fitness am Anspruch des Spiels messen (Befund Lauf P6b: Liga 2/3 liegen nach P-25 F40 dauerhaft unter „normal fit“ 72 → das schwächste Glied bremst dort die Moral, Top-Zustand unerreichbar; Matthias: „sonst sind Liga 2 und 3 broken“). Kein Wert je Liga (wäre Hilfsgröße), sondern Ursache: der Bezug „normal“ der Fitness ergibt sich je Spiel aus dem Tempo beider Aufstellungen (Schnelligkeit), Startwert normal = 72 + 1,5 × (Tempo − 12), schwach/top und Tank-Schwellen verschieben sich mit; Fitnesswerte, P-25 (F40, Verletzungen, Rotation) und E3.33 bleiben. Anzeige (Symbole, geschätzte Stärke) nicht je Spiel, sondern mit dem Durchschnittstempo der eigenen Liga, damit fit/unfit nicht springt (Matthias). Weniger Verbrauch allein (I-64) reicht nicht: Kondition in Liga 3 ≈ 71. E3.39 (21.12.) Zustand der Feldspieler wirkt in Punkten statt in Prozent: Spielwert = Grundwert + Zuschlag, Zuschlag = (Faktor − 1) × 120 (Spielwertniveau Liga 1, dort ≈ unverändert); Begründung: Duelle entscheidet die Differenz in Punkten, in Prozent bringt derselbe Zustand in Liga 3 nur ≈ ⅔ (Grundwert 80 statt 120); Nebeneffekt: innerhalb einer Liga zählt der Zustand bei Star und Rollenspieler gleich. Drift: Grenzen der Zustandswerte unberührt, Wirkung in Stärkepunkten bleibt bei Drift stabil; Driftrisiko liegt bei E3.38 (festes Bezugstempo) → Zeile „Tempo je Liga und Saison“ in den Bericht, bei Drift Ursache in der Spielerentwicklung suchen, kein mitlaufender Bezug. Variante `p6-punkte`. E3.40 (21.12.) Größe der Wirkung × 1,5 nach oben (Matthias: Variante 2): Topphase einer top geführten Mannschaft ≈ +0,75 Stärkepunkte (≈ 60 % gegen eine gleich starke normale), alles top ≈ +1,9 (ersetzt P-22 E1 „≈ 1,25“); Feldspieler Bereitschaft 4,3 → 6,45 %, Form 2,0 → 3,0 %, Torhüter Form 0,053 → 0,0795, Bereitschaft 0,035 → 0,0525; nach unten unverändert (E3.33, Moral 35 ≈ −0,28) – damit wächst die Spreizung oben/unten. Variante `p6-wirkung`, alles zusammen `p6-final`. E3.41 (21.12.) Moral Liga 3: Mitte der besten Liga-3-Vereine 68,4 gegen 72,2 in Liga 1; größter Einzelgrund Heimkabine (alle Liga-3-Vereine Stufe 0 = −3, Liga 1 Stufe 2 = +2,5). Ursache in der KI-Vereinsführung: Startwelt Liga 3 Stufe 0, Heimkabine ist Sportbau (nur mit Einmalgeld, T-08 F7) und stand hinter Medizin und Kraftraum, ein Raum je Sommer, Absteiger legen still. Entscheidung: KI baut die Heimkabine zuerst (`AI_VENUE.ROOM_ORDER`), Variante `p6-kabine`, in `p6-final`. Prüfung 1 Welt × 4 Saisons: Liga 3 Stufe 1 nach 3 Sommern 11 von 26 (vorher 1), Liga 2 Stufe 2 7 von 14 (1), Liga 1 Stufe 3 9 von 14 (2); Gegenstück Liga 1 Kraftraum Stufe 3 1 statt 7, Medizin Stufe 3 6 statt 9 → P-25-Kennzahlen im nächsten Lauf beobachten. E3.42 (21.12.) Fans (Punkt 5, Befund: Fanstimmung Ø ≈ 70 statt 50, Sockel +18 bis +21 in der Führungslage): Fanlieblinge und Medienlieblinge verschieben die Mitte der Fanstimmung, statt je Spiel etwas aufzuschlagen (Größe offen). Ergebnisse wirken auf die Fanstimmung gegen die Erwartung aus der nominellen Stärke (Matthias): Veränderung = K × 2 × (Ergebnis − erwartete Siegchance), Heimvorteil in der Erwartung, Sieg/Niederlage nach Verlängerung ¾ bzw. ¼, ab 3 Toren Abstand × 1,4 in beide Richtungen, Startwert K = 1,5 (heutige Größe); wer wie erwartet spielt, bleibt im Schnitt unverändert. E3.43 (21.12.) Vorstand (Befund: Vorstandsvertrauen ist der Anker – Kipper starten mit ≈ 12 in die neue Saison, lange Euphorie hält ≈ 77 die ganze Saison): generelle Neubewertung im Sommer (Vertrauen geht ein Stück zur Mitte) und monatlicher Zwischenstand gegen das Saisonziel nach denselben Maßstäben wie die Bewertung zum Saisonende („Snapshot“). Idee I-65: Versprechen im Saisonabschluss-/Saisonstart-Gespräch, die Vertrauen zurücksetzen, bei Nichteinhaltung Abzüge (erst Idee). E3.43 geändert (21.12., R2, Matthias): Lauf P7 und Quellenzerlegung zeigten den Abfluss (≈ −12 je Vereins-Saison) fast ganz aus der Pleitenserie; der monatliche Zwischenstand brachte einen versteckten Anteil am Vertrauen und eine zweite Bilanzrechnung (Komplexität) und wird zurückgenommen, ebenso „Serienabzug im Zwischenstand“. Bleibt: Neubewertung im Sommer (halber Weg zur Mitte 60, `BOARD_T14`). Neu E3.44: Pleitenserie besteht überall nur aus Niederlagen nach regulärer Spielzeit, eine Niederlage n. V./P. beendet sie (`REL.STREAK_REG_ONLY`; Vorstand, Kabine, Trainerentlassung, Ereignisse; eine Definition). Monatlich gilt wieder ±0,5 je Platz gegen den Zielplatz. Arbeitsweise ab hier (Matthias): systematisch – alle Teile der Ruhe zusammen zerlegen, eine Gesamtvorlage, ein Diagnoselauf, dann ein voller Lauf. Projektanweisung D: Jede Zeile ist ein Mechanismus mit Stellschrauben (Gruppe in `config/`)
oder eine Zahl, die der Spieler sieht. Jede Zeile bekommt eine Kennzahl mit **DEL-/DEL2-Band**, ein **Designziel von Matthias**
(beschlossen, z. B. R21/R23, P-25) oder Matthias' Entscheidung **„ohne Ziel“**. Gegenprüfung: `abdeckung-schicht3-pruefung.md` (Auftrag `docs/t14-abdeckung-pruefauftrag-schicht3.md`).
**Funde der Gegenprüfung:** alle eingearbeitet – ohne Entscheidung (F2, F5–F7, F12-Zuordnung, L2, L7, L14, L16–L18, B-a–B-d, Abschnitt C) bzw. mit E3.7–E3.12 (Abschnitt G). **Liste vollständig:** jede Zeile hat eine Kennzahl und ein Designziel, das Band aus Schicht 2 (A27) oder die Entscheidung „ohne Ziel“; einzige Ausnahme A24 (O-61, Entscheidung am Haltepunkt 1 mit Daten, Testkonzept Schicht 3 Abschnitt 4). **Noch nichts gerechnet.**

Spalte „Art“: **DEL** = Band aus echter Statistik (Recherche vor dem ersten Lauf, Abschnitt D) · **Design** = beschlossenes Ziel ·
**?** = Matthias entscheidet (Band, Designziel oder ohne Ziel). „Heute“ = Q2 (19.12. vormittags, vor E2.35–E2.45) bzw. „–“ (nicht gemessen).
Messung: **W** Welt-Lauf (`simlab`), **L** Spiel-Labor neutral, **Z** Labor mit gesetztem Zustand (`--zustand`, Werkzeug fehlt), **V** Variante im Welt-Lauf.
**Eingang** = Gruppe aus einem anderen Bereich, die den Zustand mitverändert; sie wird in dieser Zeile mitgemessen, Ausbau und Kosten liegen in der genannten Schicht.

## A Mechanismen (Stellschrauben-Gruppen)

### A-I Wirkung des Zustands im Spiel (`playerState.ts`)

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A1 | Bereitschaft aus Fitness und Moral (schwächstes Glied), Form oben drauf | `STATE.REF_*`, `READY_*`, `FORM_UP/DOWN` | Wirkung top gegen normal je Größe in Stärkepunkten (K3.1); Fitness schwach gegen normal | Moral 0,36 · Form 0,24 · Fitness 0,16 (±30 %), Summe 1,1–1,4; Moral größte; seit E3.40 Summe ≈ 1,9 ± 30 % (Wirkung nach oben × 1,5; Einzelwerte entsprechend); Fitness ÷ Moral bei vollem Tank 0,35–0,65 (E3.17); Fitness nach unten ≈ 0,45 ± 30 % (P-22, L6) | Design (P-22) | – | Z |
| A2 | Alles top gegen schwach | wie A1 | Stärkepunkte (K3.2) | 2,0–3,0 | Design (P-22) | – | Z |
| A3 | Torhüter-Tagesform | `STATE.G_*`, `G_DAYFORM_SD`; Umrechnung `K08.K_G` in `goalieStatePoints` (B-34) | Wirkung top gegen normal; Fangquote je Torhüter über die Saison | 0,25 (Design); Streuung Fangquote ohne Ziel (E3.11, L4) | Design | – | Z, W |
| A4 | Chemie im Zusammenspiel | `CHEM`, `CHEM_START`, `CHEM_TRAITS`, `TRAIN.CHEM`, `CHEM_CAP`; Eingang Lager `CAMP`, `CAMP_VALUES`, `SHORT_CAMP_VALUES` (F2) | Wirkung top gegen normal; Verlauf über die Saison | 0,24 (P-22); Verlauf ohne Ziel (E3.6) | Design | – | Z, W |
| A5 | Tank im Spiel (Ermüdung je Schicht, Bank, Pause) | `TANK.*`, `COND.DRAIN_*`, `OVERLOAD_*` | Leistung 3. Drittel gegen 1. Drittel; 4. Reihe gegen 1. Reihe (A-54) | ohne Ziel (E3.4) – Plausibilität: spätes Drittel und Vielspieler sichtbar müder, kein Einbruch. **Maß der Plausibilität** (L7): Richtwert aus `TANK`/P-22, Vielspieler −5 bis −8, vierte Reihe −1 bis −2 | ohne Ziel | – | L |
| A6 | Spielmoral (Momentum, Rückenwind) | `MOOD.*` | Wirkung im Spiel | ohne Ziel (in Schicht 2 A20 geprüft); Plausibilität über A30 (Psycho, Charakter-Schwellen) | ohne Ziel (Schicht 2) | – | – (Schicht 2; Züge über A30) |
| A7 | Gesamtabstand nominell (Labor neutral) gegen real (Welt) | alles aus A-I und A-II | p1 Welt minus p1 Labor (K3.6) | −1 bis +2 Punkte (E3.14, vorher 2–4 aus E2.2) | Design (E3.14) | Welt 64,4 / Labor 65,0 (S2final) → ≈ 0 | W + L |

### A-II Dynamik des Zustands über die Saison

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A8 | Form aus Leistung (Punkte, xG, ±, Siege) | `FORM_EXP.*`, `COND.FORM_REVERT*` | Verteilung der Form (Anteil > 70 / < 30); Serien der Teams (A20) | ohne Ziel (E3.6) | ohne Ziel | – | W |
| A9 | Moral aus Eiszeit, Rolle, Ergebnissen | `MORALE.*`, `MORALE_MIDDLE.*`, Untergrenze Moral (nach A-71); weitere Quellen (F5): `CAPTAIN_PICK`, `THREE_STARS.MORALE_FIRST`, Auszeichnungen (`AWARDS` nach A-71), `COACH_CHANGE.BOOST`; Training (F7): `TRAIN.HARD2/HARD3`, `CRAMMED_MORALE`, `INDIV_MORALE`, `INTENSITY.*.morale`, `TRAIN_TRAITS.schleifer`, `COACH_INTENSITIES`; Eingang Lager (F2) `CAMP_VALUES`, `SHORT_CAMP_VALUES`; Eingang Betrieb (F6) `DEGRESSIVE.TRAVEL_MORALE`, `EQUIPMENT_MORALE` | Verteilung der Moral; Anteil Team-Spieltage mit Top-Zustand (K3.3: Tagesstärke ≥ Nennstärke + 0,6, E3.16) | Verteilung ohne Ziel (E3.6; **ersetzt** R21 „Moral-Verteilung passend zur Nacheichung von P-22“, L2); ≤ 10 % Top | Design | – | W |
| A10 | Kabine: Beziehungen, Lager, Außenseiter (Unruhestifter A36) | `REL.*`, `REL_MATRIX`, `CABIN.*` | Freundschaften, Feindschaften, beste Freunde je Verein; Lager je Vereins-Saison (K3.5) | R21: einige Freundschaften, 1–2 Feindschaften, 0–2 beste Freunde; Lager ≈ 4 von 28 | Design (R21, O-54) | P-12-Rauchtest | W |
| A11 | Kabinenstimmung | `CABIN`, `MORALE_MIDDLE` | Team-Wochen mit Extremen > +80 / < −80 (K3.4) | ≤ 5 % | Design (R21) | – | W |
| A12 | Ruhe im Verein (Kabine, Umfeld, Führung, Geld) | `CALM.*`, `CALM_LOG`, `LAGE.*` | Kippende Vereine je Liga und Saison; gut gebaute kippen; Erholung (K3.8); Abwärtsspirale ohne Ausweg (O-53) | 1–2; gut gebaute Vereine kippen höchstens etwa halb so oft wie andere, alle Ligen zusammen (E3.61, ersetzt „< 10 % der Kipper“); ab 70 % danach keine neue oder höchstens halb so schwere Krise, alle Ligen zusammen (O-117, Matthias 27.12.2026, ersetzt „> 70 % kippen nicht erneut“ aus E3.56, ersetzt „> 70 % zurück“; Definitionen E3.10, Abschnitt E) | Design (R21) | – | W |
| A13 | Euphorie | `CALM`, `MORALE`, `FORM_EXP` (Bremsen R23) | Häufigkeit, Dauer (K3.9) | kommt vor: ≥ 1 Phase je Liga und Saison (Mittel); hält selten: ≤ 20 % der Phasen ≥ 20 Wochen (E3.10) | Design (R23; Zahlen E3.10) | – | W |
| A14 | Anlässe und Ereignisse (Kabine, Züge, Lage, Privates) | `EVT.*`, `LAGE.*`, `EVENT_TRAITS` | Events je Verein und Monat (K3.5) | 1–3 | Design (R21) | – | W |
| A15 | Charakter und Psyche (Grundeigenschaften, Reifen, Verschiebung) | `PSYCHE.*`, `PSYCHE_SHIFT.*`, `TRAITS` | Verteilung der Züge, Veränderung je Saison | ohne Ziel (E3.6; über die Jahre Schicht 7); Häufigkeit der Züge bei der Erzeugung: Design R10 (`TRAIT_RULES`), Messweg Eichskript `p12-eichung-zuege.ts` ohne Simulation (E3.11, L1) | ohne Ziel | – | W |
| A16 | Bindung, Fanliebling, Wechselwunsch aus der Moral | `BOND.*`, `FAN_FAV.*`, `TROUBLE.*` | Fanlieblinge je Verein; Wechselwünsche | 0–2 (R21); Wechselwünsche → Schicht 5, Grundlinie A37 | Design / andere Schicht | ~1 % (P-12) | W |
| A17 | Gegenmittel (Einzelgespräch, Psychologe, Coach, Event, Suspendierung, Pressekonferenz) | `EVT.TALK/PSY/PRESS`, `PSYCH_STAFF`, `COACH_CHANGE` | Nutzung durch die KI je Saison; Wirkung | ohne Ziel (E3.6) | ohne Ziel | – | W |
| A18 | Vorstand und Trainer in der Krise | `BOARD_STREAK`, `COACH_FIRE.*`, `COACH_CHANGE.*` | Trainerentlassungen je Liga und Saison | ohne Ziel (E3.3) | ohne Ziel | 1–2 (P-12) | W |
| A30 | Wirkung der Züge auf Zustand und Spiel (F4, L15) | (a) eingeschaltet (E3.7, E3.13): Psycho `MOOD.PSYCHO_INTIMIDATE` 0 → 10, `K08.PSYCHO_PEN/MAJOR/DUEL` 1 → 1,8/3/1,3; Provokateur `K08.PROVO/PROVO_HOT/PROVO_SELF` 1 → 1,4/1,5/1,2; Opferbereit `K08.OPFER`/`OPFER_PK` 1 → 1,3, `INJ.OPFER_PER_BLOCK` 0 → 0,08; Eiskalt `K08.EISKALT` 0 → 10; Freigeist `K08.TB_FREI/TB_FREI_RISK` 0 → 8/3; Diva `K08.TB_DIVA` 0 → 6; (b) `MOOD.TRAIT_SHIFT`, `SHIFT_LEADER`, `SHIFT_MOTIVATOR`, `COND_TRAITS`, `TRAIN_TRAITS` | (a) Wirkung im Labor je Zug: Stärkepunkte (Psycho, Eiskalt, Freigeist, Diva); Strafen und große Strafen je Psycho/Provokateur und je Gegner; Blocks und Verletzungen je Opferbereitem; A27 (Strafen, Überzahl, Tore) unverändert grün. (b) Wirkung je Zug in Stärkepunkten | (a) Zielwerte aus dem Zugkatalog (Werte wie Spalte Stellschrauben); geht A27 rot, Zug innerhalb seiner Spanne senken; (b) ohne Ziel – Maß der Plausibilität: kein Zug wirkt stärker als die Größe Form (0,24) | (a) Design (E3.7); (b) ohne Ziel (E3.7) | – (heute (a) ohne Wirkung) | Z (je Zug ein Fall in M3a), W |
| A31 | Zustand über den Sommer (F1): Urlaub, Trainingslager, Intensitäten der Sommerphasen | nach Umzug A-71: `SUMMER.*` (heute fest in `season/offseason.ts`, `data/summerFlow.ts`); `BOARD.REST_MORALE`, `PLANS_MORALE` (nur Manager); Eingang Lager (F2) | Ø Moral und Ø Form am 1. Spieltag je Liga; Chemie und Eingespieltheit am 1. Spieltag; Drift: Ø Moral und Ø Form zum Saisonstart, Saison 6 gegen Saison 1 | Moral und Form 50 ± 5; Drift ≤ 3 Punkte; Chemie und Eingespieltheit ohne Ziel (E3.8) | Design (E3.8, Vorschlag Runde-Chat) | – | W |
| A32 | Trainingslager (F2): Sommer und Kurzlager, Wahl der KI | `CAMP`, `CAMP_VALUES`, `SHORT_CAMP_VALUES`, `LOAD.AI_CAMPS`, `AI_CAMP_*` | Lager je Verein und Saison (Art); Verletzungen im Lager | ohne Ziel (E3.9) – Maß: jeder Verein ein Sommerlager, Verletzungen im Lager selten; Wirkung über A4, A9, A19, A21 | ohne Ziel | – | W |
| A33 | Eingespieltheit im Saisonverlauf (F3) | `TRAIN.FAM`, `FAM_DEFAULT/NEUTRAL/FLOOR` (`trainFamiliarity`); Abbau im Sommer A31 | Eingespieltheit je System über die Saison | ohne Ziel (E3.9, wie Chemie-Verlauf E3.6); Wirkung im Spiel Schicht 2 A15 | ohne Ziel | – | W |
| A34 | Personalmangel (F8): Platzhalter aus dem Nachwuchs | `SHORTAGE` (`season.ts`), `YOUNG.FILL_SPREAD` | Spiele mit Platzhaltern je Team und Saison | ohne Ziel (E3.9) – Maß: selten (wenige Spiele je Team) | ohne Ziel | – | W |
| A35 | Schätzung des Trainerteams (F9) | `STATE.GRID_STEPS/GRID_FROM/GRID_HEAD_SHARE` | Raster je Stufe; Anteil Vereine je Rasterstufe und Liga | Raster 0,5 / 0,3 / 0,2 / 0,1 Stärkepunkte (P-22 E7); Verteilung ohne Ziel (E3.9) | Design (P-22 E7) | – | Startwelt (ohne Lauf) |
| A36 | Unruhestifter und ihre Auflösung (F10, O-54) | `TROUBLE`, `TROUBLE_RELEASE` (`board.ts`) | Unruhestifter je Liga und Saison; Auflösungen durch die KI | 0–2 je Saison und Liga (O-54/P-12); Auflösungen ohne Ziel (E3.9) | Design (O-54) | „nie“ (P-12-Rauchtest) | W |
| A37 | Wechselwunsch aus der Moral (F11, O-65) | `TROUBLE`, `team/relations.ts` | Wechselwünsche je Verein und Saison | nur Information, Grundlinie für Schicht 5 (Abbruchregel 5); Ausreißer > 20 je Verein melden (O-65) | ohne Ziel (E3.9) | ~1 % (P-12) | W |
| A38 | Kabinenstimmung im Mittel (F13) | `CABIN`, `MORALE_MIDDLE`, `relations.ts` | Median der Kabinenstimmung je Liga | > 0 („meist leicht positiv“) | Design (R21) | – | W |
| A39 | Außenseiter mit Top-Zustand gewinnt eine Playoff-Serie (F14, Zielbild P-22) | A1–A9 zusammen | Anteil Serien, die das nominell schwächere Team mit besserem Zustand gewinnt | nur Information; Band → Schicht 4 | ohne Ziel (E3.9) | – | W |

### A-III Belastung, Fitness, Verletzungen (P-25)

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute L1 / L2 / L3 | Messung |
|---|---|---|---|---|---|---|---|
| A19 | Kondition und Frische | `LOAD.*`, `COND.*`, `PHASE_INTENSITIES`, `TRAIN.RECOVERY_*`, `INTENSITY`; Training (F7): `TRAIN.HARD2/HARD3`, `COACH_INTENSITIES` (T-12 Phase 6); Eingang Lager (F2) `CAMP`, `CAMP_VALUES`, `SHORT_CAMP_VALUES`, KI-Wahl `LOAD.AI_CAMPS`, `AI_CAMP_*`; Eingang Betrieb (F6) `TRAVEL.FATIGUE_*` | Fitness am Spieltag; Frische; Kondition im März; Zuspitzen; rote Frische (K3.12); dazu aus `lab/load.ts` (F12): Playoff-Reserve je Athletiktrainer (`condPo`, F33), Ausdauer hoch gegen niedrig (`fitStamina`) | wie `analyse.ts` (Fitness 72–76 / 68–72 / 65–69; Frische 88–93 % für alle Ligen; Kondition im März **je Liga 72–76 / 68–72 / 65–69** (E3.11, L9); Zuspitzen +2–4; rote Frische ≤ 5 %) – Frische, rote Frische als Designziel bestätigt (L3); Playoff-Reserve, Ausdauer hoch/niedrig ohne Ziel (E3.9) | Design (P-25) | 74,1 / 69,8 / 67,5; Frische 93,1 🟡; März 76,9 🟡 / 73,7 / 71,5 🟡 | W |
| A20 | Serien und Schwankung der Teams (Zustand macht Serien) | A1–A9 zusammen | Längste Niederlagen- und Siegesserie je Liga und Saison (K3.10); Schwankung der Punkte je 10-Spiele-Fenster gegen Zufall | ohne Ziel (E3.3; K3.10 entfällt) | ohne Ziel | – | W |
| A21 | Verletzungen (Häufigkeit, Dauer, Rückfall, Angeschlagen) | `INJURY.*`, `INJ.*`, `LOAD.INJURED_BELOW/REHAB_ABOVE`, `ATHLETICS`; Eingang Lager (F2) `CAMP_VALUES`, `SHORT_CAMP_VALUES`; Eingang Betrieb (F6) `EQUIPMENT_INJURY`, `EQUIPMENT.KEEPER_*`; aus `lab/load.ts` (F12): Wege der Verletzten (Aufbau/einsetzen/Klinik/warten, ohne Ziel E3.9) | Verletzungen je Team und Saison; gleichzeitig Verletzte; 4+ Verletzte; Ausfalltage je Team | 12–30; 1–2; ≤ 10 % (als Designziel bestätigt, E3.11/L3); Ausfalltage ohne Ziel (E3.11, L4) | Design | 18,3 / 22,2 / 22,9; 1,1 / 1,5 / 1,7 | W |
| A22 | Rotation und Schonung (Co-Trainer, Teamregel) | `LOAD.ROTATION*`, `LINEUP.SHARES` | Vielspieler mit Ø > 25 min (K3.14; Rest von A-49); aus `lab/load.ts` (F12): Frische der Vielspieler, dosierte Einsätze und Pausen je 100 Spiele | ≤ 10 %, wächst nicht; Frische der Vielspieler 85–88 / 82–85 / 81–84 % (E3.64, vorher 80–82); Einsätze und Pausen ohne Ziel (E3.9) | Design (O-59) | – | W |
| A23 | Wert der Steuerung (gut gegen schlecht geführt) | `LOAD.PLAN_GOOD_FROM`, `PEAK_WEEKS`, `PHYSIO`, Diagnostik, Kurzlager | Stärkepunkte gut gesteuert gegen ohne Steuerung (K3.13); Kondition im März gut gesteuert | 0,3–0,5; 82–88 (P-25 F20, L5) | Design (P-25 F32) | – | V (KI ohne Steuerung; S3a: Variante wirkt – Rotation, Bremse, Kosten 0 –, Wert ≈ 0, weil die Steuerung bei Frische ≈ 93 % kaum eingreift → P5) |
| A24 | Staff-Skala (Physio, Athletik, Co-Trainer, Arzt, Zeugwart, Psychologe) | `STAFF_QUALITY.*`, `LOAD.PHYSIO`, `TRAIN.COACH_*_BELOW`; Arzt `INJ.MED` (Rückfall, Prognose), Zeugwart `EQUIPMENT`, Psychologe `PSYCH_STAFF` (L16); Playoff-Reserve je Athletiktrainer (F12, Zeile A19) | Wirkung bester gegen schwächster Staff | ? (O-61: Entscheidung am Haltepunkt) | ? | – | V |
| A25 | Geld für Belastung | `LOAD.DIAGNOSTICS_COST`, `SHORT_CAMP`, `INJ.CLINIC_PER_DAY` | Ausgaben je Verein | ≤ 350 T€ | Design (P-25) | ≈ 30 | W |

### A-IV Mess-Werkzeug und Querbezüge

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A26 | Würfeltabelle rechnet wie die Engine (O-45) | `calibration.json` | Würfel gegen Engine: p1, Top 4, Punkteabstand (K3.15) | ≤ 1 Punkt | Design | – | V (gepaart) |
| A27 | Spielbild der Welt mit Zustand (K3.16) | – (Schicht 2 gesperrt) | Kennzahlen aus Schicht 2 (Heimsiege, Verlängerung, Top 4, Meister …) | wie `analyse.ts` | DEL | S2final fast alles 🟢 | W |
| A28 | Anteil des Zustands an Abweichungen (O-56, K3.7) | – | Welt mit gegen ohne Zustandswirkung | nur Information | ohne Ziel | – | V (Zustand 0) |
| A29 | Mit gegen ohne P-12 (K3.11, A-53) | `P12.ON` | K3.8–K3.10, Heimsiege, Verlängerung | nur Information | ohne Ziel | – | V (P-12 aus) |

### A-V Neue Mechanismen aus Schicht 3 (nachgetragen 22.12.2026, Gegenprüfung V5)

Kennungen S3-nn: `schicht3-aenderungen.md`. „Jetzt“ = Lauf 4 mit KI-Eingriffen (`S3c-ruhe-l4/mit-ki/schicht3.md`), L1 / L2 / L3. Für die Ruhe insgesamt gelten die Ziele aus E3.51, E3.52, E3.56 und E3.58; für die einzelnen Mechanismen gibt es bisher **kein beschlossenes Ziel**. Spalte „Ziel“ = Vorschlag „ohne Ziel“, Sammelentscheidung mit V9.

| # | Mechanismus | Kennungen | Kennzahl | Ziel | Jetzt | Messung |
|---|---|---|---|---|---|---|
| A40 | Note gegen die Erwartung | S3-01 | Ø Note und Streuung je Liga | ohne Ziel (E3.65) | **nicht im Bericht**; Eichung 20.12. mit `scripts/t14/noten-erwartung.ts` | Messfühler fehlt (A-75) |
| A41 | Fans: Erwartung, Saisonziel, Lieblinge | S3-15, 21, 23, 28 | Fanstimmung Ø (Streuung) | ohne Ziel (E3.65) | 56,4 (13,3) / 56,3 (12,7) / 55,2 (11,5) | W |
| A42 | Vorstand: Sommer, Serien | S3-16, 17, 19 | Vertrauen Ø; Wochen unter 35 / unter 45 / ab 70 (%) | ohne Ziel (E3.62) | 65,5 / 61,2 / 57,7; 6/14/44, 10/20/38, 10/24/26 | W |
| A43 | Jobgefahr | S3-16 bis 19 | Vereine unter 35 in der letzten Spielwoche (%), Stellvertreter für das Ultimatum | ohne Ziel (E3.62) | 9,4 / 14,0 / 14,1 | W |
| A44 | Auftrag des Vorstands, Wechsel an der Vereinsspitze | wie A42 | Anteil Vereine (%); Wechsel je Liga und Saison | ohne Ziel (E3.62) | 15,8 / 28,4 / 30,8; 0 | W |
| A45 | Trainerwechsel der KI | S3-24 | je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel (E3.3) | 0,2/1,1/0,6 · 0,4/1,3/1,7 · 0,4/1,0/1,5 | W; Abfindung im Sommer fehlt (A-75) |
| A46 | Trainermarkt | S3-25 | freie Cheftrainer, erste / letzte Saison | ohne Ziel (E3.65) | 22 / 34 (wächst um 2 je Saison) | W |
| A47 | Kapitän | S3-27 | Wirkung auf die Kabine (Punkte) / Wechsel | ohne Ziel (E3.65) | 1,4/0,4 · 1,3/0,6 · 1,5/0,7 | W |
| A48 | Mäzen ehren, Aktionen in der Krise | S3-29 | je Liga und Saison | ohne Ziel (E3.65) | 0,1/4,7 · 0,2/7,8 · 0,2/8,3 | W |
| A49 | Schwere Zufallsereignisse | S3-22 | je Verein und Saison (erwartet ≈ 0,33) | ohne Ziel (E3.65) | in Lauf 4 nicht gemessen, Zähler ab jetzt da | W |
| A50 | Dämpfer | S3-20 | Dauer von Krise und Euphorie | A12/A13 | dort | W; wie oft er greift, fehlt (A-75) |
| A51 | Eigenes Sommerlager der KI | S3-06 | Art und Zahl je Verein | ohne Ziel (E3.9, A32) | nicht im Bericht | Messfühler fehlt (A-75) |
| A52 | Gehaltsrahmen der KI | S3-18 | Rahmen ausgeschöpft (%) | Schicht 5 (90–100) | 78 / 85 / 80 🔴 | W |

## B Zahlen, die der Spieler sieht

| # | Ort | Zahl | Zeile / Band |
|---|---|---|---|
| B1 | Kader, Spielerprofil | Form (50 = normal), Wortstufen „Topform“/„Formtief“ (Schwellen 68/32) | A8 (ohne Ziel); Wortstufen → Schicht 8 |
| B2 | Kader, Spielerprofil | Moral | A9 |
| B3 | Kader, Fitness-Seite | Kondition, Frische, Fitness | A19 |
| B4 | Kader, Aufstellung | „Aktuelle Stärke“ (Grundstärke mit Fitness, Form, Moral, „wie das Trainerteam sie einschätzt“); Stärke je Reihe/Paar | A1–A3, A35; Torhüter mit B-34 falsch skaliert → Schicht 8 Teil 2 |
| B5 | Spielvorschau | Favorit, Topspiel (`PREVIEW`) | keine Kennzahl (E3.11): Favorit = stärkerer Kader (nominell), K3.17/K8.6 entfallen |
| B6 | Verletzungen, Physio | Art, Dauer, Angeschlagen, Rückfall, Aufbau-Plätze | A21 |
| B7 | Kabine | Beziehungen (Freund, Feind, bester Freund), Lager, Außenseiter | A10 |
| B8 | Kabine, Ruhe | Kabinenstimmung, Ruhe im Verein mit Trend, Frühwarnung | A11, A12 |
| B9 | Spielerprofil | Charakterprofil, Züge, Bindung, Fanliebling | A15, A16 |
| B10 | Postfach, Feed | Ereignisse und Anlässe | A14 |
| B11 | Training | Ø Veränderung der Moral durch das Training der Woche | A9 (Training, F7) |
| B12 | Tabelle, Verein | Serien (Form-Spalte der Tabelle) | A20 |
| B13 | Vorstand | Vertrauen (springt im Sommer den halben Weg zu 60), Trainerwechsel | A18, A42, A43 |
| B14 | Statistik | Eiszeit je Spieler (Vielspieler) | A22 |
| B15 | Taktik; Kabine | Eingespieltheit der Systeme (x/100); Reihen-Eingespieltheit (Chemie) (B-a) | A4, A33 |
| B16 | Training, Belastungskarte | Wochenbelastung (Summe der Intensitäten), Phase, „gebremst“, müde Spieler laut Vorausschau (B-b) | A19 |
| B17 | Saisonfinale; Aufstellung, Staff-Gespräche | „Moral +5 für den Sieger“; Kapitänswahl (B-c) | A9 (F5) |
| B18 | Staff-Seite | Wirkung von Arzt und Physio (Rückfall, Prognose) (B-d) | A21, A24 |
| B19 | Spielbericht, Kader, Profil, Exit-Gespräche, Magazin | Note (Bedeutung seit S3-01: gegen die Erwartung) | A40 |
| B20 | Übersicht, Vereinsleben | Fanstimmung, Hinweis zum Saisonziel | A41 |
| B21 | Finanzen | Gehaltsetat mit bewilligtem Betrag | A52 |
| B22 | Staff-Markt | Können der Cheftrainer gegen den Ligaschnitt | A46 |
| B23 | Kabine | Unruhestifter (ab zwei Feinden) | A36 |
| B24 | Ereignisfenster, Feed | Schwere Ereignisse mit Bild und Beiträgen | A49 |

## C Nicht in Schicht 3

- Wechselwünsche, Vertragsgespräche, Staff-Preise → Schicht 5 (Zeile A16 nur Fanliebling/Bindung; Grundlinie Wechselwünsche A37).
- Zuschauer und Stimmung in der Halle (`homeEdge`) → Schicht 2 A18 / Schicht 6.
- Charakter über die Jahre, Entwicklung → Schicht 7.
- Anzeige-Gewichte → Schicht 8 (A-70 am Ende); hier nur Teil 2 (B-34; Vorschau entfällt, E3.11).

**Andere Schicht** (Gegenprüfung Abschnitt 3):

| Fundstelle | Ziel-Schicht |
|---|---|
| `PSYCHE_VIEW`, `STATE.FLAG_*` (Symbole), Anzeige der Trainerschätzung | 8 |
| `DEV.FRUST_*` (niedrige Moral bremst die Entwicklung), Charakter über die Jahre | 7 |
| `UTILITY.LOYALTY*`, `CALM_OFFER`, `BEST_FRIEND_OFFER`, `OFFER_TALK`, `YOUNG.COOP_BREAK_MORALE`, `SQUAD.YOUNG_BONUS`, Exit-Gespräche (Moral) | 5 |
| `AI_MONEY.WAIVER_MORALE` (Gehaltsverzicht kostet Moral), Ausbau Ausrüstung und Reisekomfort, Kosten der Lager | 6 |
| `BOARD_WEIGHTS`, `BOARD` (Vertrauen des Vorstands, B13), `CHARACTER` (`lead.ts`, KI-Vereinsführung; in `stellschrauben.csv` vermutlich falsch bei T-12 Phase 7) | 4 |
| `SOCIAL.CALM_VOLUME/CALM_TONE` (rein darstellend) | 9 |
| Magazin-Prognose | 8 |

## D Recherche

Entfällt (E3.2): Schicht 3 prüft gegen Designziele und Plausibilität, nicht gegen die DEL. Das Spielbild der Welt (A27) behält die Bänder aus Schicht 2.

## E Werkzeuge vor dem ersten Lauf

**Reihenfolge:** 1 Umbau → 2 Messfühler → 3 Probelauf in der Cloud → 4 erster Durchgang auf dem Laptop (Abschnitt H).

**Stand 20.12.2026, 00:20 (`t14-runde` 8b69e08):** 1–3 erledigt. Messfühler gebaut: Spiel-Labor `--zustand` (M3a, Ziele `LAB.ZUSTAND_ZIELE`), Welt-Sammler `data/lab/state.ts` mit Bericht `schicht3.md` je Lauf (Ketten-Tabellen, Definitionen `LAB.ZUSTAND_DEF`), Varianten `zustand-0`, `p12-aus`, `ki-ohne-steuerung`. `check:full --umbau` grün, Fingerabdruck gleich (geprüft ohne A30). Probeläufe (1 Welt × 2 Saisons; Spiel-Labor 60 Spiele) nur zur Funktion – keine Messung. A-71 Nachtrag: Sommer-Ausgleich der Moral im Saisonwechsel (`transition.ts`, (Moral + 60) ÷ 2) nach `SUMMER.CHANGE_MORALE_*`, von der Gegenprüfung nicht gefunden.

**Befunde aus der Probe (vor dem Lauf, zur Einordnung):**
- **O-84 Moral zum Saisonstart:** nach dem ersten Sommer Ø 21 (Saison 1: 62), 1.386 von 1.432 Spielern unter 30. Verlauf durch den Sommer: Saisonende 52 → Saisonbilanz 54 → Saisonwechsel 46 → Trainingslager 38 → Vorbereitung 30 → 1. Spieltag 21. Vermutung (nicht belegt): Vorbereitungstraining kostet Moral, der Weg zur persönlichen Mitte (P-12) läuft nur nach Pflichtspielen. A31 wird rot.
- **A14:** Das Soll 1–3 gilt für Anlässe **mit Handlung** (b3a); die stillen laufen als Information mit.
- **K3.3 Top-Zustand** (Ø Fitness ≥ 82 und Ø Moral ≥ 85 der Aufgestellten): in der Probe 0 % – Definition offen, siehe Vorlage an Matthias.

**1 Umbau (reiner Umbau, `check:full --umbau`, Fingerabdruck gleich)**
- ✓ **A-71** (gebaut, Fingerabdruck gleich): Zahlen von Sommer (`SUMMER`), Auszeichnungen (`AWARDS`) und Untergrenzen von Moral und Form nach `config/`; neue Stellschrauben in `docs/parameter.md` und `data/lab/catalog.ts`.

**2 Parameter (gewollte Wirkung, `check:params`, eigener Commit)**
- **A30 (E3.7, E3.13):** ✓ gebaut (`check:params engine playerState injuries` grün; 1 Welt: Tore je Team 2,92 → 3,04, Überzahlquote 19,2 → 19,9 %). `simlab spiel liga1–3`, `simlab eichen` und `check:full --save` im ersten Laptop-Durchgang (M3a, M3f, A27).

**3 Messfühler (nur Labor, Fingerabdruck gleich)**

| Messfühler | Zeilen | Quelle / Messweg |
|---|---|---|
| `--zustand` (Labor mit gesetztem Zustand, Erweiterung V10): je Größe top/schwach; je Zug ein Fall | A1–A4, A30 | neu |
| Zähler Blocks und Verletzungen je Opferbereitem; Stärkepunkte Psycho auf dem Eis | A30 | neu |
| Kabine: Beziehungen, Lager, Events je Monat, Fanlieblinge, Extreme der Kabinenstimmung, **Median der Kabinenstimmung** | A10, A11, A14, A16, A38 | `p12-rauchtest` → `simlab`-Bericht, Ziele nach `analyse.ts` |
| **Kippen, Zurück, gut gebaut, Euphorie** nach den Definitionen unten | A12, A13 | `p12-rauchtest` (Schwelle −40) erweitern |
| Gegenmittel der KI: Psychologe, Suspendierung, Presse, Einzelgespräch | A17 | `p12-rauchtest` (L14) |
| Unruhestifter und Auflösungen durch die KI; Wechselwünsche je Verein (Ausreißer > 20 melden) | A36, A37 | neu, Grundlinie für Schicht 5 |
| Trainerentlassungen je Liga | A18 | P-12 |
| Verteilung von Form und Moral; Top-Zustand je Team-Spieltag | A8, A9 | neu |
| Zustand zum 1. Spieltag (Moral, Form, Chemie, Eingespieltheit) je Liga und Saison; Drift Saison 6 gegen 1 | A31 | neu |
| Serien (längste Sieges- und Niederlagenserie), Schwankung je 10-Spiele-Fenster | A20 | neu |
| Serien gewonnen von Außenseiter mit besserem Zustand | A39 | neu |
| Vielspieler (Ø > 25 min), Frische der Vielspieler, dosierte Einsätze und Pausen | A22 | `p25-rauchtest`, `lab/load.ts` |
| Playoff-Reserve je Athletiktrainer, Ausdauer hoch/niedrig, Wege der Verletzten, Kondition im März je Liga | A19, A21, A23 | `lab/load.ts` |
| Lager je Verein (Art), Verletzungen im Lager | A32 | neu |
| Eingespieltheit je System über die Saison | A33 | neu |
| Spiele mit Platzhaltern je Team | A34 | neu |
| Rasterstufen der Trainerschätzung je Liga (Startwelt, ohne Lauf); Anteil „gut gebaut“ (Startwelt, ohne Lauf) | A35, A12 | neu |
| Ergebnistabellen je Kette (Abschnitt F), Normierung Liga 3 auf 52 Spiele und 14 Teams | alle | wie Schicht 2 E-B5 |
| Varianten im Welt-Lauf: „Zustand 0“, „KI ohne Steuerung“, „P-12 aus“, Würfel gegen Engine gepaart | A28, A23, A29, A26 | `simlab` |

**Definitionen A12/A13 (E3.10):**
- **Kippen:** Ruhe im Verein < −40 an ≥ 6 Wochen in Folge (R21; Schwelle aus dem Rauchtest).
- **Zurück:** Ruhe > −10 am 1. Spieltag der nächsten Saison (R21); „binnen 8 Wochen über −10“ läuft als Information mit.
- **Gut gebaut** (Messgruppe, keine Spielwirkung): zu Saisonbeginn Finanzen Stufe ≤ 1, ≥ 1 Leader im Kader und ≤ 2 Spieler mit Egoist, Diva oder Intrigant (R21 „Struktur“, R23). Anteil an allen Vereinen vorab an der Startwelt prüfen; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig → Matthias melden.
- **Euphorie:** Ruhe > +40 an ≥ 6 Wochen in Folge (Spiegel zum Kippen, R23); Dauer je Phase.

**Ligen (E3.11):** Ziele in A21–A23 gelten für alle Ligen (Abweichung für Liga 3 nur über O-61 am Haltepunkt). Zählgrößen je Saison in Liga 3 (Serien, Vielspieler, Verletzungen, Lager, Platzhalter, Kippen …) auf 52 Spiele und 14 Teams hochrechnen wie Schicht 2 E-B5.

**4 Probelauf** in der Cloud (1 Welt, 1 Saison): prüft nur, ob alle Messfühler Werte liefern; zählt nicht ins Budget.

## F Ketten (Ergebnistabellen je Kette, L17)

Der Standardbericht hat je Kette eine Tabelle (Testkonzept „Prüfen und Kalibrieren je Schicht“, Punkt 6).

| Kette | Zeilen | Querbezug |
|---|---|---|
| **Größe** | A1–A4, A7, A26, A28, A30, A35 | Labor-Ziel aus K3.6 (E2.2) |
| **Kopplung Erfolg ↔ Zustand** | A8, A9, A12, A13, A20, A29, A31, A39 | O-52, O-60; Zielkonflikt „Größe gegen Abstand“ (Testkonzept Schicht 3, Abschnitt 4) |
| **Kabine** | A10, A11, A14, A16, A17, A36, A37, A38 | O-54, O-65 |
| **Belastung** | A19, A21–A25, A32, A34 (Eingang Betrieb F6 in A9/A19/A21) | O-59, O-61, A-54; „Reihenchemie nach Rotation“ (laut P-25-Messlauf nicht gemessen) |
| **Sommer** | A31, A32, A33 | Abbruchregel 7 (Drift über Jahre) |

## Verweise (L18)

- **O-53** (Abwärtsspirale ohne Ausweg) → A12.
- **O-65** (Crimmitschau: > 20 Wechselwünsche, Ruhe −91) → A37 (Grundlinie Wechselwünsche), A12.
- **O-54** (Unruhestifter kommen nie vor) → A36.
- **A-49** (Rest: Rotation, Vielspieler) → A22.
- **T-12 Phase 6 und 7** (Stellschrauben aus `engine-vollpruefung-daten/phase-1/stellschrauben.csv`): abgedeckt durch A1–A25; die in der Gegenprüfung offenen `COACH_INTENSITIES` (→ A9/A19), `CAPTAIN_PICK` und `THREE_STARS` (→ A9) sowie `CHARACTER` (→ Schicht 4, Abschnitt C) sind zugeordnet.

## G Entscheidungen zu den Funden (alle getroffen)

| # | Thema | Funde |
|---|---|---|
| G1 | ✓ entschieden (E3.7) → A30 | F4, L15 |
| G2 | ✓ entschieden (E3.8) → A31, Umzug A-71 | F1, Gegenprüfung Abschnitt 4 |
| G3 | ✓ entschieden (E3.9) → A32–A39, F12 in A19/A21/A22 | F2, F3, F8–F14 |
| G4 | ✓ entschieden (E3.10) → A12, A13, Abschnitt E | L12, L13 |
| G5 | ✓ entschieden (E3.11) | L1, L3–L6, L8–L11 |
| G6 | ✓ entschieden (E3.12) → Abschnitt H | L19 |

## H Laufbudget (E3.12)

| Lauf | Zweck | Laptop |
|---|---|---|
| M3a Labor Größe | A1–A4, A30 (17 + 10 Fälle × 20.000) | ≈ 25 min |
| M3b Welt-Basis | alle W-Zeilen (8 Welten × 6 Saisons) | ≈ 6 min |
| M3c ohne P-12 | A29 | ≈ 6 min |
| M3d Zustand 0 | A28, Abbruchregel 2d | ≈ 3 min |
| M3e ohne Steuerung | A23 | ≈ 2 min |
| M3f Würfeltabelle | A26 (Eichung + gepaart) | ≈ 15 min |
| **Erster Durchgang** | M3a–M3f in einem Auftrag | **≈ 57 min** |
| M3g Einstellrunden | je M3b + Varianten nach Bedarf | je ≈ 10 min |

**Erster Durchgang (Laptop, ein Start, Code `t14-runde` 8b69e08):**

| Schritt | Befehl | Zeilen | Schätzung |
|---|---|---|---|
| 1 M3a | `pnpm simlab spiel spiegel1 --zustand --n 20000 --welten 4 --name t14-s3-m3a` | A1–A5, A30, A7 (Labor Liga 1) | ≈ 24 min |
| 2 Labor neutral Liga 2/3 | `pnpm simlab spiel liga2 --neutral --n 12000 --welten 4 --name t14-s3-l2n`, dasselbe `liga3` | A7 (Labor Liga 2/3) | ≈ 2 min |
| 3 M3b–M3e | `pnpm simlab --welten 8 --saisons 6 --kerne 8 --name t14-s3-m3 zustand-0 p12-aus ki-ohne-steuerung` | alle W-Zeilen, A23, A28, A29 (Varianten 8 × 6 statt 8 × 3 / 4 × 2: gepaart und in einem Auftrag) | ≈ 24 min |
| 4 M3f | `pnpm simlab eichen`, dann `pnpm simlab --welten 8 --saisons 6 --spiele wuerfel --name t14-s3-wuerfel` (gegen Schritt 3) | A26 | ≈ 15 min |
| | **Summe** | | **≈ 65 min** |

- **Budget:** erster Durchgang + höchstens 3 Einstellrunden = **≈ 1,5 h Laptop, höchstens 4 Starts**. M3a nur erneut bei geänderter Größe (A1–A4, A30); zählt dann als eine Runde.
- Je Runde mehrere Stellschrauben gemeinsam; keine einzelnen Kennzahlen nachlaufen.
- Dauert der erste Durchgang > 70 min: Matthias melden, bevor die Runden geplant werden. Jede Überschreitung (auch ein einzelner Nachlauf) nur nach Rückfrage.
- Probelauf (Abschnitt E, Schritt 4) und `check:full --umbau` laufen in der Cloud und zählen nicht.
