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
| F1 | Absteiger in Liga 2: Krise mehr als doppelt so häufig | vor Freigabe | offen | offen |
| F2 | 85 weitere Verschiebungen gegen Schicht 5 nicht genannt | vor Freigabe | offen | offen |
| F3 | Tribüne gebaut, dann abgestiegen: misst niemand | vor Freigabe | offen | offen |
| F4 | Ertrag der Tribünen doppelt gezählt | vor Freigabe | offen | offen |
| F5 | Vertrauen zurück ohne eigene Leistung | vor Freigabe | offen | offen |
| F6 | Hilfetext zu den monatlichen Abzügen stimmt nicht | vor Freigabe | offen | offen |
| F7 | Zahl der Krisen, Abzüge und Rückgaben fehlt | vor Freigabe | offen | offen |
| F8 | Ticketpreis: Vorsprung des Managers | vor Freigabe | offen | offen |
| F9 | Start im Minus führt in die Krise (A16): kein Wert | vor Freigabe | offen | offen |
| F10 | Bausumme eines Serienmeisters (A31): Referenz fehlt | vor Freigabe | offen | offen |
| F11 | Übrige Prüfzeilen ohne Wert | vor Freigabe | offen | offen |
| F12 | Lücken in der Freigabevorlage | vor Freigabe | offen | offen |
| F13 | Liga 2 rückt zusammen | später | offen | offen |
| F14 | Dauermeister bauen immer weniger | später | offen | offen |
| F15 | Vorstand insgesamt milder | später | offen | offen |
| F16 | Sparstufe als Trick für ein leichteres Ziel | später | offen | offen |
| F17 | Grüne Zeilen, die zu wenig messen | später | offen | offen |
| F18 | Neulinge: Krisen halbiert, Ursache unbekannt | später | offen | offen |
| F19 | Akademie: Kreditgrenze ohne Vorwarnung | später | offen | offen |
| F20 | Neuer Vorstand gibt fremde Punkte zurück | später | offen | offen |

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
