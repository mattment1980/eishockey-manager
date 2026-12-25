# K-22 KI-Überarbeitung – dritter Prüfauftrag (Konzept und Umsetzung)

Startprompt für einen **frischen Chat**, der weder am Bau noch an den ersten beiden Prüfungen beteiligt war. Stand: Zweig `k22-ki`, `5eb5547c` oder neuer.

## Auftrag

Die KI der Vereine plant Geld, Kader und Markt nach den Regeln L1–L64. Zwei Probeläufe liegen vor. Prüfe,
**(1) ob das Konzept als Ganzes vernünftig ist, (2) ob L58–L64 so gebaut sind wie beschlossen, (3) was fehlt.** Danach folgt der große Lauf S5-L2 (4 Welten × 12 Saisons).
Frage „Was fehlt?“, nicht „Stimmt das?“. Suche selbst; die Schwerpunkte sind Hinweise, keine Grenze. Prüfe Aussagen des Bau-Chats nach.

## Einstieg

1. `main` und `k22-ki` holen, `CLAUDE.md` und `docs/arbeitsstand.md` lesen, dort eintragen (Art „Doku/Prüfung“, K-22).
2. `docs/ki-ueberarbeitung-leitfaden.md` (auf `k22-ki`), `docs/ki-ueberarbeitung-pruefbericht.md` und `-2.md`.
3. `docs/t14-daten/S5-L1/auswertung.md` (Befunde und Entscheidungen), `docs/t14-daten/S5-L1b/auswertung.md` (aktuelles Ergebnis) samt Berichten daneben.

## Schwerpunkte

1. **Geldverlust, vor allem Liga 3** (wichtigster offener Befund): Übrige Kosten liegen 3 bis 5 % vom Umsatz über dem Plan. Welche Posten fehlen im Finanzplan (`finance/moneyPlan.ts`, `finance/forecast.ts`, `finance/budget.ts`)? Ist der Plan zu optimistisch bei Zuschauern? Reicht die Untergrenze als einziger Puffer (L61)?
2. **Konzept gesamt:** ein Jahr eines reichen, mittleren und armen Vereins sowie eines Auf- und Absteigers durchspielen. Wo widersprechen sich Regeln, wo entscheidet der Verein unvernünftig?
3. **L58–L64 gegen den Code**, je mit Fundstelle. Besonders: Lücke in zwei Stufen decken (L59), Erfolgsprämien und ihre Grenze (L62), Höchstgebot mit Aufrücken und verteilten Alternativen (L63).
4. **Restliche Zuteilungen:** zwei Absteiger in Liga 2 mit je 11, in Liga 3 fünf Vereine ohne Abstieg mit 4 bis 11.
5. **Beschleunigung der Marktrunden** (`updatePlan`, `clubsKey` in `base/update.ts`; genutzt in `market/valuation.ts`, `team/calm.ts`, `club/terms.ts`): Kann ein gemerkter Wert veralten? Ändert jemand über `updatePlan` mehr als den Plan?
6. **Manager gegen KI:** gleiche Regeln, gleiche Informationen, ausnutzbar?
7. **Projektregeln und Abdeckungsliste** `docs/t14-daten/abdeckung-schicht5.md`: Hilfsgrößen, Zahlen in der Logik, doppelte Orte; welche Folge hat keine Kennzahl? Misst S5-L2 alles, was für die Freigabe nötig ist?

## Regeln

- Keine Code-Änderung. Rechnungen am Code und die vorhandenen Testwelten sind erlaubt; **Simulation nur nach Rückfrage bei Matthias, auf seinem Laptop**. Kein Deploy.
- Jeder Fund mit Datei, Beispiel in Zahlen, Umfang, Schwere und Vorschlag. Verdacht getrennt von Belegtem.
- Knapp und einfach. Entscheidungen Matthias einzeln vorlegen (Situation, Complication, Solution, Recommendation).

## Ergebnis

`docs/ki-ueberarbeitung-pruefbericht-3.md` auf `main`: Urteil „bereit für S5-L2: ja/nein“, Funde nach Schwere, Verdacht, was gut ist, nicht geprüft, Reihenfolge. Danach im Arbeitsstand austragen.
