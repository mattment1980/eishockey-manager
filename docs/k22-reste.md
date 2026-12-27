# K-22: Restliste bis zur Freigabe

Sammelt alles, was vor der Freigabe von K-22 noch zu tun oder zu entscheiden ist (Matthias 27.12.2026). Drei Quellen: eigene Funde, Lauf S5-L5, unabhängiger Testchat.
Einzelheiten und Status stehen im Backlog (`backlog.csv`), hier nur die Reihenfolge. Neuer Fund: erst Backlog-Kennung, dann eine Zeile hier.

**Ablauf:** Liste füllen → Punkte einzeln mit Matthias entscheiden → gemeinsam bauen → ein Lauf → Freigabe.

**Regel (Matthias 27.12.2026):** Hinein kommt nur, was K-22 selbst verursacht oder die Freigabe verhindert. Alles Übrige geht nach Schicht 5 oder in ein eigenes Paket. Ziel: K-22 sauber abschließen.

## 1 Entschieden, noch zu bauen

| Kennung | Was | Quelle |
|---|---|---|
| – | B-52 und B-53 sind gebaut (`c8464ce5`) und werden in S5-L5 gemessen | |

## 2 Matthias entscheidet

*(zurzeit nichts)*

## 3 Mit S5-L5 prüfen, dann schließen

| Kennung | Was | Auf die Liste nur, wenn |
|---|---|---|
| O-120 | tiefe Saisons, Abstürze in Liga 3, Ausstiege der Mäzene | A-115 oder A-116 schaden oder nicht wirken |
| O-124 | Quote der Sponsorenboni | A-117 nicht wirkt |
| O-125 | gesperrte Vereine, die nur mit Jugendspielern auffüllen | der Absturz durch A-100 bleibt |

## 4 Funde aus dem Lauf S5-L5

- B-53: ungültige Moral nach Trainerwechsel ohne Entlassung (Lauf S5-L4 deshalb wertlos), behoben
- *(Auswertung von S5-L5 offen)*

## 5 Funde des unabhängigen Testchats

*(offen; Frage „Was fehlt?“, nicht „Stimmt das?“)*

## 6 Vor der Freigabe

- Im Browser ansehen: Fenster bei verfallenen Vorverträgen, Knopf „Ohne Abfindung ersetzen“, Meldung „Mäzen gleicht das Minus aus“.
- Manager-Verein durchspielen, auch mit Mäzen und Konto im Minus.
- Regressionsprüfung gegen die Basis der Schicht 4 (A-89): Tabelle mit den Zahlen aus S5-L5 erneuern (S5-L3: 142 von 385 Zeilen verschoben, 33 mit schlechterer Ampel). Die Verschiebungen gehen bewusst offen online, Klärung nach Schicht 5.
- Volle Testsuite grün, `simlab eichen`, Fingerabdruck-Basis neu.
- Auftrag für den Deploy: `k22-auftrag-deploy.md`. Er gilt weiter („Weg B“, Matthias 27.12.). Schalter und A-93 erst nach der Freigabe von Schicht 5.

## Nicht mehr in K-22

- **Schicht 5:** O-122 (Liga 3 knapp bei Kasse), O-83 (Topscorer), O-99, O-118, O-119 sowie die kleinen Funde O-109, O-110, O-111, O-113
- **Schicht 6:** O-126 (Aufsteiger in Liga 1) mit O-123
- **Später:** A-96, A-97 Testsuite, I-71, I-72 Ideen
- **Schon behoben auf `k22-ki`:** B-50 (Catering-Planung zählt nur noch die Hauptrunde)
