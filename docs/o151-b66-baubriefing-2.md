# Baubriefing 2: Preisverfall abstellen (K1, K2) und U20-Fix

Stand 31.12.2026 · Freigegeben von Matthias am 31.12.2026: K1, K2, U20-Fix und **ein** Lauf im Umfang unten. Geschrieben vom Prüfchat, gebaut wird vom Bau-Chat.

**Zuerst lesen:** `docs/o151-b66-preise-ursache.md` (Ursachen, Erwartung), `docs/o151-b66-pruefbericht.md` (Funde).

## Zweig

- Alles auf dem bestehenden Zweig `o151-b66`. Kein neuer Zweig, **kein Merge** nach `t14-runde` oder `main`, **kein Deploy**.
- Zuerst den Zweig holen (drei Doku-Commits vom Prüfchat). Zeile in `docs/arbeitsstand.md` auf `main` aktualisieren.
- K1, K2 und U20-Fix in getrennten Commits.

## Was gebaut wird

### K1: Eigene Spieler für die Breite früh verlängern (L86)

**Heute:** In `planRound` (`club/planMarket.ts`) sperrt `reach` die Plätze der Stufe 2 (Breite), solange ein Platz der Stufe 1 (Gerüst) offen ist. Auch eigene Spieler mit auslaufendem Vertrag bekommen dann kein Angebot.

**Neu:** Auf gesperrten Plätzen der Stufe 2 darf der Verein **eigenen** Spielern ein Angebot machen.

- Gilt nur für die kommende Saison und vor Phase III. Neuzugänge für die Breite warten weiter auf das Gerüst.
- Nur wer zum Platz passt (`suits`), kein Notnagel. Passt kein eigener Spieler, bleibt der Platz offen.
- Gerüstplätze kommen weiter zuerst dran. Ihr „von“ bleibt reserviert (`room` rechnet das schon so).
- Stufe 3 (Ergänzung) und Austauschplätze (`slot.out`) bleiben, wie sie sind.
- Darauf achten: In der Probe standen in Liga 3 etwas mehr Spieler auf fremden Plätzen (1,3 → 3,5 je Welt). Der Vorrang der richtigen Position gilt auch hier. Bitte prüfen, ob auf gesperrten Plätzen nur Spieler der **eigenen** Position verlängert werden sollten. Kostet das kaum Verlängerungen, so bauen; sonst Matthias vorlegen.

### K2: Finanzkraft nur als Zuschlag (L87, ändert L85)

**Heute:** `bidLimit` (`club/bidLimit.ts`) rechnet `normal = price + surcharge(…) * power`. Eine Finanzkraft unter 1 kürzt den normalen Spielraum.

**Neu:** Für `normal` zählt eine Finanzkraft unter 1 als 1. Über 1 bleibt sie wie heute.

- **Plan B (`perPoint`) bleibt unverändert** bei der echten Finanzkraft.
- Geldgrenzen, `BID_SHARE` und Entschädigung bleiben. Keine neue Zahl.
- Der Ausreißer bei jungen Spielern (Fund 1 im Prüfbericht) bleibt bewusst so (Entscheidung A).

### U20-Fix (Bug, Vorschlag Kennung B-67)

**Heute:** `fillFromU20` holt am 1. August ein echtes U20-Talent des Managers in den Kader. Ersetzt der Manager es später kostenlos, löscht `replaceYouth` (`club/replaceYouth.ts`) den Spieler aus der Welt oder schickt ihn ab Stärke 8,5 bzw. mit 5 Sternen auf den Markt.

**Neu:** Ein eigener Nachwuchsspieler (`youthClub` = dieser Verein) geht beim Ersetzen **zurück in die U20**, solange er im Alter dafür ist. Das kommt vor der Marktregel, sonst ginge gerade das beste Talent verloren.

- Erzeugte Lückenfüller (ohne `youthClub`) und Spieler über dem U20-Alter: wie bisher.
- Die KI ersetzt solche Talente schon heute nicht; für sie ändert sich nichts.
- Das Recht `frees` des Neuzugangs ist damit verbraucht, wie bisher.
- `youth` wieder vollständig setzen. Vorhandenes nutzen: `teamFor` und das Muster in `academy/youthPoach.ts`. Prüfen: Internatsplatz (`boarding`), Altersgrenze zum Saisonwechsel, Eigengewächs-Zählung, U23-Regel, Statistik der laufenden Saison.
- Texte anpassen: Nachricht („geht zurück in die U20“) und Hinweis am Knopf in `PlayerProfile.tsx` („Zurückholen könnt ihr ihn nicht“ stimmt dann nicht mehr). Bestehende Meldungsart behalten.

## Schalter und Fingerabdruck

- K1 und K2 je ein eigener Schalter in `config/k22.ts`, gelesen nur über `base/switches.ts`.
- **Vor dem ersten Umbau** den Fingerabdruck des heutigen Zweigs festhalten (beide bisherigen Schalter an). Mit K1 und K2 aus muss er gleich bleiben, sonst taugt `beides` aus `o151-l1` nicht als Vergleich.
- Der U20-Fix braucht keinen Schalter. Ändert er den Fingerabdruck der Welt mit Manager, die Ursache nennen.

## Tests

- **K1:** Gerüst offen, eigener passender Spieler für die Breite bekommt ein Angebot; ein fremder nicht; das Geld fürs Gerüst bleibt reserviert.
- **K2:** Verein mit Finanzkraft unter 1 bietet normal gleich weit wie einer mit 1; über 1 weiter; Plan B unverändert.
- **U20:** Talent geht zurück in die U20 und ist dort wieder nutzbar; auch mit Stärke über 8,5 oder 5 Sternen; zu alter Spieler und erzeugter Lückenfüller wie bisher. `tests/club/jugendplanung.test.ts` anpassen.
- `tests/club/gebotsgrenzen.test.ts`, „Zehnfache“: Der zweite freie Spieler im Aufbau verdeckt, dass der Verein ohne gleich guten Ersatz mitgeht. Name und Kommentar klarstellen und den Fall ohne Ersatz als bewusst so (Entscheidung A) festhalten.
- Beim Bauen `pnpm check:nah`, am Ende einmal `pnpm check:full --save`.

Ändert ein alter Test seine Erwartung oder seinen Aufbau: in der Auswertung nennen, mit Grund.

## Vor dem Lauf

Wirkungstabelle und Abdeckungsliste nach `CLAUDE.md` an Matthias. Mindestens diese Kennzahlen, neue zuerst einbauen:

| Kennzahl | Heute (`beides`, `o151-l1`) | Vorschlag Ziel |
|---|---|---|
| Neu: Basispreis Stärke 9, Saison 3 → 12, Stürmer / Verteidiger 24 bis 30 | −10 / −11 % | nicht unter −5 % |
| Neu: Basispreis Stärke 10, ebenso | −14 / −10 % | nicht unter −8 % |
| Neu: dieselben Preise, Saison 8 → 12 | fallen noch | kein klarer Rückgang mehr |
| Neu: frühe Verlängerungen (Okt. bis Feb.) Stärke 8,5 bis 10,5, je Welt und Saison | 59 (vorher 79) | ab 70 |
| Neu: Spieler auf fremder Position in der echten Aufstellung, Liga 1 / 2 / 3 | 5,2 / 4,3 / 1,6 % (Endwelten) | nicht schlechter |
| Neu: Gebotsgrenze unter dem Marktpreis | nicht gemessen | Anzahl mit Grund (Geldgrenze oder Regel); durch die Regel 0 |
| Geld ohne Verwendung am 1. September, Liga 1 | 7,6 % | Richtwert bis 5 % |
| Zusagen über 2× und über 4× | 69 und 8 | über 4× nicht mehr als heute |
| Fremde Plätze im Plan, dünne Positionen | vorhanden | nicht schlechter |
| Reiche gegen arme Vereine: Zusage ÷ Marktpreis bei zwei Bietern, Kaderstärke | 1,15 gegen 1,05; 13,1 gegen 11,5 | reiche weiter vorn |
| Schulden und Vereine im Minus, Liga 3 | vorhanden | nicht schlechter |

Die Zielwerte sind Vorschläge des Prüfchats. **Matthias bestätigt sie mit der Abdeckungsliste, vor dem Lauf.**

## Der Lauf

- **Umfang (freigegeben):** Welten 2026 bis 2029, 12 Saisons, zwei Stände: **K1 + K2** und **nur K2**. Auf Matthias' Laptop, geschätzt rund eine Stunde.
- **Ziel:** Fängt sich der Preis bei Stärke 9 und 10, ohne dass Ausreißer, Positionen oder Liga 3 schlechter werden?
- **Vergleich:** gegen `beides` und `vorher` aus `o151-l1`, dieselben Welten. Vorhandene Ergebnisse nutzen, nicht neu rechnen.
- Mehr Welten, Saisons, Stände oder ein zweiter Lauf: vorher Matthias fragen.
- Der U20-Fix kommt im Lauf nicht vor (nur KI-Vereine). Er steht unter „Nicht geprüft im Lauf“, geprüft durch Tests.

## Danach

1. Auswertung mit Vollvergleich gegen `beides` und `vorher`, Ampelwechsel einzeln mit Ursache, Abschnitt „Nicht geprüft“. Neue Kennzahlen bei den Ampelsummen getrennt ausweisen.
2. In `docs/t14-daten/o151-l1/auswertung.md` die Aussagen aus Abschnitt 6 des Prüfberichts berichtigen.
3. Doku: L86 und L87 im Leitfaden, `docs/parameter.md`, `CHANGELOG.md`, Backlog.
4. Matthias Bescheid geben. Der Prüfchat prüft gegen, dann entscheidet Matthias über den Merge.
