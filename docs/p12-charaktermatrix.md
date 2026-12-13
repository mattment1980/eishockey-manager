# P-12 a5: Charaktermatrix und Beziehungen (Entwurf)

Stand: 13.12.2026 · **freigegeben und gebaut** (Matthias 13.12.2026: „gleich und gleich gesellt sich gern, außer große Egos, Alphas und Typen, die nicht passen“ – genau die Bausteine „Beide hoch“ und „Kreuz“; Größenordnung ok; keine festen Paarungen) · Stellschrauben `config/relations.ts`, Regeln `lineup/relations.ts` · Konzept R6, R7, R13, R17, R21 in `docs/ruhe-im-verein.md` · Rauchtest Basiswerte: `npx tsx scripts/p12-beziehungen.ts` (erzeugte Welten, keine Spielsimulation)

## 1 Basiswert je Paar (Charaktermatrix)

Jedes Paar (Spieler–Spieler, Spieler–Trainer/Staff) hat einen **Basiswert** auf der Skala −100 … +100, berechnet nur aus den Grundeigenschaften beider. Abweichung einer Grundeigenschaft von der Mitte: d = (Wert − 100) / 100 (−1 … +1). Der Basiswert ist für beide gleich (R6).

| Baustein | Idee | Grundeigenschaften (Startwerte, Punkte) |
|---|---|---|
| Grundton | Die meisten kommen miteinander aus | + 36 |
| Jeder für sich | wirkt auf alle seine Beziehungen | Verträglichkeit + 35 × d (beide addiert), Ego − 25 × (Ego über der Mitte), Geselligkeit + 8 × d |
| Gleich und gleich | Unterschiede kosten Sympathie | Geselligkeit − 25, Professionalität − 22, Ehrgeiz − 15, Anpassung − 12, Selbstbeherrschung − 8 (je × Abstand) |
| Beide hoch | zwei Alphatiere reiben sich, zwei Gesellige verbinden sich | Ego × Ego − 120, Führungswille × Führungswille − 80, Geselligkeit × Geselligkeit + 40 (nur der Teil über der Mitte) |
| Kreuz (beide Richtungen) | eine Eigenschaft trifft eine andere | Führungswille hoch × Verträglichkeit hoch + 40 (Leitwolf und Verträgliche); Ego hoch × Verträglichkeit tief − 50; Selbstbeherrschung tief × Nervenstärke tief − 45 (Hitzkopf reizt Nervöse); Professionalität hoch × Professionalität tief − 50 (Profi und Schlendrian) |

Beispiele: zwei Diven (Ego hoch, gesellig) → Ego × Ego zieht stark runter, Geselligkeit hebt etwas → deutliche Abneigung. Leader und Teamplayer → Kreuz + 40, beide verträglich → enge Beziehung. Profi und Partylöwe → Unterschied in Professionalität und Kreuz Profi × Schlendrian → kühl.

**Ergebnis auf 3 Welten (162 Kader, 48 600 Paare):** Mittel + 7,6 (leicht positiv), Streuung 19. Je Kader im Schnitt **9,7 Paare ≥ + 40** (Sympathie) und **4,3 Paare ≤ − 40** (Abneigung), Paare ≤ − 60 (Feindschaft) 0,2 % (≈ 0,6 je Kader), ≥ + 60 0,1 %. Im Schnitt 1 Spieler je Kader ohne eine gute Beziehung (Außenseiter).

Mittlerer Basiswert nach Zug (Auswahl): Familienmensch + 26, Teamplayer + 25, Opferbereit + 24, Vereinsmensch + 22, Mentor + 19, Seele der Mannschaft + 18, Leader + 15 … Diva − 7, Psycho − 6, Einzelgänger − 14, Intrigant − 14, Söldner − 15, Provokateur − 17, Egoist − 18. Die Züge wirken dabei nicht selbst – das Ergebnis folgt allein aus den Grundeigenschaften (R24).

## 2 Beziehungswert und Treiber (gebaut a5)

- **Speicher:** je Paar im Kader nur die **Abweichung vom Basiswert** (dünn, wie `world.chemistry`, Schlüssel `pairKey`); beim Verlassen des Kaders gelöscht (außer Bester Freund, a8). Beziehungswert = Basiswert + Abweichung, begrenzt − 100 … + 100.
- **Abklingen:** die Abweichung verblasst ohne Zusammenspiel etwa über eine Saison zum Basiswert (R7); gemeinsame Eiszeit hält sie frisch.
- **Treiber (R7, a4b), jetzt baubar:** gemeinsame Eiszeit in derselben Reihe (+), gemeinsame Siege (+), Landsleute und gleiche Sprache (+), gleiches Alter (+), gleicher Ausbildungsverein (+), Mentor ↔ junger Spieler (+), Seele der Mannschaft stärkt Beziehungen um sich herum (+), Intrigant belastet Beziehungen anderer, besonders zum Trainer (−), Konkurrenz um dieselbe Position und Rolle (−), Teamabend/Trainingslager (+; Umbau der Termine in 12b).
- **Spieler ↔ Trainer:** Basiswert mit denselben Regeln; Treiber Eiszeit gegen Erwartung (−/+), Spielerversteher (+), Förderer ↔ junger Spieler (+); Lob/Kritik, Strafen, Gespräche kommen mit 12b.
- **Reihenchemie:** `COMPAT` (feste Zugpaar-Tabelle) entfällt; die Beziehung des Paares fließt als Anteil in die Chemie ein. Mit Schalter aus bleibt alles wie heute.

## 3 Worte für die Oberfläche (Vorschlag)

≥ + 60 enge Freundschaft · + 40 … + 59 versteht sich gut · − 39 … + 39 kollegial · − 40 … − 59 Abneigung · ≤ − 60 Feindschaft. Bester Freund (a8): mehr als 12 Monate ≥ + 60.

## 4 Fragen an Matthias (beantwortet 13.12.2026)

1. Grundton „gleich und gleich gesellt sich gern“ (Ähnlichkeit verbindet) – passt das, oder sollen sich bei manchen Eigenschaften Gegensätze anziehen?
2. Stärke: je Kader rund 10 gute und 4 schwierige Paare von Haus aus, Feindschaften selten; echte Feindschaften entstehen erst durch Erlebnisse – passt die Größenordnung?
3. Fehlt eine Paarung, die du unbedingt willst (z. B. Psycho mit jedem schwierig, Kabinenclown mit Perfektionist)?
