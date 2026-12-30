# Prüfauftrag: Gegenprüfung vor der Freigabe von T-14 Schicht 6 „Wirtschaft“

Stand 30.12.2026. Für einen Chat, der an Schicht 6 **nicht** mitgearbeitet hat. Leitfrage: **„Was fehlt?“**, nicht „Stimmt das?“.

## Rahmen

- Nur lesen. Kein Code, keine Simulation, keine neuen Zielwerte, kein Deploy. Ergebnis ist ein Dokument.
- Einstieg: `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`. Doku auf `main`; Code auf Zweig **`t14-runde`** (nicht online).
- Im Arbeitsstand eine eigene Zeile eintragen (Art „Doku/Prüfung“, T-14), am Ende austragen. Zeilen anderer Chats nicht anfassen.

## Unterlagen

| Was | Datei |
|---|---|
| Freigabevorlage mit Entscheidungen, offenen Zeilen und Lücken | `docs/t14-schicht6-freigabe.md` |
| Abdeckungsliste und ihre erste Gegenprüfung | `docs/t14-daten/abdeckung-schicht6.md`, `abdeckung-schicht6-pruefung.md` |
| Alle Änderungen: Wert → Stelle → Folge → Kennzahl | `docs/t14-daten/wirkung-schicht6.md` (Abschnitte 11–14 kamen nach der ersten Gegenprüfung dazu) |
| Letzter Lauf | `docs/t14-daten/S6-L2/` (`auswertung.md`, `bericht.md`, `schicht6.md`, `schicht3.md`, `schicht4.md`, `t10.md`, `regression.md`, `strategien.md`) |
| Vorläufer | `docs/t14-daten/S6-L1/`, `S6-L1N/` |

## Fragen

1. **Neue Mechanismen ohne Zeile:** Tribünen tragen ihre Rate selbst, Platzart nach Rückzahlung, Interesse der neuen Liga beim Absteiger (A-150), Vertrauen in der Finanzkrise (A-152). Hat jeder eine Kennzahl oder steht unter „Nicht geprüft“?
2. **Folgen ohne Kennzahl:** Für jeden geänderten Wert der Schicht die Stellen im Code suchen, die ihn lesen oder setzen (`git diff origin/main...origin/t14-runde -- packages apps`). Welche Folge im Spiel sieht kein Bericht?
3. **Abdeckungsliste gegen Bericht:** Hat jede Zeile der Liste in S6-L2 einen Wert? Zeilen ohne Wert, mit zu wenigen Fällen oder ohne Entscheidung auflisten.
4. **Gelb und Rot:** Ist jede gelbe oder rote Zeile in der Freigabevorlage genannt und zugeordnet? Ist ein Vorschlag „annehmen“ zu großzügig?
5. **Grün, aber falsch:** Wo verdeckt ein Mittelwert einzelne Vereine, oder fallen Fälle still heraus (Neulinge, Abgänger in die Regionalliga, Ligawechsel, Verein des Managers)?
6. **Manager gegen KI:** Welche Änderung wirkt auch auf den Manager, wurde aber nur an KI-Vereinen gemessen?
7. **Zusammenspiel:** Welche zwei Änderungen verstärken sich, ohne dass es gemessen ist? Beispiel: mehr Tribünenkredite und mildere Vertrauensstrafe in der Krise.

## Schon bekannt, nicht erneut melden

Alles unter „Entschieden“ und „Nicht geprüft“ der Freigabevorlage; B-66, O-126, O-143, O-144, A-89, B-64.

## Ergebnis

`docs/t14-daten/schicht6-freigabe-pruefung.md` nach `main`: Tabelle „Fund · Fundstelle · warum es zählt · Vorschlag“, getrennt nach **vor der Freigabe klären** und **kann in eine spätere Schicht**. Danach eine Kurzfassung in höchstens zehn Sätzen für Matthias, in einfacher Sprache mit Beispielen.
