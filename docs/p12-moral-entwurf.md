# P-12 a7: Neue Moral (Entwurf)

Stand: 13.12.2026 · **freigegeben** (Matthias 13.12.2026: 1 ja – Arten der Stöße mit 12b; 2 Eiszeit rollierend über 6–8 Wochen statt Saisonschnitt, kein Extra-Stoß; 3 ja; 4 Diagnose-Lauf ja) · Konzept R3, R11, R18, R23 (`docs/ruhe-im-verein.md`) · Bauanleitung a7 · Wirkung im Spiel unverändert (P-22, `docs/zustand-im-spiel.md`)

## 1 Grundidee

**Moral = persönliche Mitte + Stöße.** Gespeichert bleibt wie heute ein Wert je Spieler (`condition.morale`, 0–100). Neu ist, **wohin** er nach jedem Spiel zurückläuft: nicht mehr fest Richtung 60, sondern zur **persönlichen Mitte** des Spielers, die jedes Mal aus seiner Lage berechnet wird (nicht gespeichert). Alles, was die Moral heute schon direkt verändert (Events, Training, Trainingslager, Gespräche, Versprechen, Strafen …), sind die **Stöße** – sie bleiben, wie sie sind, und klingen zur Mitte ab. Sieg und Niederlage wirken **nicht mehr direkt** (R3); der Weg über Vorstand, Presse und Fans kommt mit 12b.

Beispiel: Ein geselliger, nervenstarker Spieler mit zwei guten Freunden in der Kabine, gutem Draht zum Trainer und passender Eiszeit hat eine Mitte von etwa 68. Ein Ego mit wenig Eiszeit, Streit mit dem Trainer und einem Feind in der Kabine liegt bei etwa 45. Eine Niederlagenserie allein ändert daran nichts – erst wenn daraus Anlässe werden (12b) oder die Eiszeit schrumpft.

## 2 Persönliche Mitte (Startwerte, Moralpunkte)

| Baustein | Wirkung | Spanne (typisch) |
|---|---|---|
| Grundwert | 60 (wie heute der Ruhepunkt) | – |
| Charakter | Nervenstärke + 8 × d, Geselligkeit + 6 × d, Verträglichkeit + 4 × d, Ego − 6 × (über der Mitte) | ± 3 |
| Kabine | Ø der zwei besten Beziehungen × 0,08 + Ø der zwei schlechtesten × 0,12 (Ausreißer zählen mehr, R11); Einzelgänger nur ⅓ davon | − 8 … + 6 |
| Trainer | Beziehung zum Cheftrainer × 0,08 | − 6 … + 5 |
| Rolle und Eiszeit | **gleitender Schnitt der Eiszeit über ~ 16 Spiele (6–8 Wochen, Matthias)** gegen die Erwartung der Rolle: je Minute darunter − 1,2 (höchstens − 8); Empfindlichkeit nach Charakter × (1 + Ego über der Mitte − Verträglichkeit über der Mitte) – ersetzt Diva- und Teamplayer-Faktor | − 8 … 0 |
| Heimkabine | wie heute (`lockerMorale`) | 0 … + 3 |
| Heimweh | erstes Jahr als Import − 10 (aus a4b) | − 10 / 0 |
| Führungslage × Umfeld | kommt mit 12b (R18), bis dahin 0 | – |

d = (Grundeigenschaft − 100) / 100. Die Mitte wird auf 20 … 90 begrenzt (Spielraum, kein Korridor für die Moral selbst).

## 3 Zurücklaufen zur Mitte

- Je Spiel des Vereins Anteil **0,04 + Motivation des Cheftrainers / 400** (wie heute) der Lücke zur Mitte.
- **Kabinenclown** im Kader: Liegt die Moral unter der Mitte, läuft sie × 1,3 schneller zurück (aus a4b).
- **Wegfallende Reaktionen der alten Formel** (gehen in Mitte und Beziehungen auf): Sieg + 2 / Niederlage − 2, Diva ×, Teamplayer ÷, Perfektionist − 1, Spielerversteher × 0,7, Freigeist unter Disziplinfanatiker − 1, Kabinenclown + 0,5. Die Eiszeit-Abzüge je Spiel entfallen (jetzt in der Mitte).

## 4 Arten von Stößen (R11: schnell oder langsam)

- **Jetzt (a7):** alle Stöße klingen mit demselben Tempo zur Mitte ab.
- **Mit 12b:** Anlässe bekommen eine Art – *flüchtig* (Feier, Pfiffe: klingt schnell ab) oder *nachhaltig* (Suspendierung, gebrochenes Versprechen: klingt langsam ab). Technisch ein zweiter, langsamer Anteil je Spieler.

## 5 Verteilung halten (P-22)

P-22 ist auf die heutige Verteilung der Moral geeicht (Lage um 60, Streuung durch Serien). Die Startwerte oben werden so gewählt, dass Mittel und Streuung über eine Saison etwa gleich bleiben. Messung: kleines Diagnose-Skript, eine Saison einer Liga, alt gegen neu (1–3 Min. im Cloud-Arbeitsbereich) – **nur nach Freigabe**. Gleichzeitig ein erster Blick auf die Beziehungen über eine Saison (Freund- und Feindschaften).

## 6 Fragen an Matthias

1. Stöße: jetzt ein gemeinsames Abklingtempo, die Arten flüchtig/nachhaltig mit 12b – einverstanden?
2. Eiszeit: nur in der Mitte (Saisonschnitt, reagiert langsam) oder zusätzlich ein kleiner Stoß nach einem Spiel mit deutlich zu wenig Eiszeit (spürbar sofort)?
3. Zwischen a7 und 12b reagiert die Moral kaum auf Ergebnisse (der Rückweg über das Lagebild fehlt noch). Das wird erst mit 12b und der Kalibrierung rund – in Ordnung?
4. Diagnose-Lauf (eine Saison, 1–3 Min.) nach dem Bau von a7?

## 7 Diagnose nach dem Bau (13.12.2026, `scripts/p12-diagnose.ts`, eine Saison Liga 1, Startwert 2026)

| | P-12 aus | P-12 an |
|---|---|---|
| Moral Spieler: Mittel / Streuung | 60,3 / 12,8 | 58,5 / 8,4 |
| 10 % … 90 % | 44 … 77 | 48 … 69 |
| unter 35 / über 85 | 2,5 % / 2,0 % | 0,5 % / 0,2 % |
| Moral je Verein (Wochenschnitt): Streuung | 10,3 | 5,4 |

Beziehungen am Saisonende je Kader (P-12 an): enge Freundschaft 0,4, versteht sich gut 10,4, Abneigung 3,4, Feindschaft 0,1 (Basiswerte allein: ≈ 0,3 / 9,6 / 4,1 / 0,6).

Lesart: Die Lage bleibt (≈ 60), die Streuung sinkt – vor allem zwischen den Vereinen, weil Serien nicht mehr direkt auf die Moral wirken; dieser Teil kommt mit dem Lagebild (12b) zurück. Die Erlebnisse in der Kabine sind noch schwach: echte Feindschaften entstehen erst mit Anlässen (12b).

**Entscheidung Matthias 13.12.2026 (Option A):** jetzt nichts nachstellen; die Streuung kommt mit dem Lagebild (12b) zurück und wird in der gemeinsamen Kalibrierung nach P-25 eingestellt (sonst doppelt gezählt).
