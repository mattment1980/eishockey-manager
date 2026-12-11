# K-18 Stufe 1 „Jugendökonomie“ – Bauvermerke

> **Seit P-10 Block 0 (11.12.2026):** Die Schalter sind abgebaut, die Stellschrauben heißen `YOUNG.*` in `packages/core/src/config/young.ts`. Prüfmodi `--k18-aus`/`--k18-stufe1`, ihre Fingerabdruck-Basen und `scripts/k18-schalter.ts` gibt es nicht mehr; `scripts/k18-eichung.ts` heißt `scripts/eichung-drei-reihen.ts`. Die Vermerke unten sind der Stand beim Bau.

Stand 10.12.2026 · Zweig `k18-stufe1` · Konzept im Claude-Projekt `k18-konzept.md`, Auftrag `k18-start-briefing-stufe1.md` · Regeln `docs/u23-regel.md` · Schalter und Stellschrauben `packages/core/src/config/k18.ts`.

Fallback: `main` @ `7239de8` (Code wie `ed512dd`, T-08 online). Fingerabdruck davon gesichert in `scripts/fingerprint-basis-vor-k18.txt`. Zurück: (a) `K18.ON = false` – Verhalten wie der Fallback, Spielstände bleiben im neuen Schema (Version 33); (b) Deploy-Stand auf `7239de8` zurücksetzen.

## Übersicht für Matthias

**Selbst gesetzt (jede Zeile einzeln zurückdrehbar, Tabelle unten):** Abschlag drei Reihen 0,30 / 0,24 / 0,20 (gemessen) · Platzhalter 0,5 unter der U20, Streuung ± 0,3 (vorläufig) · Mindeststandard-Tabelle (Vorschlag, bitte bestätigen) · Frist 1 Saison · Stichtag Erstverhandlungsrecht 31.12. · Zielbestand 4 · Pflichtwert-Rechnung und Übernahme nach Wert der KI (vorläufig) · Saisonalter springt am Saisonwechsel.

**Bei dir (nicht entschieden):** Höhe der Strafe (steht auf 0) · Abgangsalter 18 oder 19 (Messung unten) · Zielwerte der Kennzahlen · Einstieg in Stufe 2 · Tabelle des Mindeststandards (Nr. 5) · Nachwuchstrainer U17 für den Manager zum Start (Nr. 13).

**Wichtigste Befunde:**

1. Drei Reihen kosten in der Engine wenig (Abschnitt „Engine-Eichung“). Ein Platzhalter in der vierten Reihe ist in Liga 1 schwächer als drei Reihen. Solange die Strafe 0 ist, steht ein Verein unter dem Standard sportlich nicht schlechter da als einer, der auffüllen muss.
2. Die Regel wird in der Sichtung zu über 99 % mit echten Vertragsspielern erfüllt und kostet 0,05 Stärkepunkte. Platzhalter und leere Plätze kommen bei der KI praktisch nicht vor.
3. Stufe 1 wirkt bei der Jugend: Eigengewächse im Spielbericht und ihre Eiszeit verdoppeln sich in Liga 1 und 2, junge Deutsche werden etwas teurer (81 → 88 % des Gehalts der besten Jahre), in Liga 1 bleiben 33 statt 12 % der Eigengewächse beim Ausbildungsverein.
4. „Nur Gehälter“ bleibt im Strategie-Lauf vorn (Liga 2 rund 6 Plätze vor der Kontrolle). Das Ziel wird erst mit Strafe und Stufe 2 erreichbar.
5. Abgang ab 18 nimmt rund 25 schwache junge Deutsche vom Markt, ohne dass Liga 3 messbar verliert.

## Entscheidungen des Bau-Chats

| Nr. | Thema | gewählter Wert | Spanne | Begründung | Schalter / Stellschraube | Status |
|---|---|---|---|---|---|---|
| 1 | Abschlag je fehlender Reihe (1m) | Liga 1/2/3: 0,30 / 0,24 / 0,20 Stärkepunkte | 0,1–0,5 | Engine: drei Reihen verlieren gegen vier 46,8 / 48,0 / 48,4 % = −0,18 / −0,12 / −0,10 Punkte; `teamStrength` steigt ohne vierte Reihe um +0,13 / +0,12 / +0,10. Abschlag = Differenz | `THREE_LINES_COST`, `K18.LINE_COST` | gemessen |
| 2 | Abstand der Platzhalter unter der U20-Stärke (1i) | 5 intern (0,5 Anzeige), Streuung ± 3 je Spiel | 0–15 | Platzhalter sind die Ergänzungsspieler der U20, nicht ihre Stammspieler. Ergibt Liga 1 ≈ 7,3, Liga 2 ≈ 6,3 | `FILL`, `K18.FILL_GAP`, `K18.FILL_SPREAD` | vorläufig |
| 3 | Zählweise der Regel | 18 Feldspieler; höchstens 15 Ältere (Liga 2 zusätzlich höchstens 16 Nicht-U21); jeder fehlende Platz → drei Reihen | – | Die Engine braucht volle Reihen; 15 Feldspieler sind genau drei Reihen und drei Paare (Konzept, Ausgangslage) | `RULE` | fest |
| 4 | Platzhalter nur, wenn sie die Regel ganz erfüllen | bei mehr als 3 fehlenden Plätzen keine Platzhalter, gleich drei Reihen | – | 1h: höchstens 3; ein halb gefüllter Spielbericht spielt ohnehin mit drei Reihen | `K18.FILL_MAX` | fest |
| 5 | Ausstattungstabelle Mindeststandard (1k) | Liga 2: Übungsleiter nach Bedarf, Nachwuchstrainer U20/U17 (nur Manager). Liga 1 zusätzlich Leistungszentrum 1 und Gastfamilien | – | Beispiel aus dem Konzept. U17/U20 sind im Modell immer im Spielbetrieb; die Ausrüstung steht nicht im Beispiel. Kosten des Standards ≈ 160–220 T€ (Liga 2), ≈ 270–330 T€ (Liga 1, mit Rate für das Leistungszentrum) | `STANDARD`, `K18.STANDARD_TABLE` | **Vorschlag – Matthias** |
| 6 | Nachwuchstrainer bei der KI | gilt als erfüllt | – | Die KI führt keine einzelnen Nachwuchstrainer (gedachter Trainer nach Akademiekosten) | – | fest |
| 7 | Frist für Aufsteiger | 1 Saison; KI rüstet im Fristjahr schon nach | 0–2 | Muster Hallenlizenz; das Leistungszentrum braucht einen Bau bis zum nächsten 1. September | `K18.STANDARD_GRACE` | vorläufig |
| 8 | KI-Untergrenze | unter den Standard erst ab Eskalationsstufe 3; fehlende Teile werden nachgerüstet (auch über dem Kostenziel) | 2–4 | 1k; verhindert die Abwärtsspirale. Kennzahl „Eskalationen“ beobachten | `K18.STANDARD_AI_BELOW_STAGE` | vorläufig |
| 9 | Lizenzschwelle Liga 1/2 | Mindeststandard **statt** Mindestbetrag (nicht beides) | – | 1i wörtlich; Liga 3 behält den Mindestbetrag | `STANDARD` | fest |
| 10 | Saisonalter: welcher Stichtag | Saison, in die das Datum fällt (Sprung am 01.08.) – auch für Vorverträge der nächsten Saison | – | einfach und überall gleich; N9 beschreibt den Sprung am 01.08. „Erste Vertragssaison“ gilt bei Laufzeit des Pflichtwerts (4e) und Übernahme (4d) | `SEASON_AGE` | fest, Abweichung vom Wortlaut 3b bei Vorverträgen |
| 11 | Karriereende, Verletzung, Abbau | bleiben beim echten Alter | – | 3b: Körper bleibt beim echten Alter | – | fest |
| 12 | Stichtag Erstverhandlungsrecht | 31.12. | 15.11.–31.01. | Beispiel aus dem Konzept; die KI plant ab Mitte Oktober vor, andere dürfen ab 1.11. bieten – das Fenster beträgt also zwei Monate | `FIRST_TALK`, `K18.FIRST_TALK_UNTIL` | vorläufig |
| 13 | Startwelt: Manager in Liga 1/2 | startet mit zwei Nachwuchstrainern (U20, U17), wenn der Standard sie verlangt | – | 6b: Startakademien erfüllen den Standard. Kostet den Manager ein zweites Trainergehalt | `STANDARD` | **Matthias: so gewollt?** |
| 14 | Startwelt: Zielbestand | fehlende junge Deutsche entstehen durch Verjüngen der schwächsten älteren deutschen Feldspieler (Geburtsjahr, etwas Potenzial); Verträge bleiben | – | 6b „ohne Geld zu verschieben“ | `AI_PLAN` | fest |
| 15 | Pflichtwert der KI (4a) | (Stärke der vierten Reihe − Alternative des Platzes) × Eiszeit-Anteil der vierten Reihe ÷ mittlerer Anteil; Alternative = Platzhalter bzw. drei Reihen (Abschlag netto, auf drei Plätze verteilt) | – | „echter Unterschied in der Aufstellung, kein fester Bonus“; in den Punkten der vorhandenen KI-Bewertung | `AI_PLAN` | vorläufig |
| 16 | Zielbestand gezielt besetzen | eigener Schritt der Marktrunde: offene Plätze nur mit Spielern, die über den Zeithorizont besser sind als die Alternative; nie über Kadergrenze und Rahmen | – | Ohne den Schritt käme die KI bei vollem Kader nie auf vier junge Deutsche | `AI_PLAN`, `K18.TARGET_YOUNG` | vorläufig |
| 17 | Übernahme nach Wert (4d) | Wert über 3 Vertragsjahre (Zuwachs 17 % der Lücke zum geschätzten Potenzial je Jahr) gegen Kosten des Fördervertrags; 4.000 € × Gehaltsniveau je Stärkepunkt (wie die Marktbewertung der KI); höchstens 4 je Jahrgang | Zuwachs 0,1–0,3 | Ersatz der festen Zahl 1–2 | `AI_PLAN`, `K18.KEEP_*` | vorläufig |
| 18 | Übernahme in Liga 3 | unverändert (feste Zahl nach Potenzial) | – | Ohne Pflichtplätze gibt es keine Alternative „Platzhalter“; Nachschub der Liga 3 soll nicht sinken (N7) | – | fest |
| 19 | Personalnot-Platzhalter | Stärke jetzt aus der U20 (alle Vereine, auch unter der Schwelle) | – | 1j-3 | `FILL` | fest |
| 20 | Schemaversion | 33; neue Felder optional (`League.rules.young`, `academy.standardGrace`, Strategie `youth: 'standard'`) | – | Auftrag; die Pflichtzahlen stehen in `K18.SLOTS` und werden über `rulesOf` gelesen, damit die Welt bei `ON = false` unverändert bleibt | – | fest |
| 21 | Würfeltabelle | neu geeicht (`pnpm simlab eichen`) | – | `lineup.ts` gehört zum Engine-Stand der Tabelle; die Engine selbst ist unverändert | – | fest |
| 22 | Test „Startwelt im Gehaltsrahmen“ | Toleranz 1 % (Median ≤ 1,01) | – | Mit dem Saisonalter verschieben sich Altersfaktoren einzelner Spieler; der Median lag je Startwert schon vorher bei 0,98–1,002 | – | fest |
| 23 | Neue Meldungsarten | keine | – | Texte in den vorhandenen Arten („youth“); Hinweise stehen in der Oberfläche | – | fest |

## Engine-Eichung drei gegen vier Reihen (1m)

Skript `scripts/k18-eichung.ts`, Ergebnisse unter `sim-ergebnisse/k18-eichung/`.

**Saison-Lauf** (3 Welten × 2 Saisons mit Engine, je Welt 12 Testvereine über alle Ligen und Stärken; Lauf mit drei Reihen gegen Lauf mit vier):

| Kennzahl | vier Reihen | drei Reihen |
|---|---|---|
| Fitness der Stürmer vor dem Spiel | 91,2 | 89,1 |
| Fitness der Verteidiger | 88,9 | 88,8 |
| Verletzungen je Verein und Saison | 23,7 | 24,0 |
| Ausfalltage je Verein und Saison | 414 | 408 |
| Punkte je Spiel | 1,51 | 1,59 |
| Mannschaftsstärke (`teamStrength`) | – | +0,13 |

**Spiegel-Messung** (dieselbe Mannschaft mit drei gegen vier Reihen, 6.000 Spiele je Liga, Fitness wie im Saison-Lauf):

| Liga | Siege mit drei Reihen | in Stärkepunkten | `teamStrength` steigt um | Abschlag |
|---|---|---|---|---|
| 1 | 46,8 % | −0,18 | +0,13 | 0,32 |
| 2 | 48,0 % | −0,12 | +0,12 | 0,24 |
| 3 | 48,4 % | −0,10 | +0,10 | 0,20 |

Bei gleicher Fitness: 48,9 / 49,6 / 50,1 %. Der Nachteil kommt also fast ganz aus der Saison-Müdigkeit der Stürmer (2 Fitnesspunkte).

**Lesart:** Drei Reihen kosten in der Engine 2–3 Prozentpunkte Siegchance. Im Saison-Lauf war kein Nachteil messbar (die Spieler der vierten Reihe stehen als gesunder Ersatz bereit). Zum Vergleich: Platzhalter mit Stärke 7,3 statt einer vierten Reihe mit 11 kosten in Liga 1 rund 0,25 Stärkepunkte – mehr als drei Reihen. In Liga 2 liegen beide etwa gleich.

## Abnahme

- `pnpm check:full --k18-aus` (Hauptschalter aus): Typecheck, alle Tests, Fingerabdruck **gleich** `fingerprint-basis-vor-k18.txt` (Schemaversion für den Vergleich auf 32 gesetzt).
- `npx tsx scripts/k18-schalter.ts`: jeder Schalter einzeln aus und einzeln an, je eine Saison mit Sommer und Start der Folgesaison – 18 Läufe ohne Abbruch, keine Aufstellung mit verletzter Regel.
- Tests: `tests/u23.test.ts` (Jahrgang, Prüfung, Tausch, Auffüllen, Schalter), `tests/k18.test.ts` (Mindeststandard, Frist, Saisonalter, Erstverhandlungsrecht, Zielbestand, Pflichtwert, Übernahme).
- Fingerabdruck mit `ON = true`: noch **nicht** gespeichert (`--save` erst nach Freigabe von Matthias).

## Sichtung und Strategie-Lauf

### Sichtung `k18-sichtung` (3 Welten × 6 Saisons, gewürfelt mit Abschlag 1m)

Drei Stände, gepaart je Welt: K-18 an (Abgang ab 18) · K-18 an mit Abgang ab 19 (`K18.LEAVE` aus) · K-18 aus (Fallback). Drei Welten sind wenig – Unterschiede unter etwa 10 % sind Rauschen.

| Bereich | Kennzahl | K-18 an (18) | Abgang 19 | K-18 aus |
|---|---|---|---|---|
| Regel | bindet (Anteil Vereine, Liga 1 / 2) | 51 / 51 % | 50 / 44 % | – |
| Regel | Stärkekosten, wo sie bindet (Liga 1 / 2) | 0,05 / 0,05 Pkt | 0,05 / 0,04 | – |
| Regel | Pflichtplätze mit Vertragsspielern (Liga 1 / 2) | 99,7 / 99,2 % | 99,5 / 99,5 % | – |
| Regel | Pflichtplätze mit Platzhaltern (Liga 1 / 2) | 0,35 / 0,76 % | 0,46 / 0,54 % | – |
| Regel | Pflichtplätze leer, Spiele mit drei Reihen | 0 | 0 | – |
| Knappheit | Gehalt junger Deutscher (Stärke 10–12) gegen beste Jahre | 88 % | 90 % | 81 % |
| Knappheit | deutsche U23 ab Stärke 11 in der Welt | 19,9 | 20,7 | 19,6 |
| Akademie | Vereine unter dem Standard (Liga 1 / 2) | 0 / 0,8 % | 0 / 0,8 % | – |
| Akademie | Stärke der Platzhalter (Liga 1 / 2 / 3) | 7,1 / 6,1 / 5,7 | gleich | gleich |
| Akademie | Eigengewächse unter den 18 Feldspielern (Liga 1 / 2 / 3) | 0,50 / 0,88 / 0,54 | 0,41 / 0,90 / 0,57 | 0,27 / 0,46 / 0,43 |
| Akademie | Eiszeit der eigenen U23 (Liga 1 / 2) | 1,9 / 3,8 % | 1,7 / 3,8 % | 1,0 / 2,0 % |
| Akademie | Übernahmen je Verein und Sommer (Liga 1 / 2 / 3) | 0,67 / 0,91 / 0,41 | 0,66 / 0,87 / 0,44 | 0,65 / 0,46 / 0,41 |
| Akademie | junge Deutsche im Kader je Verein (Liga 1 / 2) | 5,0 / 6,3 | 4,9 / 6,5 | 4,1 / 5,3 |
| Markt | Eigengewächse im letzten Vertragsjahr bleiben (Liga 1 / 2 / 3) | 33 / 15 / 23 % | 33 / 21 / 27 % | 12 / 15 / 27 % |
| Markt | vereinslose deutsche U23 unter Stärke 9 | 134 | 158 | 164 |
| Markt | vereinslose deutsche U21 | 118 | 140 | 145 |
| Liga 3 | Stärke · Kadergröße · Anteil Deutscher | 8,54 · 25,5 · 88,1 % | 8,59 · 25,5 · 88,1 % | 8,61 · 25,6 · 88,1 % |
| Nebenwirkung | Vereine in Eskalationsstufe ≥ 2 (Liga 1 / 2 / 3) | 0,4 / 1,6 / 6,1 | 0,3 / 1,4 / 6,2 | 0,3 / 1,7 / 5,4 |
| Nebenwirkung | Spieler in der Welt | 1.673 | 1.700 | 1.698 |
| Nebenwirkung | Übernommene mit 20/21 noch unter Vertrag | 94 % | 90 % | 96 % |
| Leitplanke | Insolvenzen je Welt und 10 Saisons (≤ 1,3) | 1,1 | 1,1 | 1,7 |
| Leitplanke | Aufsteiger hält die Klasse (Liga 1 ≥ 46 % / Liga 2 ≥ 64 %) | 33 / 73 % | 60 / 63 % | 53 / 60 % |
| Leitplanke | Polster Liga 1 (Kontostand in % vom Umsatz, ≤ 20 %) | 17 % | 20 % | 16 % |
| Leitplanke | Stärke-Drift Liga 1 / 2 / 3 (O-31) | −0,03 / +0,54 / +0,33 | −0,10 / +0,61 / +0,37 | −0,08 / +0,54 / +0,52 |
| Leitplanke | verschiedene Meister Liga 1 / 2 / 3 | 3,0 / 4,7 / 5,7 | 3,3 / 4,7 / 6,0 | 2,7 / 4,7 / 6,0 |
| Wirtschaft | Jahresüberschuss Liga 1 / 2 / 3 | 4,2 / 1,3 / 1,7 % | 4,9 / 1,3 / 1,8 % | 4,1 / 1,0 / 1,9 % |

**Lesart:**

- Die Regel wird fast nur mit echten Vertragsspielern erfüllt. Die KI hält 5–6 junge Deutsche je Verein; Platzhalter und leere Plätze kommen praktisch nicht vor. Die Regel kostet dort, wo sie bindet, 0,05 Stärkepunkte – sie ist billig (wie im Prüfbericht B2 erwartet).
- Knappheit: Junge Deutsche mittlerer Stärke werden 7 Punkte teurer gegenüber den besten Jahren (81 → 88 %). Die Zahl guter junger Deutscher bleibt gleich.
- Eigene Jugend: Eigengewächse im Spielbericht und ihre Eiszeit verdoppeln sich in Liga 1 und 2. In Liga 2 verdoppeln sich die Übernahmen. In Liga 1 bleiben im letzten Vertragsjahr 33 % statt 12 % beim Ausbildungsverein.
- **Abgang 18 gegen 19:** Ab 18 liegen rund 25 schwache junge Deutsche weniger auf dem Markt (134 gegen 158). Liga 3 verliert dabei nichts Messbares (Stärke −0,05, Kader und Anteil Deutscher gleich). Die Vorrangregel für Liga 3 greift nach dieser Sichtung nicht.
- Leitplanken: Insolvenzen, Polster, Drift und Meistervielfalt im Rahmen. „Aufsteiger hält die Klasse“ in Liga 1 bei 33 % – das sind 5 von 15 Aufsteigern, die Variante mit Abgang 19 zeigt 60 %. Das ist Rauschen, muss aber im Nachtlauf (8 × 15) bestätigt werden.
- Beobachten: Liga 3 hat mit K-18 etwas mehr Vereine in Eskalationsstufe 2 (6,1 gegen 5,4) und mehr Transfersperren (1,8 gegen 0,3 %). Mögliche Ursache: Mit dem Saisonalter gelten Spieler im Mittel ein halbes Jahr früher als „älter“ (Altersfaktoren der Gehaltstabelle). Im Nachtlauf mit `K18.SEASON_AGE` aus gegenprüfen.

Dashboard: `sim-ergebnisse/k18-sichtung/dashboard.html` (nicht eingecheckt).

### Strategie-Lauf

`k18-strategie` (3 Welten × 10 Saisons, gewürfelt, je Liga der mittlere Verein nach Etat; Bezug `kontrolle`; Mittel der Saisons 8–10; Platz in der Pyramide, kleiner = besser; in Klammern 95-%-Intervall des Unterschieds zu `kontrolle`):

| Start in | Strategie | Platz | gegen `kontrolle` | Kontostand | Überschuss |
|---|---|---|---|---|---|
| Liga 1 | `nur-gehaelter` (unter dem Standard) | 7,0 | −0,6 (−9,1 … +7,9) | 10,4 Mio | 5,5 % |
| Liga 1 | `standard` (genau auf dem Standard) | 7,1 | −0,4 (−10,0 … +9,1) | 8,4 Mio | 7,3 % |
| Liga 1 | `plus-nachwuchs` (Akademie wie KI) | 12,2 | +4,7 (−6,7 … +16,1) | 5,7 Mio | 2,0 % |
| Liga 1 | `kontrolle` | 7,6 | – | 4,0 Mio | 0,1 % |
| Liga 2 | `nur-gehaelter` | 14,2 | **−5,9 (−10,9 … −0,9)** | 1,1 Mio | 2,3 % |
| Liga 2 | `standard` | 15,3 | −4,8 (−14,4 … +4,9) | 2,2 Mio | 8,5 % |
| Liga 2 | `plus-nachwuchs` | 23,7 | +3,6 (−15,6 … +22,7) | 1,1 Mio | −2,1 % |
| Liga 2 | `kontrolle` | 20,1 | – | 1,3 Mio | 6,7 % |
| Liga 3 | `nur-gehaelter` | 32,3 | −8,3 (−65,9 … +49,2) | 1,3 Mio | 5,4 % |
| Liga 3 | `standard` (= `nur-gehaelter`, Liga 3 hat keinen Standard) | 33,4 | −7,2 (−36,1 … +21,6) | 1,6 Mio | 2,6 % |
| Liga 3 | `plus-nachwuchs` | 39,8 | −0,9 (−25,7 … +23,9) | 0,6 Mio | 5,0 % |
| Liga 3 | `kontrolle` | 40,7 | – | 0,3 Mio | 0,5 % |

**Lesart:** Mit drei Welten sind die Intervalle sehr breit; gesichert ist nur der Vorsprung von `nur-gehaelter` in Liga 2 (rund 6 Plätze) und sein höherer Kontostand in Liga 1. Das Bild ist trotzdem klar: **„Nur Gehälter“ verliert in Stufe 1 seinen Reiz nicht.** Ein Verein unter dem Standard steht sportlich so gut da wie einer genau darauf, und beide liegen vor dem Verein mit Akademie wie die KI. Das deckt sich mit der Nachprüfung (B1: der Reiz bleibt bis Stufe 2) und mit dem Befund aus der Engine-Eichung. Hebel dafür liegen bei Matthias: Höhe der Strafe (einziger Hebel, der „nur Gehälter“ direkt trifft) und Stufe 2 (Grundwerte der Akademie, Ausbau nach Ertrag).

Hinweis: `nur-gehaelter` setzt neben dem Nachwuchs auch Halle, Geschäftsstelle und Personal auf das Minimum. Den reinen Akademie-Effekt zeigt der Vergleich `standard` gegen `nur-gehaelter` (kein messbarer Unterschied) und `plus-nachwuchs` gegen `standard` (Akademie wie KI: sportlich eher schlechter, Konto niedriger).

Dashboard: `sim-ergebnisse/k18-strategie/dashboard.html` (nicht eingecheckt).

## Offen

- Entscheidungen von Matthias: Strafe, Abgangsalter, Zielwerte, Tabelle Mindeststandard, Einstieg Stufe 2.
- Sichtung nur gewürfelt und kurz (3 × 6). Bestätigung 8 × 15 und Engine-Lauf im Nachtlauf.
- Bekannte Lücke 1j-3: Vereine unter der Schwelle bekommen bei Verletzungen weiter Nachwuchshilfe (Ideenspeicher).
- Oberfläche ohne Bildschirmfotos geprüft (Build und Tutorial-Test grün).

---

# K-18 Stufe 2 „Eigene Jugend“ – Bauvermerke

Stand 10.12.2026 · Zweig `k18-stufe2` (aufgesetzt auf `k18-stufe1` @ `7ef5d87`) · Entscheidungen im Claude-Projekt `k18-stufe2-entscheidungen.md`, Auftrag `k18-start-briefing-stufe2.md` · `SCHEMA_VERSION` 34.

## Abnahme (Schalter)

- Schalter der Stufe 2 in `config/k18.ts`: `COOP`, `FEE`, `YIELD_UP` (aus, bis Matthias die Rechnung gesehen hat), `YIELD_DOWN` (aus). Liste `K18_STAGE2`.
- `pnpm check:full --k18-stufe1`: alle Schalter der Stufe 2 aus → Fingerabdruck **gleich** `scripts/fingerprint-basis-k18-stufe1.txt` (Stand des Zweigs `k18-stufe1`, Schemaversion für den Vergleich auf 33 gesetzt).
- `pnpm check:full --k18-aus`: Hauptschalter aus → weiter gleich `fingerprint-basis-vor-k18.txt`.
- `scripts/k18-schalter.ts` kennt die neuen Schalter.

## Baustein 0 – Helfer „Einsatzverein“ (B18)

- Neues optionales Feld `Player.loan` (`clubId` = Einsatzverein, `since`, `recallOn`). Ohne Feld spielt der Spieler beim Vertragsverein.
- Helfer in `core/update.ts`: `playClubId(p)` (Einsatzverein) und `squadOf(world, clubId)` (Einsatzkader) neben `rosterOf` (Vertragskader).
- Reiner Umbau, Fingerabdruck gleich. Umgestellt auf den Einsatzverein: Aufstellung und Regelprüfung (`lineupRules`, `planStrength`, `matchday`, `shortage`, `rebuild`), Verletzung/Sperre/Ersatz (`injuries`), Zustand (`condition`), Training, Chemie, Mentor/Trainer/Stärkegrenze in der Saison (`development`), Medizinkosten (`costs`), Ereignisse der Woche, Vorschau, Kommentar, Feed, Auszeichnungen, Magazin, Zuschauerinteresse (Stars).
- Bewusst beim Vertragsverein: Gehalt und Buchungen (`economy`, `budget`, `restructuring`, `costs`), Markt (`market/*`), Saisonwechsel (`transition`), Sommerpause (`camp`, `combine`, `summerPlans`, `exitTalks`), Vorstand, Scouting-Wissen, Rückennummer, Generator.
- Register je Datei: `tests/einsatzverein.test.ts` (schlägt an, wenn eine Stelle mit `contract.clubId` / `rosterOf` dazukommt).
- Noch offen in den Bausteinen 3–5 (hängen an Entscheidungen): Saisonziel ohne Förderspieler, Bedarf der KI nur Verfügbare, Eiszeit über beide Vereine, Saisonbewertung, Fans, Oberfläche.

## Baustein 1 – Ausbildungsentschädigung (`FEE`)

- `core/market/trainingFee.ts`: `feeDue` (fällig?), `feeAmount` (Tabelle), `bookFee`; gebucht in `sign` (Posten Nachwuchs, Unterposten „Ausbildungsentschädigung“), Text in der Abschlussmeldung (Art `market.*`, keine neue Meldungsart).
- Nur Eigengewächse unter Vertrag beim Ausbildungsverein, einmalig, bis U23 nach Saisonalter in der ersten Saison des neuen Vertrags; Vereinslose frei; Vorvertrag im letzten Jahr zählt.
- Markt-KI rechnet die Entschädigung in Wert und Budget ein. Tests `tests/k18stufe2.test.ts`.

## Bausteine 2–5 – Kooperation, Förderlizenz, Rückruf, Eiszeit-Zusage, Entwicklung (`COOP`)

- `core/coop.ts`: Kooperation am abgebenden Verein (`Club.coop`), Angebote an Manager (`Club.coopOffers`), Förderlizenz am Spieler (`Player.loan`, `Player.loanedTo`).
- **Abschluss:** KI-Runde beim Meilenstein Saisonbilanz (01.05., Auf-/Abstieg steht fest) und eine zweite beim Abflug in den Urlaub; wirksam zur neuen Saison. Übernahme aus dem Jahrgang folgt beim Saisonwechsel, Markt läuft weiter. Die Welt startet ohne.
- **Eingaben:** `offerCoop`, `answerCoop`, `sendOnLoan`, `recallLoan` (Liste `commandList.ts`).
- **Zählweise:** Einsatz beim Partner (`squadOf`) – Pflichtplätze zählen dort automatisch; beim Stammverein nicht auf die Kadergrenze (`rosterCount`), nicht im Bedarf der KI; Saisonziel ohne Förderspieler (beide Seiten, `bestStrength`).
- **Geld:** `payrollOf` – Partner trägt die Hälfte des Gehalts, Nebenleistungen bleiben beim Stammverein.
- **Rückruf:** frei bis zum letzten Hauptrundentag (früherer der beiden Ligen), danach nur bei langem Ausfall eines jungen deutschen Feldspielers des Stammvereins; 14 Tage Sperre, 7 Tage Vorlauf. KI prüft montags.
- **Eiszeit-Zusage:** Spieltag zählt verfügbare Spiele, Einsätze und Eiszeit (`trackLoans`), Prüfung zum Monatswechsel; Bruch senkt die Moral, zwei Brüche beenden die Kooperation zum Saisonwechsel.
- **Entwicklung:** Eiszeit über beide Vereine (`playtimeFactor`), Saisonbewertung mit Trainer, Mentor und Stärkegrenze des Vereins mit mehr Spielen (`loanStats.ts`), Leistungstest beim Stammverein; Training/Medizin am Einsatzort (Baustein 0). Kein Wechselwunsch „will höher spielen“ für Förderspieler (Stärkegrenze in den Exit-Gesprächen nach Vertragsverein).
- **Fans:** mit `COOP` zählen nur Eigengewächse in der Aufstellung.
- **Saisonwechsel:** alle Förderlizenzen enden; Kooperation endet bei Laufzeitende, fehlender Mindestzahl, zwei Brüchen, fehlendem Partner (Insolvenz) oder unpassendem Ligenabstand.

## Baustein 6 – Ertrag der Akademie (`YIELD_UP` aus, `YIELD_DOWN` aus)

- `core/academyYield.ts`: Ertrag je Saison = gespartes Gehalt der Eigengewächse (Marktgehalt − Gehalt) + Gehaltsanteil des Partners für abgegebene Eigengewächse + erwartete Entschädigung (Tabelle Liga 2 × 40 % Wechselchance im letzten Vertragsjahr). Gegen die Akademiekosten (`academyCost`).
- KI-Ausbau (`data/academy.ts`): mit `YIELD_UP` zusätzlich zum Vorstand, wenn der Ertrag die Kosten nach dem nächsten Schritt trägt (`YIELD_UP_RATIO` 1). Abbau mit `YIELD_DOWN` unter 30 % der Kosten. Beide aus.
- **Rechnung (kurzer Lauf, 1 Welt × 2 Saisons, gewürfelt, Stufe 2 an):** Kosten Liga 1 / 2 / 3 ≈ 771 / 319 / 163 T€; Ertrag ≈ 12 / 8 / 3 T€ (fast nur gespartes Gehalt); Ertrag/Kosten im Median 0,00–0,01, bester Verein 0,06 / 0,11 / 0,13. Zum Start 0 (Startspieler haben keinen Ausbildungsverein).
- **Unsicherheit:** Marktpreis junger Deutscher bewegt sich mit K-18; Wechselquote geschätzt; Ertrag eines Ausbaus kommt erst nach 3–5 Jahren; zwei Saisons sind zu kurz (Eigengewächse wachsen erst nach). Größenordnung passt zu T-08 (26 / 16 / 6 T€).
- **Folge:** Mit `YIELD_UP` an würde die KI über den Ertrag praktisch nie ausbauen – die Gewinnschwelle liegt eine Größenordnung entfernt (B1). Hebel laut Entscheidung: Kosten der Akademie senken (Ausbeute bleibt), erst nach Messung der Gewinnschwelle.

## Baustein 7 – Oberfläche

- Nachwuchs › **Kooperation** (`views/youth/Coop.tsx`): Angebote an den Verein, Partner nach unten (Stand, Angebot in der Sommerpause, Abgeben/Zurückrufen mit Begründung im Tooltip, Hinweis „bald zu stark“), Partner nach oben (aufgenommene Förderspieler, Zusage). Seiten-Tour `youth.coop`.
- Store: `players` = Einsatzkader (`squadOf`), neu `roster` = Vertragskader (Sommerpläne, Kapitänswahl, Gehaltsübersicht). Kader zeigt Förderspieler und „Beim Kooperationspartner“, Zähler ohne abgegebene.
- Vertragsangebot nennt die Ausbildungsentschädigung. Nur Build und Tour-Test geprüft, keine Bildschirmfotos.

## Baustein 8 – Simlab

- Kennzahlen der Stufe 2 in `run.ts` (`k18Stage2End`) und `analyse.ts`; Probelauf 1 × 2 ohne Fehler (`sim-ergebnisse/k18s2-probe`, nicht eingecheckt). Rückrufe und gezahlte Entschädigung werden dafür am Datensatz mitgeschrieben (`Coop.recalls`, `Player.feePaid` = Betrag).

## Strafe unter dem Mindeststandard

- `K18.STANDARD_PENALTY` jetzt je Liga: **300 T€ (Liga 1), 100 T€ (Liga 2)** – Startwerte der Entscheidung, Eichung offen. `check:full --k18-stufe1` setzt beide auf 0.
- Fund beim Einbau: Der Weltgenerator plant die Finanzen einmal, bevor die Startakademien angelegt sind; mit Strafe > 0 sank dadurch der Gehaltsrahmen der Liga 1 (Test Startwelt). Lösung: keine Strafe, solange die Akademie nicht angelegt ist (`academy.intake === null`).

## Auftrag E1 (Architektur-Review 5): Vertrags- oder Einsatzverein an jeder Stelle

Stand der Einordnung: `k18-stufe2` @ `8ab2aeb` (Zeilen vor dem Umbau). Erfasst: alle direkten Vergleiche `contract?.clubId ===/!==` (Spieler und Staff) und alle `rosterOf`-Aufrufe in `packages/core/src` und `packages/data/src`; Kader-Filter `players.filter(… clubId …)` sind darin enthalten. Stellen, die schon in Baustein 0 auf `playClubId`/`squadOf` umgestellt wurden, stehen hier nicht.

**Ergebnis:** 143 Stellen – 123 V, 5 V½, 10 E, 5 ?.

- **Helfer** (`core/update.ts`): Vertrag `contractedTo(x, clubId)` (Spieler und Staff, Typprüfung), `contractClubId(x)`, `contractSquadOf` (= `rosterOf`); Einsatz `playsFor(p, clubId)`, `playClubId(p)`, `squadOf`. Alle V-Stellen sagen jetzt `contractedTo`/`contractSquadOf`, alle E-Stellen `playsFor`/`squadOf`.
- **V½ umgesetzt:** Monatsbuch-Aufteilung (`costSplits`) und Geldlage der KI (`aiMoneyTight`) rechnen das Gehalt mit Anteil wie `payrollOf`; die Marktrunde zählt die Anteile der laufenden Saison zu den zugesagten Gehältern. Freigabe über der Kadergrenze zählt die Mindestbesetzung ohne abgegebene Förderspieler.
- **E umgesetzt:** Trainingslager, Einsatz Angeschlagener (`setInjuryPlay`), Star der Pressekonferenz, Stammplatz-Rang der Kooperations-KI (gegen den Einsatzkader, auch aufgenommene Förderspieler), Simlab-Messung zum Saisonstart.
- **? entschieden (Matthias 10.12., 20:05):** (1a) Versprechen im Vertrag ruhen, solange der Spieler per Förderlizenz beim Partner spielt (`checkContractPromises`). (2b) Der Partner kennt einen aufgenommenen Förderspieler wie einen eigenen, solange er bei ihm spielt (Wissen, wahrgenommene Stärke, Potenzial; `scouting.ts`). Das Wissen bleibt nach der Rückkehr im Scouting-Stand des Partners stehen. Erlaubt-Liste des Wächters damit leer.
- **Wächter:** `tests/einsatzverein.test.ts` – kein direkter Vergleich und kein `rosterOf` in `core`/`data` außer `update.ts` und der Erlaubt-Liste. **Test** mit einem verliehenen Spieler über Spieltag und Trainingswoche: `tests/k18stufe2.test.ts` (Abschnitt E1).

**Einordnung:** V = Vertragsverein richtig · V½ = Vertragsverein, Gehalt mit Anteil des Partners · E = Einsatzverein nötig · ? = unklar (Matthias).

| Datei:Zeile | Funktion | Einordnung | Begründung |
|---|---|---|---|
| `core/src/academy.ts:42` | `youthCoaches` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/academy.ts:49` | `youthScouts` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/academyYield.ts:24` | `academyYield` | V | Ertrag der Akademie: Eigengewächse unter Vertrag (auch abgegebene, deren Gehaltsanteil zählt mit). |
| `core/src/awards.ts:74` | `teamBonus` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/awards.ts:200` | `departures` | V | Auslaufende Verträge zum Saisonende. |
| `core/src/board.ts:104` | `payRatio` | V | Vorstandsnote „Entwicklung der Jungen“: junge Spieler des Vereins, auch beim Partner geförderte. |
| `core/src/budget.ts:86` | `seasonCalc` | V | Prämien laut Vertrag zahlt der Vertragsverein (das Gehalt kommt mit Anteil aus payrollOf). |
| `core/src/business/costs.ts:33` | `adminPerSeason` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/business/effects.ts:56` | `keeperAmp` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/camp.ts:101` | `campCtx` | E | Trainingslager: wer mitfährt, trainiert beim Verein, für den er spielt. |
| `core/src/camp.ts:126` | `startCamp` | E | Trainingslager wirkt auf Fitness, Moral, Ausdauer – am Einsatzort (Entscheidung: Training dort, wo er spielt). |
| `core/src/camp.ts:128` | `startCamp` | E | Trainingslager wirkt auf Fitness, Moral, Ausdauer – am Einsatzort (Entscheidung: Training dort, wo er spielt). |
| `core/src/camp.ts:131` | `startCamp` | E | Trainingslager wirkt auf Fitness, Moral, Ausdauer – am Einsatzort (Entscheidung: Training dort, wo er spielt). |
| `core/src/camp.ts:142` | `startCamp` | E | Trainingslager wirkt auf Fitness, Moral, Ausdauer – am Einsatzort (Entscheidung: Training dort, wo er spielt). |
| `core/src/coaching.ts:67` | `coachingCapacity` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/combine.ts:62` | `runCombine` | V | Leistungstest beim Stammverein (Entscheidung 3a). |
| `core/src/combine.ts:77` | `combineRows` | V | Leistungstest beim Stammverein. |
| `core/src/combine.ts:173` | `src` | V | Vergleichsgruppe im Leistungstest: eigener Kader. |
| `core/src/commands.ts:28` | `setInjuryPlay` | E | Einsatz eines Angeschlagenen entscheidet der Verein, für den er spielt (Behandlung am Einsatzort). |
| `core/src/commands.ts:42` | `setScoutRegion` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/commentary/context.ts:57` | `coachName` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/content/events/hooks.ts:11` | `staffOf` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/coop.ts:53` | `loanedOut` | V | abgegebene = Vertragskader mit Förderlizenz. |
| `core/src/coop.ts:59` | `loanEligible` | V | Förderlizenz vergibt der Vertragsverein. |
| `core/src/coop.ts:74` | `wouldBeRegular` | E | „Stammspieler zu Hause“: Rang unter denen, die beim Stammverein spielen (auch dort aufgenommene Förderspieler). |
| `core/src/coop.ts:85` | `loanCandidates` | V | Kandidaten aus dem Vertragskader (Rangfolge gegen den Einsatzkader, s. wouldBeRegular). |
| `core/src/coop.ts:124` | `expectedSalary` | V | Gehalt der möglichen Förderspieler des Vertragsvereins. |
| `core/src/coop.ts:317` | `recallLoan` | V | Rückruf durch den Vertragsverein. |
| `core/src/coop.ts:341` | `aiWantsRecall` | E | wie wouldBeRegular. |
| `core/src/costs.ts:73` | `equipmentPerSeason` | V | Ausrüstung bezahlt der Vertragsverein (Nebenleistungen bleiben dort). |
| `core/src/costs.ts:90` | `medicalMonth` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/costs.ts:138` | `costSplits` | V½ | Aufteilung der Gehälter im Monatsbuch muss zu payrollOf passen: mit Förderlizenz nur der eigene Anteil, aufgenommene mit ihrem Anteil. |
| `core/src/costs.ts:147` | `costSplits` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/development.ts:146` | `devFactors` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/development.ts:471` | `buildTestDay` | V | Bericht Leistungstest/Saisonbewertung für den eigenen Kader. |
| `core/src/director.ts:69` | `directorWeek` | V | Markt: fremde Spieler = anderer Vertragsverein. |
| `core/src/economy.ts:69` | `payrollOf` | V½ | Gehaltssumme mit Anteil (schon umgesetzt). |
| `core/src/economy.ts:70` | `payrollOf` | V½ | Gehaltssumme mit Anteil (schon umgesetzt). |
| `core/src/economy.ts:74` | `payrollOf` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/economy.ts:155` | `planLead` | V | Erfolgsprämien zahlt der Vertragsverein. |
| `core/src/economy.ts:475` | `reached` | V | Prämien laut Vertrag. |
| `core/src/economy.ts:493` | `reached` | V | Prämien laut Vertrag. |
| `core/src/exitTalks.ts:148` | `openExitTalks` | V | Exit-Gespräche beim Stammverein (Sommer beim Stammverein). |
| `core/src/faceFit.ts:11` | `fitFace` | V | Gesichter je Vertragskader (nur Darstellung). |
| `core/src/faceFit.ts:19` | `dedupeRosterFaces` | V | wie fitFace. |
| `core/src/familiarity.ts:42` | `learningRate` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/fans.ts:71` | `sponsors` | V | Eigengewächse des Vereins, die in seiner Aufstellung stehen (abgegebene stehen dort nicht). |
| `core/src/feed.ts:239` | `varsOf` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/lead/escalation.ts:67` | `emergencyRelease` | V | Vertragsauflösung durch den Vertragsverein. |
| `core/src/lead/escalation.ts:94` | `relegationRelease` | V | wie emergencyRelease. |
| `core/src/lead/escalation.ts:115` | `aiEmergency` | V | Sparen über Verträge. |
| `core/src/lead/trust.ts:66` | `goal` | V | Auftrag „Eigengewächse“: aufgestellte des Vereins (wie Fans). |
| `core/src/lead/view.ts:27` | `perceivedDemand` | V | Gehaltsforderung kennt der Vertragsverein. |
| `core/src/leagues.ts:198` | `importSurplus` | V | Ausländerlizenzen der nächsten Saison (Verträge). |
| `core/src/loanStats.ts:29` | `loanSalaryShare` | V | Helfer: Gehaltsanteil nach Vertrags- und Einsatzverein. |
| `core/src/magazine/index.ts:239` | `mk` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/magazine/index.ts:474` | `coachOf` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/market/ai.ts:117` | `aiRound` | V½ | Bedarf und zugesagte Gehälter nach Verträgen ohne abgegebene Förderspieler; im Budget fehlt ihr halbes Gehalt und der Anteil aufgenommener – mit Anteil rechnen. |
| `core/src/market/ai.ts:132` | `count` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/market/ai.ts:218` | `yBonus` | V | eigene Spieler am Markt = Vertragsverein. |
| `core/src/market/ai.ts:225` | `yBonus` | V | eigene Spieler am Markt = Vertragsverein. |
| `core/src/market/ai.ts:227` | `yBonus` | V | eigene Spieler am Markt = Vertragsverein. |
| `core/src/market/ai.ts:326` | `checkPromises` | V | Vertragsverein prüft; während der Förderlizenz ruhen die Versprechen (Entscheidung 1a). |
| `core/src/market/offers.ts:53` | `availability` | V | Erstverhandlungsrecht/Verhandlungsfenster gegen den Vertragsverein. |
| `core/src/market/offers.ts:54` | `availability` | V | Erstverhandlungsrecht/Verhandlungsfenster gegen den Vertragsverein. |
| `core/src/market/offers.ts:60` | `marketPlayers` | V | Markt. |
| `core/src/market/offers.ts:79` | `rosterCount` | V | Kadergrenze nach Verträgen, ohne abgegebene (umgesetzt). |
| `core/src/market/offers.ts:80` | `rosterCount` | V | Kadergrenze nach Verträgen, ohne abgegebene (umgesetzt). |
| `core/src/market/offers.ts:114` | `checkLimits` | V | Kadergrenze/Lizenzen nach Verträgen. |
| `core/src/market/offers.ts:117` | `checkLimits` | V | Kadergrenze/Lizenzen nach Verträgen. |
| `core/src/market/offers.ts:118` | `checkLimits` | V | Kadergrenze/Lizenzen nach Verträgen. |
| `core/src/market/release.ts:37` | `releasePlayer` | V | Freigabe durch den Vertragsverein. |
| `core/src/market/release.ts:61` | `over` | V | Kader über der Grenze: nach Verträgen, aber ohne abgegebene Förderspieler (Entscheidung 2g) – anpassen. |
| `core/src/market/scarcity.ts:34` | `signedFor` | V | Verträge. |
| `core/src/market/trainingFee.ts:28` | `feeDue` | V | Entschädigung hängt am Vertrag beim Ausbildungsverein. |
| `core/src/market/valuation.ts:308` | `homegrownDiscount` | V | Rabatt beim eigenen Verein = Vertragsverein. |
| `core/src/market/valuation.ts:357` | `attract` | V | Treue zum aktuellen (Vertrags-)Verein. |
| `core/src/matchday.ts:135` | `team` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/mediaDay.ts:80` | `pressCtx` | E | Pressekonferenz spricht über den Star der Mannschaft – wer für den Verein spielt. |
| `core/src/phaseReports.ts:46` | `nextSeasonRoster` | V | Kader der nächsten Saison (Verträge). |
| `core/src/phaseReports.ts:50` | `talksReport` | V | Bericht Exit-Gespräche (eigener Kader). |
| `core/src/phaseReports.ts:55` | `talksReport` | V | Bericht Exit-Gespräche (eigener Kader). |
| `core/src/phaseReports.ts:78` | `transferReport` | V | Zu-/Abgänge (Verträge). |
| `core/src/phaseReports.ts:79` | `transferReport` | V | Zu-/Abgänge (Verträge). |
| `core/src/phaseReports.ts:80` | `transferReport` | V | Zu-/Abgänge (Verträge). |
| `core/src/phaseReports.ts:130` | `kickoffReport` | V | Zu-/Abgänge (Verträge). |
| `core/src/phaseReports.ts:133` | `kickoffReport` | V | Zu-/Abgänge (Verträge). |
| `core/src/rescue.ts:39` | `askWaiver` | V | Gehaltsverzicht (Vertrag). |
| `core/src/restructuring.ts:27` | `contractFor` | V | Sanierung (Verträge). |
| `core/src/restructuring.ts:35` | `payrollFor` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/restructuring.ts:78` | `terminationCandidates` | V | Sanierung (Verträge). |
| `core/src/restructuring.ts:98` | `offerTermination` | V | Sanierung (Verträge). |
| `core/src/restructuring.ts:130` | `aiRestructure` | V | Sanierung (Verträge). |
| `core/src/scouting.ts:35` | `scoutsOf` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/scouting.ts:69` | `add` | V+E | Vertragsverein und Einsatzverein kennen ihn genau (Entscheidung 2b). |
| `core/src/scouting.ts:88` | `region` | V | Scouting fremder Spieler (anderer Vertragsverein). |
| `core/src/scouting.ts:90` | `region` | V | Scouting fremder Spieler (anderer Vertragsverein). |
| `core/src/scouting.ts:97` | `region` | V | Scouting fremder Spieler (anderer Vertragsverein). |
| `core/src/scouting.ts:156` | `knownOwn` | V+E | Vertragsverein und Einsatzverein kennen ihn genau (Entscheidung 2b). |
| `core/src/scouting.ts:228` | `aiPerceived` | V+E | Vertragsverein und Einsatzverein kennen ihn genau (Entscheidung 2b). |
| `core/src/scouting.ts:239` | `seenPotential` | V+E | Vertragsverein und Einsatzverein kennen ihn genau (Entscheidung 2b). |
| `core/src/sponsors/people.ts:8` | `businessManager` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/sponsors/people.ts:14` | `sponsorManager` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/staff.ts:83` | `hireStaff` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/staff.ts:118` | `expiringStaff` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/staff.ts:157` | `aiMoneyTight` | V½ | Geldlage der KI: Gehälter mit Anteil wie im Monatsbuch. |
| `core/src/staff.ts:158` | `aiMoneyTight` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/staff.ts:173` | `extendStaffContracts` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/summerPlans.ts:94` | `setGroupPlan` | V | Sommerpläne beim Stammverein (3a). |
| `core/src/summerPlans.ts:129` | `resetPlansToCoach` | V | wie setGroupPlan. |
| `core/src/summerPlans.ts:140` | `applyVacationMorale` | V | wie setGroupPlan. |
| `core/src/summerPlans.ts:150` | `coachPlans` | V | wie setGroupPlan. |
| `core/src/youth.ts:33` | `academyRating` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `core/src/youth.ts:87` | `aiKeepByValue` | V | Kaderplanung der nächsten Saison (Verträge). |
| `data/src/academy.ts:90` | `ensureHumanYouth` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/academy.ts:95` | `ensureHumanYouth` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/commandList.ts:37` | `ownsPlayer` | V | Eingaben zu eigenen Spielern = Vertrag (Ausnahme Einsatz-Eingaben prüfen selbst, z. B. setInjuryPlay). |
| `data/src/commandList.ts:40` | `ownsStaff` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/csv.ts:268` | `shift` | V | Import: Verträge. |
| `data/src/csv.ts:269` | `shift` | V | Import: Verträge. |
| `data/src/generator.ts:466` | `startYoungTarget` | V | Startwelt ohne Förderlizenzen. |
| `data/src/generator.ts:485` | `age` | V | Startwelt. |
| `data/src/generator.ts:503` | `startClauses` | V | Startwelt. |
| `data/src/generator.ts:525` | `fitClubsToMoney` | V | Startwelt. |
| `data/src/generator.ts:533` | `fitClubsToMoney` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/generator.ts:535` | `fitClubsToMoney` | V | Startwelt. |
| `data/src/generator.ts:577` | `has` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/lab/policy.ts:25` | `applyPolicies` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/lab/run.ts:247` | `rows` | V | Messung von Wechseln (Verträge). |
| `data/src/lab/run.ts:255` | `rows` | V | Messung von Wechseln (Verträge). |
| `data/src/lab/run.ts:283` | `clubsOf` | V | Messung: abgegebene Förderspieler. |
| `data/src/lab/run.ts:313` | `st` | E | Messung zum Saisonstart: Aufstellung, Regel, Eiszeit – wer spielt (Förderlizenzen laufen dann schon). |
| `data/src/transition.ts:138` | `up` | V | Saisonwechsel (Verträge; Förderlizenzen enden). |
| `data/src/transition.ts:307` | `enforceImportLimits` | V | Saisonwechsel. |
| `data/src/transition.ts:331` | `roster` | V | Saisonwechsel. |
| `data/src/transition.ts:343` | `roster` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/transition.ts:349` | `open` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |
| `data/src/transition.ts:401` | `refreshScouting` | V | Saisonwechsel: Wissen über eigene Spieler. |
| `data/src/transition.ts:473` | `total` | V | Saisonwechsel. |
| `data/src/transition.ts:474` | `count` | V | Saisonwechsel. |
| `data/src/transition.ts:574` | `fix` | V | Neuer Verein übernimmt Verträge (Kennung). |
| `data/src/transition.ts:589` | `summerUpgrades` | V | Saisonwechsel. |
| `data/src/transition.ts:590` | `summerUpgrades` | V | Staff hat keine Förderlizenz – Staff-Vertrag ist immer der Verein, für den er arbeitet. |

## Entscheidungen des Bau-Chats (Stufe 2)

| Nr. | Thema | gewählter Wert | Begründung | Schalter / Stellschraube | Status |
|---|---|---|---|---|---|
| S2-1 | `YIELD_UP` zum Start | aus | Entscheidung: erst Rechnung und Unsicherheit zeigen, dann einschalten | `K18.YIELD_UP` | bis Freigabe Matthias |
| S2-3 | Tabelle Ausbildungsentschädigung (Liga 1) | Saisonalter ≤ 19 / 20–21 / 22 × Stärke < 9 / 9–10,5 / 10,5–12 / ≥ 12: 10–90 / 10–110 / 10–130 T€ | Größenordnung eines Jahresgehalts guter junger Deutscher; schwache kosten wenig, damit der Wechsel nicht verhindert wird (B5) | `FEE_TABLE`, `FEE_STRENGTH`, `FEE_SCALE` | vorläufig, Eichung im Lauf |
| S2-4 | Staffel nach Liga des neuen Vereins | Liga 1 / 2 / 3: 100 / 50 / 20 % | Drittligist zahlt höchstens 26 T€ – kein Spieler soll an der Entschädigung scheitern | `FEE_LEVEL` | vorläufig |
| S2-5 | Entschädigung in der KI-Bewertung | auf 3 Jahre verteilt in den Kosten je Euro; im Angebot je Vertragsjahr zum Budget | KI soll Eigengewächse anderer nicht blind kaufen; keine Pauschale | `FEE_SPREAD_YEARS` | vorläufig |
| S2-6 | Merkmal „einmalig“ | Feld `Player.feePaid` beim Abschluss | einfachster sicherer Weg; ein Rückkehrer löst keine zweite Zahlung aus | – | fest |
| S2-7 | Zeitpunkt der Abschlüsse | Sommerpause vor dem Saisonwechsel (KI: Saisonbilanz 01.05. und Urlaubsbeginn) | „ab dem eigenen Saisonende“ vereinfacht auf „ab Ende aller Ligen“ – Auf-/Abstieg steht dann fest | – | vorläufig |
| S2-8 | Stammplatz (KI gibt nicht ab, ruft zurück) | Rang auf der genauen Position: C/LW/RW ≤ 3, D ≤ 6, G ≤ 2 | „drittbester gesunder Spieler auf der Position“ = Reihe 1–3; Verteidiger und Torhüter entsprechend | `COOP_REGULAR_RANK` | vorläufig |
| S2-9 | Was die KI zu Hause behält | Mindestkader 13 F / 8 D / 2 G; junge Deutsche = Pflichtplätze + 1 | eigene Pflicht und Ausfälle abdecken | `COOP_KEEP_SQUAD`, `COOP_KEEP_YOUNG` | vorläufig |
| S2-10 | Zusage der KI | ein Spieler weniger als geplant, Mindeststärke eine halbe Stufe darunter; Eiszeit „Stammspieler“, wenn alle über dem letzten Stammplatz des Partners liegen | Kader ändert sich bis August; sonst endeten viele Kooperationen an der Mindestzahl | `COOP_AI_SPARE` | vorläufig |
| S2-11 | Bewertung durch den KI-Partner | Stärkegewinn gegen den 15. Feldspieler × 40 T€ je Punkt × halbe Saison + 15 T€ je gedecktem Pflichtplatz − halbes Gehalt − Kosten der Eiszeit-Zusage | gleiche Geldmaßstäbe wie Übernahme nach Wert (`KEEP_POINT_EURO`) | `COOP_SLOT_EURO` | vorläufig |
| S2-12 | Eiszeit-Zusage messbar | „Stammspieler“: 80 % der verfügbaren Spiele, ≥ 8 Min.; „zweite Reihe“: ≥ 13 Min.; geprüft ab 3 verfügbaren Spielen im Monat | aus der Statistik, Verletzung und Sperre ruhen | `COOP_ICE` | vorläufig |
| S2-13 | Bruch der Zusage | Moral −8, zwei Brüche je Saison beenden die Kooperation zum Saisonwechsel | „wie gebrochenes Versprechen“ | `COOP_BREAK_*` | vorläufig |
| S2-14 | Abgabe | nur Spieler ab der zugesagten Mindeststärke; bis zum Playoff-Beginn; KI gibt nur zum Saisonbeginn ab | einfach; Mindestzahl zählt alle in der Saison geschickten | – | vorläufig |
| S2-15 | Meldungen | keine neue Meldungsart – Kooperation in „youth.big“ (Fenster), Förderlizenz/Rückruf/Zusage in „youth“ | Matthias entscheidet über eigene Arten | – | **Matthias** |
| S2-16 | Ausbau nach Ertrag | ergänzt die Vorstandsregel (Geduld), ersetzt sie nicht | sonst würden geduldige Vorstände wegen des niedrigen Ertrags nicht mehr ausbauen | `YIELD_UP` | **Matthias** |
| S2-17 | Ende der Förderlizenz zum Saisonwechsel | Förderlizenzen enden **vor** `seasonTransition` (`endLoansAtSeasonEnd`), Aufstellungen beider Vereine neu; `loanedTo` bleibt bis `coopSeasonChange` | T-10 Stufe B: sonst zählte der Stammverein beim Auffüllen seine Verliehenen mit, die Aufstellung ließ sich nicht bauen, die alte blieb mit abgewanderten Spielern stehen (Abbruch) | `COOP` | Fehlerbehebung |
| S2-2 | Rückennummer bei Förderlizenz | bleibt beim Stammverein | rein darstellend; Doppelung beim Partner möglich (Oberfläche Baustein 7) | – | vorläufig |
