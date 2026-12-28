# Prüfauftrag: Gegenprüfung vor S5-L7 (T-14 Schicht 5)

Für einen **frisch gestarteten Chat**, der an Schicht 5 nicht mitgebaut hat. Leitfrage: **„Was fehlt?“**, nicht „Stimmt das?“. Es geht um das, was der eine Lauf S5-L7 (4 Welten × 12 Saisons) sehen muss, denn danach wird Schicht 5 freigegeben.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen, `CLAUDE.md` und `docs/arbeitsstand.md` lesen, eintragen (Prüfung, T-14), nach `main`.
2. Lesen: `docs/t14-schicht5-plan.md` (Abschnitt „Gilt seit“), `docs/t14-daten/abdeckung-schicht5.md` (besonders der letzte Abschnitt „S5-L7“), `docs/t14-daten/S5-krisen/analyse.md`, `docs/k22-werte-entscheidungen.md`.
3. Code nur lesen, Zweig **`t14-s5`**: `git diff 23cf29c1..origin/t14-s5 -- packages apps tests` zeigt alles, was seit dem Deploy von K-22 neu ist.

## Was du prüfst

1. **Fehlende Folgen:** Suche für jede geänderte Regel und jeden geänderten Wert alle Stellen, die ihn lesen oder setzen. Welche Folge im Spiel fehlt in der Wirkungstabelle?
2. **Fehlende Kennzahlen:** Drei Zeilen haben keine eigene Kennzahl (Absage der Trainer, Vorstand ohne Mäzen, Förderspieler). Reicht das? Was würde ein Fehler dort anrichten, und fiele er im Lauf auf?
3. **Neue Messzeilen:** Misst `crisisAfter` (`packages/data/src/lab/analyse.ts`), was das Ziel sagt? Zeitpunkt, Zähler, Nenner, Auf- und Absteiger, Vereine in der Regionalliga, letzte Saison. Ebenso „Aufträge erfüllt“ und die Zählung der Ausstiegsklausel.
4. **O-130:** Die Ursache (junger Ausländer mit Ausstiegsklausel) ist durch Ausschluss am Code gefunden, nicht am Fall nachgespielt. Gibt es einen anderen Weg, auf dem ein Talent mit fünf Sternen verschwindet?
5. **Wechselwirkungen:** Was tun die Änderungen zusammen, vor allem beim Geld in Liga 3 (mehr Trainerwechsel bis zur Kreditlinie, freigegebene Anträge, eine Reserve) und beim Vertrauen (mehr Euphorie?)?
6. **Kann ein Fehler grün aussehen?** Zum Beispiel, weil ein Mittelwert über alle Ligen eine schlechte Liga verdeckt.
7. **Reicht ein Lauf mit 4 × 12?** Welche Zeile hat zu wenige Fälle für ein Urteil?

## Grenzen

- Keine neuen Themen und keine neuen Ziele. Nenne nur, was für die Freigabe zählt oder beim Spielen auffällt; höchstens zehn Funde.
- Keine Simulation. Tests im Repo darfst du laufen lassen. Kein Code, kein Push auf `t14-s5`, kein Deploy. Doku darf nach `main`.

## Ergebnis

`docs/t14-daten/S5-L7-pruefung.md` nach `main`, höchstens zwei Seiten:
- **Vor dem Lauf beheben:** Fundstelle (Datei, Zeile), was fehlt, Beispiel, Vorschlag.
- **Kann warten:** eine Zeile je Fund.
- **Nicht geprüft**, mit Grund.
- **Fazit in einem Satz:** bereit für S5-L7 oder nicht?

Danach austragen und Matthias kurz berichten (Deutsch, einfach, mit Beispiel).
