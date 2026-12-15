# P-25 Fitness und Belastung – Konzept (in Arbeit)

Stand: 15.12.2026 · Backlog P-25 (I-48, A-49) · Entscheidungen Schritt für Schritt mit Matthias. Letztes Paket mit neuem Gameplay vor R1, danach nur Konfiguration und Kalibrierung.

## Fahrplan

1. Zweck und Zielbild ✔
2. Bestand und Lücken (Modell F2 ✔, Lückenliste offen)
3. Hebel des Managers
4. Preis jedes Hebels
5. Staff und KI
6. Bedienung und Anzeige
7. Zielwerte, Abgrenzung, Größe

## Entscheidungen

| Nr. | Thema | Entscheidung (Matthias) |
|---|---|---|
| F1 | Zweck | **Belastung über die Saison steuern** (Option A). Der Manager steuert die Frische seiner Mannschaft über die Saison; jede Entscheidung kostet etwas – Entwicklung, Verletzungsrisiko oder Geld –, und gutes Personal macht die Steuerung besser. Kaderbreite und Gesundheit folgen daraus. Leitlinien: (1) Entscheidungen je Woche oder Saisonphase, nicht je Spieler und Tag; der Staff schlägt vor, der Manager greift ein. (2) Kein Hebel ist gratis, keine Hilfsgrößen. (3) Staffqualität zählt, für Manager und KI gleich. **Zusatz:** Die Hebel sollen auch Geldsenken für große Vereine bieten (Bezug P-23): Geld kauft Frische, mit sinkendem Nutzen (15.12.2026) |
| F2 | Modell | **Kondition und Frische, Fitness nur Rechengröße.** **Kondition** (0–100) = Höchstniveau, Trainingszustand über Wochen; Training und Ereignisse bauen sie auf, Nichtstun baut sie ab. **Frische** (0–100 %) = Erholung über Tage; im Kern die heutigen Mechaniken der Fitness (Verbrauch nach Eiszeit und Überlastung, Kosten des Trainings, Erholung je Tag). **Fitness = Kondition × Frische**, wird nicht gespeichert und nicht angezeigt; nur sie liest die Engine (Engine-Logik unverändert). Weites Band: „normal“ der Engine deutlich unter 95 (Vorschlag Matthias ≈ 80 als „gut“, Zahlen in Schritt 4); alle festen Fitness-Schwellen (Tank, Verletzung, Co-Trainer, Symbole, Torhüter) wandern mit; Neueichung und Würfeltabelle am Ende von P-25. Der Spieler sieht nur Kondition und Frische. Begründung: „voll / nicht voll“ gibt keinen Handlungsspielraum; Reserve nach oben entsteht durch Ursache (Kondition), Fitness als schwächstes Glied wird so fair wie die Moral (normal 60) (15.12.2026) |
