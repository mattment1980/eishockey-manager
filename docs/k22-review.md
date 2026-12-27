# K-22 – Bericht des Review-Chats (27.12.2026)

Auftrag: `k22-review-auftrag.md`. Geprüft: `main` → `k22-ki` (`51c1647a`), Vergleichsbasis `dd3b14bd`. Nur gelesen: kein Code, kein Lauf, kein Deploy. Dateien und Zeilen beziehen sich auf `k22-ki`.

## Für Matthias: eine Seite

**Kein Stopp vor dem Deploy.** Ich habe nichts gefunden, was abstürzt, Geld verliert oder Spielstände beschädigt.

**Drei kleine Punkte vor der Freigabe klären:**

1. **„Weiter“ kann über eine letzte Runde hinweglaufen (F1).** Das Spiel zählt offene Entscheidungen und hält nur an, wenn es **mehr** werden. Beispiel: Für Spieler A hast du die Warnung weggeklickt, für Spieler B liegt dein Angebot vor. Am Montag verschwindet die Warnung für A, und die letzte Runde um B beginnt. Es bleibt bei eins, also hält „Weiter“ nicht an. Das Fenster kommt erst beim nächsten Halt; fällt die Entscheidung vorher, hast du die letzte Gelegenheit verpasst.
2. **Vereine, die Schulden tilgen, können trotzdem bauen (F2).** Beschlossen und dokumentiert ist: Wer tilgt, baut erst nach dem nächsten Saisonwechsel (L83). Im Code gilt das nur für Kredite, nicht für Bauten vom Konto. Die gesparte Rate geht dabei nicht verloren, weil der Bau aus dem übrigen Plangeld kommt. Zu entscheiden ist nur: Sperre auch für Barzahlung, oder Beschreibung anpassen?
3. **Die Geldgeber-Karte begründet falsch (F3).** Zahlt der Mäzen nichts, steht dort „weil euer Geld reicht“, sobald das Konto nicht im Minus ist. Er zahlt aber auch dann nichts, wenn nur eine Zielstufe fehlt (L31) oder die Lücke für ihn zu groß ist. B-55 hat nur den Fall mit Minus behoben.

**Empfehlung:** F1 und F3 noch auf `k22-ki` beheben (beides klein, ohne Wirkung auf die KI-Ligen). Bei F2 die Beschreibung anpassen und das Spiel so lassen: Der Lauf S5-L6 hat genau dieses Verhalten gemessen, eine Änderung bräuchte einen neuen Lauf.

**Größte Lücke:** Niemand hat bisher eine Saison mit echten Entscheidungen des Managers gespielt. Letzte Runde, Aufhebungsvertrag und Jugendspieler ersetzen greifen dort ineinander. Das Labor spielt ohne Manager, F1 wäre dort nie aufgefallen.

## Entschieden (Matthias 27.12.2026)

| Fund | Entscheidung | Umsetzung auf `k22-ki` |
|---|---|---|
| F1 | beheben | „Weiter“ hält an, sobald eine **neue** Entscheidung dabei ist, auch wenn gleichzeitig eine andere wegfällt. Beide Stellen (`flow/matchday.ts advanceToNextEvent`, `data/summerFlow.ts advanceSummerToNext`), dazu ein Test: Warnung für A endet am selben Tag, an dem die letzte Runde um B beginnt |
| F2 | Spiel bleibt, Beschreibung anpassen | L83, `k22-wirkungstabelle-a124-a129.md` und Hinweis an `kmPatronBuild`: Wer tilgt, nimmt keinen Baukredit auf; vom Konto baut er, wenn der Plan Geld übrig hat |
| F3 | Text ändern | `Backers.tsx`: „weil euer Geld reicht“ entfällt, der Mäzen springt erst ein, wenn das Ziel deutlich sinken müsste |

F4 bis F8 bleiben wie eingestuft. Vor dem Deploy außerdem `docs/aufbau.md` um die neuen KI-Dateien ergänzen.

**Startprompt für den Bau-Chat:**

> Der Review-Chat ist fertig. Hol `main` und lies `docs/k22-review.md`, Abschnitt „Entschieden“. Setze F1, F2 und F3 auf `k22-ki` um und ergänze `docs/aufbau.md`. Trag F1 bis F9 mit Kennungen ins Backlog ein. Kein Lauf und kein Deploy ohne mein Ja. Sag mir zuerst kurz, was du vorhast.

## Funde

| Nr. | Fund | Beleg | Folge im Spiel | Kleinster Eingriff | Schwere |
|---|---|---|---|---|---|
| F1 | Halt bei „Weiter“ vergleicht nur die **Anzahl** offener Entscheidungen. Warnungen enden und letzte Runden beginnen am selben Montag | `core/flow/decisions.ts:73`, `core/flow/matchday.ts:526–529`; Ende der Warnung `core/market/finalRound.ts:89–90`; im Sommer ebenso `data/summerFlow.ts:233` | Widerspricht L50 und L56 („Weiter“ hält an). Letzte Runde um einen eigenen Spieler kann verpasst werden | Kennungen statt Anzahl vergleichen: anhalten, sobald eine neue Entscheidung dabei ist. Dazu ein Test, bisher gibt es keinen für `haltCount` | vor Freigabe klären |
| F2 | `fundingFor` sperrt bei Tilgung (`carry > 0`). Die Verwendung des Überschusses prüft die Barzahlung aber vorher selbst und übergeht die Sperre | `core/club/surplus.ts:77–78`, `core/club/venueAi.ts:34`; Aussage in L83, `k22-wirkungstabelle-a124-a129.md` und an `kmPatronBuild` (`data/lab/analyse.ts:132`: „wer tilgt, baut nicht“) | Tilgende Vereine bauen bar, wenn der Plan Geld übrig hat. Kein Verlust der Rate | Entscheiden: Text berichtigen (Empfehlung) oder bei `byRule === null` auch bar nicht bauen, dann mit Lauf | vor Freigabe klären (nur Entscheidung) |
| F3 | Text „weil euer Geld reicht“ hängt nur am Konto (≥ 0), nicht am Grund | `apps/web/src/views/club/Backers.tsx:22`; Regel `core/club/clubPlan.ts:129–143` | Manager hält sein Geld für ausreichend, obwohl das Wunschziel nicht bezahlt ist. Dass der früher feste Zuschuss jetzt meist entfällt, steht nur auf dieser Karte, eine Meldung gibt es nicht | Halbsatz streichen; der folgende Satz als „Er springt erst ein, wenn das Ziel deutlich sinken müsste“ | vor Freigabe klären (klein) |
| F4 | Nach einem Ausgleich kann die Stimmung unter 20 liegen, ohne dass der Mäzen geht (so entschieden, L82). Die Karte sagt weiter „fällt sie unter 20, steigt er aus“ | `core/lead/backers.ts:78–83`, `Backers.tsx:22` | Bittet der Manager dann um Geld, ist der Mäzen sofort weg. Der Hinweis fehlt | Satz auf der Karte: „Jede weitere Bitte wäre jetzt die letzte“ | später |
| F5 | Zusage der Mannschaftsprämie misst an der Untergrenze, nicht am Tilgungspfad | `core/effects/teamBonus.ts:38` (`planEnd < lower`); Regel sonst `planFloor`, `core/lead/stress.ts:73` | Tilgende Vereine sagen die volle Prämie zu, auch wenn ihr Plan unter dem Pfad liegt. Klein: Der Plan rechnet die Prämie mit derselben Regel ein | `planFloor` steht im höheren Bereich `lead`; er müsste nach `base`. Oder als Ausnahme in L83 nennen | Schicht 5 |
| F6 | Formel der Rate steht dreimal: `debtRate`, noch einmal ausgeschrieben in der Sanierungsprüfung und ohne Obergrenze (25 % vom Umsatz) im Sanierungsziel | `core/finance/forecast.ts:206` und `:217`, `data/summerFlow.ts:311` | Heute gleich. Nur bei Schulden über rund 74 % vom Umsatz verlangt das Ziel mehr als die Prüfung (war schon vor K-22 so). Wer den Satz ändert, vergisst leicht eine Stelle | an beiden Stellen `debtRate` mit dem Minus nach dem Ausgleich aufrufen; ändert E2 nicht | später |
| F7 | Drei Anzeigen lesen das Vertragsende noch direkt statt über `endsWithSeason` | `core/season/awards.ts:203`, `core/youth/combine.ts:172`, `core/media/magazine/index.ts:510` | Nach einem Abstieg fehlen Spieler mit Abstiegsklausel bei den Abschieden; der Bedarf im Talentbericht zählt sie noch mit. Nur Darstellung | Helfer einsetzen | später |
| F8 | Alte Zahl neben neuer Stellschraube: `4000` fest, obwohl `AI_MONEY.VALUE_EURO` dafür eingeführt wurde | `data/transition.ts:552`; umgestellt in `leadEscalation.ts`, `marketRelease.ts`, `candidate.ts` | Wer den Wert ändert, trifft die Notlage am Saisonwechsel nicht | Stellschraube einsetzen | später |
| F9 | Zusammenführen: drei Konflikte, alle in der Doku. Im Code keiner | trocken geprüft: `arbeitsstand.md`, `ki-ueberarbeitung-leitfaden.md`, `t14-daten/abdeckung-schicht5.md` | keine | Arbeitsstand von `main`; Leitfaden von `k22-ki`; Abdeckungsliste von Hand | beim Deploy |

## Antworten auf die sieben Fragen

1. **Neu seit dem Testchat.** Plan, Bücher und Vorschau nutzen `debtRate` mit dem Minus vor dem Ausgleich; Prüfung und Sanierungsziel rechnen wie in E2 entschieden, aber mit eigener Formel (F6). `planFloor` gilt für Anträge, Lager, Diagnostik und Auflösungen; offen ist nur die Mannschaftsprämie (F5). Trainerwechsel prüft weiter nur das Konto, wie vor K-22. Die Winter-Aufstockung wäre ein weiterer Weg, ist aber abgeschaltet (`SURPLUS_SPEND.MONTHS` leer). „Mäzen zahlt auch fürs Ziel“: Ausgleich und Zuschuss bleiben zusammen unter dem Höchstbetrag, weil der Ausgleich zuerst abgezogen wird (`clubPlan.ts:108`, `patronRoom`).
2. **Architektur.** 2.066 Importe in `core` nachgezählt: keiner nach oben, keiner am Bereichsindex vorbei. Kein neues `humanClub` und kein neues `'DE'` in `core`, kein Browserzugriff, kein Zufall außerhalb von `Rng`. Doppelte Orte: F6, F8.
3. **Manager-Verein.** Die Regeln gelten wie beschrieben. Meldungen fehlen oder führen in die Irre bei F1, F3, F4.
4. **Spielstand.** `SCHEMA_VERSION` 43 → 45; neue Felder haben Vorgabewerte oder sind optional. Alte Stände und Vorlagen werden abgewiesen, der Hinweis bleibt. Auch umgekehrt: Nach einem Rücksprung auf die alte Version sind neue Stände nicht ladbar.
5. **Schalter.** `k22-aus` lief zuletzt vollständig in S5-L2 (`3025d530`, 26.12.). Seitdem kamen drei Sammelbauten dazu. Der Test setzt den Stand nur und liest Werte, er spielt keine Saison damit. Ob „aus“ heute noch läuft, ist also nicht belegt. Für den Deploy unwichtig, vor einem neuen Vergleichslauf prüfen. Der Kommentar „Aus = Spiel wie vor K-22“ (`config/k22.ts:5`) stimmt nicht; was fest bleibt, steht richtig in `lab/presets.ts`.
6. **Messung.** Siehe nächster Abschnitt.
7. **Doku.** Siehe übernächster Abschnitt.

## Messung: grün, ohne etwas zu beweisen

| Kennzahl oder Regel | Lücke | Vorschlag |
|---|---|---|
| `kmPatronBuild` (A-124) | zählt alle Mäzenvereine, nicht die tilgenden; die August-Bauten fehlen. F2 war so nicht zu sehen | Bauten der Vereine mit `carry > 0`, bar und auf Kredit getrennt |
| Gesparte Rate bleibt gespart (E1, `planFloor`) | keine eigene Zeile. `path` wird aufgezeichnet (`data/lab/run.ts:246`), aber nirgends ausgewertet | Konto am Saisonende gegen `path`, nur tilgende Vereine, ohne Ziel |
| Ausstiege nach einer Bitte, Soll 0 (A-125) | auch grün, wenn niemand bittet. In S5-L6 waren es 15 Bitten über 15 Saisons | Zahl der Bitten in dieselbe Zeile |
| Klausel nach feststehendem Auf- oder Abstieg (L58), Logenmiete (L80), eingespielte Reihe (L76) | keine eigene Zeile im Labor gefunden | unter „Nicht geprüft“ der Schicht 5 aufnehmen |
| Fenster und Meldungen beim Manager (L50, L56, L82) | im Labor nicht messbar | gespielte Saison |

## Doku gegen Code

- `docs/aufbau.md`: Die Karte nennt keine der neuen Dateien, auch nicht `clubPlan`, `planMarket`, `surplus`, `slotPlan`, `moneyPlan`, `basePrice`, `finalRound`. **Vor dem Deploy ergänzen**, sonst findet der nächste Chat den Kern der KI nicht.
- `docs/parameter.md`: Es fehlen `ST.PLAN_SPORT_SHARE` (L71) und `BOOKS.AI_MONTHS_SEASONS`.
- Leitfaden: Die Schritte 1 bis 4 stehen noch auf „nicht simuliert“; „Abgang gestaffelt von November bis Januar“ ist durch L74 überholt; L83 siehe F2.
- `CHANGELOG.md`: Sammelbau 3 und 4 stehen auf „noch nicht simuliert“; S5-L5 und S5-L6 sind gelaufen.
- `docs/uebergabe.md`: `SCHEMA_VERSION` 43, beim Deploy auf 45.

## Geprüft ohne Befund

- Reihenfolge am 1. August: Stimmung des Mäzens → Meldung → Ausgleich → Plan. Betrag in der Meldung und auf dem Konto folgen derselben Rechnung; doppelte Zahlung ist durch die Saison am Ausgleich ausgeschlossen
- Austausch: Der alte Vertrag endet erst nach der Zusage des Neuen; reicht das Geld nicht, bleibt er bestehen
- Aufhebungsvertrag und Jugendspieler ersetzen: prüfen den eigenen Spieler, die Deckung und die Mindestbesetzung selbst
- Verfallene Vorverträge: werden zur Saisonbilanz gelöst, bevor der Markt weiterläuft
- Letzte Runde: verdeckte Gebote binden das Geld sofort und gelten erst am Stichtag
- Paket in der Vorstandssitzung bei einer Dynastie: „Kontinuität“ bleibt wählbar
- Laden: besetzt keine gestrichenen Zusatzstellen neu

## Nicht geprüft

- **Eine Saison mit echten Entscheidungen des Managers.** Vorschlag vor dem Deploy, rund um November bis Februar und Mai bis August: zwei auslaufende Verträge, eine Warnung wegklicken, ein Aufhebungsvertrag, ein Mäzenverein mit leichtem Minus
- Tests, `check:full` und Läufe: Ergebnisse vom Bau-Chat übernommen, nicht wiederholt
- F1 bis F9 sind am Code gelesen, nicht nachgespielt
- Labor-Code (`data/lab`, `scripts`) nur gezielt zu den Kennzahlen gelesen, neue Tests nicht durchgesehen
- Rechenzeit und Größe des Spielstands auf dem Handy: Kostenarten und Monatsbücher gibt es jetzt für alle Vereine (laut Kommentar in `config/economy.ts` rund 1 MB je Saison, drei Saisons)

## Vorgehen dieses Chats

Zuerst der Code-Unterschied in `core`, `data`, `schema` und `apps` mit eigener Lückenliste, danach Leitfaden, Reste, Testbericht, Wirkungstabelle und S5-L6. Einige Entscheidungen kannte ich aus Commit-Titeln und Kommentaren vorher. Entscheidungen von Matthias habe ich nicht neu aufgemacht. Die Funde stehen noch nicht im Backlog.
