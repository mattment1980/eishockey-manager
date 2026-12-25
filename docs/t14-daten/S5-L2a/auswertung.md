# S5-L2a – K-22 über zehn Saisons (25.12.2026)

1 Welt (2026) × 10 Saisons, `k22-ki` efcf5521 (L1–L69, B-41 bis B-47), dazu `k22-aus` auf derselben Welt. Laptop, 21:01–21:33, Code 0. Ziel: Schwerpunkte finden, bevor S5-L2 startet. Saison 1 zählt nicht mit. Zahlen als Liga 1 / 2 / 3.
**Eine Welt:** nur grobe Ausreißer sind belastbar. Bänder beurteilt S5-L2.

## Was wirkt

| Kennzahl | ohne K-22 | mit K-22 | Ziel |
|---|---|---|---|
| Konto der vier Reichsten vom Umsatz (%) | 67 / 21 / 30 | 20 / 11 / 7 | 5–20 |
| Zuwachs aller Konten je Saison vom Umsatz (%) | 6,2 / 2,2 / 0,7 | −0,1 / −0,3 / −0,9 | 0–3 |
| Basispreis Stärke 9, 2026 → 2036 (T€) | 28 → 0 | 31 → 36 | stabil |
| Spielerbudget genutzt am 1. September (%) | – | 95 / 97 / 97 | 90–100 |

**Kein Beleg: Spreizung der Spielergehälter** (höchste ÷ niedrigste Gehaltssumme der Liga). Der Vergleich letzte Saison gegen Saison 3 (ohne K-22 +42 / +67 / +15 %, mit −29 / −12 / −19 %) hängt am Ausgangsjahr: In Liga 1 war Saison 3 mit K-22 der höchste Wert (5,5), ohne K-22 fast der niedrigste (2,7). Im Mittel der Saisons 2 bis 10 liegt sie mit K-22 höher: 4,2 / 2,9 / 5,4 gegen 3,4 / 3,0 / 5,2 (Ziel höchstens 4).

Dauerprüfungen ohne Befund, kein Geld ohne Buchung. Finanzplan trifft: Konto gegen Plan +0,9 / −0,4 / −1,5 % vom Umsatz (Median). Gegen S5-L1b (5 Saisons) ist der Überschuss besser: −1,1 / −1,3 / −3,0 → −0,1 / −0,3 / −1,0 %.
Gegen Schicht 4 (S4-L2, Welt 2026, ebenfalls 10 Saisons, 218 Zeilen mit Ampel): 36 schlechter, 29 besser.

## Schwerpunkte

| Nr. | Befund | Zahl | Art |
|---|---|---|---|
| 1 | Zusatzpersonal wird am Saisonwechsel ohne Plan wieder eingestellt (K54, L69) | 83 von 468 Vereinssaisons; je Fall Ø 304 / 134 / 69 T€, höchstens 464 T€; bezahlt ÷ geplant 1,11 / 1,12 / 1,14 | Fehler |
| 2 | Kassen zu dünn, viele Sparstufen (K33 c, K13) | Stufe ≥ 1: 22 / 40 / 49 % der Vereinsmonate (ohne K-22 1 / 9 / 24), Stufe ≥ 2: 3 / 12 / 10 % (0 / 0 / 5); Konto im Minus 17 / 26 / 17 % | Entscheidung |
| 3 | Regelverstöße | 6 Rückkehrer nach Aufhebung (54 geprüft), 1 Kader über den Plätzen nach Austausch (32 geprüft) | Fehler, prüfen |
| 4 | Rücklage für Anträge zu klein (L68) | Rücklage ÷ bezahlt 0,69 / 0,72 / 0,51 | Kalibrierung |
| 5 | Mitte des Marktes dünnt aus (K4) | Stärke 9–10 +25 %, 11–12 −19 %, ab 13 +16 % gegen Saison 3 | beobachten in S5-L2 |
| 6 | Auf- und Absteiger | Aufsteiger halten die Klasse 44 / 56 % (Ziel 60–80 / 80–95), je 9 Fälle; Absteiger in Liga 3 bekommen 4,6 Spieler zugeteilt (Ziel ≤ 1) | wenige Fälle |
| 7 | Liga 2 und 3: engere Spiele, weniger Spitzenscorer | z. B. Torjäger 38,0 / 36,3 → 31,1 / 30,2 Tore gegen Schicht 4 | beobachten in S5-L2 |

### Zu 1: Ursache

Streicht der Plan Stellen (`plan.staffCut`), gehen sie am Saisonwechsel. Im Sommer darauf streicht der Plan nichts mehr, und `ensureStaff` (`data/generator.ts`) besetzt alle Stellen auf einmal neu. Der Plan vom Mai kennt nur das Personal, das da ist; das Geld für die neuen Stellen ist da schon für Spieler verplant. Beispiel `c-lan`, Sommer 2029: 178 T€ geplant, 629 T€ bezahlt. Fast alle Abweichungen gehen nach oben (83 von 90).

Vereine mit ungeplantem Personal verlieren in der Saison 3,8 / 2,5 / 3,2 % vom Umsatz, der Schnitt aller Vereine 0,1 / 0,3 / 1,0 %. Geplant hatten sie 3,0 / 1,2 / 1,2 % (ein Teil des Verlusts ist also gewollt). Über 105 % des Spielerbudgets am 1. September liegen in Liga 2 und 3 16 von 63 dieser Vereine, bei den übrigen 32 von 279. Im Schnitt der Liga sind die Mehrkosten samt Sozialabgaben 0,4 / 0,6 / 0,6 % vom Umsatz je Saison.

### Zu 2: erste Einordnung

Vor K-22 blieben 18–25 % des Gehaltsrahmens liegen, die Konten wuchsen. Jetzt gibt die KI ihr Geld aus; nach einem schlechten Jahr fehlt das Polster. Ein Verein unter der Untergrenze baut ein Drittel je Saison auf und steht so lange in Stufe 1. Die Zahl hängt an Punkt 1, deshalb erst danach entscheiden.

## Nicht geprüft

Manager-Verein, Oberfläche, Laden von Spielständen (B-47), andere Welten, verschiedene Meister in zehn Saisons (braucht zehn gezählte Saisons), Ursachen zu 3 bis 7 noch nicht bis in den Code verfolgt.

## Entscheidungen zu den Schwerpunkten (Matthias, 25.12.2026, 22:32–22:58) – noch nicht gebaut

| Punkt | Entscheidung |
|---|---|
| 1 Personal | A: Der Finanzplan rechnet die Stellen mit, die der Verein am Saisonwechsel wieder besetzen will |
| 2 Sparstufen | A: Spiel bleibt; Ziele statt des Vergleichs mit `k22-aus`: Stufe ≥ 1 höchstens 25 / 35 / 40 %, Stufe ≥ 2 höchstens 5 / 10 / 10 % der Vereinsmonate, Zeit unter der Untergrenze im Schnitt höchstens 2 Saisons |
| 3a Rückkehrer | A: L26 gilt für die folgende Saison; alle sechs Fälle waren mindestens zwei Saisons weg |
| 3b 26. Spieler | A: Ursache beim Bauen mit gestelltem Fall suchen, dann vorlegen |
| 4 Rücklage | A: Kennzahl nur für Vereine mit geplanter Rücklage, Ziel 80–120 % |
| 5a Forderung | Die gesenkte Forderung bleibt über den 1. August erhalten (heute springt sie im Monatsschritt vor dem Saisonwechsel auf 100 %) |
| 5b Ausländer | Neue starke Ausländer nur für Lizenzen, die vereinslose Ausländer und Rückkehrer nicht füllen (L4) |
| 5 Kennzahl | Spieler ab Stärke 9, die eine ganze Saison ohne Verein aussetzen: höchstens 20 je Saison (heute 56–116) |
| 6a Aufsteiger | A: Wer gleich weiter aufsteigt, hat die Klasse gehalten (Liga 2 damit 6 von 9); Urteil in S5-L2 |
| 6b Absteiger | A: beide Fälle (im Minus, mit Geld) nachstellen, Ursache vorlegen |
| 7 Torniveau Liga 2 und 3 | A: nichts ändern, S5-L2 abwarten |

## Weitere Beobachtungen (zweiter Durchgang)

| Kennung | Beobachtung | Zahlen |
|---|---|---|
| O-114 | **Taktik entscheidet zu viel.** Siege gegen Erwartung aus der Nennstärke, alle Ligen, beide Stände | Left Wing Lock mit Swarm und Punktschüssen +6,7 Punkte (9.217 Spiele), 1-3-1 passiv −4,0, 1-2-2 mit Stretch Pass und engem Gap −8,1. `c-gap` damit in Liga 1 7 von 10 Titeln (ohne K-22 8 von 10) bei Stärkerang 4–8; Playoffs 75 % Siege statt 47 % erwartet |
| O-115 | **Kaum Vereinstreue** | 2035 sind 66 % der Spieler im ersten Jahr beim Verein, 4 % vier Saisons oder länger (ohne K-22 57 / 4 %); von den Auslaufenden bleiben 23 / 16 / 10 %; rund 78 % der neuen Verträge über ein Jahr; im September 2036 laufen 75 % der Verträge aus (Startwelt 34 %); 11,7 Neuzugänge je Sommer in Liga 1 (DEL 8,2) |
| O-116 | **Torhüter:** drei Erstligisten im September 2036 mit Nummer 1 bei 8,7–9,7 (Ligaschnitt 12,0, Startwelt 13,1), zugleich zwölf vereinslose Torhüter ab 12,0 | Zusammenhang mit Punkt 5; Liga-1-Schnitt über die Saisons 13,2 → 12,8 |
| O-117 | **Stimmung schlechter als ohne K-22** | kippende Vereine 1,7 / 2,4 / 1,7 (0,6 / 1,2 / 1,7), Vertrauen unter 35 vor der Bilanz 21 / 20 / 14 % (9 / 14 / 13), Wechselwünsche je Verein 0,8 / 2,2 / 1,4 (0,3 / 1,1 / 1,0), Krisen ab 40 Wochen 0 / 19 / 14 % (0 / 0 / 6) |
| O-118 | **Nachwuchs: Ausbau und Kürzung binnen zwei Jahren** trotz B-42 | 1,3 / 2,9 / 3,3 Vereine je Saison (Ziel höchstens 1, ohne K-22 0) |
| O-119 | **Keine Dynastie** trotz sieben Titeln des Mäzenvereins `c-gap` (L46: Mäzen nach einem Titel) | 0 Dynastien in zehn Saisons |
| – | Meister ohne Aufstiegslizenz wegen Kontostand | 2 / 3 von 9 Saisons in Liga 2 / 3 (Punkt 2) |
| – | Zwei Bieter um Spieler ab Stärke 12 | 34 % (Ziel 50) |
| – | Gerüst der nächsten Saison am letzten Spieltag belegt | 80 / 84 / 78 % (Ziel 85) |
| – | Sponsorenboni geplant ÷ gebucht | 0,85 / 0,84 / 0,81 |
| – | Offener Fehlbetrag am 1. September | 17 / 28 / 50 % der Vereine |
| – | Einnahmen des reichsten Vereins | 24,6 Mio. € (Ziel höchstens 23) |
| – | Schiefe Positionen (unter 3 Center oder unter 2 je Seite) | 4 von 54 Vereinen, z. B. `c-lan` 3 C, 1 LW, 9 RW (ohne K-22 10 von 54) |

O-114: Die Taktik hängt fest am Verein, die Gruppen umfassen je Liga 1 bis 11 Vereine; ein Rest kann an Trainer und Eingespieltheit liegen.

**Entscheidungen Matthias (25.12.2026):** Vereinstreue in Schicht 5, aber nach dem KI-Umbau. Taktik noch einmal ansehen. Dynastie und Nachwuchs untersuchen, im Zweifel gezielt testen. Torhüter und Stimmung in S5-L2 messen. Umfang von S5-L2: 8 Welten × 12 Saisons. Ursachen: `ursachen.md`.
