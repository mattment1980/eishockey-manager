# K-22: Restliste bis zur Freigabe

**Online seit 27.12.2026** (Rücksprung `release/v1.58`). Die 18 Werte sind entschieden (`k22-werte-entscheidungen.md`), `check:full` auf dem zusammengeführten Stand war grün. Offen bleibt die gespielte Saison mit echten Entscheidungen; der Rest unten ist Verlauf.

Sammelt alles, was vor der Freigabe von K-22 noch zu tun oder zu entscheiden ist (Matthias 27.12.2026). Drei Quellen: eigene Funde, Lauf S5-L5, unabhängiger Testchat.
Einzelheiten und Status stehen im Backlog (`backlog.csv`), hier nur die Reihenfolge. Neuer Fund: erst Backlog-Kennung, dann eine Zeile hier.

**Ablauf:** Liste füllen → Punkte einzeln mit Matthias entscheiden → gemeinsam bauen → ein Lauf → Freigabe.

**Regel (Matthias 27.12.2026):** Hinein kommt nur, was K-22 selbst verursacht oder die Freigabe verhindert. Alles Übrige geht nach Schicht 5 oder in ein eigenes Paket. Ziel: K-22 sauber abschließen.

## 1 Gebaut auf `k22-ki`, mit S5-L6 gemessen (`t14-daten/S5-L6/auswertung.md`)

| Kennung | Was |
|---|---|
| A-124 | Nach dem Mäzen-Ausgleich tilgt der Verein weiter ein Drittel des ursprünglichen Minus selbst (Matthias 27.12.2026, Testbericht F1) |
| A-125 | KI bittet den Mäzen nur um so viel, dass er nicht aussteigt (Matthias 27.12.2026, Testbericht F2, Variante B) |
| A-126 | Prüfregel A11 zählt nur Plätze, die am 1. September wirklich frei sind; nur Labor (Matthias 27.12.2026, Testbericht F3, Variante B) |
| A-127 | Schere messen als Platz 2–5 gegen 9–13 nach Geld, Grenze 3,5 bleibt als Wächter; nur Labor (Idee Matthias 27.12.2026) |
| A-128 | Abgehängte Vereine messen statt „Kader unter Klassenerhalt“: 1,0 Stärkepunkte unter dem Schnitt der fünf schwächsten anderen, höchstens 25 % der Saisons; nur Labor (Idee Matthias 27.12.2026) |
| A-129 | Überschuss in Liga 3 erst ab Saison 7 werten, Ziel −0,5 bis 2 %, frühere Saisons als Zeile ohne Ziel; nur Labor (Matthias 27.12.2026, Variante A) |

*(A-114 bis A-120 und B-51 bis B-53 sind gebaut und in S5-L5 gemessen)*

## 2 Matthias entscheidet

Aus dem Testbericht ist alles entschieden (Matthias 27.12.2026). Spielwirkung haben nur A-124 und A-125; A-126 bis A-129 ändern nur die Messung. O-128 geht nach Schicht 5 und hält K-22 nicht auf.

**Nächster Schritt:** Abschnitt 6 (A-126 ohne Ziel, Matthias 27.12.2026).

## 3 Mit S5-L5 geprüft

| Kennung | Ergebnis |
|---|---|
| O-124 | Quote 0,96 / 0,93 / 0,95, im Ziel: A-117 wirkt |
| O-125 | Sperren in Liga 3 27 → 18, Jugend bei Gesperrten 6,5 → 1,8: Absturz weg, Rest (14 von 2.376) gehört zu O-122 |
| O-120 | tiefe Saisons 77 → 63, Ausstiege 9 → 7 (richtig gezählt, B-54); Abstürze gleich oft, aber höchstens −9 statt −55 % vom Umsatz |

## 4 Funde aus dem Lauf S5-L5

Auswertung: `t14-daten/S5-L5/auswertung.md`.

- B-53: ungültige Moral nach Trainerwechsel ohne Entlassung (Lauf S5-L4 deshalb wertlos), behoben
- A-121: Prüfregel Zusatzpersonal misst jetzt am Umsatz (Matthias 27.12.), gebaut (`01e98341`, nur Labor)
- B-54: Kennzahl „Mäzen steigt aus“ übersieht Ausstiege am Saisonwechsel, behoben (`b50e0648`, nur Labor)
- O-127: Etats in Liga 1 gehen über die Jahre auseinander, Abstand noch im Ziel → Testchat

## 5 Funde des unabhängigen Testchats

Bericht liegt vor: `k22-testbericht-was-fehlt.md` (kein Freigabe-Stopp). F1 entschieden → A-124, F2 → A-125, F3 → A-126; Finding 1 (O-128) → Schicht 5, Finding 2 (O-127) → A-127, Finding 3 (O-129) → A-128, Finding 4 (O-122) → A-129. Der Testchat ist fertig.

Mitgegeben, weil Matthias die Werte nicht akzeptiert (`k22-werte-entscheidungen.md`): O-128 Tore und Punkte in Liga 1, O-127 Schere in Liga 1, O-129 schwache Kader in Liga 2, O-122 Verlust in Liga 3.

## 6 Vor der Freigabe

- **Im Browser angesehen (27.12.2026, `61f969a8`), keine Fehlermeldungen:** Fenster bei verfallenen Vorverträgen erscheint am Tag der Saisonbilanz; Knopf „Ohne Abfindung ersetzen“ ist ohne stärkeren Neuzugang gesperrt (mit Grund), danach aktiv und wirkt; Ausgleich des Mäzens bei −300 T€ und −3 Mio. € mit richtigen Beträgen in Nachricht, Etatkürzung und Tilgungspfad. B-55 (Text der Geldgeber-Karte) behoben, der Ausgleich hat jetzt ein eigenes Fenster (`71339c47`).
- **Manager-Verein mit Mäzen und Minus durchgespielt** (ohne Eingaben, Sommer und eine Saison): läuft ohne Fehler durch, der Mäzen bleibt. Nicht geprüft: eine Saison mit echten Entscheidungen des Managers.
- Regressionsprüfung gegen die Basis der Schicht 4 (A-89): Tabelle steht in `k22-auftrag-deploy.md` (S5-L5: 146 von 385 Zeilen verschoben, 28 mit schlechterer Ampel; S5-L6: 146 und 18). Entscheidung je Wert: `k22-werte-entscheidungen.md`. Nicht akzeptierte Werte klärt zuerst der Testchat; danach entscheidet Matthias, ob sie die Freigabe aufhalten.
- **Erledigt (27.12.2026, `51c1647a`):** `check:full --save` grün (1.021 Tests), neue Basen für Kennzahlen und Fingerabdruck, Würfeltabelle neu geeicht.
- **Review-Chat fertig (27.12.2026):** Bericht `k22-review.md`, kein Stopp vor dem Deploy. F1 (B-56), F2 (A-130) und F3 (B-57) auf `k22-ki` umgesetzt (`4a2169d4`), `aufbau.md` ergänzt. F4 A-131, F6 A-133, F7 B-58, F8 A-134 nach dem Deploy; F5 A-132 in Schicht 5; F9 A-135 beim Deploy.
- **Offen:** Entscheidung zu den 18 Werten mit schlechterer Ampel (S5-L6); eine gespielte Saison mit echten Entscheidungen; `check:full` noch einmal vor dem Zusammenführen, weil B-56 Code ändert.
- Auftrag für den Deploy: `k22-auftrag-deploy.md`. Er gilt weiter („Weg B“, Matthias 27.12.). Schalter und A-93 erst nach der Freigabe von Schicht 5.

## Nicht mehr in K-22

- **Schicht 5:** O-122 (Liga 3 knapp bei Kasse; Gesamtverlust geklärt), A-122 (vorsichtigerer Vorstand nach dem Ausstieg des Mäzens), O-83 (Topscorer) mit O-128 (Tore und Punkte in Liga 1; Ursache geklärt, Torhüter zuerst), O-99, O-118, O-119 sowie die kleinen Funde O-109, O-110, O-111, O-113
- **Schicht 6:** O-126 (Aufsteiger in Liga 1) mit O-123
- **Später:** A-96, A-97 Testsuite, I-71, I-72 Ideen
- **Schon behoben auf `k22-ki`:** B-50 (Catering-Planung zählt nur noch die Hauptrunde)
