# K-22: Restliste bis zur Freigabe

Sammelt alles, was vor der Freigabe von K-22 noch zu tun oder zu entscheiden ist (Matthias 27.12.2026). Drei Quellen: eigene Funde, Lauf S5-L4, unabhängiger Testchat.
Einzelheiten und Status stehen im Backlog (`backlog.csv`), hier nur die Reihenfolge. Neuer Fund: erst Backlog-Kennung, dann eine Zeile hier.

**Ablauf:** Liste füllen → Punkte einzeln mit Matthias entscheiden → gemeinsam bauen → ein Lauf → Freigabe.

**Was gehört hinein (Vorschlag, Matthias entscheidet):** nur Fehler, die K-22 verursacht oder die die Freigabe verhindern. Alles Übrige geht nach Schicht 5 oder in ein eigenes Paket, wie im Deploy-Auftrag festgelegt.

## 1 Entschieden, noch zu bauen

| Kennung | Was | Quelle |
|---|---|---|
| B-52 | Beim Verteilen des Überschusses die neuen Abfindungen mitzählen (`club/surplus.ts build`); danach Test `k22-ebenen` grün | Sammelbau 3, Matthias 27.12. |

## 2 Matthias entscheidet

| Kennung | Frage | Quelle |
|---|---|---|
| B-50 | Catering-Planung: Lernfaktor zu hoch, weil Pre-Playoffs und Playdowns nur auf einer Seite zählen | Prüfberichte |
| O-122 | Liga 3 zu knapp bei Kasse? Zahlen nach S5-L4 neu | S5-L2 |

## 3 Mit S5-L4 ansehen, danach schließen oder nach 2

| Kennung | Was |
|---|---|
| O-120 | tiefe Saisons, Abstürze in Liga 3, Ausstiege der Mäzene |
| O-124 | Quote der Sponsorenboni |
| O-125 | gesperrte Vereine, die nur mit Jugendspielern auffüllen |
| O-110 | bar bezahlte Bauten fehlen im August nicht im Budget (gleiche Stelle wie B-52) |
| O-109, O-111, O-113 | zwei Rechnungen der Untergrenze; verliehene Spieler im Platzplan; Mannschaftsprämie im erwarteten Konto |
| O-118, O-119, O-99 | Nachwuchs hin und her; keine Dynastie; zu viel Mittelmaß |

## 4 Funde aus dem Lauf S5-L4

*(offen, Lauf seit 27.12., 10:35)*

## 5 Funde des unabhängigen Testchats

*(offen; Frage „Was fehlt?“, nicht „Stimmt das?“)*

## 6 Vor der Freigabe

- Im Browser ansehen: Fenster bei verfallenen Vorverträgen, Knopf „Ohne Abfindung ersetzen“, Meldung „Mäzen gleicht das Minus aus“.
- Manager-Verein durchspielen, auch mit Mäzen und Konto im Minus.
- Regressionsprüfung gegen die Basis der Schicht 4 (A-89): Tabelle mit den Zahlen aus S5-L4 erneuern (S5-L3: 142 von 385 Zeilen verschoben, 33 mit schlechterer Ampel). Die Verschiebungen gehen bewusst offen online, Klärung nach Schicht 5.
- Volle Testsuite grün, `simlab eichen`, Fingerabdruck-Basis neu.
- Auftrag für den Deploy: `k22-auftrag-deploy.md`. Er gilt weiter („Weg B“, Matthias 27.12.). Schalter und A-93 erst nach der Freigabe von Schicht 5.

## Nicht mehr in K-22

P-32 Topscorer · P-33 Aufsteiger mit O-123 · A-96, A-97 Testsuite · I-71, I-72 Ideen
