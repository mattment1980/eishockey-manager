# T-10 Teststrategie – Haltepunkt 2 (Stufe B und C) und Zusammenfassung Stufe 0–C

Stand 10.12.2026 · Zweig `k18-stufe2` · Strategie im Claude-Projekt `k18-teststrategie.md` · **nichts eingestellt**. Zwei Logikfehler gefunden und behoben (Abschnitt 1). Rohdaten: `sim-ergebnisse/t10-basis/` (Basis 3 Welten × 8 Saisons mit Engine, Standbilder nach 3 und 8 Saisons, `stufe-b.md`, `t10.md`, `ziele.csv`), `sim-ergebnisse/t10-c2|c4|c5/`, Skripte `scripts/t10-stufeb.ts`, `scripts/t10-fehlersuche.ts`.

## 1. Logikfehler (behoben)

Beide traten nur mit `COOP` auf und brachen den Welt-Lauf ab; die Dauerprüfungen (0.7) waren danach über 3 × 8 Saisons ohne Befund.

| Nr. | Fehler | Folge | Behebung |
|---|---|---|---|
| F1 | Zum Saisonwechsel endeten alle Förderlizenzen, die Aufstellungen von Partner und Stammverein wurden aber nicht neu gebaut | Partner behielt zurückgekehrte Spieler in der Aufstellung; Abbruch, sobald ein Torhüter betroffen war (Saison 4) | Aufstellungen beider Vereine neu bauen |
| F2 | Förderlizenzen endeten erst **nach** dem Saisonwechsel; beim Auffüllen der Kader zählte der Stammverein seine verliehenen Spieler noch mit, sein Einsatzkader war für eine Aufstellung zu klein | alte Aufstellung mit abgewanderten oder zurückgetretenen Spielern blieb stehen; Abbruch zum Saisonstart (Saison 6) | neu `endLoansAtSeasonEnd` **vor** `seasonTransition`; die Kennzeichnung für die Saisonstatistik (`loanedTo`) bleibt bis `coopSeasonChange` |

Test: `tests/k18stufe2.test.ts` („Saisonende beendet Förderlizenzen …“). Mit allen Stufe-2-Schaltern aus bleibt der Fingerabdruck gleich Stufe 1.

## 2. Stufe B – Entscheidungen am Standbild

**B1 Wertansatz gegen Markt** (je Liga vier KI-Käufer, alle Feldspieler im Stärkeband):

- Zum Start sind Ausländer für die KI je Euro am günstigsten: Ihr Marktgehalt liegt 12–19 % unter dem von Deutschen gleicher Stärke. Nach 8 Saisons kehrt sich das um (Ausländer +14 bis +42 %, Deutsche 24–29 und 30+ 13–22 % günstiger). Der Markt passt die Preise an, das ist gewollt.
- **Junge Deutsche stehen in Liga 1/2 fast nur wegen des Pflichtwerts oben.** In Liga 1 machen die 21–23-jährigen Deutschen ohne Pflichtwert 3–14 % der Spitzengruppe aus, mit Pflichtwert 39–61 %. Die U20-Deutschen kommen von 9–11 % auf 33–61 %. In Liga 2 sieht es ähnlich aus. Liga 3 hat keine Regel und keinen Pflichtwert.
- Pflichtwert eines offenen Platzes: Liga 1 140–170 T€, Liga 2 35–73 T€. Er steigt über die Saisons.
- **Der Zielbestand scheitert am Geld.** Je Welt und Saison enden 215 gezielte Angebote für junge Deutsche mit „Budget“ und nur 1,7 mit Abschluss. Die Regel wird trotzdem zu 99 % mit Vertragsspielern erfüllt; diese kommen über die normale Kaderplanung.

**B2 Tote und nie gewählte Optionen** (Nutzung 3 × 8 gegen Soll-Liste A5, Ursache aus dem Entscheidungsprotokoll):

| Option | nie gewählt | Ursache |
|---|---|---|
| Halle: Kauf (Eigentum „own“), Neubau | nie | Kauf rechnet sich nach `BUY_MARGIN` nie; Neubau braucht Dauer-Ausverkauf und hohes Konto |
| Halle: Presse Stufe 3 | nie | jeder Presse-Wunsch endet mit „zahlt sich nicht zurück“ (3,5 je Welt/Saison) |
| Akademie: Schwerpunkt außer „balanced“, Breite außer „mixed“ | nie | die KI hat keine Entscheidungsregel dafür (feste Wahl) |
| Medienteam „pro“, Onlineshop „pro“ | nie | Die KI wählt den Betrieb über `aiInvest` (P-09, höchstens eine Stufe je Saison, nur wenn sich der Schritt trägt); der Schritt auf „pro“ trägt sich nie. `aiBusinessChoice` gilt nur noch ab Eskalationsstufe 2 und in der Sanierung (der Aufruf in `economy.ts` ist mit `&& false` abgeschaltet – toter Code) |
| Reisen „low“, Ausrüstung „standard“, Vertrieb/Fans „low“ | nie | KI spart dort bewusst nicht (Abwärtsspirale-Schutz) |
| Taktik: Spielaufbau „d2d“ und „carry“, Härte „fair“ | nie | nicht im Taktikvorrat der KI |
| Kooperation: Eiszeit-Zusage „top“ | nie | wird nie angeboten |

Bauwünsche scheitern vor allem an „zahlt sich nicht zurück“ (Kioske 8,4, VIP 6,0, Presse 3,5 je Welt und Saison) und an der Eskalationsstufe ≥ 1 (17). Die Schwellen-Sonde für Hallenbau lief leer: Die Standbilder liegen zum Saisonstart, dann fehlen die Zuschauerdaten der Vorsaison. Bei Bedarf sichere ich die Stände vor dem Sommer.

**B3 Akademie-Rechnung** (KI-Vereine, Ertrag/Kosten):

| | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Kosten (nach 3 / 8 Saisons) | 781 / 851 T€ | 361 / 421 T€ | 169 / 190 T€ |
| Ertrag (gespartes Gehalt + Förderlizenz + Entschädigung) | 45 / 31 T€ | 25 / 15 T€ | 10 / 5 T€ |
| Ertrag/Kosten | 0,06 / 0,04 | 0,07 / 0,04 | 0,06 / 0,03 |
| mit Pflichtwert in € und vermiedener Strafe | 0,71 / 0,59 | 0,73 / 0,53 | 0,06 / 0,03 |
| Vereine ≥ 1 (nur Ertrag / alles) | 0 / 6–11 von 42 | 0 / 15–19 von 42 | 0 |

Fast der ganze Ertrag ist gespartes Gehalt; Förderlizenz und Entschädigung tragen je Verein unter 5 T€ bei. **`YIELD_UP` würde nie auslösen.** Die Gewinnschwelle erreicht eine Akademie nur, wenn man den Pflichtwert und die vermiedene Strafe mitrechnet. Liga 3 hat beides nicht. Unsicher ist vor allem die Umrechnung des Pflichtwerts in €.

**B4 Kooperationen:** Nach 3 Saisons bestehen 13 Kooperationen, nach 8 Saisons 17, meist Liga 1 → 2. Unterwegs sind 14 bzw. 24 Förderspieler. 71 bzw. 67 obere Vereine haben keine Kooperation, 48 bzw. 38 davon hätten Kandidaten. **Engpass Liga 2 → 3:** Je Welt und Saison lehnen die Partner 287 Angebote ab und nehmen rund 1 an. Kein Partner hat mehr als einen oberen Verein, das ist so geregelt.

**B5 Aufstellung – Alternativen zum Pflichtplatz** (Stärkeverlust gegen die beste Aufstellung ohne Regel):

| | echter U23 | Platzhalter | drei Reihen |
|---|---|---|---|
| Liga 1 | −0,04 bis −0,05 | −0,09 | −0,16 bis −0,20 |
| Liga 2 | −0,02 bis −0,06 | −0,05 bis −0,10 | −0,12 bis −0,16 |

Die Reihenfolge echter Spieler > Platzhalter > drei Reihen gilt in rund 80 % der Vereine. **Freiwillig mit drei Reihen zu spielen lohnt sich nie** (Exploit bleibt zu).

**B6 Gegenprobe Manager:** nicht gerechnet. Die Exploit-Liste aus dem Prüfbericht muss als Manager-Lauf nachgestellt werden; das kommt in Stufe D/E.

## 3. Stufe C – Engine

| Nr. | Ergebnis |
|---|---|
| C1 Grundwerte (Basislauf, 3 × 8, alle Spiele) | Tore 5,9–6,0 im Ziel. **Spiele mit 10+ Toren zu häufig** (Liga 1 9,4 %, Liga 3 10,4 %; Ziel ≤ 7/8). Verlängerungen knapp unter Ziel (18–19 %). Liga 3 hat zu viele klare Siege (3+ Tore 42 %) und zu wenige Ein-Tor-Spiele (38 %). Heimsiege Liga 1 53,8 % (knapp darunter). Siegchance je Stärkepunkt im Ziel |
| C2 Wirkung der Stärke (Spiegel Liga 2) | Feldspieler +5 % → **+6,7 Punkte** Siegchance. Torhüter +5 % → +0,2 (±2,1, nicht unterscheidbar). Ersatztorhüter im Tor → −4,2. Der Torhüter trägt weniger, als `teamStrength` (25 %) annimmt, aber die Messung ist dafür zu grob. Sturm, Abwehr und Tiefe lassen sich mit dem Labor nicht getrennt ändern |
| C3 Drei gegen vier Reihen | 47,3 / 48,1 / 48,8 % → Abschlag 0,28 / 0,26 / 0,17 (eingestellt 0,30 / 0,24 / 0,20, Abweichung im Rahmen der Streuung von ±0,05) – **bestätigt**. Zwei Verteidigerpaare kann das Labor nicht |
| C4 Taktik (22 Varianten gegen Standard, Spiegel) | **Mehrere Einstellungen schlagen den Standard:** Tempo langsam +4,3, Angriffszone vor dem Tor +3,5, aggressives Forechecking +3,3, Left Wing Lock +2,9, Manndeckung +2,8, Stretch-Pass +2,5, enge Gap +2,0. Schwächer sind passives Forechecking −3,3 und Slot-Spiel −2,6. Keine Einstellung ist wirkungslos. Addieren sich die Vorteile, entsteht eine dominante Kombination (geschätzt +15 Punkte). Vorbehalt: Ein Spiel vom Start weg sieht die Müdigkeit über die Saison nicht (aggressives Forechecking kostet Fitness) |
| C5 Zustand | Fitness 80 statt rund 97 → **−13,2 Punkte**. Form 70 → +3,2. Form 30, Moral 80 und Moral 30 sind nicht unterscheidbar (±2). **Moral wirkt kaum.** Eingespieltheit und Chemie kann das Labor nicht ändern |
| C6 Engine gegen Würfeltabelle (1 Welt × 2 Saisons) | Die Würfeltabelle macht die Liga ausgeglichener: Top 4 gegen Bottom 4 gewinnen 78 statt 87 %, Abstand Erster–Letzter 1,32 statt 1,49 Punkte je Spiel (Liga 1), Siegchance bei +1 in Liga 2 62,5 statt 66,9 %. Die Stichprobe ist klein; die Wirtschaftsläufe rechnen ohnehin mit der Engine (0.1) |

## 4. Zusammenfassung über alle Stufen (0, A, B, C)

**Funktioniert die Logik?** Die Werkzeuge stehen (0.1–0.7). K-18 ist vollständig gebaut und getestet; nur die Kennzahl „Herkunft der Pflichtspieler beim Partner“ fehlt. Bei P-09 fehlt für E25, E28, E37 und E45 a/b/d ein erkennbarer Test. Die Schalterprobe lief 27-mal ohne Fehler. **Neu:** Zwei Abbrüche beim Ende der Förderlizenzen sind gefunden und behoben (F1, F2); die Dauerprüfungen über 3 × 8 Saisons sind danach sauber.

**Jugendökonomie (K-18):**

1. **Geldsenke `AI_YOUTH_FLOOR`** (Haltepunkt 1; **inzwischen entfernt**, siehe CHANGELOG 10.12.2026 – Liga 1 behält das Geld jetzt als Überschuss, Thema für Stufe F Schritt 4): KI-Vereine buchen für den Nachwuchs 1,9 / 0,7 / 0,3 Mio je Saison, die Akademie kostet davon 0,85 / 0,42 / 0,19 Mio. Der Manager und die Strategien `nur-gehaelter`/`standard` zahlen den Rest nicht. Das ist eine Hilfsgröße; es bleibt der wichtigste Befund.
2. **Die Akademie trägt sich nicht.** Ihr Ertrag deckt 3–7 % der Kosten, auch mit Pflichtwert und Strafe höchstens 0,5–0,7. `YIELD_UP` würde nie auslösen. Förderlizenz und Entschädigung bewegen fast kein Geld (Entschädigung im Schnitt 17–76 T€ je Liga und Saison insgesamt).
3. **Pflichtwert trägt die Nachfrage nach jungen Deutschen allein.** Ohne ihn wären sie für die KI keine bevorzugte Gruppe. Gezielte Käufe scheitern fast immer am Budget; erfüllt wird die Regel trotzdem (99 % Vertragsspieler, Kosten 0,04–0,06 Stärkepunkte).
4. **Kooperation:** Sie entsteht nur zwischen Liga 1 und 2 in nennenswerter Zahl; in Liga 3 lehnen die Partner fast alles ab. Die Eiszeit-Zusage „top“ kommt nie vor.
5. Offen aus Haltepunkt 1: Richtung der Entschädigungstabelle nach Alter, Potenzialzuschlag nicht monoton (≤ 4 %), Strafe ≈ doppelte Ersparnis.

**Wirtschaft im Gleichgewicht?** Die Buchungen gehen auf (kein Geld ohne Buchung, Dauerprüfungen sauber). Das Gesamtbild ähnelt Stufe 1, mit dieser Abweichung von den Leitplanken (3 × 8, Engine):

| Kennzahl | Wert | Ziel / Leitplanke | Stufe 1 (3 × 6) |
|---|---|---|---|
| Jahresüberschuss Liga 1 / 2 / 3 | 4,6 / 1,9 / 1,5 % | 1–3 % | 4,2 / 1,3 / 1,7 % |
| Polster Liga 1 (Median Konto/Umsatz) | 21 % | ≤ 20 % | 17 % |
| Insolvenzen je Welt und 10 Saisons | 1,25 | ≤ 1,3 | 1,1 |
| Aufsteiger hält die Klasse Liga 1 / 2 | 52 / 62 % | ≥ 46 / ≥ 64 % | 33 / 73 % |
| Stärke-Drift Liga 1 / 2 / 3 | 0,0 / +0,65 / +0,52 | ±0,5 | −0,03 / +0,54 / +0,33 |
| Gehaltsrahmen ausgeschöpft Liga 1 | 83 % | 90–100 % | – |
| verschiedene Meister Liga 1 / 2 / 3 | 4 / 6,3 / 6,7 | ≥ 4 | 3 / 4,7 / 5,7 |

Liga 1 verdient zu viel und spart an (Überschuss und Polster über dem Ziel, Rahmen nur zu 83 % genutzt). In Liga 2 hält sich der Aufsteiger knapp zu selten. Die Drift in Liga 2/3 bleibt (O-31). Den Beitrag von Stufe 2 dazu zeigt erst der gepaarte Vergleich in Stufe D (D2: K-18 aus / nur Stufe 1 / alles an).

**Engine:** Die Kalibrierung der drei Reihen ist bestätigt. Auffällig sind zu viele Spiele mit 10+ Toren, eine Taktik-Matrix mit mehreren klar besseren Einstellungen als dem Standard, eine kaum wirksame Moral und ein schwach messbarer Torhüter. Das sind Engine-Themen außerhalb von K-18 (Stufe F, Schritt 1).

## 5. Fragen an Matthias (Haltepunkt 2)

1. Weiter mit **Stufe D und E** (≈ 260 Welt-Saisons ≈ 70 min für D1–D3, D5; D6 und D4 danach)?
2. **Engine zuerst oder zuletzt?** Die Teststrategie stellt die Engine in Stufe F zuerst ein. Taktik-Dominanz, 10+-Tore-Spiele und Moral ändern die Siegverteilung, aber kaum die Wirtschaft. Mein Vorschlag: Stufe D ohne Engine-Änderung messen, dann Engine-Paket getrennt.
3. Tote Optionen (Hallenkauf, Presse 3, Medienteam/Onlineshop „pro“, Akademie-Schwerpunkt und -Breite, drei Taktikwerte, Eiszeit „top“): bewusst so lassen, oder in Stufe F die Schwellen bzw. Entscheidungsregeln nachziehen?
