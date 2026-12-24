# T-14 Schicht 5 – Gegenprüfung Abdeckungsliste und Messfühler („Was fehlt?“)

Stand 24.12.2026, Prüf-Chat (hat an K-22 und Schicht 5 nicht mitgebaut). Geprüft: `abdeckung-schicht5.md` (`main` 43ea94f) gegen den Code auf `k22-ki` (c9c2576e).
**Kein Lauf, keine Code-Änderung.** `tests/k22-messung.test.ts` ist grün (8 Tests).

**Belegt** = am Code gelesen und mit gestellten Daten oder der vorhandenen Testwelt nachgerechnet (eine Liga, fertig gespielt, es verging keine Zeit). **Gelesen** = nur am Code.

## Fazit

**Noch nicht bereit für den Probelauf:** Sechs Zeilen bzw. Zeilengruppen messen an der Sache vorbei oder zeigen Fehler grün (Funde 1 bis 6). Alle sechs lassen sich im Labor beheben, das Spiel selbst bleibt unverändert.

## Funde, schwer (vor S5-L1 beheben)

### 1. Das höchste Einzelgehalt übersieht den Hauptmarkt (K32 e) – belegt
`lab/squadValues.ts:74` zählt nur Verträge, die für die **laufende** Saison gelten (`d.season === s.season`). Fast alle Verträge entstehen von November bis Juli für die **nächste** Saison und fallen still heraus.
- *Beispiel:* Ein Vertrag im Januar über 60 % des Spielerbudgets ergibt „keine Daten“. Derselbe Vertrag im August ergibt 60 %.
- *Vorschlag:* jeden Vertrag am Budget der Saison messen, für die er gilt.

### 2. Auf- und Absteiger werden im Mai an der alten Liga gemessen (K45) – belegt
`lab/squads.ts` (`shot`) nimmt die nötige Stärke aus `c.leagueId`. Die neue Liga steht dort erst ab dem 1. August; der Plan selbst rechnet schon mit ihr (`nextLeagueWorld`).
- *Beispiel (Startwelt 2026):* Für die Pre-Playoffs braucht man in Liga 1 Stärke 12,0, in Liga 2 nur 9,8. Ein Absteiger, der in Liga 2 richtig mit 9,8 plant, liegt laut Fühler 2,2 zu tief. Die Zeile verlangt 0 Fälle und wird falsch rot. Ein Aufsteiger, der viel zu schwach plant, fällt dagegen nie auf.
- *Vorschlag:* Stärken der Liga nehmen, in der der Verein dann spielt.

### 3. Die zwei schwächsten Vereine der Liga 3 fehlen in allen Geldzeilen – gelesen
Wer in die Regionalliga absteigt oder insolvent wird, bekommt keine Abschlussbilanz (`flow/economy.ts`, `playing`). `lab/money.ts:122` überspringt ihn. Das sind jede Saison mindestens 2 von 26 Vereinen, oft die ärmsten.
- *Betroffen:* A1, A3, A5, A7, K9, K12, K13, K23, K49 in Liga 3, dazu alle Zeilen, die Kader und Geld verbinden (K16, K19 c, K33 b).
- *Beispiel K49:* Erlaubt sind 5 % der Vereine über 105 %. Zwei fehlende Vereine sind allein 7,7 %. Beide könnten weit darüber liegen, die Zeile bliebe grün.
- *Vorschlag:* Für diese Vereine den Stand vom letzten Spieltag nehmen und ihre Zahl im Bericht nennen.

### 4. Die Budgetnutzung wird durch Umbuchen grün (A1, A4, K30, K38, K41 a) – gelesen
Was der Kader nicht ausgeben kann, geht im Mai und August an Halle, Nachwuchs, Reisen oder Prestige. Genau dieser Betrag wird vom Spielerbudget **abgezogen** (`club/surplus.ts:142`). Der Fühler teilt durch das gekürzte Budget.
- *Beispiel:* Budget 10 Mio., Gehälter 7 Mio. Nutzung 70 %. Der Verein bucht 2,5 Mio. um. Danach stehen 7 von 7,5 Mio. da, also 93 % – grün.
- *Folge:* Die Frage „Kommt das Geld der Reichen im Kader an?“ (K38) beantwortet die Zeile nicht. Die Umbuchung steht nur je Liga im Bericht, nicht für die vier Reichsten.
- → **Entscheidung 1**

### 5. Steigen Geld und Preise gemeinsam, bleibt alles grün (A20, K23, E7) – gelesen
A20 teilt den Preis durch das Budget. E7 verlässt sich darauf, dass K23 einen gemeinsamen Anstieg auffängt. K23 misst aber nur, was auf den **Konten** übrig bleibt, nicht wie stark Einnahmen und Budgets wachsen.
- *Beispiel:* Einnahmen, Budgets und Gehälter steigen in zehn Jahren um 60 %, alles wird ausgegeben. A20 = 1,0 (grün), K23 = 0 % (grün), Überschuss und Personalkosten in % vom Umsatz ebenfalls unverändert.
- → **Entscheidung 2**

### 6. Fehlende Beträge werden auf 0 gesetzt (K20, K41 b, L32) – belegt
`lab/squads.ts:106` speichert `Math.max(0, p.spare)`. L32 lässt einen Fehlbetrag bewusst offen im Plan stehen; den sieht keine Zeile.
- *Beispiel:* In der Testwelt haben am Saisonende 5 von 14 Vereinen ein negatives Restgeld (bis −92 T€). Im Bericht stünde überall 0.
- *Vorschlag:* Restgeld mit Vorzeichen speichern; neue Zeile „Vereine mit offenem Fehlbetrag am 1. September, Zahl und Betrag“, ohne Ziel.

## Funde, mittel (möglichst mit beheben)

| # | Zeile, Fundstelle | Was falsch misst | Beispiel | Vorschlag |
|---|---|---|---|---|
| 7 | K27 b, `squadValues.ts` `ksGoalDown` (gelesen) | Vergleicht das endgültige Ziel mit dem Ziel von **Mitte August**, nicht mit dem Planziel vom Saisonende (L35). K9 misst nur den ersten Schritt | Mai „Titel“, 15. August „Halbfinale“, Ende August „Halbfinale“: K27 b zählt keine Senkung. Je Schritt 20 % und 30 % erlaubt, zusammen bis zu 50 % | gegen `announced` messen, ein Wert für den ganzen Weg |
| 8 | A11 (E10), `planMarket.ts:229` (gelesen) | Zählt je Platz **und Woche**. Wartet ein Verein planmäßig auf einen passenden Spieler, zählt das jede Woche neu | ein Platz, 20 Wochen „kein Passender“, zählt 20-mal; „Budget“ wird so kaum je der häufigste Grund | je Platz und Sommer einmal, mit dem letzten Grund; Wochenzahl daneben |
| 9 | A13, `squads.ts:253` (belegt) | Gründe gelten je Verein, nicht je Abgang | Zwei Abgänge, nur für einen gesucht („kein Passender“): beide fallen aus der Quote, der Versäumte wird unsichtbar | Grund am Abgang festhalten; dazu **Entscheidung 4** |
| 10 | K26, `squads.ts:170/172` (belegt) | Gebote für die laufende Saison zählen als Gebot, ihr Abschluss nicht. „Letzte drei“ gilt nach dem Endstand, L29 nach dem Stand am Tag des Gebots | ein Dezember-Gebot ergibt 1 Gebot, 0 Abschlüsse | nur Gebote für die neue Saison; Tabellenplatz am Tag des Gebots |
| 11 | A20, `squadValues.ts:69` (belegt) | Der September-Preis stammt aus der **folgenden** Saison, das Budget aus der laufenden | Saison 2028: Budget 2028, Preis September 2029 | Preis und Budget vom selben September |
| 12 | A20, K53 (gelesen) | Nur deutsche Stürmer von 24 bis 30. Verteidiger, Torhüter, Ausländer prüft nur A18 c, nur bei Stärke 11 und nur untereinander | Liga 1 hat rund 9 Ausländer je Kader; ihr Preis hat kein Band gegen das Budget | Band auch für Verteidiger, Torhüter und Ausländer, sonst „Nicht geprüft“ |
| 13 | Feste Regeln, `squadValues.ts` `exact` (belegt) | Fehlen die Daten, steht dort „0 Verstöße, grün“ statt „keine Daten“ | Vergleichsstand `k22-aus`: K31 d, K32 f, K45, K48 grün, obwohl es keinen Plan gibt | Zahl der geprüften Fälle zeigen; 0 Fälle = keine Daten |
| 14 | K31 d, `transition.ts:426` (belegt) | Hat der Plan in der Gruppe keinen offenen Platz, wird das Verhältnis 0 und zählt als „nicht über bis“. Notfall-Nachwuchs, wenn nichts Bezahlbares da ist, zählt gar nicht | Zuteilung ohne Platz: grün | beides eigens zählen |
| 15 | K51, K39 a, `offers.ts:300` (belegt) | Zählt nur, wer am Ende noch bietet. Ausgestiegene fehlen | Testwelt: 35 von 105 Abschlüssen mit mindestens 2 Bietern, tatsächlich hatten 44 mehrere. Ab Stärke 12 kein Unterschied (13 Fälle) | beide Zahlen zeigen |
| 16 | K51 gegen A20 (gelesen, gerechnet) | Wer ohne Angebot geht, senkt den Basispreis (L5), fehlt aber in K51. Außerdem passen die Bänder nicht zusammen | siehe Entscheidung 5 | **Entscheidung 5** |
| 17 | K42 a, `youthFlips` (gelesen) | Erkennt nur „Ausbau, dann Kürzung“, nicht „Kürzung, dann Wiederöffnen“ | jedes zweite Jahr zu und wieder auf | beide Richtungen zählen |

**Kleiner:** Belegte Plätze zählen offene Gebote mit (Testwelt 3 von 323) · A6 mischt Jahre und Welten; wachsen Budgets 10 % im Jahr, sinkt der Wert von 0,31 auf 0,29, also Steigung je Saison rechnen · K28 rechnet die Formel nach, statt das Vertrauen zu messen ·
K18 heißt „ohne Zuschuss“, zählt aber alle Mäzenvereine · A12 zählt Förderspieler beim Stammverein mit · K32 f kann falsch rot werden, wenn der Plan zwischen Gebot und Unterschrift sinkt.

## Fehlende Zeilen

| # | Regel oder Stellschraube | Folge, die keine Zeile sieht | Vorschlag |
|---|---|---|---|
| N1 | `KNOWLEDGE.player`, `aiPerceived` mit Geboten nach Mehrwert (L47) | **Wer einen Spieler überschätzt, bietet am meisten und bekommt ihn.** Testwelt: 44 von 54 fremden Neuzugängen waren überschätzt, im Mittel um 0,18 Punkte. Höhere Gebote verteuern den Irrtum | „gesehene minus echte Stärke der Neuzugänge“, je Liga und Zahl der Bieter, ohne Ziel |
| N2 | L31 Mäzen springt ein | Ob das Ziel danach wirklich nur eine Stufe unter dem Wunsch liegt | Mäzenvereine: Wunschziel minus Planziel; über eine Stufe nur mit ausgeschöpftem Höchstbetrag |
| N3 | L32 Fehlbetrag bleibt offen | siehe Fund 6 | siehe Fund 6 |
| N4 | Ausländerlimit beim Abstieg (`transition.ts`, `enforceImportLimits`) | Am 1. August werden Ausländer über dem Limit ersatzlos frei, nachdem der Markt gelaufen ist (Liga 1: 11, Liga 2: 6) | Zahl und Stärke je Absteiger, ohne Ziel; zu K25 |
| N5 | L4, `RETIRE_AGE`, `gapFillers`, `STRONG_IMPORTS` | K4 zählt nur nach Stärke. Gleicher Bestand, aber zu wenige Torhüter, kaum Spieler über 30 oder immer mehr Ausländer bleiben unbemerkt | Bestand auch nach Position, Herkunft und Alter (bis 23 / 24–30 / ab 31); Band wie K4 oder ohne Ziel |
| N6 | `SALARY_MARKET.EARLY_EXIT_*` (wirkt weiter: schwache Vereinslose senken 10 statt 5 % im Monat) | Steht nirgends, beeinflusst K2 und K3 | bei K2 nennen |
| N7 | `PERK_COST` | Nebenleistungen zählen im Rahmen, nicht im Spielerbudget | bei K49 nennen |
| N8 | `SQUAD.RAISES`, `PRE_SHARE` | Mit Kaderplan ohne Wirkung, in der Liste nicht so vermerkt | Vermerk bei A11 |
| N9 | `LEAD`-Werte des Stresstests (`RISK_FLOOR`, `ATT_DOWN`, `FREE_SLOTS_DOWN` …) | bestimmen die Reserve (K13), stehen weder dort noch in Abschnitt D | in D der Schicht 6 zuordnen |

**In der Liste versprochen, im Bericht nicht vorhanden:** K15 je Saison · K19 a Aufhebungen je Verein · K25 c Tabellenplatz der Absteiger · K32 b je Stärke · K35 d Urteil zum Konto der Reichsten (nur Kurve) · K37 c Vertrauensabzug und Entlassungen in der Dynastie ·
K41 d die vier Reichsten gegen die Liga und über die Jahre · K41 e „sinkt über die Jahre“ (nur ein Mittelwert) · A39 übrige freie Rollen (gezählt, nicht gezeigt). → ergänzen oder nach „Nicht im Lauf gemessen“.

**Entscheidungen L1–L57:** L31 und L32 haben keine Zeile. L7 (K7), L15 (K14) und L33 (K31 b) sind gemessen, nur nicht genannt. L40 hat keine eigene Folge.

## Reicht der geplante Lauf?

S5-L1 (1 Welt × 5) zählt 4 Saisons, S5-L2 (4 × 12) zählt 44. Abschnitt G nennt für S5-L2 noch 10 Saisons; richtig sind 12 (rund 62 statt 57 Minuten je Stand, hergeleitet aus S4-L2).
**S5-L1 reicht als Fehlersuche**, wenn die Funde 1 bis 6 behoben sind. Zu wenige Fälle in S5-L2:

| Zeile | Fälle S5-L1 / S5-L2 | Folge |
|---|---|---|
| K37 b Meister | 0 / 4 unabhängige Welten (je zwei fast gleiche Zehnerfenster) | nur Richtung; jede Welt einzeln zeigen |
| A7-Trend, A20, A18 c, K4, K35 b | 1 / 4 Werte | eine Ausreißer-Welt entscheidet; jede Welt zeigen |
| K25, K34, K46 Absteiger | je Liga etwa 4 / 44 | in S5-L1 zählt ein Verein 25 Prozentpunkte; in S5-L2 rund ±12 Punkte |
| K10 Vereinstyp „Aufsteiger“ (Liga 1 startet mit einem) | etwa 4 / 44 | rund ±1,2 Plätze bei einem Band von 1,5 (angenommen: Streuung 4 Plätze) |
| K18 Mäzene Liga 2 (zwei Vereine) | 8 / 88 Vereinssaisons | wenige Vereine prägen den Wert |
| K37 Dynastie | S5-L1 bei Tradition und Konzern kaum möglich (2 Titel in 3 Jahren) | erst in S5-L2 |
| A13 Abgänge | unbekannt | Fallzahl neben die Quote schreiben |

**Grundsätzlich:** neben jede Quote die Fallzahl; unter 20 Fällen „zu wenige Fälle“ statt Ampel.

## Wechselwirkungen: Was erst zwei Zeilen zusammen zeigen

| Zeilen | Zusammen gelesen | Was einzeln verborgen bleibt |
|---|---|---|
| Budgetnutzung (A1) + Umbuchung (K20, K41 c) | Nutzung hoch **und** Umbuchung hoch | Geldstau der Reichen wandert in Halle, Prestige und Konto (Fund 4) |
| Preis ÷ Budget (A20) + Einnahmen je Saison (neu) + K23 | alle Quoten stabil, Einnahmen steigen | Inflation (Fund 5) |
| Bestand (K4) + Abgänge ohne Angebot (K3) + Abschlüsse (K51) | Bestand stabil, Abschlüsse um 1,0, viele gehen ohne Angebot | Basispreis sinkt trotzdem, weil Abgänge als −25 % zählen |
| Sponsorenfaktor (K15) + Schere (K14) | Faktor im Schnitt 1,0, Schere wächst | Reiche über 1, Arme darunter. Faktor zusätzlich nach Einnahmen gewichten |
| Ersatz (A13, K33) + Personal am Saisonende (K49) | Ersatz gelingt, Rahmen gesprengt | Ersatz auf Kosten der Finanznote |
| Plan gegen Ergebnis (K6) + Blick der KI (N1) | Stärke unter Plan, alle Plätze belegt | Fehlkäufe statt fehlender Spieler |
| Ziel im August (K9) + endgültiges Ziel (K27 b) + Vertrauen (K28) | zwei kleine Senkungen | eine große (Fund 7) |

## Auslegungen in Abschnitt H

Dir vorlegen: Budgetnutzung (Entscheidung 1), Mittelwerte (3), A13 (4), K51 (5). **Einverstanden:** Saison von August bis Juli, vier Reichste nach Einnahmen ohne Zuschüsse, erste Saison zählt nicht, A26, K12/K52, K19/K29, K43.
A21 aus Basispreisen ist vertretbar, misst aber die Forderung, nicht das bezahlte Gehalt; bitte so benennen.

## Entscheidungen für Matthias

### Entscheidung 1 – Woran messen wir „Budget genutzt“?
- **Situation:** Ziel aus E1: 90–100 % genutzt, die vier Reichsten ab 85 %.
- **Complication:** Umgebuchtes Geld verschwindet aus dem Budget, die Quote wird von selbst grün (Fund 4). Die Umbuchung ist aber teils gewollt (L44: „Build“ gibt nur 30 % in den Kader).
- **Solution:** A) so lassen. B) am Budget vor der Umbuchung messen; dann wird auch gewollter Ausbau rot. C) A1 so lassen und eine Zeile ergänzen: Welcher Anteil des Kadergelds der vier Reichsten landet mangels Spielern anderswo oder auf dem Konto? Im ersten Lauf ohne Grenze, immer melden.
- **Recommendation: C.** Zeigt den Geldstau, ohne gewollten Ausbau zu bestrafen. *Nachteil:* eine Zeile mehr, Grenze erst nach S5-L1.
- **Entschieden (Matthias 24.12.2026): C.** A1 bleibt. Neue Zeile: Kadergeld der vier Reichsten je Liga und Saison, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet, in % des Kadergelds. Gewollte Anteile nach L44 zählen nicht mit. Im ersten Lauf ohne Grenze, immer melden.

### Entscheidung 2 – Dürfen Geld und Gehälter der ganzen Liga wachsen?
- **Situation:** E7 prüft Preise nur im Verhältnis zum Budget, E1 alles in % vom Umsatz.
- **Complication:** Wächst alles gemeinsam, bleibt jede Zeile grün (Fund 5). Feste Beträge im Spiel, etwa Mindestgehalt und Baukosten, werden dann nebenbei immer billiger.
- **Solution:** A) nur zeigen, ohne Grenze. B) Grenze: Einnahmen und Spielerbudget je Liga, letzte Saison höchstens ±15 % gegen Saison 3. C) strenger, ±5 %.
- **Recommendation: B.** Fängt Inflation, lässt Platz für Hallenausbau und Fanwachstum. *Nachteil:* Die 15 % sind ein Startwert ohne Vergleichszahl; bei Rot zuerst die Grenze prüfen (wie E13).
- **Entschieden (Matthias 24.12.2026): A, erstmal nur zeigen.** Neue Zeile je Liga: Einnahmen und Spielerbudget, letzte Saison gegen Saison 3, dazu der Verlauf je Saison. Ohne Grenze.

### Entscheidung 3 – Wann ist ein Mittelwert über mehrere Welten grün?
- **Situation:** Die Ampel nimmt den Mittelwert aller Welten.
- **Complication:** Gegensätzliche Fehler heben sich auf. *Beispiel, nachgerechnet:* Spieler der Stärke 9–10 in einer Welt ×1,4, in der anderen ×0,6. Mittel 1,0, grün.
- **Solution:** A) so lassen. B) Mittel im Band **und** mindestens 3 von 4 Welten im Band, sonst höchstens gelb; schlechteste Welt steht daneben. C) jede Welt muss passen.
- **Recommendation: B**, für alle Verlaufs- und Trendzeilen (A7, A18 c, A20, K4, K35, K37 b). C würde bei vier Welten oft durch Zufall rot. *Nachteil:* etwas mehr Gelb.
- **Entschieden (Matthias 24.12.2026): B.** Gilt für A7, A18 c, A20, K4, K35 und K37 b: grün nur, wenn der Mittelwert und mindestens 3 von 4 Welten im Band liegen, sonst höchstens gelb; die schlechteste Welt steht daneben.

### Entscheidung 4 – Welche Abgänge zählen beim Ersatz (A13)?
- **Situation:** Ziel aus E5: 80 % binnen 6 Wochen ersetzt, sofern ein passender Vereinsloser da war.
- **Complication:** „Kein Versuch“ zählt als nicht ersetzt. Darin stecken Fälle, in denen der Verein gar nicht darf: nach dem Wechselschluss (15. Januar) oder in einer Sparstufe (L57).
- **Solution:** A) alle zählen. B) beide Gruppen aus der Quote nehmen und getrennt zeigen. C) nur die nach dem Wechselschluss herausnehmen, Sparstufe getrennt zeigen, aber mitzählen.
- **Recommendation: B.** Die Quote misst dann, ob die Regel funktioniert. *Nachteil:* Viele Fälle in Sparstufe sieht man nur an der zweiten Zahl.
- **Entschieden (Matthias 24.12.2026): B.** Aus der Quote fallen Abgänge nach dem Wechselschluss und Abgänge bei Vereinen, die nach L57 keinen Ersatz holen dürfen (Sparstufe, Sanierung). Beide Gruppen stehen getrennt mit Fallzahl daneben. Ziel für den Rest bleibt 80 % (E5).

### Entscheidung 5 – Welche Zeile urteilt über Preise, A20 oder K51?
- **Situation:** K51 erlaubt Abschlüsse im Mittel von 0,95 bis 1,05 des Basispreises. A20 erlaubt höchstens 1,25 gegen das Budget.
- **Complication:** Der Basispreis folgt der Abweichung zur Hälfte je Jahr. Dauerhaft 1,05 heißt +2,5 % im Jahr, von Saison 3 bis 12 also rund +25 %. K51 ist grün, A20 steht an der Grenze. Zudem fehlen in K51 alle, die ohne Angebot gehen und den Preis senken.
- **Solution:** A) so lassen. B) K51 enger, 0,97–1,03. C) K51 ohne Ziel, nur Ursache; Abgänge ohne Angebot getrennt daneben. A20 urteilt allein.
- **Recommendation: C.** Ein Urteil je Thema, K51 erklärt es. *Nachteil:* Ein Trend fällt erst über mehrere Saisons auf, nicht schon in der ersten.
- **Entschieden (Matthias 24.12.2026): C.** K51 läuft ohne Ziel mit (ersetzt das Band 0,95–1,05 aus E13), Abgänge ohne Angebot stehen getrennt daneben. Über Preise im Verlauf urteilt allein A20 (0,8–1,25, E7). K1 bleibt unverändert.

### Entscheidung 6 – Geheimtipps der Berater (A40, O-101), nicht eilig
- **Situation:** Grenze aus E10: im Mittel nicht besser als der Markt. Gemessen: 1,11-facher Gegenwert je €.
- **Complication:** O-101 wartet auf Lauf 1. Der Wert folgt aber fast nur aus den festen Aufschlägen (`GEM_ASK`) und der Mischung, er ist in allen drei Ligen gleich. Ein Lauf ändert ihn voraussichtlich kaum. Er betrifft nur den Manager.
- **Solution (nachgerechnet):** A) lassen und Grenze auf 1,15 heben. B) Schnäppchen 0,75 → 0,85 und solide Tipps 1,15 → 1,25 des Marktpreises: 1,00. C) nur Schnäppchen auf 0,95: 0,97, dann lohnt sich aber kaum ein Tipp noch.
- **Recommendation: B.** Blind zugreifen lohnt nicht mehr, wer gut auswählt, gewinnt weiter (1,18). *Nachteil:* Tipps werden insgesamt teurer.
- **Entschieden (Matthias 24.12.2026): B.** `AGENTS.GEM_ASK`: `gem` 0,75 → 0,85, `solid` 1,15 → 1,25, `flop` bleibt 1,7. Spieländerung, Bau im Bau-Chat; danach `scripts/t14/geheimtipps.ts` (Ziel höchstens 1,00).

Funde 1 bis 3 und 6 bis 17 sind Fehlerbehebungen am Messgerät ohne Grundsatzfrage (Fund 9 und 16 teils über Entscheidung 4 und 5).

## Nicht geprüft

- **Verhalten über Sommer und Saisons:** braucht einen Lauf. Wie oft die Funde im echten Lauf auftreten, ist deshalb offen.
- **Größe von Fund 3 und 4:** nicht gemessen, die Testwelt hat nur eine Liga und keinen durchgerechneten Sommer.
- **Zeilen in `bericht.md`, `t10.md`, `schicht3.md`, `schicht4.md`:** nur die Fundstellen für Schicht 5, keine neue Prüfung der alten Schichten.
- **Richtigkeit der K-22-Regeln, DEL-Zahlen, Höhe der Bänder** (außer Widersprüchen): nicht Auftrag dieser Prüfung.
- **Browser und Zeilen B1–B16:** nicht angesehen. **Vollständige Testsammlung** (`check:full`): nicht gelaufen, nur der Test der Messfühler.

## Reihenfolge

1. Entscheidungen 1 bis 6: getroffen am 24.12.2026. 2. Bau-Chat behebt Fund 1 bis 6, möglichst 7 bis 17, je ein Test mit gestellten Daten; Fingerabdruck des Spiels muss gleich bleiben. 3. Abdeckungsliste ergänzen (N1–N9, S5-L2 mit 12 Saisons). 4. S5-L1 auf dem Laptop, nur nach Matthias' Ja.
