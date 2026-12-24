# K-22 KI-Überarbeitung – zweiter Prüfbericht

24.12.2026, zweiter Prüf-Chat (weder am Bau noch an der ersten Prüfung beteiligt). Stand `a7e7b2ec` (Zweig `k22-ki`). Kein Code geändert.

**Grundlage:** Code gelesen, dazu Rechnungen auf festen Ständen, ohne dass Zeit vergeht: drei Startwelten (2026/7/11, zusammen 162 Vereine, Saison für beendet erklärt, je Liga ein Auf- und ein Absteiger) und die vorhandene Testwelt (eine Liga, 14 Vereine, eine gespielte Saison).
**Tests:** alle K-22-Tests und der Architekturtest grün (87 Tests), Typprüfung ohne Fehler. Die Tests spielen ihre Testwelten selbst vor. Eigene Sommer oder Saisons habe ich nicht durchgespielt.
**Lesehilfe:** Startwelten haben viel mehr offene Plätze und Vereinslose als ein echter Mai. Zahlen daraus zeigen Richtung und Größenordnung. Beträge in T€ je Saison.

## Urteil

**Bereit für den Lauf: nein, noch nicht.** Fund 1 und 2 vorher beheben. Planung, Gebote und letzte Runde tragen. Fund 1 verfälscht aber genau das, was der Lauf messen soll: Geld, Nachwuchs und Stärke der reichen Vereine.

**Zur Frage „Macht L53 die Reichen auf Dauer zu stark?“ – Nach dieser Rechnung nein, eher schwächer.** Voll ausgebaut kostet der Nachwuchs einen reichen Verein der Liga 2 rund 430 bis 620 mehr im Jahr. Dafür bekommt er 0,03 bis 0,06 Talente ab Potenzial 12 mehr je Jahrgang, also etwa eines in 20 Jahren. Dieses Geld fehlt im nächsten Sommer beim Kader. In Liga 1 sind je Startwelt die drei reichsten Vereine schon fertig ausgebaut; dort nimmt der Nachwuchs gar nichts mehr auf.

## Belegte Funde

### 1. Nachwuchs: erst teuer ausbauen, dann abreißen, die Kreditraten bleiben (schwer; L13, L44, L52, L53)

`club/surplus.ts` (`youth`), `club/academyAi.ts` (`academyStep`, `aiAcademy`), `academy/equipment.ts` (`trimToTarget`). Drei Fehler greifen ineinander:

**a) Dauerkosten aus Einjahresgeld.** L13 sagt: riskantes und einmaliges Geld nur für Ausgaben, die nach einem Jahr enden. `spendClub` nimmt das Geld für Nachwuchs und Betriebsstufen aber zuerst aus `oneYear`. Übungsleiter, Internat und Kreditraten (10 Jahre) laufen weiter.
- *Umfang:* In allen vier Welten ist der gesamte Betrag im Mai so gebucht, zusammen 2.971 bei 23 Vereinen.

**b) Der Plan kennt nur die Kreditrate, nicht den späteren Betrieb.** Ist die zweite Eisfläche fertig, kommen Unterhalt und Teams dazu.

| Durchschnitt je Verein | heute | im Plan nach Ausbau | echt nach Fertigstellung | Obergrenze (doppeltes Kostenziel) | über der Obergrenze |
|---|---|---|---|---|---|
| Liga 1 | 684 | 1.059 | 1.216 | 1.642 | 3 von 14 |
| Liga 2 | 276 | 569 | 682 | 639 | 11 von 14 |
| Liga 3 | 152 | 266 | 303 | 294 | 13 von 26 |

*(Startwelt 2026, Ausbau bis zur Obergrenze)*

**c) Ist im nächsten Sommer kein Geld frei, wird sofort gekürzt.** Dann gilt am 1. August statt des doppelten das einfache Kostenziel. Internat und Leistungszentrum schließen, die Raten laufen weiter.
- *Beispiel Weißwasser:* heute 388. Voll ausgebaut 1.000, davon 410 Kreditraten. Nach der Kürzung 780, mit einfacher Ausrüstung, ohne Internat, ohne Leistungszentrum. **Doppelte Kosten für einen schlechteren Nachwuchs als vorher.**
- *Umfang, wenn es eintritt (Startwelt 2026):* 48 von 54 Vereinen kürzen; bei 34 ist der Betrieb danach kleiner als vor dem Ausbau.
- *Der Ausbau löst die Kürzung selbst mit aus:* Mit fertigem Ausbau plant Weißwasser im selben Sommer statt „Titel“ nur „Viertelfinale“, Stärke 10,5 statt 11,5, Spielerbudget 1.917 statt 2.674, freies Geld 5 statt 373.
- *Wie oft es eintritt:* nicht gemessen. Freies Geld unter 0 hatten im Mai 3 von 14 Vereinen der Testwelt; entscheidend ist der Wert am 1. August.

**d) Im August kommt das Geld zu spät.** Der neue Jahrgang entsteht am 1. August, L53 zahlt ab 15. August. Die Mehrkosten dieser Saison wirken also frühestens auf den nächsten Jahrgang. Wird vorher gekürzt (c), waren sie umsonst.

*Vorschlag:* Entscheidung 1.

### 2. Absteiger in die Liga 3 versprechen ein Ziel, das ihr eigener Plan ausschließt (mittel bis schwer; L32, L35, L42)

`club/clubPlan.ts` (Zielsuche, `short`, `WEAKER_MAX`, `announced`). Trägt das Geld kein Ziel, gilt das Ziel mit der kleinsten Lücke. Danach plant der Verein die offenen Plätze bis zu 4 Punkte schwächer. Das hohe Ziel bleibt stehen und wird als Planziel verkündet.

| Crimmitschau (Abstieg in die Liga 3) | Planziel | geplante Stärke | nötig dafür | nötig für Klassenerhalt | Spielerbudget |
|---|---|---|---|---|---|
| Welt 2026 | Viertelfinale | 4,4 | 8,4 | 7,7 | 152 |
| Welt 7 | Pre-Playoffs | 4,0 | 8,0 | 7,5 | 265 |
| Welt 11 | Viertelfinale | 4,5 | 8,5 | 7,3 | 350 |

- *Folge 1:* Bleibt es bei der geplanten Stärke und fällt das endgültige Ziel auf Klassenerhalt, verliert der Vorstand 3 Punkte Vertrauen (Welt 7) oder 6 (Welten 2026 und 11) für ein Versprechen, das nie zum Plan passte. Das trifft auch den Manager.
- *Folge 2 (abgeleitet, nicht gemessen):* Laut Bau-Chat steigt das Budget der Absteiger bis August etwa auf das Doppelte. Bis dahin haben sie ihre Plätze billig gefüllt, und ein Austausch ist in Phase III nicht mehr möglich. L53 schickt das neue Geld dann in den Nachwuchs statt in den zu schwachen Kader.
- *Nicht die Hauptursache:* der halbe Ansatz für freie Werbeflächen (`FREE_SLOT_EXPECT` 0,5). Voll gerechnet steigt das Budget der sechs Absteiger um 12 bis 38 %. Bei Crimmitschau bleibt die Stärke in zwei von drei Welten trotzdem bei 4,0 bis 4,4.
- Absteiger aus Liga 1 (Tübingen) und alle Aufsteiger planen dagegen stimmig.

*Vorschlag:* Entscheidung 2.

### 3. Letzte Runde Mitte Juli: Bieterkampf entfällt, Frist reicht über den 1. August (mittel; L33, L49)

`market/finalRound.ts` (`openFinals`), `club/marketAi.ts` (`decide`, `DECISION.AGAIN`).
- Ab Juli sind die Fristen so kurz, dass die letzte Runde oft am selben Montag beginnt, an dem das erste Gebot kommt. Danach darf niemand dazu und niemand regulär nachbessern.
- Überzeugt kein Gebot, lautet die neue Frist „21 Tage später“, ohne Rücksicht auf den 1. August. Dort verfallen alle Gebote. Genau das sollte L33 verhindern.

| Eine gestellte Marktrunde am | umworbene Spieler | letzte Runde sofort | davon ein Bieter | kein Gebot überzeugt |
|---|---|---|---|---|
| 14. Juni | 322 | 6 | 3 | 0 |
| 12. Juli | 344 | 126 | 73 | 7 |
| 19. Juli | 344 | 344 | 200 | 33 |

*(Welten 2026 und 7 zusammen. Es sind viel mehr Spieler offen als in einem echten Juli; aussagekräftig ist der Anteil.)*

*Vorschlag (Fehlerbehebung):* neue Frist höchstens bis `DECISION.LATEST`; ein Gebot, das den Spieler noch nicht überzeugt, darf auch in der letzten Runde bis zur Überzeugung steigen, soweit das Höchstgebot reicht.

### 4. In der Liga 1 findet das Geld der Reichsten weiter keinen Platz (mittel; L52, L53)

Dass das Augustgeld „fast ganz in den Nachwuchs“ geht, gilt nur für die Testwelt. Sie ist eine Liga 2 mit Platz nach oben.
- *Beispiel Stuttgart (Welt 2026):* Akademie 912, alle Stufen vorhanden. Mögliche weitere Schritte: 0. Bei den vier ärmsten Vereinen der Liga 1 sind es 258 bis 536.
- *Folge:* Das Geld geht in Reisen, Ausrüstung und Prestige; der Rest bleibt auf dem Konto und kommt nach L14 zu einem Drittel im nächsten Jahr als Budget zurück. Der Stau aus der ersten Prüfung (Fund 9, 10) kann in Liga 1 also wiederkehren.
- *Vorschlag:* kein Umbau vor dem Lauf. K38 und K41 getrennt je Liga ausweisen; danach über die Einnahmen oben entscheiden, wie beschlossen.

### 5. Manager ohne eigenes Angebot ist bei seinem eigenen Spieler ausgesperrt (klein bis mittel; L49, L50)

`market/finalRound.ts`, `market/offers.ts` (`availability`). Beginnt die letzte Runde, darf nur bieten, wer schon ein Angebot hat. Das gilt auch für den bisherigen Verein. Der Manager liest dann „Von euch liegt kein Angebot vor“ und kann nichts mehr tun. Die KI trifft das kaum, sie bietet jede Woche.
*Vorschlag:* Entscheidung 3.

### 6. Kleinere Punkte

- **Beide Spieler behalten (selten; L30, L51):** Steigt ein Verein in der letzten Runde beim Ersatzmann verdeckt aus und liegt der Stichtag auf dem nächsten Montag, hält er den Platz für frei und bietet einem anderen. Der alte Spieler bleibt trotzdem. In 4 von 5 gestellten Fällen hatte der Verein danach 15 statt 14 Stürmer. Geldschaden klein. *Datei:* `club/planMarket.ts`, `standing`. *Vorschlag:* Beim Aussteigen den Austausch sofort zurücksetzen.
- **Vertrauensabzug ohne Schuld (L34, L35):** Planziel und endgültiges Ziel gewichten verschieden (Kader 20 gegen 60 %). Selbst wenn alle Vereine ihren Plan genau treffen, fällt das Ziel bei 7 von 176 (4 %), je −3 Vertrauen. Selten genug, um es zu lassen; mit K28 messen.
- **KI und Manager ungleich (L53):** Die KI bekommt ab 15. August den höheren Gehaltsrahmen, der Manager behält den vom 1. August. Das steht so im Leitfaden, die Größe des Unterschieds misst aber keine Zeile.
- **Zahl in der Logik:** Toleranz `0.05` in `balanceSlots` (`lead/slotPlan.ts`). Nach `config/`.

## Verdacht (nicht belegt)

- **Preis bei Stärke 11, +60 % in zehn Jahren:** Der Preis hat keinen festen Punkt nach oben. Gemessen wird gegen den jeweils *heutigen* Basispreis, und die KI bietet immer mindestens diesen. *Rechnung:* +60 % in zehn Jahren sind 4,8 % je Jahr. Weil der Preis jährlich der Hälfte der Abweichung folgt, genügt dafür, dass Abschlüsse im Mittel 10 % über dem Basispreis liegen. Im Test des ersten Prüf-Chats waren es −2 % bei einem Bieter, +25 % bei zwei, +43 % bei drei. Nach unten ziehen nur Spieler ohne Verein; die gab es ab Stärke 12 nicht. Bremse ist dann allein das Budget. Das Beispiel in L5 („bleibt unter 140“) stimmt nur, wenn die Gebote selbst nicht mitsteigen.
- **Kein Spielraum mehr in der Saison:** Mit L53 ist das Budget im September fast ganz verplant. Verletzungsersatz kommt obendrauf, ohne den Rahmen zu erhöhen. Über 105 % sinkt die Finanznote (`board.ts`). Zwei Ersatzleute zu je 3 % reichen dafür.

## Geprüft und in Ordnung

- **Verdeckte Gebote:** Die KI-Gebote bleiben bis zum Stichtag verdeckt, auch in der Anzeige des Managers. Sie binden sofort Geld. Mehrere letzte Runden zugleich sprengen das Budget nicht.
- **Zusage frühestens nach der ersten gemeinsamen Runde, „klar vorne“ nur mit zwei Angeboten:** gebaut wie beschlossen, Ausnahme Eigengewächs richtig.
- **Plan mit verfügbaren Spielern in Liga 2 und 3:** Mein Verdacht war, dass dort Stars mitzählen, die nie kommen würden. Widerlegt: Alle 381 offenen Stammplätze (Testwelt und Startwelt 2026) lassen sich mit Spielern besetzen, die kommen würden (bis zum 1,5-Fachen ihrer Forderung).
- **Umbuchung in Halle und Nachwuchs** verschiebt den Rang beim Saisonziel in keinem geprüften Fall.
- **Austausch und Geld:** Die Abfindung ist beim Gebot zurückgelegt; Hallenbauten in bar lassen sie unberührt.

## Regel gegen Code

| Entscheidungen | Fundstelle | Ergebnis |
|---|---|---|
| L1, L15, L18 | Leitfaden, Oberfläche | Arbeitsweise und Vorgaben; getrennte Budgets vorhanden, Browser nicht angesehen |
| L2–L6, L9 | `market/basePrice.ts`, `pricing.ts`, `data/transition.ts` | gebaut; L5 siehe Verdacht Preis |
| L7, L8, L11, L12 | `club/planMarket.ts`, `lead/slotPlan.ts` | gebaut |
| L10, L32 | `club/clubPlan.ts` | gebaut, **Folge unvernünftig bei Absteigern** (Fund 2) |
| L13 | `finance/moneyPlan.ts`, `planMarket.ts`, `surplus.ts` | bei Spielern gebaut, **bei Nachwuchs und Betriebsstufen verletzt** (Fund 1a) |
| L14 | `finance/moneyPlan.ts` | gebaut; der halbe Ansatz für freie Werbeflächen ist aber ein zusätzlicher Abschlag, den L14 ausschließt |
| L16, L19 | – | ersetzt durch L44 und L43 |
| L17 | `moneyPlan.ts` (`staffOpen`) | gebaut |
| L20–L24, L31 | `marketing/marketValue.ts`, `lead/backers.ts`, `finance/forecast.ts`, `clubPlan.ts` | gebaut |
| L25, L26, L30, L36 | `club/endContract.ts`, `squadPlan.ts` | gebaut, eine Lücke (Fund 6) |
| L27–L29 | `market/pricing.ts`, `base/leagues.ts`, `club/terms.ts` | gebaut |
| L33 | `market/offers.ts` (`decisionDateFor`) | **abweichend**: gilt nicht für die zweite Frist (Fund 3) |
| L34, L35 | `lead/goalRank.ts` | gebaut (Fund 6) |
| L37–L41 | `planMarket.ts`, `marketAi.ts`, `squadPlan.ts`, `lead/squad.ts` | gebaut |
| L42 | `clubPlan.ts` (`nextLeagueWorld`), `sponsors/season.ts` | gebaut |
| L43–L47 | `clubPlan.ts`, `surplus.ts`, `dynasty.ts`, `bid.ts` | gebaut; L44 beim Nachwuchs siehe Fund 1 |
| L48, L50, L51 | `marketAi.ts`, `finalRound.ts`, `offers.ts`, `planMarket.ts` | gebaut (Fund 5) |
| L49 | `finalRound.ts` | gebaut, im Juli unerwünschte Folge (Fund 3) |
| L52 | `slotPlan.ts` (`marketSupply`), `clubPlan.ts` | gebaut |
| L53 | `surplus.ts` (`spendLate`) | gebaut wie beschlossen, Folge siehe Fund 1 und 4 |

## Ein Jahr je Vereinstyp

| Verein (Welt 2026) | Plan im Mai | Urteil |
|---|---|---|
| reich: Stuttgart, Liga 1 | Halbfinale, Stärke 14,2 (nötig 13,0), Budget 8.980 | vernünftig; übriges Geld ohne Ziel (Fund 4) |
| mittel: Bonn, Liga 1 | Viertelfinale, 12,7 (nötig 12,5), Budget 4.816 | vernünftig |
| arm: Hannover, Liga 1 | Klassenerhalt, 11,2 (nötig 11,0), Budget 2.400 | vernünftig |
| Aufsteiger: Kassel, in Liga 1 | Klassenerhalt, 11,5 (nötig 11,0), Budget 3.027 | vernünftig |
| Absteiger: Tübingen, in Liga 2 | Pre-Playoffs, 10,0 (nötig 9,8), Budget 987 | vorsichtig, stimmig |
| Absteiger: Crimmitschau, in Liga 3 | Viertelfinale, 4,4 (nötig 8,4), Budget 152 | **unvernünftig** (Fund 2) |

Oktober, Sommer und August sind am Code gelesen. Durchgerechnet ist nur der Mai.

## Abdeckungsliste: Was fehlt?

Vorschläge für `t14-daten/abdeckung-schicht5.md`; Bänder entscheidet Matthias.

| Neu | Kennzahl | Vorschlag Band | Anlass |
|---|---|---|---|
| K42 | Nachwuchs: Ausbau und Kürzung innerhalb von zwei Jahren beim selben Verein; Kreditraten für geschlossene Stufen | 0; 0 | Fund 1 |
| K43 | Dauerkosten, die aus Einjahresgeld bezahlt sind (Nachwuchs, Betriebsstufen, Raten) | 0 (genau) | Fund 1a; K32 f misst nur Spielerverträge |
| K44 | Spielerbudget und Planziel im Jahr nach einem Ausbau gegen das Jahr davor | ohne Ziel | Fund 1c; K41 d misst nur Einnahmen |
| K45 | Planziel gegen geplante Stärke: Vereine, deren Plan mehr als 0,5 unter dem Bedarf ihres Ziels liegt | 0 | Fund 2 |
| K46 | Absteiger: Budget von Mai bis August, und wohin das Augustgeld geht | mehr in Kader als in Nachwuchs | Fund 2; K34 misst nur das Budget |
| K47 | Letzte Runde: Anteil, der in derselben Marktrunde wie das erste Gebot beginnt, je Monat; Stichtage ohne Zusage | ohne Ziel; höchstens 5 % | Fund 3; K39 misst nur das Ergebnis |
| K48 | Vereine mit mehr Spielern als Plätzen nach einem Austausch | 0 (genau) | Fund 6 |
| K49 | Personal ÷ Rahmen am **Saisonende** | höchstens 5 % der Vereine über 105 % | Verdacht Spielraum; K9 misst nur September |
| K50 | Manager: Gehaltsrahmen gegen KI-Vereine gleicher Größe nach dem 15. August; Fenster „Letzte Runde“ je Saison | ohne Ziel | Fund 6, L50 |
| K51 | Abschluss ÷ Basispreis je Stärke und Zahl der Bieter, je Saison | Mittel 0,95–1,05 ab Saison 3 | Verdacht Preis; K1 misst nur je Liga |

K38, K40 und K41 außerdem **je Liga** ausweisen (Fund 4).

## Entscheidungen für Matthias

**Entscheidung 1 – Womit darf der Nachwuchs wachsen? (Fund 1)**
- *Situation:* Übriges Geld geht nach L52 und L53 vor allem in den Nachwuchs.
- *Complication:* Es ist oft Geld für ein Jahr, die Kosten laufen aber bis zu zehn Jahre. Weißwasser zahlt am Ende 780 statt 388 für einen schlechteren Nachwuchs.
- *Solution:* **A** Dauerkosten nur aus dauerhaftem Geld, mit den echten Kosten nach Fertigstellung; Einmalgeld darf Bauten bar bezahlen. **B** Wie heute, aber beim Kürzen bleiben Bauten offen, solange ihre Rate läuft. **C** Nichts ändern und messen.
- *Recommendation:* **A.** Es setzt L13 durch und beseitigt die Ursache. Nachteil: Es bleibt mehr Geld auf dem Konto, die Nutzung des Budgets fällt etwas. B behandelt nur die Folge. C misst einen bekannten Fehler.

**Entscheidung 2 – Welches Ziel verkündet ein Verein, dessen Geld für keines reicht? (Fund 2)**
- *Situation:* Heute gilt das Ziel mit der kleinsten Geldlücke.
- *Complication:* Crimmitschau verspricht das Viertelfinale mit einem Plan unter Klassenerhalt.
- *Solution:* **A** Verkündet wird das höchste Ziel, das zur geplanten Stärke passt; gerechnet wird weiter wie heute. **B** Zusätzlich lassen Absteiger Plätze der Breite bis August offen, damit das neue Geld in den Kader geht. **C** So lassen.
- *Recommendation:* **A jetzt, B erst nach der Messung (K46).** A kostet keine Stärke und macht L35 fair. Nachteil von B: Im August sind die guten Spieler weg.

**Entscheidung 3 – Darf der bisherige Verein in der letzten Runde noch einsteigen? (Fund 5)**
- *Situation:* Neue Angebote sind ausgeschlossen.
- *Complication:* Der Manager erfährt es erst, wenn er nichts mehr tun kann.
- *Solution:* **A** Der bisherige Verein darf immer einsteigen. **B** Eine Woche vorher kommt eine Warnung. **C** So lassen.
- *Recommendation:* **B.** Die Regel bleibt für alle gleich, und frühes Bieten lohnt sich weiter. A gäbe dem bisherigen Verein einen Vorteil, den du bei L49 nicht wolltest.

Fund 3 und die Punkte in Fund 6 sind Fehlerbehebungen ohne Grundsatzfrage.

## Nicht geprüft

- **Sommer Tag für Tag und mehrere Saisons:** nicht durchgespielt, das wäre eine Simulation. Damit unbestätigt: Budgetnutzung 94 % im September, 1,86 Mio. € Verteilung im August, Verhältnis 4,6 / 2,7 / 3,8 zu 1.
- **Warum das Budget von Mai bis August steigt:** offen. Freie Werbeflächen erklären es nur bei Absteigern, bei den übrigen Vereinen gar nicht.
- **Wie oft Fund 1c eintritt** und wie stark Fund 1 den Abstand zwischen Arm und Reich verändert.
- Dynastie über mehrere Jahre, Mäzen in Not, Rückkehrer, U23 und Förderlizenz im Zusammenspiel.
- Fenster und Texte im Browser, Multiplayer, Rechenzeit mit drei Ligen, DEL-Bänder, vollständiges `check:full`.

## Reihenfolge

1. Entscheidungen 1 bis 3.
2. Fund 1, 2 und 3 beheben, je ein Test (Ausbau über zwei Sommer, Absteiger in Liga 3, Frist im Juli); Fund 5 und 6 mit erledigen.
3. K42 bis K51 in die Abdeckungsliste, Bänder freigeben, Messfühler bauen.
4. Lauf S5-L1 auf dem Laptop, nach Rückfrage.
