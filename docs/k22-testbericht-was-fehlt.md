# K-22 – Bericht des unabhängigen Testchats (27.12.2026)

Auftrag: `k22-testauftrag-was-fehlt.md`. Code `k22-ki` 200f1197, Daten S5-L3 und S5-L5 (Rohdaten, je 4 Welten × 12 Saisons, ohne Saison 1). Zahlen als Liga 1 / 2 / 3. Kein Code geändert, kein Laptop-Lauf.

## Für Matthias: eine Seite

**Kein Freigabe-Stopp.** Kein Absturz, kein verlorenes Geld, keine ungültigen Werte gefunden. 259 K-22-Tests und der Rundreise-Test (Speichern, Laden, Weiterspielen) sind grün.

1. **Funktionieren die Elemente?** Überwiegend ja. Zwei greifen fast nie: Mäzen zahlt fürs Ziel (L31, 4 von 377 Fällen im September) und Torwarttrainer als Kernrolle (L81, kein Verein hat einen). Der Mäzen-Ausgleich (L82) wirkt anders als gedacht.
2. **Ist die Logik stimmig?** Im Großen ja, die Nähte halten. Ein Logikloch: Nach dem Ausgleich hat das Minus für den Finanzplan keine Folge mehr. Ein Verein mit −540 T€ plant danach genau wie einer mit rund 0 €.
3. **Was ist nicht geregelt?** Kein neuer Mäzen nach einem Ausstieg, kein Abgang von freiem Staff, der Spielstil bleibt auch beim Trainerwechsel gleich.
4. **Die vier Findings:** Keines verlangt einen Eingriff vor der Freigabe. Schwache Kader in Liga 2, Verlust in Liga 3 und zwei Drittel der Schere liegen vor allem an der Messung. Die Tore gehören nach Schicht 5.

### Funde nach Schwere

| Nr. | Fund | Beleg Code | Beleg Daten | Folge im Spiel | Kleinster Eingriff | Schwere |
|---|---|---|---|---|---|---|
| F1 | Mäzen-Ausgleich nimmt den Spardruck: getilgt wird nur, was nach dem Ausgleich übrig ist | `clubPlan.ts startCash`, `moneyPlan.ts` (`carry`) | Ergebnis ohne Zuschuss im Ausgleichsjahr −3,1 / −2,4 / +0,2 % vom Umsatz; Vereine im Minus ohne Mäzen +4,0 / +2,7 / +1,8 % (36/31/28 gegen 27/58/128 Fälle) | Mäzenvereine rutschen wieder ins Minus (81 / 71 / 50 %), die Stimmung sinkt, am Ende steigt er aus | Tilgungsrate (34 %) weiter vom Minus **vor** dem Ausgleich rechnen | vor Freigabe klären |
| F2 | KI bittet den Mäzen, ohne zu prüfen, ob er danach aussteigt | `backers.ts aiBackerMonth` | gestellter Fall: Stimmung 22, 100 T€ bekommen, Mäzen weg. Laut B-54 fallen 2 von 7 Ausstiegen in die Saison | 100 T€ gegen einen dauerhaften Geldgeber | KI bittet nur, wenn die Stimmung danach mindestens 20 bleibt | vor Freigabe klären (klein) |
| F3 | A11 „Platz bleibt offen wegen Budget“ ist rot (72,8 %) und fehlt in der Liste der Werte-Entscheidungen | `k22-markt.md`, „Immer vorlegen“ | 72,8 % von 16.777 offenen Plätzen | keine direkte: 98 / 98 / 95 % der Plätze sind am 1. September belegt | Matthias vorlegen; Vorschlag: so lassen | vor Freigabe klären (nur Entscheidung) |
| F4 | Freier Staff verlässt nie die Welt (O-93), K-22 beschleunigt es | `generator.ts ensureStaff` erzeugt neue Leute, statt freie zu nehmen | Welt 2026, zwölf Saisons: freie Leute 68 → 776 in S5-L5, 68 → 490 in S5-L3 (ohne L81) | Staff-Markt wird unübersichtlich; Spielstand rund 1 % größer | Freie ab 65 gehen beim Saisonwechsel in Rente; besser: Stellen zuerst mit Freien besetzen | Schicht 5 |
| F5 | L31 greift fast nie | `clubPlan.ts planClub` (Zuschuss erst ab zwei Stufen) | September 3 / 0 / 1 von 124 / 118 / 135; im Mai 7 von 400 | keine; das Wunschziel enthält das Geld schon (L34) | so lassen, nicht weiter ausbauen | Schicht 5 |
| F6 | Kein neuer Mäzen nach dem Ausstieg | `backer.gone` wird nirgends zurückgesetzt | Mäzenvereine mit Geldgeber je Welt 9,3 → 6,8 in acht Saisons (Ausstiege und Abstiege aus Liga 3); 7 Ausstiege | der Vereinstyp stirbt in langen Spielen langsam aus | Idee fürs Backlog, zusammen mit A-122 | Schicht 5 |
| F7 | Spielstil gehört dem Verein, nicht dem Trainer | `generator.ts` wählt einmal; danach überall `tactics: matchplan.tactics` | 175 von 175 Vereinen spielen nach zwölf Saisons denselben Stil | Trainerwechsel ändert das Spiel nicht; Zufall der Startwelt prägt die Tore je Liga | Idee fürs Backlog (passt zu I-66) | später |
| F8 | Torwarttrainer steht als Kernrolle in den Listen, aber niemand stellt einen ein | `CORE_STAFF_ROLES`, `FIT_ROLES`, `MEDICAL_ROLES` | 0 bei 216 Vereinen in vier Endwelten | keine messbare (Entwicklung nimmt den besten Trainer) | aus den Listen nehmen oder später einstellen lassen | Schicht 5 |

### Was F1 kostet und bringt

| Eingriff | Wirkung | Wechselwirkung | Geprüft |
|---|---|---|---|
| Tilgung vom Minus vor dem Ausgleich | gestellt an fünf Vereinen: Spielerbudget −20 T€ (Liga 3), −65 T€ (Liga 2), rund −143 T€ (Liga 1), also 1,5 bis 3,5 %. Überschlag: Ergebnis Liga 1 im Ausgleichsjahr −3,1 → etwa −1,3 % | Mäzenvereine im Minus etwas schwächer; `planLead` (erwarteter Kontostand) muss mitziehen | gestellte Fälle in einer Kopie, nicht über Jahre |
| so lassen | – | A-122 (vorsichtigerer Vorstand) hilft erst nach dem Ausstieg | – |

**Einschränkung:** Der Vergleich ist nicht ganz fair. Mäzenvereine haben einen mutigeren Vorstand (Untergrenze 0,4 % vom Umsatz statt 4 bis 9 %), und bei ihnen fehlen auch mehr Tickets und Sponsoren als geplant. Im Folgejahr wieder im Minus sind beide Gruppen gleich oft (62 %).
**Empfehlung:** bauen, im nächsten gemeinsamen Lauf messen, kein eigener Lauf.

## Teil 1: Elemente

| Element (Regeln) | Soll | Beleg aus den Daten | Urteil |
|---|---|---|---|
| Einnahmenplan (L13, L20–L23, L42, L65–L67, L71, L79) | Einnahmen treffen, ohne schönzurechnen | Playoff-Tickets 1,00 / 1,04 / 1,01, Boni 0,96 / 0,93 / 0,95 geplant ÷ gebucht; Zuschauer −0,2 / −0,5 / −0,7 % vom Umsatz unter Plan | wirkt |
| Finanzplan, Rücklage (L14, L59–L61, L68) | Konto wie geplant | Konto gegen Plan im Median 0,1 / 0,8 / −0,1 %; Budget am 1. September zu 94,5 / 96,2 / 95,5 % genutzt | wirkt |
| Saisonziel (L10, L34, L35, L55) | bezahlbares Ziel | im August gesenkt 13,5 / 16,7 / 12,1 %, Vertrauensabzug in 83 / 103 / 128 Vereinssaisons | wirkt |
| Geldplan folgt dem Ziel (L75) | nach unten und oben | Ziel höher als im Mai: Budget +3 / +3 / +7 %; niedriger: −4 / −4 / −2 %. Angehobene Ziele werden zu 48 / 50 / 52 % erreicht (gleiche: 61 / 62 / 60 %) und kosten kein Geld | wirkt |
| Platzplan, Kader (L7, L8, L11, L12, L43, L45, L52, L63) | Kader wie geplant | Stärke gegen Plan −0,16 / −0,08 / −0,02; belegte Plätze 98 / 98 / 95 % | wirkt |
| Markt, Gebote (L2, L37, L41, L47–L51, L56) | Wettbewerb ohne Ausreißer | 45 % der Abschlüsse mit mehreren Bietern; über dem doppelten Marktpreis 1,2 / 0,5 / 0,4 % | wirkt |
| Preise, Abgänge (L3–L6, L9, L27, L64, L74) | stabiler Preis | Stärke 9 über die Jahre ×1,06 / 0,96 / 1,17; Vereinslose September 89, Dezember 20 | wirkt |
| Abfindung, Austausch (L25, L26, L30, L36) | nur mit Ersatz | 477 geplant, 290 vollzogen; nie beide Spieler zugleich unter Vertrag | wirkt |
| Verträge, Treue (L13, L73, L76, L77) | mehr Zweijahresverträge, keine Selbsttäuschung | rund die Hälfte mehrjährig; 0 Verstöße gegen Einjahresgeld bei 35.697 Abschlüssen | wirkt |
| Staff (L17, L69, L70, L81) | passt zum Budget | Vereine mit Ersatz am 1. August 68 / 88 / 237; bezahlt ÷ geplant 1,00–1,01; keine Kernrolle neu unbesetzt | wirkt, Nebenfolge F4, F8 |
| Nachwuchs (L54, L72) | sparen nur bei Lücke, Notfall aus der Akademie | Kürzung in 40 Vereinssaisons; 640 Lückenfüller am 1. September | wirkt |
| Bauten, Überschuss (L16, L44, L53, B-52) | nach Lage | 541 Bauten, davon 384 auf Kredit; Geld ohne Verwendung 5,2 / 3,7 / 3,7 % | wirkt |
| Mäzen fürs Ziel (L21, L24, L31) | springt ein, wenn das Ziel fällt | 4 von 377 | **greift fast nie** (F5) |
| Mäzen gleicht aus (L82) | Minus weg, kostet Stimmung | 95 Zahlungen, 29,5 Mio. €; gestellte Fälle rechnen richtig | **wirkt anders als gedacht** (F1) |
| Dynastie (L46) | selten, nur oben | 26 / 0 / 1 Vereinssaisons | wirkt |
| Ersatz für Abgänge (L39, L57) | schnell ersetzen | 7 / 14 / 6 Ersatzfälle im ganzen Lauf; meist ist der Wechselschluss vorbei (39 / 44 / 59) | wirkt, greift selten |
| Auf- und Abstieg (L28, L29, L58, L78) | nur zählen, wer bleibt | 0 ungültige Ligaverträge; Absteiger: Gehälter passen zu 100 / 95,5 % ins neue Budget (Liga 2 / 3) | wirkt |
| Neuer Besen (B-53) | nur nach Entlassung | 61 Vereine mit Amtsantritt am 1. August in den Endwelten, keiner fälschlich als Entlassung gezählt | wirkt |
| Fenster beim Manager (L50, L56) | Hinweis zur rechten Zeit | im Labor spielt kein Mensch | nicht messbar |

Quellen: eigene Auswertung der Rohdaten; Preise, Bieter, Austausche und Quoten aus `S5-L5/k22-geld.md` und `k22-markt.md`.

## Teil 2: Logik

**Fünf Vereine durch ein Jahr (T€):**

| Verein | Mai → September | Ergebnis | Passt es? |
|---|---|---|---|
| reich: Hamburg, Welt 2028, 2032 | Ziel Titel (Dynastie), Budget 10.484 → 11.309, gebunden 7.838 | Rang 3, Konto 4.644 → 7.095 | Ja, aber 3,5 Mio. bleiben ungenutzt: Stärke 12,8 statt geplanter 13,2 |
| arm, mit Mäzen: Kiel, Welt 2028, 2032 | Klassenerhalt, 4.142 → 3.980 | Rang 12, −494, Ausgleich 494, am Ende −230 | F1 |
| Aufsteiger: Bielefeld, Welt 2028, 2032 | Klassenerhalt, 2.006 → 1.952 | Rang 14, Stärke 10,7 bei nötigen 11,3, Konto 1.483 → 1.147 | Ja: Er übernimmt sich nicht, ist aber chancenlos |
| Absteiger: Weißwasser, Welt 2028, 2032 | Titel → Halbfinale, 2.050 → 1.801 | Rang 5, Konto 305 → 540 | Ja, der Geldplan folgt dem Ziel nach unten |
| Mäzen im Minus: Garmisch, Welt 2027, 2032/33 | Pre-Playoffs | −489, Ausgleich, am Ende −1.009; im Jahr darauf Ausgleich 740, am Ende −565 | F1: geplant war +109 |

**Nähte (gestellte Fälle auf einer Welt nach zwölf Saisons):**

| Fall | Ergebnis |
|---|---|
| Mäzen steigt am 1. August aus, Konto im Minus | Kein Ausgleich, Plan ohne sein Geld, Tilgung greift. In Ordnung |
| Minus größer als sein Höchstbetrag | Zahlt den Höchstbetrag, Rest wird getilgt. In Ordnung |
| Speichern und Laden am 30. Mai, 12. Juni, 31. Juli, 1. August, 12. August | Welt danach gleich, keine doppelte Zahlung |
| Trainerwechsel bei Vertragsende | In Ordnung (siehe Neuer Besen) |
| Vereine in der Regionalliga | 0 Spieler unter Vertrag, aber je drei Leute Staff (Teil von F4) |
| Manager-Verein: Ausgleich und Ausstieg | Zahlung, Stimmung und Meldung stimmen. Staff ersetzt die KI bei ihm nicht (Code) |
| Ungültige Werte | 0 in acht Endwelten |

## Teil 3: Lücken

Meine Liste entstand vor dem Lesen von Leitfaden, Wirkungstabelle und Prüfberichten. Einige eurer Entscheidungen kannte ich aus dem Projektgedächtnis. Wirkungstabelle, Testinhalte und Prüfberichte habe ich auch danach nicht durchgearbeitet; Doppelungen sind möglich.

| Lage | Kommt vor? | Vorschlag |
|---|---|---|
| neuer Geldgeber nach Ausstieg | ja (F6) | Backlog |
| Bitte an den Mäzen kurz vor dem Ausstieg | ja (F2) | kleine Prüfung |
| Rente und Abgang für Staff | ja (F4) | Schicht 5 |
| Stil passend zu Trainer oder Kader | ja (F7) | Backlog |
| lange Verletzte ersetzen | in 4 Wochen nur 12 / 5 / 4 % ersetzt | so lassen: Der Kader hat 25 Plätze, kein Verein fiel unter die Mindestbesetzung |
| Aufsteiger bleibt chancenlos | 80 % der Aufsteiger in Liga 1 und 77 % in Liga 2 liegen unter dem Klassenerhalt | bekannt (O-126), Schicht 6 |
| Verträge über den Abstieg hinaus, Abmeldung, Laden im Sommer | geregelt | – |

## Teil 4: Die vier Findings

### 1. Tore und Punkte in Liga 1 (O-128)

*Berichtigt am 27.12.2026 abends: Die erste Fassung ließ rund 0,15 Tore offen, verglich mit dem Schnitt aus acht Welten (5,86 Tore, 11,3 Spieler mit 50+ Punkten) und nannte Schicht 4 deshalb schon über dem Ziel. Auf denselben vier Welten (`basen/schicht4.csv`) waren es 5,77 Tore und 9,75 Spieler, also im Ziel.*

**Ursache: die neuen Spielstile (O-114), auf zwei Wegen.** Der Engine-Code ist seit Schicht 4 gleich. Zerlegung von Saison 2 bis 8 auf denselben vier Welten, Schicht-4-Code gegen S5-L5 (Tore je Spiel, alle Tore samt Verlängerung):

| Anteil | Tore | Beleg |
|---|---|---|
| Die neuen Stile selbst bringen mehr Tore | rund +0,27 (mit Streuung und kleinem Rest) | direkte Probe mit gleichem Code und gleichen Welten, nur Stile getauscht: +0,16 bis +0,20 |
| Schnelle Vereine bleiben jetzt in Liga 1 | +0,19 (Saison 5–8: +0,29) | Vereine mit Stretch in Liga 1: Schicht 4 11 → 5, S5-L5 11 → 9; mit 1-3-1 oder Left Wing Lock 12 → 23 gegen 12 → 16 (vier Welten zusammen) |
| schwächere Torhüter | +0,07 (Saison 5–8: +0,14) | bester Torhüter je Verein in Saison 8: 13,6 gegen 12,8. Verdacht: teurere Torhüter (L64); nicht einzeln geprüft |
| Stürmer | +0,01 | – |
| **zusammen** | **+0,53** | rund 85 % davon kommen von den Stilen |

**Warum fielen die Tore in Schicht 4?** Die alten Stile waren unausgewogen. Gemessen an der Stärke gewann Left Wing Lock 10,6 Prozentpunkte zu oft, Stretch 7,6 zu selten. Stretch bringt je Spiel gut ein Tor mehr. Diese Vereine stiegen nach und nach ab und nahmen die Tore mit: Liga 1 fiel von 6,30 (Saison 1) auf 5,61 (Saison 8). Mit den neuen Stilen liegen alle innerhalb von ±1,7 Punkten, niemand wird aussortiert, die Tore bleiben bei rund 6,5. **Der gute Wert aus Schicht 4 war also eine Folge des Taktikfehlers, den O-114 behoben hat.** Die Kader- und Geldplanung von K-22 ist nicht der Auslöser.

| Eingriff | Stelle | Tore Liga 1 · 50+ | Wechselwirkung | Geprüft | Aufwand |
|---|---|---|---|---|---|
| Torhüter um 0,5 stärker | `SLOT_PLAN.OFFSET.G1`, `SALARY.GOALIE` | Labor 6,15 → 5,98 · 15,8 → 14,0 | holt den verlorenen Torhüteranteil zurück; ob der Markt genug hergibt, ist offen | Wirkung im Labor, der Weg dahin nicht | S–M |
| 2-1-2: Forecheck „normal“ statt „aggressive“ | `TACTIC_STYLES` | Labor 6,15 → 5,97 · 15,8 → 13,8; Saison 6,18 → 6,09 · 17 → 15,8 | Liga 2 / 3 in der Saisonprobe 6,11 → 5,81 und 6,14 → 5,86, dort fehlen dann Scorer; Siegquote des Stils 53 → 51 % | Labor und vier Startwelten × eine Saison | S |
| flachere Eiszeit der Reihen (30/27/24/19) | `LINEUP.SHARES` | Labor 6,15 → 6,13 · 15,8 → 14,8 | ändert alle Ligen, Stärkeformel | Labor | S |
| Stretch mit „cycle“ | `TACTIC_STYLES` | Labor 5,95 · 11,3 | Siegquote des Stils 53 → 58 %, bricht O-114 | Labor | verworfen |
| alte Stile zurück | `TACTIC_STYLES` | 5,77 · 9,75 | Taktik entscheidet wieder zu viel (+10,6 / −7,6 Punkte) | Schicht 4 | verworfen |
| so lassen | – | 6,35 · 16,3 | Tore selbst im Ziel (5,7–6,4) | – | – |

**Empfehlung: für K-22 so lassen, in Schicht 5 mit O-83 lösen, Torhüter zuerst.** Die Stile gelten für alle Ligen; wer sie bremst, nimmt Liga 3 Scorer weg, die dort schon fehlen. Kein einzelner kleiner Eingriff erreicht 3–10. Preis: Die Scorer-Werte sind gegenüber Schicht 4 echt schlechter und bleiben bis dahin rot.

### 2. Schere in Liga 1 (O-127)

*Zerlegung ergänzt am 27.12.2026 abends.*

**Ursache: rund zwei Drittel unten, ein Drittel oben.** Etats, Saison 2–4 gegen die letzten drei: Mitte der Liga +11 %, reichster Verein +18 %, ärmster −2 %. Je Welt schwankt der Anteil stark: In drei Welten kommt die Schere zu 80 bis 99 % von unten, in Welt 2027 zu 74 % von oben.
- **Unten (rund 68 %):** Der ärmste Verein wächst nicht mit, weil es immer ein anderer ist. Früh ist es in 10 von 12 Fällen ein Verein, der seit dem Start in Liga 1 spielt, spät in 9 von 12 ein Aufsteiger im zweiten oder dritten Jahr. Solche Vereine haben Hallen mit rund 5.000 Plätzen (die Vereine der Startwelt rund 9.400) und sind schon zu 97 % ausgelastet. Die Kennzahl nimmt nur das erste Jahr aus. Ab dem vierten Jahr holen sie auf (Etat 8,1 → 11,8 Mio. €).
- **Oben (rund 32 %):** meist Stuttgart, später auch Hamburg. Der reichste Verein nimmt 5,9 Mio. € mehr ein, die Mitte 1,4: Sponsoren +1,7, Boni +1,1, Tickets +0,9, Catering +0,8, Playoffs +0,8, Logen +0,5.
- **Löst K-22 das aus?** Nicht belegbar: In Schicht 4 gab es die Kennzahl nicht.

| Eingriff | Wirkung auf +21 % | Wechselwirkung | Geprüft | Aufwand |
|---|---|---|---|---|
| Kennzahl erst ab dem vierten Jahr in Liga 1 | +4 % (Welten −7, +29, +1, −6) | keine im Spiel; eine Welt bleibt rot | gerechnet | S |
| Logen ganz herausrechnen (Obergrenze jeder Logen-Regel) | +18 % | – | gerechnet | S |
| Sponsorenboni ganz herausrechnen | +18 % | Erfolg würde sich nicht mehr lohnen | gerechnet | – |
| so lassen | +21 % | Abstand 3,1-fach, Ziel höchstens 3,5 | – | – |

**Entschieden (Matthias 27.12.2026, A-127): Platz 2–5 gegen 9–13 nach Geld messen,** alle Vereine der Liga. Liga 1: 1,75 → 1,80, also +3 % (Welten 0, +5, 0, +6), Gehälter −2,5 %; Liga 2 und 3 schrumpfen. Der Reichste (+18 %) und der Ärmste (−4 %) laufen allein auseinander; darüber wacht die Grenze von 3,5.

**Ursprüngliche Empfehlung: so lassen, Kennzahl erst ab dem vierten Jahr.** Der Abstand ist im Ziel. Trade-off: Der Reichste wächst rund 0,5 Mio. € im Jahr. Hielte das an, wäre 3,5 in etwa zehn Jahren erreicht; der lange Lauf am Ende von T-14 muss das zeigen.

### 3. Schwache Kader in Liga 2 (O-129)

**Ursache: vor allem die Messung.** „Stärke für den Klassenerhalt“ ist der Schnitt der letzten Plätze der Liga (`strengthForGoal`). Unter einem Schnitt liegt fast immer mindestens einer. In Liga 2 gab es in 44 Saisons 3-mal keinen, 25-mal einen, 16-mal zwei. Das Ziel „höchstens 1“ liegt also am rechnerischen Minimum.
- **Wer:** gut die Hälfte Aufsteiger, der Rest arme Vereine (Budget 57 % des Ligaschnitts).
- **Wie schwach:** im Median 0,17 Punkte unter der Marke.
- **Steigen sie ab?** 32 % der schwachen, 4 % der übrigen.

| Eingriff | Wirkung | Wechselwirkung | Geprüft | Aufwand |
|---|---|---|---|---|
| Erst ab 0,3 Punkten Abstand zählen | 0,61 / 0,32 / 0,15, grün | keine im Spiel | gerechnet | S |
| Freies Geld (8 % des Budgets) ganz ausgeben | bestenfalls 1,30 → 0,9 | teurere Verträge, weniger Polster | Überschlag | M |
| so lassen | 1,30 | – | – | – |

**Löst K-22 das aus? Nein, soweit messbar.** Schicht-4-Code auf denselben vier Welten, Saison 2–4, gleich gerechnet (Stärke der ersten Spielwoche): 1,33 Vereine, S5-L5 1,42. Ab 0,3 Punkten Abstand 0,50 gegen 0,17.

**Aufteilung der 57 Fälle:** 42 liegen weniger als 0,3 Punkte unter der Marke, davon steigen 29 % ab. 15 liegen weiter darunter, davon steigen 53 % ab; 11 der 15 sind Aufsteiger.

**Ursprüngliche Empfehlung: Messung anpassen (ab 0,3 Punkten Abstand), Spiel so lassen.**

**Entschieden (Matthias 27.12.2026, A-128): ein Maß für total abgehängte Vereine.** Abgehängt ist, wessen Kader im September mindestens 1,0 Stärkepunkte unter dem Schnitt der fünf schwächsten anderen Vereine der Staffel liegt. Ziel: höchstens 25 % der Saisons (gesetzt, kein DEL-Wert). S5-L5 ohne Saison 1, alle Ligen:

| Rückstand | Fälle | am Ende Letzter | Punkte je Spiel | unter 0,7 Punkten |
|---|---|---|---|---|
| 0,2–0,4 | 115 | 17 % | 1,17 | 3 % |
| 0,4–0,6 | 86 | 33 % | 1,07 | 6 % |
| 0,6–0,8 | 43 | 49 % | 1,01 | 5 % |
| 0,8–1,0 | 25 | 40 % | 0,95 | 20 % |
| ab 1,0 | 29 | 59 % | 0,82 | 34 % |

- **Heute:** Liga 1 13 von 44 Saisons (30 %; 14 Vereine, davon 10 Aufsteiger), Liga 2 4 von 44 (9 %), Liga 3 11 von 88 Staffelsaisons (12 %). Liga 1 ist rot; das gehört zu O-126 (Schicht 6).
- **K-22 nicht als Auslöser erkennbar:** Saison 2–4 in Liga 1 mit Schicht-4-Code 2 von 12, S5-L5 3 von 12 (kleine Fallzahl).
- **Grenze des Maßes:** Es sieht nur den Kader. Von 16 Vereinen in Liga 1 unter 0,7 Punkten je Spiel waren 7 nach dem Kader abgehängt. Darum bleibt der Wächter „Schlusslicht ab 0,7 Punkten je Spiel“.

### 4. Verlust in Liga 3 (O-122)

**Ursache: Abbau von Startpolstern, kein Planfehler.**

| Teil | Ergebnis vom Umsatz | Anteil je Welt über elf Saisons |
|---|---|---|
| übrige Vereine 2027–2031 | −1,2 % | −3,5 Mio. € |
| übrige Vereine ab 2032 | +0,3 % | +1,1 Mio. € |
| Neulinge im ersten Jahr | −5,3 % | −1,7 Mio. € |
| Vereine ohne Abschlussbilanz (Abstieg in die Regionalliga) | −6,1 % | −1,5 Mio. € |

Alle zusammen: 2027–2031 −1,7 %, ab 2032 −0,1 % (Welten +0,3, −0,6, 0,0, −0,3). Der Plan selbst rechnet mit −1,2 %; Vereine über der Obergrenze bauen ab (−2,7 %), Vereine im Minus erholen sich (+2,1 %). Die +1,2 % aus Schicht 4 waren das Horten, das K-22 abstellen sollte.

| Eingriff | Wirkung | Wechselwirkung | Geprüft | Aufwand |
|---|---|---|---|---|
| Kennzahl erst ab Saison 7 | −0,1 %, knapp unter 0–2 | keine im Spiel | gerechnet | S |
| Polster über vier statt drei Jahre abbauen (`LEAD.ONE_OFF_YEARS`) | verschiebt den Abbau nur nach hinten | alle Ligen, reiche Vereine horten länger | nur am Code | S |
| so lassen | −0,8 % | – | – | – |

**Empfehlung: so lassen,** Ziel auf „−0,5 bis 2 ab Saison 7“. Trade-off: Die Neulinge verlieren weiter Geld; das gehört zu O-122 in Schicht 5.

**Entschieden (Matthias 27.12.2026, A-129): so, nur für Liga 3 und die Kennzahl „Überschuss vom Umsatz“.** Saison 2–6 bleibt als Zeile ohne Ziel im Bericht. Der „Jahresüberschuss“ (−0,36 % in Liga 3, Ziel 0 bis 2) bleibt unverändert und damit gelb.

## Geprüft ohne Befund

Doppelte Zahlung nach dem Laden · Ausstieg des Mäzens bei Minus · Budgetüberziehung · Mehrjahresverträge aus Einjahresgeld · ungültige Zahlen · Mannschaften ohne Cheftrainer · Spieler bei Regionalligisten.

## Nicht geprüft

- **Oberfläche:** Fenster, Knöpfe und Meldungen im Browser; der Manager-Verein nur in zwei gestellten Fällen, nicht über eine Saison.
- **F1 über mehrere Jahre:** nur gestellt und überschlagen. Kleinster fehlender Lauf: der ohnehin geplante gemeinsame Lauf.
- **Jede Regel einzeln:** L1–L82 sind nach Element gebündelt; nicht jede hat einen eigenen gestellten Fall.
- **Nicht gestellt:** Auf- oder Abstieg im selben Sommer wie Ausgleich oder Staffwechsel, Abmeldung eines Mäzenvereins, Entlassung und Vertragsende innerhalb von 200 Tagen.
- **Tore:** ob L64 (Torhüterpreis) die Torhüter schwächer macht, ist nicht einzeln getrennt. Die Zerlegung reicht bis Saison 8; Unterschiede unter etwa 0,1 Toren können Streuung sein.
- `simlab eichen`, Fingerabdruck, volle Testsuite.

**Eigene Proben:** Spiel-Labor auf den Endwelten (neutraler Zustand, rund 2.900 Spiele je Variante) und viermal vier Startwelten × eine Saison (S4-Code, K-22, K-22 mit alten Stilen, K-22 mit geändertem 2-1-2), dazu für die Tore vier Welten × acht Saisons mit S4-Code und × vier Saisons mit K-22 und alten Stilen, alles in Kopien unter `/tmp`. Der Auftrag nennt „eine Welt, wenige Saisons“; die Proben für die Tore gehen nach Matthias’ Rückfrage darüber hinaus. Unterschiede unter etwa 0,1 Toren sind Zufall.
