# K-22: Restliste bis zur Freigabe

Sammelt alles, was vor der Freigabe von K-22 noch zu tun oder zu entscheiden ist (Matthias 27.12.2026). Drei Quellen: eigene Funde, Lauf S5-L5, unabhängiger Testchat.
Einzelheiten und Status stehen im Backlog (`backlog.csv`), hier nur die Reihenfolge. Neuer Fund: erst Backlog-Kennung, dann eine Zeile hier.

**Ablauf:** Liste füllen → Punkte einzeln mit Matthias entscheiden → gemeinsam bauen → ein Lauf → Freigabe.

**Regel (Matthias 27.12.2026):** Hinein kommt nur, was K-22 selbst verursacht oder die Freigabe verhindert. Alles Übrige geht nach Schicht 5 oder in ein eigenes Paket. Ziel: K-22 sauber abschließen.

## 1 Entschieden, noch zu bauen

*(zurzeit nichts; A-114 bis A-120 und B-51 bis B-53 sind gebaut und in S5-L5 gemessen)*

## 2 Matthias entscheidet

| Kennung | Frage | Empfehlung |
|---|---|---|
| O-120 | Mäzene zahlen öfter und mehr als überschlagen (29,5 statt 10 Mio.), zwei Drittel der Vereine stehen danach wieder im Minus | so lassen. Offen: Soll der Vorstand nach dem Ausstieg vorsichtiger werden („abwägend“ statt „risikofreudig“)? Empfehlung: ja, in Schicht 5 |
| A-121 | Prüfregel Zusatzpersonal rot, obwohl die Summe stimmt | Abweichung am Umsatz messen (über 1 %, höchstens 5 % der Vereine) |

## 3 Mit S5-L5 geprüft

| Kennung | Ergebnis |
|---|---|
| O-124 | Quote 0,96 / 0,93 / 0,95, im Ziel: A-117 wirkt |
| O-125 | Sperren in Liga 3 27 → 18, Jugend bei Gesperrten 6,5 → 1,8: Absturz weg, Rest (14 von 2.376) gehört zu O-122 |
| O-120 | tiefe Saisons 77 → 63, Ausstiege 9 → 7 (richtig gezählt, B-54); Abstürze gleich oft, aber höchstens −9 statt −55 % vom Umsatz |

## 4 Funde aus dem Lauf S5-L5

Auswertung: `t14-daten/S5-L5/auswertung.md`.

- B-53: ungültige Moral nach Trainerwechsel ohne Entlassung (Lauf S5-L4 deshalb wertlos), behoben
- A-121: siehe Abschnitt 2
- B-54: Kennzahl „Mäzen steigt aus“ übersieht Ausstiege am Saisonwechsel, noch zu beheben (nur Labor)
- O-127: Etats in Liga 1 gehen über die Jahre auseinander, Abstand noch im Ziel → Schicht 5

## 5 Funde des unabhängigen Testchats

*(offen; Auftrag: `k22-testauftrag-was-fehlt.md`)*

## 6 Vor der Freigabe

- Im Browser ansehen: Fenster bei verfallenen Vorverträgen, Knopf „Ohne Abfindung ersetzen“, Meldung „Mäzen gleicht das Minus aus“.
- Manager-Verein durchspielen, auch mit Mäzen und Konto im Minus.
- Regressionsprüfung gegen die Basis der Schicht 4 (A-89): Tabelle steht in `k22-auftrag-deploy.md` (S5-L5: 146 von 385 Zeilen verschoben, 28 mit schlechterer Ampel). Die Verschiebungen gehen bewusst offen online, Klärung nach Schicht 5.
- Volle Testsuite grün, `simlab eichen`, Fingerabdruck-Basis neu.
- Auftrag für den Deploy: `k22-auftrag-deploy.md`. Er gilt weiter („Weg B“, Matthias 27.12.). Schalter und A-93 erst nach der Freigabe von Schicht 5.

## Nicht mehr in K-22

- **Schicht 5:** O-122 (Liga 3 knapp bei Kasse), O-127 (Etats Liga 1), O-83 (Topscorer), O-99, O-118, O-119 sowie die kleinen Funde O-109, O-110, O-111, O-113
- **Schicht 6:** O-126 (Aufsteiger in Liga 1) mit O-123
- **Später:** A-96, A-97 Testsuite, I-71, I-72 Ideen
- **Schon behoben auf `k22-ki`:** B-50 (Catering-Planung zählt nur noch die Hauptrunde)
