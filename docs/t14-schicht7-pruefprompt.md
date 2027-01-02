# Startauftrag: Gegenprüfung T-14 Schicht 7, Paket A2

Du bist der Prüf-Chat. Du hast nichts davon gebaut oder kalibriert. Deine Leitfrage ist **„Was fehlt?“**, nicht „Stimmt das?“. Suche aktiv nach Gründen, warum das Konzept scheitert.

## Grenzen

- Nur lesen und berichten. Kein Code, keine Werte ändern, keine Simulation starten, kein Deploy.
- Vorhandene Läufe auswerten und einzelne Funktionen im Kopf oder per Test nachrechnen ist erlaubt.
- Die Zeile „Spiellogik“ in `docs/arbeitsstand.md` gehört dem Chat Schicht 7. Trage dich mit einer eigenen Zeile der Art „Doku“ ein und am Ende aus.
- Ergebnis nach `main` (nur `docs/`, Commit mit `[skip ci]`).

## Zuerst lesen

1. `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`
2. `docs/t14-daten/schicht7/konzept-paket-a2.md` (**das wird geprüft**)
3. `docs/t14-daten/S7-L1/auswertung.md`
4. `docs/t14-daten/schicht7/konzept-talente-markt.md` (Paket A, gebaut), `wirkungspruefung-paket-a.md`, `zielgroessen.md`
5. `docs/t14-daten/abdeckung-schicht7.md` (Abdeckungsliste, noch nicht gegengeprüft)
6. Code auf dem Zweig `t14-schicht7`: `packages/core/src/config/talents.ts`, `base/niveau.ts`, `training/development.ts`, `market/offers.ts`, `market/valuation.ts`, `market/basePrice.ts`, `market/finalRound.ts`, `club/planMarket.ts`, `club/marketAi.ts`, `club/terms.ts`; `packages/data/src/transition.ts`, `leagueSystem.ts`, `agents.ts`

Punkte mit **E** hat Matthias entschieden. Rolle sie nicht neu auf. Findest du dort einen belegten Widerspruch, melde ihn als Befund.

## Was du prüfst

**1. Ursachen.** Folgt jede Maßnahme aus einer gemessenen Ursache? Besonders: „Der eigene Verein hat den Platz schon besetzt“ ist eine Vermutung. Lässt sie sich am Code bestätigen oder widerlegen? Ebenso: Warum ist die Liga 2 mit Paket A schwächer, und hilft die Kurve dagegen überhaupt?

**2. Teil A, Aufstiegsoption.** Alle Stellen suchen, die `nextContract` lesen oder setzen, und prüfen, was bei einem ersetzten Folgevertrag passiert: Kaderplan und Budget des abgebenden Vereins, Ausländer- und U23-Plätze, Schlussrunde, Ausbildungsentschädigung, Erstverhandlungsrecht, Leihe und Förderlizenz, Meldungen, Spielstand. Kann der Manager die Option ausnutzen? Verschwinden Talente am 31. Juli in eine Lücke vor dem Saisonwechsel?

Dazu der Nachtrag „Steigen die Seitwärtswechsler später auf?“: Ist die Entwicklungsbremse wirklich die Ursache, und reicht es, sie zu mildern? Was macht das mit Drift und Abstand der Ligen?

**3. Teil B, Ausländerkurve.** Menge von Hand für ein Beispiel je Liga nachrechnen. Stimmt die Zählung im Mai, wenn auslaufende Verträge als Angebot gelten? Zählt jeder Spieler genau einmal, auch zwischen den Ligen? Treibt die Kurve die Drift wieder an? Was passiert mit deutschen Spielern von 24 bis 28?

**4. Teil C, Superstars.** Preis, höchstes Einzelgehalt und Lizenzplätze durchrechnen: Kann ein reicher Verein einen Superstar wirklich verpflichten, auch wenn Kader und Ausländerplätze voll sind? Entsteht ein Wettbieten, oder kauft der Erste? Was passiert bei Abstieg, Verlängerung und Karriereende?

**5. Zusammenspiel.** Welche der drei Teile heben sich auf oder verstärken sich? Welche Kennzahl kann grün sein, obwohl das Spiel schlechter wird?

**6. Messplan.** Hat jede Folge eine Kennzahl (Q1 bis Q11, P3 bis P12)? Sind Ziele und Stopp-Grenzen sinnvoll und vor dem Lauf festgelegt? Reichen die zwei Stände, um eine Ursache zu erkennen?

**7. Abdeckungsliste Schicht 7.** Was fehlt dort? Jede Stellschraube und jede sichtbare Zahl mit Mehrjahres-Wirkung braucht eine Kennzahl oder „ohne Ziel“ mit Entscheidung von Matthias.

**8. Regeln.** Verstößt etwas gegen `CLAUDE.md`: Hilfsgröße, Zahl in der Logik, Import nach oben, zweiter Ort für dasselbe Thema, Einzelwert an der Welt, Hindernis für Mehrspieler oder weitere Länder?

## Ergebnis

Bericht `docs/t14-daten/schicht7/pruefbericht-a2.md`:

1. **Urteil in einem Satz:** bauen, bauen mit Änderungen, oder zurück.
2. **Befunde**, schwerste zuerst, als Tabelle: Nr · Befund · Beleg (Datei und Zeile oder Messwert) · Folge im Spiel · Vorschlag · Schwere (Stopp / vor dem Bau klären / später).
3. **Was fehlt:** fehlende Kennzahlen, Tests und Fälle.
4. **Nicht geprüft**, mit Grund.

Trenne Belegtes von Vermutungen. Finde nichts künstlich: Ist ein Teil in Ordnung, schreib das in einem Satz.

Im Chat an Matthias: Deutsch, kurz, einfache Sprache, die wichtigsten drei Befunde mit Beispiel. Entscheidungen nach dem Schema Situation → Problem → Optionen → Empfehlung, eine nach der anderen.
