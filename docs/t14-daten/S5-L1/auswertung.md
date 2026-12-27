# S5-L1 – Probelauf Kader und Markt (25.12.2026)

1 Welt × 5 Saisons (Startwert 2026), `k22-ki` b4a3db2b gegen `k22-aus` auf derselben Welt, Laptop, 0:58–1:22. Sucht grobe Fehler, urteilt nicht über Bänder.
Dauerprüfungen (`t10.md`) ohne Befund, keine Insolvenz, kein Absturz. Rohdaten: Laptop `Documents\phm\hm-k22-b4a3db2b\sim-ergebnisse\s5-l1`.

## Befunde (Reihenfolge = Gewicht)

| # | Befund | Beleg | Ursache |
|---|---|---|---|
| L1-1 | Absteiger verlieren fast den ganzen Kader; der Saisonwechsel teilt ihnen 14–19 Spieler zu | 7 von 8 Absteigern; zusammen 118 von 209 Zuteilungen. Bielefeld 2027: im Mai 4 von 25 Plätzen belegt, 19 zugeteilt, im September 314 T€ übrig. Der Mittelwert 0,97 je Verein (grün) verdeckt es | Im Mai ist das Restgeld im Plan negativ (−82 bis −246 T€). **Verdacht:** Deshalb kommen im Sommer kaum Gebote zustande |
| L1-2 | Notplan zeigt eine viel zu schwache Mannschaft und setzt das Ziel auf Klassenerhalt | 46 Vereinssaisons, 2030 allein 19 von 54. Füssen 2029: Stärke 9,5 (Ligaspitze), Plan 5,6, Wunsch Titel, Ziel Klassenerhalt, Lücke 5 T€ | `clubPlan.ts`: Die geplante Stärke sinkt in Schritten bis −4, obwohl 23–24 Plätze fest besetzt sind; das Ziel folgt der gesenkten Zahl |
| L1-3 | Das Geld läuft allen Ligen davon | Überschuss −2,0 / −2,0 / −2,2 % vom Umsatz (Ziel +1 bis +3); Konto-Median 14 → 4 / 10 → 4 / 11 → 3 %; unter der Untergrenze 2030: 50 / 50 / 77 %; Vergleichsstand +5,3 / +1,1 / +2,7 % | Zwei Teile: Der Plan selbst liegt schon bei 0 bis −3,6 %, und das Ergebnis liegt meist darunter. Belegt ist nur ein Posten: Die Mannschaftsprämie für die Playoffs (`teamBonus.ts`) fehlt im Plan (Liga 1 rund 1 % vom Umsatz). Rest offen |
| L1-4 | Verträge der KI enthalten keine Final- und Meisterprämie mehr | 0 von 1.316 Verträgen, Vergleichsstand 190 und 141 | offen, vermutlich mit den neuen Vertragsangeboten entfallen |
| L1-5 | Rechenzeit doppelt so hoch und steigend | Saison 1–5: 178, 246, 333, 302, 333 s; Vergleichsstand im Mittel 133 s. Vergebliche Suchen je Saison 66 → 3.260 → 4.650 → 5.951 → 5.506 | Verlauf passt zur Zahl der Suchen; Profil fehlt |

## Ursachen am Code (25.12.2026, ohne Lauf; Einzelschritte auf der Endwelt)

- **L1-1, bewiesen (der Verdacht oben war falsch):** Absteiger kaufen im Sommer, aber 73 von 90 Verträgen, die sie von Mai bis Juli schließen, sind am 1. August ungültig (übrige Vereine: 12 von 720). `standardTerms` schreibt auch nach feststehendem Abstieg eine Abstiegsklausel hinein; `contractAfterMove` wendet den schon geschehenen Abstieg darauf an. Der Plan (`signedFor`) sieht den Spieler deshalb nie und kauft weiter: 19–29 Abschlüsse je Absteiger statt 8–18. Die Stelle ist älter als K-22 und steht auch im Online-Stand; Angebote des Managers laufen durch dieselbe Regel.
- **L1-3, Größenordnung geklärt:** Der Plan hat kein Sparziel und liegt bei Vereinen über der Untergrenze bei −1,1 / −0,8 / −1,5 % vom Umsatz. Dazu kommen Posten ohne Plan, zusammen rund 2 %: Mannschaftsprämie 1,0 / 1,2 / 0,7, Trainingslager 0,4 / 0,6 / 0,5, Strafen und Abfindungen rund 0,4, in Liga 3 mehr Behandlungskosten. Vereine unter der Untergrenze machen im Ist Überschuss, solange die Eskalation bremst.
- **L1-4, bewiesen:** Das Tauschen von Gehalt gegen Final- oder Meisterprämie (P-09 F5) steht nur im alten Verfahren (`marketAi.ts`), nicht in `planRound`.
- **L1-5, größter Teil gefunden:** 48 % einer Marktrunde im November stecken in `priceAt` (`market/segments.ts`): Jeder Aufruf listet alle 558 Preise auf, nur um zu prüfen, ob es Preise gibt. Ohne Wirkung auf das Ergebnis zu beheben. Danach folgen `costElsewhere` und `standardTerms`.

## Weitere rote Zeilen

- **Zusagen über dem „bis“ 44 / 35 / 39 % (Ziel 10 %):** folgt aus L47 (Höchstgebot nach Mehrwert). Das Band stammt von vor dieser Regel → Entscheidung nötig.
- **Torhüter 2,23** (Ziel 1,5) unverändert gegenüber der Startwelt; der Markt richtet es in fünf Jahren nicht (E8: Startpreise anheben).
- **A6 +0,23 / +0,22 / +0,14** (Ziel +0,3), **Gerüst 79 / 85 / 78 %** (Ziel 85), **Gehaltsspreizung 4,5 / 3,2 / 5,2 zu 1** (Ziel 4), **Nachwuchs auf und zu 1,75 / 3 / 3** (Ziel 1).
- **Mehrjahresverträge über dem dauerhaften Geld:** 16 Fälle, alle Zuteilungen an Bielefeld (L1-1).
- **Höchstes Einzelgehalt 31 / 48 %** (Liga 2 / 3): Beispiel Erfurt, Budget nach dem Abstieg von 636 auf 419 T€ gesenkt.

## Messfehler im Labor

- K5 Talente: leer, der Fühler erfasst Talente nicht, die im selben Schritt aufhören (137 je Saison stehen nur bei den Abgängen).
- A11: Rund die Hälfte der Einträge kommt aus dem alten Verfahren (Anträge in der Saison) und zählt einzeln statt je Platz. „Budget 39,6 %“ ist deshalb nicht belastbar.
- K31 d: Mittelwert je Verein verdeckt Absteiger → eigene Zeile nötig.

## Nicht geprüft

Bänder (eine Welt, Quoten der Absteiger mit 4 Fällen), Meister in 10 Saisons, Konto der Reichsten über 5 Saisons, Manager-Verein, Browser; ob die Behebung von L1-1 den Rest der Zuteilungen (91 von 209) mitnimmt.

## Entscheidungen (Matthias, 25.12.2026)

Ablauf: erst alle Punkte einzeln entscheiden, dann bauen; je Punkt kleine lokale Tests, volle Testsuite einmal am Ende.

- **1 zu L1-1, Variante A, gebaut** (`k22-ki` 08e1e768, L58): Klauseln gelten nur für künftige Auf- und Abstiege. Dazu `priceAt` beschleunigt (L1-5).
- **2 zu L1-2, Variante A mit Zusatz, gebaut (L59):** Trägt das Geld kein Ziel, richtet sich das Planziel nach der wirklichen Stärke (Spieler unter Vertrag plus geplante Einkäufe), höchstens Wunschziel. Schwächer planen endet, sobald die Lücke nicht mehr kleiner wird. Vorher schließt der Verein die Lücke in zwei Stufen, für alle Ziele: (1) weniger für die Reserve zurücklegen, (2) Geld über der Untergrenze nehmen. Eine Restlücke bleibt offen im Plan. Endwelt des Laufs: 8 von 20 Lücken wären damit geschlossen.
- **3 zu L1-3, gebaut (L60, L61):**
  - 3a, Variante A: Playoff-Prämie der Mannschaft mit der Chance je Runde (Abzug von den riskanten Einnahmen) und das Trainingslager, das der Verein nach seinem Ziel bucht, stehen im Geldplan. Strafen und Abfindungen bleiben draußen, im nächsten Lauf getrennt melden.
  - 3b, Variante C: kein Sparziel; die Untergrenze ist der einzige Puffer (L14). Zielwert Überschuss 0 bis 2 % statt 1 bis 3 %; Vereine unter der Untergrenze (höchstens 20 %) und Konto (5 bis 20 %) bleiben.
  - 3c, Variante A: kein Griff unter die Untergrenze, auch nicht für Titel oder Klassenerhalt.
  - 3d, Variante A: keine Aufhebung überbezahlter Verträge zum Sparen (lohnt sich bei 1 von 343 laufenden Verträgen). Vereine weit über dem Budget (z. B. Kassel) im nächsten Lauf einzeln ansehen.
- **4 zu L1-4, gebaut (L62):** KI-Vereine mit Ziel Titel oder Halbfinale tauschen wieder 10 % Gehalt gegen eine Final- oder Meisterprämie, unabhängig vom Kontostand. Grenze: Was der Erfolg einbringt (Playoffs, Sponsorenboni) minus Mannschaftsprämie; stärkste Spieler zuerst. Der Plan rechnet die Prämien mit der Gewinnchance ein, wie die Playoff-Einnahmen (Matthias).
- **5 zu K31 c, Variante A, gebaut (nur Labor):** Überzahlen misst am Marktpreis des Spielers, der kommt: mehr als 25 % darüber höchstens 15 % der Zusagen (S5-L1: 13 / 17 / 18 %), über dem Doppelten höchstens 1 % (39 von 3.639). Zusagen über dem „bis“ nur noch melden.
- **6 zu Ausreißern (Hamburg: 1,55 Mio. € für Stärke 12,3, das 6,8-Fache), Variante A, gebaut (L63):** Ohne Ersatz am Markt rechnete das Höchstgebot mit einem Spieler der Stärke 1 und lief bis zur Grenze je Vertrag (Hamburg genau 17,5 % des Budgets). Jetzt rückt die eigene Mannschaft auf; der Zugewinn darf sich auf mehrere andere Plätze verteilen.
- **7 zu E8, Variante A, gebaut (L64):** Startpreis der Torhüter × 1,6.

## Stand nach dem Bau (25.12.2026, `k22-ki`)

Volle Testsuite: 879 von 885 bestanden, 4 übersprungen; zwei Tests an die neuen Regeln angepasst und einzeln bestanden. Messfehler K5, A11, K31 d behoben. Eine Marktrunde im November (Endwelt, Cloud) 21,1 → rund 11,5 s.

**Im nächsten Lauf ansehen:** Zuteilungen je Absteiger; Vereine unter der Untergrenze; ob L63 die Gebote der Reichen so weit senkt, dass Geld liegen bleibt (K38); ob der Torhüterpreis hält; Zahl und Kosten der Final- und Meisterprämien; Strafen und Abfindungen getrennt; Vereine über 105 % einzeln (Kassel); Rechenzeit.
