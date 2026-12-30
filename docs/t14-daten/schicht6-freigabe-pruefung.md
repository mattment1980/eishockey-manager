# T-14 Schicht 6 – Gegenprüfung vor der Freigabe („Was fehlt?“)

Stand 30.12.2026, Prüf-Chat (hat an Schicht 6 nicht mitgearbeitet). Auftrag: `docs/t14-pruefauftrag-freigabe-schicht6.md`. Geprüft: Freigabevorlage (`main` 652c33af), Code `t14-runde` c21a7593 gegen `main`, Berichte S6-L2, S6-L1, S6-L1N. Seit dem Laufstand `e1c30471` hat sich nur `lab/analyse.ts` geändert (zwei Ziele); der Lauf passt also zum Code. **Kein Code geändert, kein Lauf.**

**Belegt** = im Bericht nachgezählt · **Gelesen** = nur am Code · **Gerechnet** = Formel aus dem Code von Hand, ohne Lauf. Die Rohdaten liegen auf dem Laptop und wurden nicht geöffnet.

## Fazit

**Kein Fund spricht gegen den Umbau. Die Vorlage ist aber noch nicht vollständig.** Vor der Freigabe fehlen sechs Dinge (V1–V6). Keins davon braucht einen neuen Welt-Lauf: Es reichen Ergänzungen in der Vorlage, eine Auswertung der Rohdaten von S6-L2 und eine kleine Rechnung.

---

## 1 Vor der Freigabe klären

| # | Fund | Fundstelle | Warum es zählt | Vorschlag |
|---|---|---|---|---|
| **V1** | **Die Regression gegen Schicht 5 ist unvollständig wiedergegeben.** 89 von 762 Zeilen sind verschoben, die Vorlage nennt nur 4. Eine fünfte Zeile wechselt von grün auf rot: **Absteiger in Liga 2 in Stufe 2+ 13,6 → 31,8 %** (gesichert, +1,5 bis +34,9). Sie steht dort nur als „Wert“, weil das Ziel inzwischen gestrichen ist (belegt) | `S6-L2/regression.md`, Schicht 5; `CLAUDE.md`, Wirkungsprüfung Punkt 6 | Nach der Regel entscheidet Matthias über jede Verschiebung. Mit dem Einfrieren der Basis Schicht 6 wäre sie danach unsichtbar. O-131 wurde an Liga 3 besprochen, der Sprung liegt in Liga 2 | Tabelle aus Abschnitt 2 in die Vorlage übernehmen, Liga 2 ausdrücklich vorlegen (Entscheidung 1) |
| **V2** | **Tribünen nach einem Abstieg misst keine Zeile.** Die Zeile „Absteiger bauen im Mai für die alte Liga: 0“ zählt nur Kredite für Lizenzauflagen, keine Tribünen. Die Zeile „Mehreinnahme ÷ Rate“ zählt nur Vereine, die danach zwei Saisons in **derselben** Liga blieben (gelesen) | `lab/economy.ts` (`wrong`: nur `kind === 'licence'`), `lab/economyValues.ts` (`standYields`: `a.lv !== b.lv …`); `S6-L2/auswertung.md` Abschnitt 4 | Der gefährliche Fall ist: bauen, absteigen, Rate läuft 15 Jahre weiter. Genau der fällt still heraus. Auch die neue Regel „Interesse der kommenden Liga“ (A-150) hat damit keine Kennzahl. Der Satz „kein Bau für die alte Liga nach einem Abstieg“ gilt nur für Auflagen | Aus den Rohdaten auszählen: Tribünen von Vereinen, die binnen drei Jahren absteigen – Zahl, Rate vom Umsatz, Stufe 2+, Ertrag ÷ Rate. Unter 20 Fällen nur Einzelfälle zeigen |
| **V3** | **Der Ertrag der Tribünen (4,8-fach) zählt doppelt.** Baut ein Verein im Folgejahr noch einmal, wird das neue Geld beiden Tribünen voll angerechnet. Das betrifft 43 von 159 Fällen (Median 7,5); die übrigen 116 haben Median **4,05** (belegt an der Tabelle A24) | `S6-L2/schicht6.md` „Tribünen mit zwei Folgesaisons“, z. B. Ludwigshafen Welt 2033, Saisons 2034 und 2035 | Die Aussage „lohnt sich“ bleibt richtig, die Höhe nicht. Außerdem zählen Tickets und Catering brutto, ohne Mehrkosten und ohne ausgefallenen Zuschauerbonus der Sponsoren | In der Auswertung 4,8 durch „rund 4, brutto“ ersetzen; Formel später je Verein statt je Block rechnen |
| **V4** | **Vertrauen in der Krise (A-152): Zahl der Abzüge und Rückgaben steht in keinem Bericht.** Dazu drei Fälle, die niemand geprüft hat (gelesen): **(a)** Die +5 kommen auch am 1. August, sobald der **neue Plan** trägt, etwa weil der Mäzen das Minus ausgeglichen hat. Der Manager liest dann, er habe „den Verein aus der Krise geführt“. **(b)** Ein neuer Vorstand (Vertrauen auf 50 gesetzt) gibt später 5 Punkte zurück, die er nie abgezogen hat. **(c)** Der neue Hilfetext sagt, in der Krise fielen die monatlichen Abzüge weg. Fällt der Verein von Stufe 2 auf 1, läuft die Krise weiter, der Abzug von 2 Punkten im Monat kommt aber zurück, solange er im Minus steht und den Tilgungspfad verfehlt | `club/leadEscalation.ts` `reviewStages`; `data/transition.ts:512` nach `payRelief`; `lead/trust.ts` `trustResetMonth`; `flow/economy.ts:334–345`; `Finances.tsx:376` | (a) betrifft KI und Manager und ist eine Belohnung ohne Leistung. (b) ist selten (Wechsel an der Spitze 0,00 / 0,04 / 0,00 je Liga und Saison). (c) ist ein falscher Text im Spiel, also derselbe Fehler, den B-61 beheben sollte | Aus den Rohdaten zählen, soweit gespeichert: Krisen, Rückgaben, davon am 1. August. Zu (a) Entscheidung 2, (b) beobachten, (c) Text vor dem Deploy berichtigen |
| **V5** | **Der neue Ticketpreis (`STEEP` 15 → 4) ist nur als Formel geprüft.** Die KI bleibt in der Hauptrunde bei höchstens 118 % des üblichen Preises, dort ändert sich nichts. A38 verlangt die Rechnung **einmal ohne und einmal mit Fanstimmung über eine Saison**; der Test deckt nur „ohne“ ab. A76 (Zuschläge) fehlt ganz (belegt) | `tests/arena/fans-preise-geldgeber.test.ts`; `abdeckung-schicht6.md` A38, A76, E7; `arena/stadium/prices.ts` `priceUpsetMood` | 40 statt 25 € kosten je Heimspiel höchstens rund 1,5 Punkte Fanstimmung. Bei 5 % Rückkehr je Spiel pendelt sie sich überschlägig bis zu 15 Punkte tiefer ein, das sind rund 4 % weniger Nachfrage (gerechnet). Das Leitbild „40 € gehen auf“ hält also wahrscheinlich. Größer ist die zweite Folge: Ohne Stimmung nimmt ein Manager bei dreifachem Andrang je Sitzplatz 29 % mehr ein als eine KI am Preisdeckel, vorher 14 % | Unter „Nicht geprüft“ aufnehmen; Standbild oder Schicht 10 (Entscheidung 3) |
| **V6** | **Beschlossene Prüfzeilen haben keinen Wert und stehen nicht unter „Nicht geprüft“** (belegt). Am wichtigsten: **A31 Referenz** (10 × Meister, Ziel 8–16 Mio. €, laut Liste „hart geprüft wird die Referenz“) und **A16** (Start im Minus führt in die Krise). Vollständige Liste in Abschnitt 3 | Abschnitt 3 | „Grün“ heißt nach der Projektregel: jede Zeile grün oder bewusst ohne Ziel. A16 ist zudem die Zeile, mit der die Schicht das offene Thema aus Schicht 5 (gekippte Vereine, O-117/O-122) beantworten sollte | A16 aus den Rohdaten, A31 als kleine Rechnung nachholen; den Rest in „Nicht geprüft“ aufnehmen (Entscheidung 4) |

**Ergänzungen in der Vorlage ohne eigene Prüfung**
- Der Abschlusslauf sollte das **Excel je Lauf** liefern (A-139), danach A-141. Beides fehlt unter „Wie es weitergeht“.
- Das Ergebnis des **Vergleichs mit und ohne P-23** (T-15) fehlt. Gemessen in S6-L1, 4 Welten, **vor** dem Tribünenumbau: Konto der Reichsten 21,4 gegen 24,7 %, nicht gesichert. Der Abbau des Schalters (A-56) macht einen zweiten Vergleich unmöglich.
- Aus `wirkung-schicht6.md` fehlen unter „Nicht geprüft“: Vertrauensabzug, der über den Sommer schon verblasst ist (12); Kaderplan vom 1. August noch mit alter Sparstufe (9).

---

## 2 Verschiebungen gegen Schicht 5, die die Vorlage nicht nennt

Gleiche vier Welten, Unterschied gesichert. Auswahl der 85 Zeilen ohne schlechtere Ampel laut Bericht:

| Größe | Liga | Schicht 5 | Jetzt | Lesart |
|---|---|---|---|---|
| Absteiger in Stufe 2+ im ersten Jahr | 2 | 13,6 % | **31,8 %** | schlechter; über 10 Welten 30,0 % (110 Fälle). Naheliegend ist die berichtigte Hochrechnung (B-62), belegt ist das nicht |
| Vereinsmonate in Stufe 2+ | 2 | 5,6 % | 7,7 % | gleiche Richtung |
| Geld für Diagnostik, Kurzlager, Klinik je Verein | 1 / 2 | 36 / 33 T€ | 102 / 51 T€ | gewollt (A-90, Preis nach Vereinsgröße), in Liga 1 fast das Dreifache |
| Vereine in Jobgefahr | 3 | 24,3 % | 19,8 % | Vorstand milder, siehe Abschnitt 6 |
| Saisonziel erreicht | 3 | 55,9 % | 60,0 % | gleiche Richtung |
| Konto am Saisonende vom Umsatz (Median) | 3 | 7,4 % | 9,7 % | gesünder |
| Vereine unter ihrer Untergrenze | 2 / 3 | 32,8 / 44,5 % | 24,5 / 34,4 % | gesünder |
| Siegchance bei +3 Stärkepunkten | 3 | 84,0 % | 86,1 % | Engine gesperrt; im Band, Ursache offen |
| Topscorer, Punkte | 1 | 78,1 | 72,7 | im Band |

---

## 3 Abdeckungsliste gegen S6-L2

Zeilen **ohne Wert** in den Berichten von S6-L2. Tests ersetzen den Wert nur, wo die Liste „T“ verlangt.

| Zeile | Ziel laut Liste | Was fehlt |
|---|---|---|
| **A16** Minus führt in die Krise | ohne Ziel, „Richtung muss kleiner werden“ | Vergleich im Minus gestartet gegen übrige (zuletzt 42 gegen 7 %) |
| A18 | ohne Ziel, 0 melden | Vertragsauflösungen in der Notlage; vorhanden sind Verzicht, Notprogramm und die Aufhebungen insgesamt |
| A22 | ohne Ziel | Plätze der Aufsteiger nach sechs Saisons |
| A24, zweite Hälfte | – | geschätzte gegen wirkliche Rückzahlzeit; nicht gebaut (Liste, Abschnitt F), fehlt in der Vorlage |
| **A31 Referenz** | **8–16 Mio. €** | Rechnung mit 10 × Meister; kein Test gefunden |
| **A38 mit Fanstimmung**, **A76** | Band aus E7; ohne Ziel | Standbild (V5) |
| A41 | ohne Ziel | Erlös je Zuschauer, Anteil Eigenbetrieb und Pacht |
| A45, Zusatz | gleich wie Boni | Zuschauerbonus einzeln. Wichtig, weil er bei größerer Halle ausfällt |
| A49 | ohne Ziel, 0 melden | Konzernzuschuss, Spendenaufruf |
| A61 | ohne Ziel | Verträge zum Mindestgehalt; vorhanden ist nur „zugeteilte Jugendspieler“ |
| B11, B16, B20 | V, Standbild | Verhandeln, Eigenbetrieb gegen Pacht, Einschätzung der nächsten Stufe |
| B28 | höchstens zwei Geldmeldungen im Monat | nicht gebaut; A-152 fügt eine Meldung hinzu |

**Zu wenige Fälle oder unsicher:** A17 (51 Fälle, dieselben Vereine kommen mehrfach vor) · zwei Bieter in Liga 3 (Bericht zeigt keine Ampel) · Krisenjahre in Liga 1 (8 Fälle). A7 und A8 stehen ohne Fallzahl im Bericht.

---

## 4 Neue Mechanismen (Frage 1)

| Mechanismus | Kennzahl | Lücke |
|---|---|---|
| Tribüne trägt ihre Rate selbst | gebaut bei voller Halle (77 / 81 / 72 %), Ertrag ÷ Rate, Kreditgrenzen 0 Verstöße | V2, V3 |
| Interesse der neuen Liga beim Absteiger | **keine** | V2 |
| Platzart nach Rückzahlung | Sitzplatzanteil nur von Hand in der Auswertung (45 / 33 / 40 → 66 / 57 / 67 %) | keine Berichtszeile; Stimmung ist als Lücke bekannt. Mittelbar: Heimsiege 56,1 / 56,1 / 55,9 %, im Band |
| Vertrauen in der Krise | nur Jobgefahr und Trainerwechsel | V4 |

---

## 5 Gelb und Rot, Grün mit verdeckten Fällen (Fragen 4 und 5)

**Vollständig:** Alle 16 gelben Zeilen (10 überwacht, 6 nur in `schicht6.md`) stehen in der Vorlage. Die drei roten Zeilen aus dem Lauf sind durch Entscheidungen vom 29./30.12. erledigt.

**„Annehmen“ zu großzügig**

| Zeile | Warum | Vorschlag |
|---|---|---|
| Stärkeabstand Liga 2, −0,34 | Kein Zufall: S6-L1 hatte denselben Wert (−0,34), S6-L1N −0,40. Dazu Spielergehälter Platz 2–5 gegen hinten −13,8 % und Spielerbudget der Liga seit Saison 3 +21,8 % (Liga 1 +10,0, Liga 3 +8,8). Drei Größen in eine Richtung sind nach Regel C6 vorzulegen | statt „annehmen“: Schicht 7, Langzeit Liga 2 |
| Nach tiefem Minus heraus, 56,9 % | „Wenige Fälle“ stimmt, aber der Wert ist seit Schicht 5 gleich (57 %). Die Schicht hat daran nichts geändert | in der Vorlage so sagen |

**Grün oder ohne Ampel, aber mit verdeckten Fällen**

| Zeile | Was verdeckt ist | Beleg |
|---|---|---|
| **Bausumme Dauermeister** 2,55 Mio. € (Ziel ab 2,5) | Median genau an der Grenze: 8 von 17 liegen darunter, z. B. Leverkusen Welt 2026 mit fünf Titeln und 0,7 Mio. €. Verlauf 3,55 → 3,05 → 2,55 (S5-L8, S6-L1, S6-L2; anfangs nur 3 Vereine). Passt zur erwarteten Folge „Geld für Tribünen fehlt beim Prestige“, belegt ist sie nicht | `schicht6.md` A31 |
| **Geldzeilen Liga 3** (A1, A10, Krisenjahre) | 220 von 2.860 Vereinssaisons ohne Abschlussbilanz fehlen ohne Hinweis. Beim „schwächsten Zehntel“ (−7,8 %) sind das vermutlich gerade die Schwächsten. Die Liste verlangt „getrennt ausweisen, nie still weglassen“ | `economyValues.ts` (`closed`), Fallzahl 2.640 gegen 2.860 |
| **Spanne des Geschäftsführers** 84 / 95 / 87 % (Ziel ab 70) | Nach oben offen: Eine beliebig breite Spanne ist immer grün. B-65 hat sie verbreitert, die Breite misst niemand | `leadView.ts` `calcSpread` |
| **Hochrechnung** (B-62) | Der Fehler lag im September (13–18 % vom Umsatz), gemessen wird nur im Januar | `lab/economy.ts` `january` |
| **Tilgung** 2,0 (Ziel ab 0,5) | Median aus Ergebnis ÷ Rate. Bei winzigen Schulden wird der Wert beliebig groß | `economyValues.ts` `keDebt` |
| **Neulinge in Stufe 2+** 7,4 % | gut, aber ungeklärt: In S6-L1 und S6-L1N waren es 17,0 und 15,8 %. Keine Änderung dazwischen zielt auf Neulinge | `ziele.csv` der drei Läufe |

---

## 6 Manager gegen KI und Zusammenspiel (Fragen 6 und 7)

Dass der Manager-Verein nicht im Lauf war, nennt die Vorlage. Es fehlt, **welche** Änderungen ihn treffen:

| Änderung | Folge für den Manager | Ungeprüft |
|---|---|---|
| `STEEP` 4 | darf bei Andrang viel höhere Preise nehmen als die KI | V5 |
| Ziel in der Sparstufe (S8, W3) | Wer spart, bekommt höchstens ein Ziel nach dem echten Kader und verliert dafür kein Vertrauen | Lohnt es sich, absichtlich in Stufe 1 zu rutschen, um ein leichteres Ziel zu bekommen? |
| 8-%-Grenze mit Akademie (W2) | Akademiebau kann neu abgelehnt werden, wenn die Hallenkredite hoch sind | Kein Hinweis neben dem Knopf „Bauen“ in `YouthView.tsx` gefunden, die Ablehnung kommt erst beim Klick |
| Kurzlager nach Vereinsgröße (A-90) | in Liga 1 deutlich teurer, in Liga 3 billiger | nur an der KI gemessen |
| Vertrauen (A-152) | Meldung und +5 ohne eigene Leistung möglich | V4 |

**Was sich verstärkt**

| Zusammen | Wirkung | Zusammen lesen |
|---|---|---|
| **A-152 + S8 + W3** | Alle drei machen den Vorstand milder. In Liga 3 schon sichtbar: Jobgefahr 24,3 → 19,8 %, Ziel erreicht 55,9 → 60,0 %. Noch im Band | Jobgefahr, Trainerwechsel, Ziel erreicht |
| **A-152 + A-150** (Beispiel aus dem Auftrag) | Mehr Vertrauen macht den Vorstand geduldiger (`stance`). Geduld bestimmt die Baulust und die erlaubte Rückzahlzeit. Mildere Krisen führen also zu mehr Tribünen, sobald die Krise vorbei ist. In einer Sparstufe wird weiter nicht gebaut; 60 Vereinsjahre nach Kreditbauten in Liga 3 ohne Stufe 2 | Tribünen von Vereinen mit Krise in den drei Jahren davor |
| **`STEEP` + volle Halle** | Der Manager kann erst teuer verkaufen und mit dem Geld ausbauen. Die KI kann nur ausbauen | Schicht 10 |
| **Tribüne + Abstieg** | Rate läuft 15 Jahre, Umsatz fällt. Höchste Kreditlast in Liga 3 jetzt 13,2 % vom Umsatz (S6-L1 9,3 % bei weniger Welten), über 8 % sind 0,8 % der Vereinssaisons | V2 |

---

## 7 Kann in eine spätere Schicht

| # | Fund | Fundstelle | Warum es zählt | Vorschlag |
|---|---|---|---|---|
| S1 | Liga 2 schließt sich über die Jahre | Abschnitt 5 | drei Größen in eine Richtung | Schicht 7, Langzeit |
| S2 | Dauermeister bauen zu wenig, Median an der Grenze | Abschnitt 5 | Vereinsgelände ist die Geldsenke der Reichen | Schicht 7, nach der Referenzrechnung |
| S3 | Vorstand insgesamt milder | Abschnitt 6 | könnte den Druck aus dem Spiel nehmen | Schicht 7 und 10: drei Größen gemeinsam lesen |
| S4 | Sparstufe als leichteres Ziel nutzbar | Abschnitt 6 | möglicher Trick des Managers | Schicht 10, als Aufgabe für den Testspieler |
| S5 | Messwege: Ertrag je Verein, Breite der Spanne, Hochrechnung im September, Tilgung in Euro, Abgänger als eigene Zeile, Sitzplatzanteil | Abschnitt 5 | sonst bleiben die Zeilen in Schicht 7 zu leicht grün | vor dem ersten Lauf von Schicht 7, zusammen mit A-141 |
| S6 | Neulinge: Halbierung ungeklärt | Abschnitt 5 | gutes Ergebnis ohne bekannte Ursache | im Lauf nach B-66 mitlesen |
| S7 | Akademie: Hinweis auf die Kreditgrenze | Abschnitt 6 | Ablehnung ohne Vorwarnung | P-16 Oberfläche |
| S8 | Neuer Vorstand gibt fremde 5 Punkte zurück | V4 (b) | selten, kleine Wirkung | Kleinigkeiten |

---

## 8 Entscheidungen für Matthias

### Entscheidung 1 – Absteiger in Liga 2
- **Situation:** Im ersten Jahr nach dem Abstieg sind 30 % in Stufe 2 oder höher (Schicht 5: 14 %).
- **Complication:** Besprochen wurde Liga 3. Mit der neuen Basis wäre der Sprung in Liga 2 nicht mehr zu sehen.
- **Solution:** (a) annehmen und als neue Basis einfrieren · (b) vorher Ursache aus den Rohdaten klären · (c) wieder ein Ziel setzen.
- **Recommendation: (a),** mit einem Satz in der Vorlage. Die Stufe warnt seit B-62 richtig, und die Konten sind gesünder als vorher. Trade-off: Die Ursache bleibt vermutet.

### Entscheidung 2 – Vertrauen zurück ohne eigene Leistung
- **Situation:** Am 1. August endet die Krise, sobald der neue Plan trägt; der Vorstand gibt 5 Punkte zurück.
- **Complication:** *Beispiel:* Der Mäzen gleicht das Minus aus, und der Manager wird für seine Sanierung gelobt.
- **Solution:** (a) so lassen · (b) nur den Text neutral fassen („Die Finanzen sind wieder im Plan“) · (c) Rückgabe erst, wenn das Konto ohne Hilfe über der Untergrenze liegt.
- **Recommendation: (b).** Fünf Punkte sind wenig, der Text ist das Störende. (c) wäre eine Regel mehr für einen kleinen Effekt.

### Entscheidung 3 – Ticketpreis des Managers: wann prüfen
- **Situation:** 40 statt 25 € sollen bei großem Andrang aufgehen.
- **Complication:** Der Ärger der Fans ist nicht mitgeprüft; überschlägig ist er klein. Wichtiger: Der Manager bekommt je Platz bis zu 29 % mehr als die KI (vorher 14 %). Der Lauf sagt dazu nichts, weil die KI so hohe Preise nie nimmt.
- **Solution:** (a) jetzt ein Standbild über eine Saison (Umfang klein, kein Welt-Lauf) · (b) erst in Schicht 10, wenn Claude als Manager spielt · (c) ohne Prüfung.
- **Recommendation: (b),** und in der Vorlage unter „Nicht geprüft“ nennen. Ob der Vorsprung zu groß ist, zeigt erst ein gespielter Verein, kein Standbild. Trade-off: Bis dahin ist die Regel ungeprüft online.

### Entscheidung 4 – Prüfzeilen ohne Wert
- **Situation:** Zwölf Einträge der Liste haben in S6-L2 keinen Wert (Abschnitt 3).
- **Complication:** Ohne Vermerk wirkt „grün“ vollständiger, als es ist.
- **Solution:** (a) alle nachholen · (b) A16 und A31 nachholen, V2 mit auszählen, den Rest unter „Nicht geprüft“ · (c) alles nur vermerken.
- **Recommendation: (b).** A16 beantwortet die offene Frage aus Schicht 5, A31 ist eine beschlossene harte Prüfung. Beides geht ohne Welt-Lauf. Trade-off: A38, A76, B11, B16 und B20 bleiben bis Schicht 10 offen.

---

## 9 Nicht geprüft

- Rohdaten von S6-L2; alle Zahlen stammen aus den abgelegten Berichten.
- Oberfläche nur im Code gelesen, nicht im Browser oder am Handy.
- Strategie-Lauf (A68) nur gelesen; die Lücke ist als O-144 bekannt.
- Zielwerte nicht neu bewertet. Die Rechnung zur Fanstimmung (V5) lässt Siege, Fanbetreuung, Ereignisse und den einmaligen Ärger über die Erhöhung (höchstens 8 Punkte) weg.
- Teil B: Für die Zeilen mit „T“ ist nicht einzeln geprüft, ob jede einen eigenen Test hat.
