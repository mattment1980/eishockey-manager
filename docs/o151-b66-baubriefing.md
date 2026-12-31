# Baubriefing: Bietregel (O-151) und Positionen im KI-Kader (B-66)

Stand 31.12.2026. Auftrag von Matthias: beides zusammen bauen, **auf einem eigenen Zweig**, **getrennt testen**, dazu ein **längerer Regressionslauf**. Schicht 5 und 6 dürfen dabei nicht kaputtgehen.

## Zweig

- Neuer Zweig `o151-b66`, abgezweigt von `t14-runde`; danach `main` hineinholen (nur Doku). Zeile in `docs/arbeitsstand.md` auf diesen Zweig ändern.
- **Kein Merge nach `t14-runde` oder `main`**, bevor Matthias das Ergebnis des Regressionslaufs freigegeben hat. Fällt die Prüfung durch, bleibt der Zweig liegen, und Schicht 5 und 6 sind unberührt.
- A-139 und A-141 warten auf `t14-runde` auf ihr eigenes „Deploy“ und hängen nicht an diesem Paket.

## Was gebaut wird

1. **Bietregel (freigegeben, Matthias 31.12.2026):** `docs/o151-pruefbericht.md`, Abschnitt 5, samt Tabelle der Nebenwirkungen. Ersetzt L47 und L63 (neu: L85). Dazu der Nebenfund: `ceiling` berücksichtigt die Ausbildungsentschädigung wie `limitFor`.
2. **Positionen (B-66):** Vorgabe steht (richtige Position bevorzugt, sonst die nächstbeste; nur die Auswahl, Marktpreis bleibt). **Der genaue Vorschlag ist Matthias vor dem Bauen noch vorzulegen.**
3. **Zusammenspiel:** Der Plan B der Bietregel vergleicht Kandidaten nach ihrer Stärke auf dem gesuchten Platz, sobald B-66 aktiv ist.

**Zwei getrennte Schalter** (je ein Schalterobjekt in `config/`), damit sich jede Wirkung einzeln messen lässt. Beide aus: Der Fingerabdruck muss gleich dem von `t14-runde` sein (`pnpm check:full --umbau`). Das beweist, dass der Umbau selbst nichts verschiebt.

## Prüfen

Vor dem ersten Lauf: Wirkungstabelle nach `CLAUDE.md` (Wert → Stelle → Folge → Kennzahl) und Abdeckungsliste an Matthias. **Vor jedem Lauf fragen**, mit Ziel, Umfang und Dauer; Läufe auf Matthias' Laptop.

| Schritt | Umfang (Vorschlag) | Ziel |
|---|---|---|
| 1 Tests | `pnpm check:nah`, am Ende einmal `pnpm check:full` | Code richtig; neue Tests für die Bietregel, alte Erwartungen in `gebotswert.test.ts` ersetzen |
| 2 Kurzer Vergleich | Welten 2026–2029, 5 Saisons; nur Bietregel, nur B-66, beides | Welche Änderung bewirkt was? Grobe Fehler vor dem langen Lauf finden |
| 3 **Regressionslauf** | beides an, Welten 2026–2035, 12 Saisons, dieselben wie S6-L2 | Vergleich gegen die Basen Schicht 5 (Welten 2026–2029) und Schicht 6 (alle zehn), dazu Schicht 4 |

Kürzer als 12 Saisons reicht für Schritt 3 nicht: Marktpreise, Konten und Positionen verschieben sich langsam. Vergleichsstand ist S6-L2; vorher per Fingerabdruck bestätigen, dass `t14-runde` seitdem spielgleich ist.

### Gezielt ansehen

| Kennzahl | Warum | Heute (S6-L2) |
|---|---|---|
| Zusagen über 2× Marktpreis, neu: über 4×, höchster Faktor | Ziel des Umbaus | 1,11 / 0,61 / 0,54 %; über 4× 81 Verträge; 14,8 |
| Neu: Gebotsgrenze unter dem Marktpreis | darf nicht vorkommen | – |
| Neuzugänge ab 12 mit zwei Bietern, Liga 1 | Wettbewerb könnte sinken | 48,9 %, Ziel ab 50, **schon gelb** |
| Spielergehälter reichster zu ärmstem Verein | Finanzkraft könnte die Schere öffnen | 4,15 / – / 4,14, Ziel bis 4, **schon gelb** |
| Preis je Stärke gegen Spielerbudget (9, 11, 13) | Marktpreise dürften sinken | Ampeln in der Basis |
| Konto der vier Reichsten, Vereine im Minus | weniger Geld für Ausreißer, mehr auf dem Konto | Basis |
| Titel und Stärke nach Budget, Aufsteiger hält die Klasse | reiche Vereine zu dominant? | Basis |
| Stärke-Drift je Liga | wandern Spieler zwischen den Ligen? | Basis |
| Kernrollen am 1. August unbesetzt | früherer Ausstieg könnte Lücken lassen | 0 |
| Neu: Vereine mit höchstens 2 Spielern auf einer Feldposition | Ziel von B-66 | 41 % nach 12 Saisons |
| Neu: Gehälter bis 21 Jahre und ab Stärke 12 gegen Marktpreis | Talente und Stars zu billig oder zu teuer? | – |

### Freigabe

- Keine Zeile aus Schicht 5 oder 6 mit schlechterer Ampel. Gibt es doch welche: jede einzeln mit Ursache vorlegen, Matthias entscheidet (annehmen, nachbessern oder zurück).
- Verschobene Werte ohne schlechtere Ampel als Gruppen vorlegen, wie in der Freigabe von Schicht 6.
- Vorlage mit Abschnitt „Nicht geprüft“. Nach der Freigabe neue Basis einfrieren, erst dann Merge; Deploy nur auf „Deploy“.
