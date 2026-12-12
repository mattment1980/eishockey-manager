# Ruhe im Verein (P-12, Konzept K-01)

Stand: 12.12.2026 · Konzept-Runde mit Matthias läuft · noch nicht gebaut · Backlog: P-12 (K-01, I-45, A-48, I-21, I-07, I-43, I-49, I-29, I-28, I-06, T-07)

Dieses Dokument beschreibt, **wie die Werte zwischen den Spielen entstehen**: Charakter der Spieler, Anlässe in Kabine und Umfeld, Bindung an den Verein und das Lagebild des Vereins. **Wie** Moral, Form, Fitness und Chemie im Spiel wirken, regelt `docs/zustand-im-spiel.md` (P-22). P-12 liefert dafür nur die Treiber und ändert die Mechanik von P-22 nicht.

## 1 Zuschnitt: vier Bausteine

| Baustein | Frage | Einträge |
|---|---|---|
| 1 Charakter | Wer ist der Spieler? | I-45, A-48, I-21 |
| 2 Kabine und Anlässe | Was passiert ihm? | I-07, I-43 |
| 3 Bindung | Was hält ihn im Verein? | I-49, I-29 |
| 4 Lagebild Verein | Wie steht der Verein da (Führung und Kabine)? | K-01, I-28, I-06, T-07 |

Konzipiert wird in dieser Reihenfolge. Nicht in P-12: I-48 (→ P-25 Fitness und Belastung), I-35, I-36, I-38 (Prio C; I-38 Trainerwechsel wird bei den Gegenmitteln neu geprüft).

## 2 Entscheidungen

| # | Thema | Entscheidung |
|---|---|---|
| R1 | Zuschnitt | Vier Bausteine entlang einer Wirkungskette, jedes Thema an genau einem Ort; die Moral aus P-22 ist die Schaltstelle zwischen Anlässen (2) und Bindung (3) (Matthias 12.12.2026) |
| R2 | Wirkkreis mit Kipppunkt | Es gibt einen **sportlichen Wirkkreis**: Eine Delle (Niederlagen) läuft über Vorstand, Presse, Fans und Kabine zurück auf Moral und Form. Eine Saison kann so richtig kippen. **Verstärkung und Dämpfung kommen beide aus der Struktur des Vereins**, die der Manager selbst gewählt hat: Dämpfer sind Leader, passende Charaktere, ein Trainer, der zum Team passt, Psychologe, solide Finanzen, ruhiger Vorstand und ruhiges Umfeld; Verstärker sind Störenfriede, Charakter-Konflikte, ein unpassender Trainer, ein Konto am Limit (nervöser Vorstand), schwache Pressearbeit. **Der Auslöser darf Pech sein** (Verletzungen, knappe Niederlagen), **ob daraus eine Spirale wird, entscheidet nur die Struktur** – damit ist jede Abwärtsspirale selbst verschuldet (zu viel riskiert, schlecht gescoutet, Trainer passt nicht). Der Manager kann den Kreis unterbrechen, spätestens zur nächsten Saison (Gegenmittel siehe Abschnitt 4). Gilt für KI und Manager gleich (Matthias 12.12.2026) |
| R3 | Ort des Rückwegs | Der Kreis schließt sich an **genau einer Stelle**: Das Lagebild (4) erzeugt Anlässe (2) – der Vorstand macht Druck, die Presse schreibt, die Fans pfeifen – und die treffen jeden Spieler je nach Charakter. So bleibt der Kreis messbar und einstellbar, ohne Hilfsgröße. Erfolg wirkt **nicht direkt** auf die Moral (Vorgabe 11.12.2026), sondern nur über diesen Umweg (Matthias 12.12.2026) |
| R4 | Charakterprofil in zwei Ebenen | **Ebene 1 Grundeigenschaften** (stufenlos, aus der allgemeinen Psychologie hergeleitet; Professionalität, Anpassung und Formbarkeit gehören dazu) tragen Reaktionen, Auslöser für Events und die Veränderung über die Zeit (I-21, eigenes Tempo je Grundeigenschaft, gesteuert über die Formbarkeit). Eine **Beziehungsmatrix** (Grundeigenschaft × Grundeigenschaft → Sympathie, z. B. Eigenschaft A +5 zu Eigenschaft B) bestimmt die Beziehungen zwischen Spielern. **Ebene 2 Charakterzüge** (die heutigen Traits: Diva, Leader, Nervenbündel …) entstehen aus Kombinationen der Grundeigenschaften, sind sichtbar und tragen feste Boni/Mali; neue Züge lassen sich jederzeit als weitere Kombinationsregel einführen (Tabelle in `config/`, A-48). Aufbau **von unten nach oben**: erst die Grundeigenschaften, dann die Matrix, dann die Regeln für die Züge. Potenzial, Konstanz und Verletzungsanfälligkeit bleiben versteckte Werte. Ebenen 1 und 2 zusammen sind das **Charakterprofil**: im Spielerprofil auf einem zweiten Reiter im Detail sichtbar und durchsuchbar, Sicht abhängig von Scouting und Psychologe im Staff (Matthias 12.12.2026) |
| R5 | Die zehn Grundeigenschaften | Hergeleitet aus dem Fünf-Faktoren-Modell plus Sportpsychologie: **Professionalität** (Gewissenhaftigkeit), **Anpassung** (Offenheit), **Geselligkeit** (Extraversion), **Verträglichkeit**, **Nervenstärke** (emotionale Stabilität), **Ehrgeiz** (Leistungsmotivation), **Ego** (Selbstbezogenheit), **Führungswille** (Dominanz), **Selbstbeherrschung** (Impulskontrolle), dazu **Formbarkeit** als Meta-Wert (wie schnell Erlebnisse die anderen neun verändern). Ego und Führungswille bewusst getrennt. Probe: alle 15 heutigen Spieler-Züge lassen sich als Kombination herleiten (Abschnitt 5), jede Grundeigenschaft wird gebraucht (Matthias 12.12.2026) |
| R6 | Beziehungen | Zwei Matrizen: Die **Charaktermatrix** (Grundeigenschaft × Grundeigenschaft) liefert den **Basiswert** je Paar; daraus startet die **Beziehungsmatrix**: Jeder Spieler hat zu jedem Spieler im Kader einen **Beziehungswert**, der sich verschiebt – durch längeres Zusammenspiel, gemeinsame Erlebnisse, Alter, Mentor-Beziehungen u. a. So entstehen Freundschaften und Feindschaften, auch Freundesgruppen (mehrere Spieler wechselseitig mit hohen Werten). Der Beziehungswert ist **wechselseitig gleich** (keine einseitige Sympathie); unterschiedlich stark trifft eine Beziehung die beiden nur über ihre eigenen Grundeigenschaften (z. B. leidet ein wenig nervenstarker Spieler stärker unter einer Feindschaft). **Trainer und Staff** bekommen dieselben Grundeigenschaften und stehen in derselben Beziehungsmatrix (Verhältnis zum Trainer); ihre heutigen Züge (Disziplinfanatiker, Spielerversteher …) werden wie bei Spielern hergeleitet. Die Chemie bleibt das sportliche Eingespieltsein; die Beziehung fließt als Anteil ein und ersetzt die feste Zugpaar-Tabelle (Matthias 12.12.2026) |
| R7 | Treiber und Abklingen der Beziehungen | **Aufbauend:** gemeinsame Eiszeit in derselben Reihe, gemeinsame Erfolge, Mentor ↔ junger Spieler, Landsleute/gleiche Sprache, gleiches Alter, gleicher Ausbildungsverein, gemeinsame Aktivitäten (Teamabend, Trainingslager), Leader stärkt die Beziehungen um sich herum, positive Events – die häufiger eintreten, wenn sich Spieler schon verstehen (z. B. X lädt Y zu seiner Hochzeit ein). **Belastend:** Konkurrenz um Rolle oder Position, Streit-Events, öffentliche Kritik, Ungleichbehandlung durch den Trainer, Schuldzuweisungen in einer Niederlagenserie (Rückweg im Wirkkreis). **Spieler ↔ Trainer:** Eiszeit gegen Erwartung, Passung der Grundeigenschaften, Lob und Kritik, Fehleinschätzungen in Gesprächen („kennt mich nicht“), Strafen, Termine. **Abklingen:** Erlebnisse verblassen langsam (etwa über eine Saison) zum Basiswert aus der Charaktermatrix; Zusammenspiel hält Beziehungen frisch. Damit normalisiert sich eine grundsätzlich funktionierende Kabine nach Negativserie und ein, zwei unglücklichen Events wieder; eine Kabine aus Leuten, die sich per se nicht leiden können, fällt auf ein deutlich niedrigeres Niveau zurück (Matthias 12.12.2026) |
| R8 | Veränderung der Grundeigenschaften (I-21) | Lebenslang, aber **klein und gerichtet**: bestimmte Erlebnisse verschieben bestimmte Grundeigenschaften dauerhaft (z. B. Mentor/Spielerversteher → Professionalität und Selbstbeherrschung ↑; Kapitänsamt → Führungswille ↑; große Spiele, Titel → Nervenstärke ↑; lange Bank/Tribüne → Nervenstärke ↓; Auslandswechsel → Anpassung ↑). Stärke über die **Formbarkeit**, die mit dem Alter sinkt; je Grundeigenschaft eigene Beweglichkeit (Ego und Ehrgeiz fast fest; Nervenstärke, Selbstbeherrschung, Professionalität, Anpassung formbar). Züge mit Puffer an der Schwelle (z. B. entstehen ab 60, verschwinden unter 55), damit sie nicht flackern. Kein Hintrainieren von Charakteren: Wirkung je Jahr klein, abhängig von Staff und Erlebnissen (Matthias 12.12.2026) |
| R9 | Sichtbarkeit des Charakterprofils | **Fremde Spieler:** nur über Scouting (Züge nach und nach, auffällige zuerst; Gutachten des Psychologen vor der Verpflichtung). **Eigene Spieler:** Transparenz wächst mit der **Vereinszugehörigkeit** in Stufen 1–5, je halbes Jahr eine Stufe (Zählung beginnt in der Jugend – Eigengewächse sind daher gut bekannt); ein **Psychologe** beschleunigt das, sodass nach einem Jahr alles sichtbar ist. Wissen aus dem Scouting geht beim Wechsel nicht verloren (Startstufe nach Scouting-Stand). **Beziehungsgeflecht:** sichtbar über die **Beziehung des Trainers** zu den Spielern – hat der Trainer eine gute Beziehung zu einem Spieler, sieht er dessen Beziehungen; der Psychologe verstärkt den Trainer. Folge: ein neuer Trainer sieht anfangs wenig – ein Trainerwechsel kostet Einblick in die Kabine. Keine Zahlen in der Oberfläche, nur Worte und Spannen; die KI sieht nur, was ihr Staff weiß (Matthias 12.12.2026) |
| R10 | Erzeugung der Profile | Grundeigenschaften unabhängig um die Mitte gewürfelt **plus wenige plausible Zusammenhänge** (Ego und Verträglichkeit leicht gegenläufig, Professionalität und Ehrgeiz leicht gleichläufig, **Reife mit dem Alter**: Ältere im Schnitt etwas professioneller, nervenstärker, beherrschter); keine Profile nach Spielertyp. Die meisten Profile sind **halbwegs rund**, aber **einige wenige extreme Profile** („richtige Psychos“) gehören dazu – breite Ränder der Verteilung bzw. seltene Ausreißer in einzelnen Grundeigenschaften. **Zielhäufigkeit je Zug** (z. B. Diva ≈ 8 %, Leader ≈ 10 %), die Schwellen werden darauf geeicht (ohne Simulation). Staff wird genauso erzeugt; beim CSV-Import werden die Grundeigenschaften gewürfelt (Matthias 12.12.2026) |
| R11 | Aufbau der Moral | **Moral = persönliche Mitte + Stöße.** Die **persönliche Mitte** (wohin die Moral zurückfällt) ergibt sich aus den Grundeigenschaften des Spielers (sie gewichten, z. B. Professionalität, Ehrgeiz, Führungswille, Geselligkeit), den Beziehungen im Team (Ausreißer zählen mehr als der Schnitt), der Beziehung zum Trainer, Rolle/Eiszeit gegen Erwartung und dem Lagebild des Vereins; sie ist **träge**. **Stöße** kommen aus Anlässen (Events, Gespräche, Lob/Kritik, Strafen, gehaltene oder gebrochene Versprechen, Anlässe aus dem Lagebild) und klingen **je nach Art schnell oder langsam** zur Mitte ab. Sieg und Niederlage wirken nicht mehr direkt auf die Moral (R3); die Mitte ersetzt das feste Pendeln Richtung 60. Die Basismoral je Verein (Idee A-28) ist der gemeinsame Anteil aus Lagebild und Trainer. Folge: Die Verteilung der Moral ändert sich – die Startwerte von P-22 werden nach dem Bau von P-12 einmal nachgeeicht (Matthias 12.12.2026) |
| R12 | Kabinengrafik | Das Beziehungsnetz wird in der Kabine grafisch dargestellt, als **Stakeholder-Map**: Spieler als Knoten, Beziehungen als Linien (Freundschaft/Feindschaft, Stärke), laufend neu gruppiert – **Integrationsfiguren** mit vielen Beziehungen in der Mitte, Freundesgruppen als **Cluster**; der Trainer mit seinen Linien dazu. Sichtbar ist nur, was der Trainer weiß (R9) (Matthias 12.12.2026) |

Beispiel zu R2: Zwei Teams verlieren fünfmal in Folge. Team A (zwei Leader, passender Trainer, solides Konto): Die Kabine hält, der Vorstand bleibt ruhig, die Delle verpufft. Team B (drei Diven, autoritärer Trainer bei jungen Technikern, Konto am Limit): Der Vorstand wird nervös, eine Diva meckert öffentlich, die Presse greift es auf, die Moral sinkt, es folgen mehr Niederlagen. Der Auslöser ist gleich, das Ergebnis nicht.

Baustein 1 (Charakter) ist mit R4–R10 entschieden.

## 3 Offene Fragen

- Baustein 3: Bindung als eigener langsamer Wert oder aus Moral und Jahren im Verein berechnet.
- Warnsignale: Wie sieht der Manager das Kippen kommen? Vorschlag: unscharf je nach Staff (Co-Trainer, Psychologe), wie K-14 E16.
- Zielwert für T-07: wie viele Vereine je Liga und Saison kippen (Vorschlag „1–2“, Zahl später).
- Verhältnis zur Form: P-22 ordnet die Erfolgsanteile der Form zu; Form gegen Erwartung ist ein weiterer Weg im Kreis und muss mit R3 abgestimmt werden.

## 4 Gegenmittel (noch zu diskutieren)

Kandidaten: Störenfried abgeben oder suspendieren, Kapitän wechseln, Psychologe (Staff), Teamabend bzw. Kabinen-Aktion, Pressearbeit, Gespräch mit dem Vorstand (Auftrag K-14 E6), Fanaktion, Trainerwechsel (I-38).

## 5 Herleitung der heutigen Züge (Entwurf, Schwellen und Gewichte offen)

| Zug | Kombination der Grundeigenschaften |
|---|---|
| Leader | Führungswille + Nervenstärke + Verträglichkeit |
| Mentor | Verträglichkeit + Geselligkeit + Professionalität (ältere Spieler) |
| Teamplayer | Verträglichkeit hoch + Ego niedrig |
| Freigeist | Anpassung hoch + Professionalität niedrig |
| Hitzkopf | Selbstbeherrschung niedrig + Ehrgeiz hoch |
| Diva | Ego hoch + Nervenstärke niedrig |
| Egoist | Ego hoch + Ehrgeiz hoch + Verträglichkeit niedrig |
| Stiller Arbeiter | Professionalität hoch + Geselligkeit niedrig + Ego niedrig |
| Kabinenclown | Geselligkeit hoch + Professionalität eher niedrig |
| Perfektionist | Professionalität + Ehrgeiz hoch + Nervenstärke niedrig |
| Big Game | Nervenstärke + Ehrgeiz hoch |
| Nervenbündel | Nervenstärke niedrig |
| Kämpfer | Ehrgeiz + Professionalität hoch |
| Schönwetter | Ehrgeiz niedrig + Nervenstärke niedrig |
| Heimstark | Anpassung niedrig + Geselligkeit hoch |
