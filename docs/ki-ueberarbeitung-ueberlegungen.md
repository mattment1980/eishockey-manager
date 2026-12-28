# KI-Überarbeitung – Überlegungen von Matthias zur Budgetplanung, geprüft (23.12.2026)

Schritt 2 und 3 aus `ki-ueberarbeitung-startprompt.md`. Quelle: „Finanzplanung Vereine“ (Word-Datei von Matthias, 23.12.2026), Wortlaut unverändert in den Zitaten.
Matthias dazu: **nicht fix, eine Idee, um die Planung näher an die Realität zu bringen.** Grundlage der Prüfung: `ki-ueberarbeitung-bestand.md`, `ki-ueberarbeitung-analyse.md`.
Kein Lauf; Zahlen sind Überschläge aus S4-L2 (8 Welten × 11 Saisons), Liga 1 / 2 / 3. **Entschieden: Ü1 (23.12.2026). Ü2–Ü8 offen.**

## 1 Ergebnis

**Das Gerüst ist sinnvoll und umsetzbar.** Es behebt die Brüche 1 bis 6 der Bestandsaufnahme. Den Bruch 7 (der Markt nimmt das Geld nicht auf) behebt es nicht.

| Punkt | Urteil | Kern |
|---|---|---|
| Drei Planungen | sinnvoll mit Änderung | große Korrektur in Phase II, Phase III braucht eine neue Marktregel |
| 1 Einnahmen in vier Klassen | sinnvoll mit Änderung | „6 Monate Reserve“ würde das Horten verstärken |
| 2 Fixkosten in Klassen | sinnvoll | größter Gewinn: alle Ausgaben einmal nebeneinander |
| 3 Top-down-Rahmen | sinnvoll mit Änderung | nur **ein** Puffer, Prämien abziehen |
| 4 Bottom-up-Bedarf | sinnvoll, wichtigster neuer Baustein | gibt es heute gar nicht |
| 5 Abgleich | sinnvoll mit Änderung | Ausweg „Ziel senken“ fehlt, feste 70 % sind heikel |

## 2 Prüfung Punkt für Punkt

### Phasen

> Meiner Ansicht nach sollte die „KI“ in 3 Phasen planen. Und innerhalb der Phasen jeweils 5 Schritte durchlaufen.
> Phase 1: Saison -1 (Vor Öffnung des Transferfensters für kommende Saison)
> Wann: In der Vorsaison – bevor der Transfermarkt für die kommende Saison öffnet

> Phase II: Nach Abschluss der saison t-1
> Nochmal durchlauf der obigen Kalkulation, basierend auf besseren / aktuelleren Informatinen
> Phase III: 2 Wochen vor Ende des Transferfensters VOR Saisonstart der Saison t-0; nochmal durchlaufen des gesamten Planung.
> Zusammenfassung:
> Insgesamt läuft also an drei Stellen der Saison eine Planung. Damit sollte der Rahmen auch immer einigermaßen angepasst sein.

- **Heute:** ab Mitte Oktober wöchentlich ein vorläufiger Rahmen, am 01.08. der endgültige. Einen Durchlauf nach Saisonende gibt es nicht.
- **Behebt:** Bruch 2 und 4. Phase II kennt Liga, Playoffs und Konto, und bis zum 31.07. sind auslaufende Spieler noch zu haben.
- **Phase I:** passt. Der gezogene Start (15.10. bis 03.12.) müsste vor den 01.11. rücken, bleibt aber je Verein verschieden (Grundlage Nr. 27).
- **Phase III:** Ein Transferfenster, das vor Saisonstart schließt, gibt es im Spiel nicht: Vereinslose sind bis etwa Januar zu haben. Vorschlag Mitte August, zwei Wochen vor dem endgültigen Saisonziel (31.08.).
  Dafür muss die KI im August aufrüsten dürfen, was sie heute nicht tut (Bruch 3).
- **Grenze:** Im September sind je Welt nur rund 15 Vereinslose ab Stärke 10,5 übrig, für 54 Vereine. Geld, das erst in Phase III frei wird, findet kaum noch Spieler. Der Puffer sollte deshalb vor allem in **Phase II** fallen.
- **Zwischen den Phasen** bleibt die monatliche Eskalation, sonst reagiert ein Verein in Not erst Monate später.

### Schritt 1 – Einnahmen

> Schritt 1: Top down Einkommensplanung
> - Planung sicherer Einkommen (bestehende Sponsorenverträge, etc.)
> - Planung „erwarteter Einkommen“ = Relativ sichere Einkommen wie
>   - Beispiele (genau müssten wir analysieren was darunter fällt): Reguläre Zuschauereinnahmen der kommenden Saison, Sichere / Sehr wahrscheinliche Bonuszahlungen, zu erwartende Sponsorenverträge, usw.
>   - Diese sollten mit einem gewissen (kleinen) Abschlag geplant werden zu diesem Zeitpunkt. Abhängig von der Risikobereitschaft des Vorstands (eventuell kann man zu einem späteren Zeitpunkt noch einen Geschäftsführer einstellen der die Planungsgenauigkeit verbessert; das aber bitte nur als Idee vermerken)
> - Planung „riskanter“ Einkommen = Flexible einnahmen wie riskoreiche Prämien, erhöhte Sponsoringeinnahmen (zB bei geplantem Aufstieg), tiefe Playoff Läufe, etc.
>   - Diese Planung sollte in abhängigkeit der Eintriffswahrscheinlichkeit diskontiert werden
> - Planung entnahme vom Festgeldkonto
>   - Wie viel Einkommen vom Festgeldkonto soll für Ausgaben im kommenden Jahr zur Verfügung gestellt werden
>   - Hier kann entweder mit einer „Reserve“ Regel gearbeitet werden (immer mind. 6 Monate Reserve) oder mit einer % Regel
> - Aus den 4 Elementen ergibt sich dann ein erwarteter verfügbarer Einkommensrahmen

- **Heute:** Sichere und erwartete Einnahmen sind schon getrennt. Riskante werden mit ihrer Chance berechnet, zählen aber bis auf zwei Playoff-Heimspiele nicht zum Rahmen. Vom Konto kommt ein Drittel des Geldes über der Obergrenze.
- **Riskante Einnahmen einplanen: sinnvoll.** Das trifft Bruch 6, die Quelle des Hortens. Es ändert aber die Entscheidung E25 („laufend ist nur Sicheres“).
  Vorschlag: Riskantes Geld darf nur Ausgaben tragen, die nach einem Jahr enden (Einjahresverträge, Prämien). Beispiel: Finalchance 24 %, Finale bringt 1 Mio. € → 240 T€ einplanen.
- **Abschlag auf Erwartetes: nur, wenn es der einzige ist.** Das Konzept K-14 baut Vorsicht bewusst nur an einer Stelle ein. Abschlag, Diskontierung, Reserve und Sicherheitspuffer zusammen ergäben vier Vorsichten, und jeder nicht geplante Euro landet auf dem Konto.
  Zur Größe: Ohne Ligawechsel liegen die Einnahmen in jedem zehnten Fall 11 bis 12 % unter dem Vorjahr, im Mittel 2 bis 3 % darüber.
- **Reserve von 6 Monaten: eher nicht.** Das wären 50 % der Jahreseinnahmen. Der mittlere Verein hat 25 / 18 / 11 %, das Ziel ist 5 bis 20 %. Drei Viertel der Liga 1 müssten erst weiter sparen, und die Entnahme fiele aus.
  Besser die vorhandene Untergrenze aus dem Stresstest: so viel Reserve, dass eine schlechte Saison überstanden wird, je nach Risikofreude.
- **Geschäftsführer:** Die Idee gibt es zum Teil schon. Er schätzt Zuschauer und Sponsoren, gutes Personal verkleinert den Fehler um bis zu 70 %. Als Idee vermerkt (I-71): Wirkung auf die ganze Planung ausweiten und sichtbar machen.

### Schritt 2 – Fixkosten

> Schritt 2: Top down Fixkosten Planung (nicht Spieler)
> - Welche Ausgaben sind für die kommende Saison „fix“
>   - Ausgaben die nicht (oder nur mit größten Problemen) geändert werden können. Z.B. Stadionmiete, Stadion Wartung, etc. – hier gibt es keinen Hebel.
>   - Die sollten als fix geplant werden
> - Welche Ausgaben sind „ziemlich fix“:
>   - Ausgaben für Räume, Akademie, etc. die für den Erhalt der Lizenz nötig sind, oder die bei nicht erhalt Strafgebühren kosten würden; oder das Prestige des Clubs beeinträchtigen würden
>   - Diese sollten auch als „fix geplant werden“
> - Welche Ausgaben sind „Flexibel fix“
>   - Räume die nicht für die Lizenz nötig sind, aber Vorteile bringen (wie z.B. Gym, etc.)
>   - Ausgaben für Geschäftsstelle (z.B. Marketing, Ticketing, etc.)
> - Nicht spielendes Personal
>   - das man nicht entlassen kann (hier könnte man ggf. downgrade machen, aber man sollte es haben – wäre zu bestimmen welche Rollen das sind)
>   - Entlassbares Personal (hier sollten wir über den erwarteten Sportlichen und wirtschaftlichen Wert gehen)

- **Heute:** Alle übrigen Kosten werden als ein Betrag abgezogen. Halle, Geschäftsstelle und Kader werden zu drei verschiedenen Zeiten beschlossen.
- **Die Klassen sind umsetzbar,** Lizenzauflagen, Akademie-Mindeststandard, Stilllegen und Betriebsstufen gibt es alle schon.
- **Größenordnung Liga 1 (Mitte):** flexibel sind vor allem Geschäftsstelle 716 T€, Reisen und Trainingslager 406 T€ und Ausrüstung mit Medizin 165 T€, zusammen rund 8 % der Einnahmen. Sparen hilft also, der Kader bleibt der große Hebel.
- **Staff:** steckt heute im Gehaltsrahmen (13 / 21 / 24 % der Personalsumme). Ihn herauszulösen ist sauberer, ändert aber alle Stellen, die den Rahmen lesen: Vorstandsvertrauen, Leitlinien, Staff-Güte, Sanierung, Vorstandssitzung, Finanzseite, Planer, Labor.
- **Offene Frage:** Welche Rollen sind Pflicht? Im Code gibt es zwei Listen (Kernrollen bei knapper Kasse mit Torwarttrainer, `MIN_STAFF_ROLES` ohne).

### Schritt 3 – Top-down-Rahmen

> Schritt 3: Top Down „verfügbares Spielerbudget“
> - Das verfügbare Spielerbudget (Top Down) kann jetzt wie folgt berechnet werden:
>   - Ergebnis Schritt 1 – Ergebnis Schritt 2 – „Sicherheitspuffer“ = Budgetrahmen
>   - Der Sicherheitspuffer reduziert sich über die 3 Phasen (Phase 1 Vorsaison, Phase 2 Ende Vorsaison, Phase 3 Kurz vor Saisonstart aktuelle Saison)
>   - Der Errechnete wert ist dann der „Top Down Budgetrahmen“

- **Schrumpfender Puffer: sinnvoll,** wenn er an echter Unsicherheit hängt: Im Herbst sind Liga, Playoffs und Sponsoren offen, im Mai sind sie bekannt, also fällt ihr Anteil weg. Drei frei gewählte Prozentsätze wären dagegen eine Hilfsgröße (Regel A7).
- **Ergänzen:** erwartete Prämien abziehen. Mit Prämien und getrennt ausgewiesener Entnahme ergibt volle Nutzung −49 / +69 / −6 T€, heute −1.805 / −223 / −105 T€. Das erfüllt E5.1.
- **Kein getrennter Topf** (E5.2): Die Entnahme ist nur eine Zeile im Plan. Was nicht ausgegeben wird, bleibt auf dem Konto und wird beim nächsten Durchlauf neu verplant.

### Schritt 4 – Bottom-up-Bedarf

> Schritt 4: Bottom Up „Spieler Budget Bedarf“
> - Berechnung des benötigten Spielerbudget, basierend auf
>   - Saisonziel
>   - Existierenden Verträgen
>   - Erwarteten Kosten für die zu füllenden Kaderrollen
> - A = Prüfen was für eine Kaderstärke nötig ist um das zu erwartende Saisonziel der kommenden Saison zu erreichen
> - B = Prüfen welche Spieler schon unter vertrag stehen für die kommende Saison
> - C = Prüfen was in die offenen Kaderplätze verpflichtet werden muss um die gewünschte Soll Stärke zu erreichen
> - Prüfen wie viel „Sicherheit“ man einplanen will um das Saisonziel mindestens zu erfüllen (= Wie viel mehr stärke will man haben; z.B. initial erwartetes Ziel = Halbfinale; Kader nötig kostet 4M EUR, Sicherheitspuffer = 10% (eher knapp), Sicherheitspuffer 25% (eher üppig)
> - Hieraus ergibt sich ein Wert der dann „Bottom Up Budgetrahmen“ heißt

- **Heute:** gibt es nicht. Das Saisonziel folgt aus dem Kader, nicht der Kader aus dem Ziel (Bruch 1).
- **Umsetzbar aus Vorhandenem:** Stärke der Ligagegner, laufende Verträge, Marktpreis je Stärke, offene Plätze. Was die Stufen heute kosten (Median, Personal in Mio. €):

  | Ziel | Stärke L1 | Kosten L1 | Kosten L2 | Kosten L3 |
  |---|---|---|---|---|
  | Titel (Rang 1–2) | 13,3 | 9,4 | 3,1 | 1,5 |
  | Halbfinale (3–5) | 13,0 | 8,3 | 2,6 | 1,2 |
  | Viertelfinale (6–8) | 12,6 | 7,3 | 2,3 | 1,0 |
  | Pre-Playoffs (9–11) | 12,2 | 5,6 | 1,9 | 0,9 |
  | Klassenerhalt | 11,4 | 3,6 | 1,5 | 0,7 |

- **Zirkel vermeiden:** Das Planziel muss vor dem Kader feststehen, aus dem Anspruch des Vereins (gibt es: `lead.claim`), der Vorsaison und dem Geld. Das offizielle Saisonziel am 31.08. bleibt, wie es ist.
- **Sicherheit von 10 bis 25 %:** Stärke ist relativ. Planen alle Vereine 10 % mehr, steigt vor allem der Preis. Vorschlag: nur nach Risikofreude und nur, wenn Geld übrig ist, also als erster Posten in Schritt 5.
- **Voraussetzung:** Der Bedarf rechnet mit Marktpreisen. Die springen heute an ganzen Stärkepunkten (B-39) und verfallen unten (O-99). Beides vorher oder zusammen beheben.

### Schritt 5 – Abgleich

> Schritt 5: Abgleich Top Down / Bottom Up
> - Wenn Top Down größer Bottom Up
>   - Finden von Verwendung für das übrige verfügbare Geld (Investition, bauen, doch stärkeren Kader)
>   - Das kann man abhängig machen vom Plan des Teams.
>     Mögliche Geldverwendungen:
>     - Invest (Langfrist Investitionen, z.B. Stadion, langfrist bauten, Prestige, …)
>     - Grow (Personalupgrade, mehr Geschäftsstelle, etc.)
>     - Win Now = Mehr Kader Budget
> Entscheidung:
> - Abhängig von der Lage des Vereins. Z.B. „Win now“ (Ziel Finale, Halbfinale; alles andere erfüllt, hohes Prestige, etc.) = 70% in Kader, Rest in andere Dinge; Win Tomorrow (junges team, nicht stark genug bisher, infrastruktur schon ok) = 70% in Grow themen; Build (Klassenerhalt ziemlich sicher, mittelfeld team) = Invest; Survive (Abstiegsteam, Ziel klassenerhalt) = Mix aus allem…
> - Hier kann man noch dran arbeiten
> - Wenn Top Down kleiner als Bottom Up
>   - Einsparmöglichkeiten identifizieren
>     - Kann der geplante Kader günstiger gemacht werden?
>     - Können andere Personalkosten gespart werden?
>     - Kann an der Geschäftsstelle gespart werden?
>     - Können „Flex Fix“ kosten reduziert werden? (Gebäude stilllegen, etc.)
>   - Nach jedem möglichen Einsparschritt prüfen, ob damit Top Down = Bottom up, oder Bottom up \> Top Down.
> - Sobald Top Down = Bottom Up
>   - Sicherheitspuffer einplanen
>   - Gehaltsrahmen festlegen

- **Geld übrig ist der Normalfall in Liga 1.** Rahmen gegen Bedarf der eigenen Zielstufe: Bei 82 / 73 / 60 % der Vereine bleibt etwas übrig. Mit 10 % Sicherheit sind es noch 63 / 46 / 44 %.
  Das reichste Viertel der Liga 1 hat im Schnitt 14,2 Mio. € Rahmen bei 8,6 Mio. € Bedarf, also **5,6 Mio. € übrig**. Dieser Schritt entscheidet darüber, ob das Horten aufhört.
- **Die vier Lagen (Win now, Win tomorrow, Build, Survive) sind sinnvoll.** Sie geben Vereinen ein erkennbares Gesicht und lassen sich aus Ziel, Anspruch, Alter des Kaders, Ausbaustand und Geduld ableiten.
- **Feste Anteile wie 70 % sind heikel.** Ist die Halle ausgebaut, bleiben die 30 % wieder liegen. Besser eine **Reihenfolge je Lage**: Topf 1, bis nichts Sinnvolles mehr zu kaufen ist, dann Topf 2, dann Topf 3.
- **Es fehlt ein Ausweg:** Reicht das Geld nach allen Einsparungen nicht, muss der Verein **sein Ziel um eine Stufe senken**. Sonst spart er sich kaputt oder die Schleife endet nie.
- **Der zweite Sicherheitspuffer am Ende entfällt,** er steckt schon in Schritt 3.

## 3 Hilft das der Wirtschaft?

**Ja, bei der Planung. Allein reicht es nicht.**

| Problem | Hilft die Idee? |
|---|---|
| Rahmen führt bei voller Nutzung zu Verlust (E5.1) | **ja**, fast vollständig |
| Rahmen zu spät (Analyse Abschnitt 2) | **ja**, über Phase II. Beim reichsten Viertel der Liga 1 höchstens 2,3 von 5,3 Mio. € ungenutztem Rahmen |
| Horten in Liga 1 (O-58, O-92) | **teilweise**: Das Geld bekommt eine Aufgabe, aber der Markt muss es auch annehmen |
| Überzogene Rahmen nach Abstieg (O-86) | **ja**, wenn Phase II mit der neuen Liga rechnet |
| Rahmen kauft keine Stärke (O-27), Torhüterpreis (O-80), Preisfehler (B-39, O-99) | **nein**, das sind Marktregeln |
| Abstand zwischen Reich und Arm (O-98) | **nein, er kann wachsen** |

**Der wichtigste Zielkonflikt:** Steckt das reichste Viertel 70 % seines Überschusses in den Kader, steigt dessen Personal um rund 40 %. Nach dem heutigen Zusammenhang von Gehalt und Stärke wären das bis zu **+0,7 Stärke**
(Obergrenze). Heute trennen das reichste und das nächste Viertel 0,3. Investitionen in Halle und Geschäftsstelle verschieben das nur, weil sie später Einnahmen bringen. Nur Prestige-Bauten bremsen ohne Spielwirkung.

## 4 Geänderter Vorschlag

1. **Drei Durchläufe:** Oktober (vor dem 01.11.), nach Saisonende mit neuer Liga, Mitte August. Dazwischen nur die Eskalation.
2. **Einnahmen** in vier Klassen; Riskantes mit seiner Chance und nur für einjährige Ausgaben.
3. **Alle Ausgaben in einem Plan:** fix, Lizenz, flexibel, Staff, erwartete Prämien.
4. **Ein Puffer,** aus dem Stresstest, der mit jeder geklärten Unsicherheit kleiner wird.
5. **Bedarf aus dem Planziel,** Planziel aus Anspruch, Vorsaison und Geld.
6. **Abgleich:** Geld übrig → Reihenfolge nach Lage. Geld fehlt → günstigerer Kader, flexible Kosten, Staff, zuletzt Ziel eine Stufe senken.
7. **Dazu ein Marktteil:** B-39 und O-99, Aufrüsthürde, laufende Verträge ersetzen, Aufrüsten im August.

Gleiche Regeln für alle Ligen. Beim Manager-Verein ist derselbe Plan der Vorschlag des Vorstands, keine Sperre.

## 5 Entscheidungen, die anstehen

| # | Frage | Berührt |
|---|---|---|
| Ü1 | **Entschieden (Matthias 23.12.2026): ja.** Gerüst mit den Änderungen aus Abschnitt 4 ist das Zielbild, die Kalibrierung in T-14 Schicht 5 ruht so lange | alles, T-14 |
| Ü2 | Riskante Einnahmen einplanen, nur für einjährige Ausgaben | E25 |
| Ü3 | Reserve aus dem Stresstest statt 6 Monate oder Prozentregel | E7, E32 |
| Ü4 | Woraus entsteht das Planziel, und wann wird es gesenkt? | E35, E42 |
| Ü5 | Verwendung des Überschusses: Lagen und Reihenfolge | E8, E18, P-23 |
| Ü6 | Wie groß darf der Abstand Reich zu Arm werden? | O-98, E3 der Abdeckungsliste |
| Ü7 | Staff aus dem Gehaltsrahmen herauslösen? Pflichtrollen? | Oberfläche, Vorstand |
| Ü8 | Umfang des Marktteils | B-39, O-99, O-58, P-14 |

## 6 Reihenfolge (entschieden 23.12.2026, siehe `ki-ueberarbeitung-leitfaden.md`)

Matthias: 1 Planungsprozess · 2 Einnahmenseite (Schere Arm/Reich) · 3 Markt · 4 Fixkosten. Vorschlag: Fixkosten zu 2 ziehen, Preisfehler (B-39 und Formel aus O-99) vor 1.

Grund, ärmstes gegen reichstes Viertel der Vereine (Mittel je Verein in Mio. €, S4-L2, Vereine mit mindestens 20 Vereinssaisons in der Liga):

| | Einnahmen | Übrige Kosten (Anteil) | Bleibt fürs Personal | Schere vorher → nachher |
|---|---|---|---|---|
| Liga 1 | 9,5 / 21,6 | 4,2 (45 %) / 7,9 (37 %) | 5,2 / 13,7 | 2,3 → 2,6 |
| Liga 2 | 4,0 / 6,8 | 1,9 (47 %) / 3,1 (46 %) | 2,2 / 3,7 | 1,7 → 1,7 |
| Liga 3 | 1,8 / 3,6 | 1,0 (55 %) / 1,8 (50 %) | 0,8 / 1,8 | 2,0 → 2,2 |

## 7 Nicht geprüft

- Angebot an Spielern von Mai bis Juli (davon hängt der Nutzen von Phase II ab); Reaktion der Preise, wenn alle Vereine mehr ausgeben.
- Bedarf je Zielstufe ist aus heutigen Gehältern abgelesen. Mit repariertem Markt ändern sich die Beträge.
- Rechenzeit im Gerät; Verhalten mit Manager-Verein.
