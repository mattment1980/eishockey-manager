# T-14 Schicht 6 – Funde der Gegenprüfung zum Durchgehen

Arbeitsliste für den Chat „Schicht 6 Umbau“ und Matthias, Stand 30.12.2026. Herkunft, Belege und Zahlen im Zusammenhang: `t14-daten/schicht6-freigabe-pruefung.md`. Code: `t14-runde` c21a7593, Lauf: S6-L2.

## Auftrag an den Bau-Chat

1. **Erst jeden Fund selbst nachprüfen,** am Code und an den Daten. Der Prüf-Chat hat nur Code und abgelegte Berichte gelesen, nicht die Rohdaten auf dem Laptop. Die Funde sind Hinweise, keine Tatsachen: Widerlegen ist ein gutes Ergebnis.
2. **Ergebnis je Fund in die Tabelle unten eintragen:** bestätigt / teilweise / widerlegt / nicht prüfbar, mit Fundstelle oder Zahl.
3. **Danach kurz die Übersicht zeigen** (eine Zeile je Fund) und **Fund für Fund** vorlegen, in der Reihenfolge der Tabelle: Situation → Complication → Solution → Recommendation, mit Beispiel. Immer nur einen Fund, dann auf die Antwort von Matthias warten. Widerlegte Funde nur in der Übersicht nennen.
4. **Lösungen vor dem Vorlegen am Code prüfen.** Eine Frage von Matthias ist keine Freigabe.
5. **Erst alle Funde entscheiden, dann gemeinsam bauen.** Beim Durchgehen kein Code, kein Welt-Lauf, kein Deploy. Vorhandene Rohdaten auswerten ist erlaubt; braucht ein Fund einen Lauf oder ein Standbild, vorher fragen.
6. **Am Ende** Freigabevorlage `t14-schicht6-freigabe.md` ergänzen (auch „Nicht geprüft“), Verschobenes in `backlog.csv` eintragen, dann Freigabe durch Matthias.

## Übersicht

| Nr. | Fund | Art | Nachprüfung | Entscheidung |
|---|---|---|---|---|
| F1 | Absteiger in Liga 2: Krise mehr als doppelt so häufig | vor Freigabe | **bestätigt**, Deutung teilweise: 14 von 44 (S5-L8 6 von 44), 10 Welten 33 von 110. Anstieg schon in S6-L1 (25 %) | **A** (Matthias 30.12.2026): annehmen, in der Vorlage nennen, in Schicht 7 beobachten |
| F2 | 85 weitere Verschiebungen gegen Schicht 5 nicht genannt | vor Freigabe | **teilweise**: 85 Zeilen stimmt; 8 gewollt (Kurzlager), 55 Geld/Kader/Vorstand, 22 Sport. Siegchance +3 Liga 3 **widerlegt**: S5-L8 war der Ausreißer | **A** (Matthias 30.12.2026): annehmen, Tabelle in die Vorlage, neue Basis aus S6-L2 mit zehn Welten; Eigengewächse Liga 3 in Schicht 7 beobachten |
| F3 | Tribüne gebaut, dann abgestiegen: misst niemand | vor Freigabe | **bestätigt** (misst niemand), praktisch harmlos: 4 Fälle, Rate 0,5–1,3 % vom Umsatz | **A** (Matthias 30.12.2026): Beobachtungszeile ohne Ziel im Bericht (Fälle, höchste Rate vom Umsatz, Krisen danach) |
| F4 | Ertrag der Tribünen doppelt gezählt | vor Freigabe | **bestätigt**: 57 statt 43 Fälle mit Folgebau; ohne sie Median 3,8, je Verein gerechnet 4,0 | **A** (Matthias 30.12.2026): `standYields` je Verein mit allen Raten zusammen, Zeile „brutto“; Texte „rund 4, brutto“ |
| F5 | Vertrauen zurück ohne eigene Leistung | vor Freigabe | **teilweise**: kommt vor, aber 9 von 429 Krisenenden | **A** (Matthias 30.12.2026): nur Text neutral („… wieder im Plan. Der Vorstand schöpft wieder Vertrauen.“), 5 Punkte bleiben |
| F6 | Hilfetext zu den monatlichen Abzügen stimmt nicht | vor Freigabe | **bestätigt** am Code, gilt auch für den Abzug unter der Kreditlinie | **B** (Matthias 30.12.2026): in der ganzen Krise keine monatlichen Abzüge, auch nicht in Stufe 1 (`lead.crisis` in `flow/economy.ts`); Test; Wirkung in Schicht 7 ablesen, in der Vorlage unter „Nicht geprüft“ |
| F7 | Zahl der Krisen, Abzüge und Rückgaben fehlt | vor Freigabe | **bestätigt** (steht in keinem Bericht), aus den Rohdaten nachgeholt: je Saison 4,7 Krisen, 3,6 Enden | **A** (Matthias 30.12.2026): Zeilen je Liga ohne Ziel (neue Krisen, beendete, offen); Zahlen in die Vorlage |
| F8 | Ticketpreis: Vorsprung des Managers | vor Freigabe | **teilweise**: Rechnung stimmt, doppelter Andrang kommt bei KI-Vereinen nie vor (Höchstwert 1,75) | **A** (Matthias 30.12.2026): „Nicht geprüft“; Schicht 10: Claude als Manager mit kleiner Halle und Höchstpreisen |
| F9 | Start im Minus führt in die Krise (A16): kein Wert | vor Freigabe | **bestätigt** und nachgeholt: 38,6 gegen 6,7 % (S5-L8 42,4 gegen 7,0) | **A** (Matthias 30.12.2026): Berichtszeile ohne Ziel (Kippen nach Start im Minus gegen übrige); mit „tiefes Minus 56,9 %“ in die Vorlage |
| F10 | Bausumme eines Serienmeisters (A31): Referenz fehlt | vor Freigabe | **bestätigt** und nachgeholt: 13,1–15,8 Mio. € bei 65 % Siegen, im Ziel; bei 75 % Siegen 14,4–18,8 | **A** (Matthias 30.12.2026): fester Test (zehnmal Meister, 65 % Siege, 8–16 Mio. €); Extremfall 75 % (bis 18,8) in die Vorlage |
| F11 | Übrige Prüfzeilen ohne Wert | vor Freigabe | **bestätigt**; A22 und Catering aus A41 aus den Rohdaten nachgeholt | **A** (Matthias 30.12.2026): A18, A22, A24b, A41, A45, A49, A61 (7 Zeilen) jetzt ins Labor, Werte aus Schicht 7; A38, A76, B11, B16, B20, B28 nach Schicht 10; alle mit Grund unter „Nicht geprüft“ |
| F12 | Lücken in der Freigabevorlage | vor Freigabe | **bestätigt**: keiner der Punkte steht in der Vorlage | **A** (Matthias 30.12.2026): alles in die Vorlage; kein neuer Vergleich mit/ohne P-23, T-15 erledigt, A-56 im Aufräumen; Excel (A-139) und A-141 im Aufräumen mit Daten aus S6-L2 |
| F13 | Liga 2 rückt zusammen | später | **bestätigt**, aber nicht neu: Gehälter −16,7 % schon in S5-L8. Abstand sinkt von 1,48 auf 1,00 | **A** (Matthias 30.12.2026): Schicht 7, Backlog-Eintrag und Vorlage |
| F14 | Dauermeister bauen immer weniger | später | **widerlegt** („immer weniger“): gleiche vier Welten 3,0 → 3,0 Mio. €. Die Fallzahl war klein (3, 5, 17) | entfällt (widerlegt) |
| F15 | Vorstand insgesamt milder | später | **teilweise**: Jobgefahr Liga 3 lag schon in S6-L1 bei 19,8 %, also vor A-152; kein weiterer Rückgang | **A** (Matthias 30.12.2026): Schicht 7 (Jobgefahr, Trainerwechsel mit F6) und Schicht 10 (Manager) |
| F16 | Sparstufe als Trick für ein leichteres Ziel | später | **nicht prüfbar** ohne gespielten Manager; Regel am Code bestätigt | **A** (Matthias 30.12.2026): Schicht 10, Claude als Manager spielt den Trick (schwacher Kader und Sparstufe Ende August, danach verstärken) |
| F17 | Grüne Zeilen, die zu wenig messen | später | **teilweise**: 220 Fälle bestätigt, Wirkung klein (−7,0 gegen −7,5 %); Tilgung ohne Kleinschulden 1,9 statt 2,0, widerlegt; Spanne im Januar 13,7 % vom Umsatz | **A** (Matthias 30.12.2026): fünf Messungen jetzt ins Labor (Breite der Spanne, Hochrechnung im September, Tilgung ohne Kleinschulden, Abgänger Liga 3 als eigene Zeile, Sitzplatzanteil), ohne Ziel, ab Schicht 7 |
| F18 | Neulinge: Krisen halbiert, Ursache unbekannt | später | **widerlegt**: gleiche vier Welten 9,8 %, S5-L8 10,7 %; Weltenauswahl und Zufall | entfällt (widerlegt) |
| F19 | Akademie: Kreditgrenze ohne Vorwarnung | später | **bestätigt** am Code: „Bauen“ ist nur bei Transfersperre gesperrt | **A** (Matthias 30.12.2026): Knopf vorab prüfen und Grund zeigen, Muster aus `Venue.tsx` |
| F20 | Neuer Vorstand gibt fremde Punkte zurück | später | **teilweise**: am Code richtig, betrifft aber nur KI-Vereine (der Manager bekommt dort keinen neuen Vorstand) | **A** (Matthias 30.12.2026): so lassen (5 Fälle in 120 Saisons, nur KI) |

## Vor der Freigabe klären

### F1 – Absteiger in Liga 2: Krise mehr als doppelt so häufig
- **Fund:** Im ersten Jahr nach dem Abstieg in Stufe 2 oder höher: 13,6 → 31,8 % (gleiche vier Welten, gesichert); über 10 Welten 30,0 % von 110 Fällen. Die Vorlage nennt es nicht, weil das Ziel gestrichen ist. O-131 wurde an Liga 3 besprochen.
- **Code:** B-62 (`finance/forecast.ts`), `club/leadEscalation.ts` `stageOf`, `reviewStages` am 1. August in `data/transition.ts`.
- **Daten:** `S6-L2/regression.md` (Schicht 5), Zeile „Absteiger“; Rohdaten: Konto, Plan und Monat des Eintritts dieser Absteiger. Frage: echte Not oder nur frühere Warnung?
- **Vorschlag:** annehmen, in der Vorlage nennen.

### F2 – 85 weitere Verschiebungen gegen Schicht 5 nicht genannt
- **Fund:** 89 von 762 Zeilen sind verschoben, die Vorlage nennt 4. Auffällig: Geld für Diagnostik, Kurzlager und Klinik in Liga 1 36 → 102 T€ je Verein; Siegchance bei +3 Stärkepunkten in Liga 3 84,0 → 86,1 %, obwohl die Engine gesperrt ist.
- **Code:** A-90 (`training/camp.ts`); zur Siegchance: hat sich im Zweig etwas geändert, das die Engine speist?
- **Daten:** `S6-L2/regression.md`, alle verschobenen Zeilen sortieren: gewollt / Folge / unerklärt.
- **Vorschlag:** kurze Tabelle in die Vorlage, nur Unerklärtes einzeln besprechen.

### F3 – Tribüne gebaut, dann abgestiegen: misst niemand
- **Fund:** „Absteiger bauen für die alte Liga: 0“ zählt nur Kredite für Lizenzauflagen. „Mehreinnahme ÷ Rate“ zählt nur Vereine, die danach zwei Saisons in derselben Liga bleiben. *Beispiel:* Ein Verein baut auf Kredit, steigt ab und zahlt 15 Jahre weiter – er taucht nirgends auf.
- **Code:** `lab/economy.ts` (`wrong`), `lab/economyValues.ts` (`standYields`); Regel selbst: `club/venueAi.ts` (Interesse der kommenden Liga, Abstiegs-Check).
- **Daten:** Rohdaten: Tribünen mit Abstieg binnen drei Jahren – Zahl, Rate vom Umsatz, Stufe 2+, Ertrag ÷ Rate. Unter 20 Fällen nur Einzelfälle zeigen.
- **Vorschlag:** auszählen; erst danach entscheiden, ob eine Regel oder Zielzeile nötig ist.

### F4 – Ertrag der Tribünen doppelt gezählt
- **Fund:** 4,8-fach ist zu hoch. Baut ein Verein im Folgejahr noch einmal, zählt das neue Geld bei beiden Tribünen voll: 43 von 159 Fällen (Median 7,5), die übrigen 116 haben Median 4,05. Tickets und Catering sind brutto gerechnet.
- **Code:** `lab/economyValues.ts` (`standYields`).
- **Daten:** `S6-L2/schicht6.md`, „Tribünen mit zwei Folgesaisons“, z. B. Ludwigshafen, Welt 2033, Saisons 2034 und 2035.
- **Vorschlag:** in der Auswertung „rund 4, brutto“; Formel je Verein statt je Block.

### F5 – Vertrauen zurück ohne eigene Leistung
- **Fund:** Am 1. August endet die Krise, sobald der neue Plan trägt, auch wenn nur der Mäzen das Minus ausgeglichen hat. Der Manager bekommt 5 Punkte und liest, er habe den Verein aus der Krise geführt.
- **Code:** `flow/economy.ts` (`payRelief`), danach `reviewStages` in `data/transition.ts`; Meldung „Entwarnung“ in `club/leadEscalation.ts`.
- **Daten:** Rohdaten: Anteil der Krisen, die genau am 1. August enden, davon mit Mäzen-Ausgleich.
- **Vorschlag:** nur den Text neutral fassen, z. B. „Die Finanzen sind wieder im Plan“.

### F6 – Hilfetext zu den monatlichen Abzügen stimmt nicht
- **Fund:** Der Text sagt, in der Krise fielen die monatlichen Abzüge weg. Fällt der Verein von Stufe 2 auf 1, läuft die Krise weiter, der Abzug von 2 Punkten im Monat kommt aber zurück, solange er im Minus steht und den Tilgungspfad verfehlt.
- **Code:** `flow/economy.ts` (rund 334–345), `apps/web/src/views/club/Finances.tsx` (rund 376).
- **Daten:** keine nötig.
- **Vorschlag:** Text berichtigen. Mitklären: Ist der doppelte Abzug in Stufe 1 gewollt?

### F7 – Zahl der Krisen, Abzüge und Rückgaben fehlt
- **Fund:** Für A-152 zeigt S6-L2 nur mittelbare Größen (Jobgefahr, Trainerwechsel). Wie oft die Regel greift, steht nirgends.
- **Code:** `lead.crisis`; speichert das Labor Stufe oder Krise je Monat?
- **Daten:** Rohdaten, sonst „nicht prüfbar“.
- **Vorschlag:** auszählen, wenn gespeichert; sonst Zeile für den nächsten Lauf.

### F8 – Ticketpreis: Vorsprung des Managers
- **Fund:** `STEEP` 15 → 4 wirkt in der Hauptrunde fast nur beim Manager, weil die KI bei 118 % des üblichen Preises aufhört. Bei dreifachem Andrang nimmt er je Sitzplatz 29 % mehr ein als eine KI am Deckel, vorher 14 %. Geprüft ist nur die Formel, ohne Ärger der Fans (überschlägig rund 4 % weniger Nachfrage) und ohne Zuschläge (A76).
- **Code:** `arena/stadium/prices.ts`, `club/stadiumPricing.ts`, `arena/stadium/settle.ts`, `tests/arena/fans-preise-geldgeber.test.ts`.
- **Daten:** Rechnung wiederholen. Wie oft gibt es doppelten oder dreifachen Andrang überhaupt?
- **Vorschlag:** unter „Nicht geprüft“ nennen, in Schicht 10 mit Claude als Manager prüfen.

### F9 – Start im Minus führt in die Krise (A16): kein Wert
- **Fund:** Die Zeile beantwortet das offene Thema aus Schicht 5 (gekippte Vereine, O-117/O-122), steht aber in keinem Bericht von S6-L2. Zuletzt 42 gegen 7 %.
- **Daten:** Rohdaten, gleiche Rechnung wie in `S5-L8/auswertung-schicht6.md`.
- **Vorschlag:** nachholen. Dazu ehrlich nennen: „Nach tiefem Minus heraus“ ist mit 56,9 % seit Schicht 5 unverändert.

### F10 – Bausumme eines Serienmeisters (A31): Referenz fehlt
- **Fund:** Die Liste sagt „hart geprüft wird die Referenz“ (10 × Meister, 8–16 Mio. €). Weder Test noch Rechnung gefunden.
- **Code:** Vereinsgelände (`lead/prestige.ts`, `club/groundsAi.ts`), Tests dazu.
- **Vorschlag:** kleine Rechnung ohne Welt-Lauf; zusammen mit F14 lesen.

### F11 – Übrige Prüfzeilen ohne Wert
- **Fund:** Ohne Wert in S6-L2 und nicht unter „Nicht geprüft“: A18, A22, A24 (zweite Hälfte), A38 mit Fanstimmung, A41, A45 (Zuschauerbonus), A49, A61, A76, B11, B16, B20, B28.
- **Daten:** `t14-daten/abdeckung-schicht6.md` gegen die Berichte von S6-L2; prüfen, ob ein Wert unter anderem Namen steht.
- **Vorschlag:** in „Nicht geprüft“ aufnehmen, je Zeile mit Grund.

### F12 – Lücken in der Freigabevorlage
- **Fund:** Es fehlen: Excel im Abschlusslauf (A-139) und danach A-141; Ergebnis mit und ohne P-23 (T-15: Konto der Reichsten 21,4 gegen 24,7 %, nicht gesichert, vor dem Tribünenumbau gemessen); zwei Punkte aus `wirkung-schicht6.md` (Vertrauensabzug verblasst über den Sommer, Kaderplan vom 1. August mit alter Sparstufe).
- **Vorschlag:** ergänzen. Vor dem Abbau des P-23-Schalters (A-56) klären, ob Matthias noch einen Vergleich will.

## Kann in eine spätere Schicht

Hier genügt je Fund: stimmt er, und wohin damit?

| Nr. | Fund | Nachprüfen | Vorschlag |
|---|---|---|---|
| **F13** | Liga 2 rückt zusammen: Stärkeabstand −0,34 (S6-L1 gleich), Spreizung der Gehälter −13,8 %, Spielerbudget seit Saison 3 +21,8 % (Liga 1 +10,0, Liga 3 +8,8). Die Vorlage sagt „annehmen“ | `S6-L2/ziele.csv`, `verlauf.csv`; Verlauf über die Saisons | Schicht 7, Langzeit |
| **F14** | Bausumme der Dauermeister 3,55 → 3,05 → 2,55 Mio. € (Ziel ab 2,5); 8 von 17 liegen darunter | `S6-L2/schicht6.md` A31; Geld in Tribünen statt Gelände? | Schicht 7 |
| **F15** | A-152, S8 und W3 machen den Vorstand gemeinsam milder. Liga 3: Jobgefahr 24,3 → 19,8 %, Ziel erreicht 55,9 → 60,0 %. Mehr Vertrauen macht auch baufreudiger (`stance` in `base/character.ts`) | Code der drei Regeln, `S6-L2/regression.md` | Schicht 7 und 10 |
| **F16** | In einer Sparstufe gilt höchstens ein Ziel nach dem echten Kader, ohne Vertrauensverlust. Lohnt es sich, absichtlich hineinzurutschen? | `lead/goalRank.ts`; Vor- und Nachteile gegenrechnen | Schicht 10 |
| **F17** | Grün, aber zu wenig gemessen: Spanne des Geschäftsführers (Breite fehlt), Hochrechnung nur im Januar, Tilgung bei winzigen Schulden, 220 von 2.860 Vereinssaisons in Liga 3 ohne Abschlussbilanz still weggelassen, Sitzplatzanteil nur von Hand | `lab/economyValues.ts`, `lab/economy.ts`, `club/leadView.ts` | vor Schicht 7, mit A-141 |
| **F18** | Neulinge in Stufe 2+: 17,0 (S6-L1) und 15,8 (S6-L1N) → 7,4 % (S6-L2) ohne erkennbare Ursache | gleiche vier Welten vergleichen: Effekt oder Weltenauswahl? | im Lauf nach B-66 mitlesen |
| **F19** | Der Akademiebau kann an der 8-%-Grenze scheitern; neben dem Knopf „Bauen“ steht kein Hinweis | `views/youth/YouthView.tsx` | P-16 |
| **F20** | Ein neuer Vorstand (Vertrauen auf 50 gesetzt) gibt später 5 Punkte zurück, die er nie abgezogen hat; selten | `lead/trust.ts` `trustResetMonth`, `lead.crisis` | Kleinigkeiten |

## Nachprüfung im Bau-Chat (30.12.2026)

Am Code von `t14-runde` und an den Rohdaten von S5-L8, S6-L1, S6-L1N (je 4 Welten) und S6-L2 (10 Welten); keine Simulation.

- **F1:** Absteiger Liga 2 mit Monaten in Stufe 2+: S5-L8 6 von 44, S6-L1 11 von 44, S6-L2 14 von 44, zehn Welten 33 von 110. Diese 33: Konto zu Beginn im Median 0,3 % vom Umsatz (übrige 11 %), 15 starten im Minus, 10 enden im Minus, 15 stehen mindestens sechs Monate in der Stufe, keiner steigt weiter ab. 20 stehen schon am 1. September in Stufe 2. Welche Regel den Anstieg auslöst (B-62 oder Stufe am 1. August), ist aus den Läufen nicht zu trennen.
- **F2:** Bei 762 Zeilen liegen rund 38 zufällig außerhalb. Siegchance bei +3 in Liga 3: S5-L5 86,5, S5-L6 87,6, S5-L7 86,5, **S5-L8 84,0**, S6-L1 86,2, S6-L2 86,9 %. Im Zweig ist am Ordner `engine` nichts geändert.
- **F3:** 224 Tribünen auf Kredit; Abstieg binnen drei Jahren: 4 Vereine. Einer verschwand in die Regionalliga (Rate 38 T€), die anderen drei zahlen 0,5 / 0,9 / 1,3 % vom Umsatz, keiner im Minus, einer einen Monat in Stufe 2.
- **F4:** 159 Fälle, 57 mit Bau im Folgejahr (Median 7,1), 102 ohne (3,8). Alle Kosten je Verein anteilig: 4,0. Unter 1: 5 Fälle, in beiden Rechnungen.
- **F5:** 429 Krisenenden, 311 zwischen Saisonende und neuem Plan; in 9 davon glich der Mäzen ein Minus aus.
- **F7:** 568 Krisen (je Saison Liga 1/2/3: 1,14 / 1,20 / 2,39) und 429 Enden in 120 Saisons.
- **F8:** Vorsprung des Managers je Sitzplatz ohne Fanstimmung bei Andrang 1,25 / 1,5 / 1,75 / 2 / 3: 1 / 9 / 14 / 18 / 30 %. In den zehn Endwelten haben 5 von 540 Vereinen auf den Sitzplätzen Andrang ab 1,5. Der Verein eines Managers mit kleiner Halle und starkem Team kann darüber liegen.
- **F9:** kippende Vereine, im Minus gestartet gegen übrige: S5-L8 42,4 / 7,0, S6-L1 44,3 / 6,6, S6-L1N 41,0 / 7,8, S6-L2 38,6 / 6,7, zehn Welten 35,4 / 6,8 %.
- **F10:** Zehnmal Meister, immer billigster Punkt zuerst, Geld unbegrenzt, zwei Startvereine.
- **F11:** A22: 17 Aufsteiger, die sechs Saisons in Liga 1 blieben, haben im Median 8 % mehr Plätze. A41: Catering je Besucher rund 9,9 / 6,0 / 3,8 € (Playoffs mitgezählt, deshalb etwas zu hoch). A18: 78-mal kam ein Verein in die Notlage (Liga 1/2/3: 4 / 18 / 56 in 120 Saisons); wie viele Verträge dort aufgelöst wurden, ist nicht getrennt gespeichert. A49: 165 Vereinssaisons mit Zuschuss ohne Mäzen (25 / 42 / 98), Konzern und Spenden nicht trennbar. Nebenbei: `aiCostCuts` (`club/marketRelease.ts`) ist toter Code (sofortiges `return`) → Aufräumen.
- **F13:** Stärkeabstand der vier Reichsten zu den vier Ärmsten in Liga 2 je Saison: 1,48 → 1,17 → 1,05 → 1,00.
