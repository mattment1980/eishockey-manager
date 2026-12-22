# Lauf 3 – ohne und mit KI-Eingriffen (T-14 S3 Punkt 5, 22.12.2026)

Laptop 10:02–11:12, Code `t14-runde` 875d84d, 8 Welten (2026–2033) × 8 Saisons.

## Gültigkeit
- **Ohne KI: gültig**, alle Dauerprüfungen ohne Befund – vollständige Baseline mit E3.50 und E3.53 (Kapitän, Definition der Unruhestifter).
- **Mit KI: nur die Saisons 2027–2029 verwendbar.** Ein Fehler in der neuen Trainerregel (E3.53, „Neuer Besen“ wirkt Jahre später erneut, nach drei Jahren mit ungültiger Moral) verfälscht alle Welten, frühestens ab Saisonstart 2030. Behoben in ab9e01d. Vor 2030 kann der Vertrauensvorschuss vereinzelt doppelt gewirkt haben; Zahl unbekannt.
- `bericht.md`, `p25.md`, `t10.md`, `schicht3.md` enthalten für den Stand mit KI die verfälschten Saisons: **Spalten mit KI dort nicht verwenden.**

## Ergebnis 2027–2029 (vorläufig), Liga 1/2/3

| | ohne KI | mit KI | Ziel | Urteil |
|---|---|---|---|---|
| Ruhe Ø | 15/8/3 | 25/19/14 | höchstens 5 neben der Baseline | verfehlt (+10/+11/+11) |
| Fanstimmung Ø | 54/54/51 | 62/61/59 | – | Hauptgrund |
| Vertrauen Ø | 65/60/57 | 66/61/60 | – | kaum verändert |
| kippende Vereine je 14 und Saison | 1,1/1,0/1,6 | 0,0/0,2/0,5 | 1–2 | verfehlt |
| Vereine mit Euphorie je 14 | 3,9/2,8/2,2 | 5,8/4,0/3,1 | – | mehr |
| Euphorie ab 40 / 60 Spielwochen | 8/4 % | 14/7 % | 10/5 % | verfehlt |
| Krise in % der Vereins-Saisons: gut / mittel / schwach geführt | 8/9/10 | 1,8/2,6/1,6 | gut deutlich besser | kein Unterschied |
| erholt zum Saisonstart | 14 % (100 Fälle) | 12 % (17 Fälle) | 70 % | zu wenige Fälle |
| Trainerwechsel je Liga und Saison | – | 1,5/2,4/2,4 | erwartet 1–4 | wie erwartet |

Ohne KI über alle 7 gezählten Saisons: Ruhe 15/9/2, kippend 1,0/1,2/1,8, erholt 16 % (214 Fälle), Euphorie ab 40/60 Wochen 10/4 %, Krise 4/1 %. „Erholt“ hier vor dem 1. Spieltag gemessen, in `hochphasen.ts` in der ersten Spielwoche; die 35 % dort sind nicht vergleichbar.

Trennungen von Unruhestiftern 0,1 je Liga und Saison, Kapitänswechsel 0,4–0,7, Ehrungen 0–0,2, Benefizspiele/Kindertage 1,5–3,5.

## Nicht geprüft
Vollvergleich aller Zielzeilen für den Stand mit KI (erst nach einem neuen Lauf); Wirkung einzelner Maßnahmen; Abfindungen im Sommer.
