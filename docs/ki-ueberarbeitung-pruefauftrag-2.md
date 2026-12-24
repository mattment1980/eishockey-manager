# K-22 KI-Überarbeitung – zweiter Prüfauftrag (Detailprüfung)

Startprompt für einen **frischen Chat**, der weder am Bau noch an der ersten Prüfung beteiligt war. Stand: Zweig `k22-ki`, `a7e7b2ec` oder neuer.

## Auftrag

Die KI der Vereine plant Geld, Kader und Markt nach neuen Regeln (Leitfaden L1–L53). Ein erster Prüf-Chat hat elf Funde gemeldet, alle sind bearbeitet.
Prüfe, **ob die Regeln so gebaut sind, wie sie beschlossen wurden, ob sie zusammen vernünftig wirken und was fehlt.** Danach folgt der erste Lauf.
Suche selbst; die Schwerpunkte unten sind Hinweise, keine Grenze. Prüfe die Aussagen des Bau-Chats nach, statt sie zu übernehmen.

## Einstieg

1. `main` und den Zweig `k22-ki` holen (ausdrücklich fetchen), `CLAUDE.md` und `docs/arbeitsstand.md` lesen, dort eintragen (Art „Doku/Prüfung“, K-22).
2. `docs/ki-ueberarbeitung-leitfaden.md` (Entscheidungen), `docs/ki-ueberarbeitung-pruefbericht.md` (erste Prüfung), CHANGELOG-Einträge K-22.
3. Code auf `k22-ki`: `core/src/club/` (`clubPlan`, `squadPlan`, `planMarket`, `marketAi`, `endContract`, `surplus`, `candidate`, `bid`, `dynasty`), `core/src/lead/` (`goalRank`, `goal`, `slotPlan`, `squad`),
   `core/src/finance/moneyPlan.ts`, `core/src/market/` (`basePrice`, `pricing`, `offers`, `finalRound`), `data/src/transition.ts`, `config/k22.ts`, Tests `tests/k22-*.test.ts`.

## Schwerpunkte

1. **Regel gegen Code:** jede Entscheidung L1–L53 mit Fundstelle: gebaut, abweichend oder nicht gebaut?
2. **Ganzer Ablauf eines Jahres** für je einen reichen, mittleren und armen Verein sowie einen Auf- und einen Absteiger: Oktober, Saisonende, Sommer, August. Wo entscheidet der Verein unvernünftig?
3. **Neueste Änderungen (noch von niemandem geprüft):** Zielformel und Vertrauensabzug (L34, L35), Austausch im Plan (L30, L36), Mäzen (L31), Nachbessern und Zurückziehen (L37),
   Pflichtplätze ab Juli (L38), Anträge neben der Planung (L39), Trennung der Ebenen (L40), Bietertypen (L41), Sponsoren nach Ligawechsel (L42),
   Kader aus dem Budget (L43–L45), Dynastie (L46), Gebote nach Mehrwert (L47), letzte Runde (L48–L51), Plan mit verfügbaren Spielern (L52), zweite Verteilung im August (L53).
4. **Wechselwirkungen:** Kann ein Austausch Geld verbrauchen, das schon anders verplant ist? Kann der Verein am Ende beide Spieler oder keinen haben? Treiben Bietertypen und Nachbessern die Preise?
5. **Manager gegen KI:** gleiche Regeln, gleiche Informationen? Was sieht der Manager davon, ist es verständlich, lässt es sich ausnutzen?
6. **Projektregeln:** Hilfsgrößen, Zahlen in der Logik, doppelte Orte, Importrichtung, Sonderregeln für eine Liga.
7. **Abdeckungsliste** `docs/t14-daten/abdeckung-schicht5.md`, Zeilen K1–K41: Welche Folge einer Regel hat keine Kennzahl? Frage „Was fehlt?“, nicht „Stimmt das?“.

## Bekannt und offen

- **Schere:** Im gestellten Drei-Ligen-Sommer Gehälter reichster zu ärmstem Verein 4,6 / 2,7 / 3,8 zu 1. Bekannter Nachteil von L45; die Einnahmen oben werden erst nach der Messung angefasst.
- **Budget:** Im Testsommer nutzt eine Liga 94 % (September, nach L53), Ludwigshafen 96 %, Rosenheim 90 %; das Augustgeld geht fast ganz in den Nachwuchs. Der gestellte Drei-Ligen-Sommer (89 / 87 / 92 %) ist noch der Stand vor L47.
- **Auslegungen des Bau-Chats** bei L48 bis L52 stehen im Leitfaden: Vereinslose in der Saison unterschreiben weiter sofort; das Ziel misst weiter am stärksten Spieler der Liga; Restgeld der Dynastie im Verhältnis von „Win now“.
- **Grenze von L52:** Jeder Verein zählt alle verfügbaren Spieler für sich, auch wenn mehrere denselben wollen.
- **Preis bei Stärke 11** steigt um rund 60 % in zehn Jahren, Ursache ungeklärt.
- **Startwelten 2026/7/11:** 3 von 162 Vereinen über 105 % des Rahmens (Ziel: keiner), 18 planen schwächer, als ihr Ziel verlangt (Ziel: höchstens 1 von 14).
- **Auslegungen des Bau-Chats** bei L43 bis L46: Der Puffer entfällt, bevor das Ziel sinkt; Sporträume zahlt der Topf Halle; verlorenes Finale kostet Vertrauen, beendet die Dynastie aber nicht.
- **Mäzen:** In keiner der drei Startwelten zahlt einer von 30. Regelgerecht, weil das Ziel nirgends weit genug fällt?
- **Absteiger planen jetzt eher zu vorsichtig:** Im gestellten Drei-Ligen-Sommer liegt ihr Budget im Mai bei 48 bis 64 % des Budgets vom 1. August, weil freie Werbeflächen im Plan nur mit Abschlag zählen. Bleibt ihr Kader dadurch zu schwach?
- **Mäzen-Anreiz beim Manager:** Bei 9 von 10 Vereinen lohnt ein leeres Konto nicht, bei Kiel gleicht der Mäzen fast alles aus.
- **Verfallende Zielstufe:** Reicht das Geld im August nicht, zahlt der Verein mit Vertrauen (L35). Zu hart, wenn der Manager nichts dafür kann?

## Regeln

- Keine Code-Änderung. Rechnungen am Code, Startwelten und die vorhandenen Testwelten sind erlaubt; **Simulation nur nach Rückfrage bei Matthias, auf seinem Laptop**.
- Jeder Fund mit Datei, Beispiel in Zahlen, Umfang, Schwere und Vorschlag. Verdacht getrennt von Belegtem. Abschnitt „Nicht geprüft“.
- Sprache knapp und einfach. Entscheidungen Matthias einzeln vorlegen (Situation, Complication, Solution, Recommendation).

## Ergebnis

`docs/ki-ueberarbeitung-pruefbericht-2.md` auf `main`: Urteil „bereit für den Lauf: ja/nein“, Funde nach Schwere, Verdacht, was gut ist, nicht geprüft, Reihenfolge. Danach im Arbeitsstand austragen.
